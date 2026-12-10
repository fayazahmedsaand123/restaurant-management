<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\Purchase;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'status' => $request->string('status')->toString(),
            'supplier' => $request->string('supplier')->toString(),
        ];

        $purchases = Purchase::query()
            ->with(['supplier:id,name'])
            ->withCount('items')
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('purchase_number', 'like', "%{$search}%")
                    ->orWhereHas('supplier', fn ($s) => $s->where('name', 'like', "%{$search}%"))))
            ->when($filters['status'], fn ($query, $status) => $query->where('status', $status))
            ->when($filters['supplier'], fn ($query, $supplier) => $query->where('supplier_id', $supplier))
            ->latest('purchase_date')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Purchase $purchase) => [
                'id' => $purchase->id,
                'purchase_number' => $purchase->purchase_number,
                'supplier' => $purchase->supplier?->name,
                'purchase_date' => $purchase->purchase_date?->toDateString(),
                'items_count' => $purchase->items_count,
                'total' => (float) $purchase->total,
                'paid_amount' => (float) $purchase->paid_amount,
                'payment_status' => $purchase->payment_status,
                'status' => $purchase->status,
            ]);

        return Inertia::render('Admin/Procurement/Purchases/Index', [
            'purchases' => $purchases,
            'filters' => $filters,
            'suppliers' => Supplier::query()->orderBy('name')->get(['id', 'name']),
            'stats' => [
                'total' => Purchase::query()->count(),
                'pending' => Purchase::query()->where('status', Purchase::STATUS_PENDING)->count(),
                'received' => Purchase::query()->where('status', Purchase::STATUS_RECEIVED)->count(),
                'total_amount' => (float) Purchase::query()->where('status', '!=', Purchase::STATUS_CANCELLED)->sum('total'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Procurement/Purchases/Create', [
            'suppliers' => Supplier::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'ingredients' => Ingredient::query()
                ->with('unit:id,abbreviation')
                ->orderBy('name')
                ->get()
                ->map(fn (Ingredient $ingredient) => [
                    'id' => $ingredient->id,
                    'name' => $ingredient->name,
                    'sku' => $ingredient->sku,
                    'unit' => $ingredient->unit?->abbreviation,
                    'purchase_price' => (float) $ingredient->purchase_price,
                ]),
            'today' => now()->toDateString(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'purchase_date' => ['required', 'date'],
            'tax' => ['nullable', 'numeric', 'min:0'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.ingredient_id' => ['required', 'distinct', 'exists:ingredients,id'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0'],
            'items.*.unit_cost' => ['required', 'numeric', 'min:0'],
        ]);

        $lines = collect($data['items'])->map(function (array $item) {
            $quantity = round((float) $item['quantity'], 3);
            $unitCost = round((float) $item['unit_cost'], 2);

            return [
                'ingredient_id' => $item['ingredient_id'],
                'quantity' => $quantity,
                'unit_cost' => $unitCost,
                'subtotal' => round($quantity * $unitCost, 2),
            ];
        });

        $subtotal = round((float) $lines->sum('subtotal'), 2);
        $tax = round((float) ($data['tax'] ?? 0), 2);
        $discount = round((float) ($data['discount'] ?? 0), 2);
        $total = max(0, round($subtotal + $tax - $discount, 2));

        $purchase = DB::transaction(function () use ($data, $lines, $subtotal, $tax, $discount, $total) {
            do {
                $purchaseNumber = 'PO-'.now()->format('Ymd').'-'.Str::upper(Str::random(4));
            } while (Purchase::withTrashed()->where('purchase_number', $purchaseNumber)->exists());

            $purchase = Purchase::query()->create([
                'purchase_number' => $purchaseNumber,
                'supplier_id' => $data['supplier_id'] ?? null,
                'purchase_date' => $data['purchase_date'],
                'subtotal' => $subtotal,
                'tax' => $tax,
                'discount' => $discount,
                'total' => $total,
                'paid_amount' => 0,
                'payment_status' => 'unpaid',
                'status' => Purchase::STATUS_PENDING,
                'notes' => $data['notes'] ?? null,
                'created_by' => auth()->id(),
            ]);

            $purchase->items()->createMany($lines->all());

            return $purchase;
        });

        return redirect()->route('admin.purchases.show', $purchase)
            ->with('success', 'Purchase order created successfully.');
    }

    public function show(Purchase $purchase): Response
    {
        $purchase->load([
            'supplier:id,name,contact_person,email,phone,address',
            'items.ingredient:id,name,sku,unit_id',
            'items.ingredient.unit:id,abbreviation',
            'creator:id,name',
        ]);

        return Inertia::render('Admin/Procurement/Purchases/Show', [
            'purchase' => [
                'id' => $purchase->id,
                'purchase_number' => $purchase->purchase_number,
                'purchase_date' => $purchase->purchase_date?->toDateString(),
                'status' => $purchase->status,
                'received_at' => $purchase->received_at?->toDateTimeString(),
                'payment_status' => $purchase->payment_status,
                'subtotal' => (float) $purchase->subtotal,
                'tax' => (float) $purchase->tax,
                'discount' => (float) $purchase->discount,
                'total' => (float) $purchase->total,
                'paid_amount' => (float) $purchase->paid_amount,
                'notes' => $purchase->notes,
                'created_by' => $purchase->creator?->name,
                'supplier' => $purchase->supplier,
                'items' => $purchase->items->map(fn ($item) => [
                    'id' => $item->id,
                    'ingredient' => $item->ingredient?->name,
                    'sku' => $item->ingredient?->sku,
                    'unit' => $item->ingredient?->unit?->abbreviation,
                    'quantity' => (float) $item->quantity,
                    'unit_cost' => (float) $item->unit_cost,
                    'subtotal' => (float) $item->subtotal,
                ]),
            ],
        ]);
    }

    public function receive(Purchase $purchase): RedirectResponse
    {
        if ($purchase->status === Purchase::STATUS_RECEIVED) {
            return back()->with('error', 'This purchase order has already been received.');
        }

        if ($purchase->status !== Purchase::STATUS_PENDING) {
            return back()->with('error', 'Only pending purchase orders can be received.');
        }

        DB::transaction(function () use ($purchase) {
            $purchase->load('items');

            foreach ($purchase->items as $item) {
                $ingredient = Ingredient::query()->lockForUpdate()->find($item->ingredient_id);

                if (! $ingredient) {
                    continue;
                }

                $ingredient->increment('current_quantity', (float) $item->quantity);
                $ingredient->update(['purchase_price' => $item->unit_cost]);

                StockMovement::query()->create([
                    'ingredient_id' => $ingredient->id,
                    'type' => StockMovement::TYPE_IN,
                    'quantity' => $item->quantity,
                    'unit_cost' => $item->unit_cost,
                    'reference_type' => Purchase::class,
                    'reference_id' => $purchase->id,
                    'note' => 'Received via '.$purchase->purchase_number,
                    'created_by' => auth()->id(),
                ]);
            }

            $purchase->update([
                'status' => Purchase::STATUS_RECEIVED,
                'received_at' => now(),
            ]);
        });

        return back()->with('success', 'Purchase order received and stock updated.');
    }

    public function cancel(Purchase $purchase): RedirectResponse
    {
        if ($purchase->status !== Purchase::STATUS_PENDING) {
            return back()->with('error', 'Only pending purchase orders can be cancelled.');
        }

        $purchase->update(['status' => Purchase::STATUS_CANCELLED]);

        return back()->with('success', 'Purchase order cancelled.');
    }

    public function updatePayment(Request $request, Purchase $purchase): RedirectResponse
    {
        $data = $request->validate([
            'paid_amount' => ['required', 'numeric', 'min:0'],
        ]);

        $paid = round((float) $data['paid_amount'], 2);
        $total = (float) $purchase->total;

        if ($paid > $total) {
            throw ValidationException::withMessages([
                'paid_amount' => 'Paid amount cannot exceed the purchase total.',
            ]);
        }

        $status = match (true) {
            $paid <= 0 => 'unpaid',
            $paid >= $total => 'paid',
            default => 'partial',
        };

        $purchase->update([
            'paid_amount' => $paid,
            'payment_status' => $status,
        ]);

        return back()->with('success', 'Payment updated successfully.');
    }

    public function destroy(Purchase $purchase): RedirectResponse
    {
        if ($purchase->status === Purchase::STATUS_RECEIVED) {
            return back()->with('error', 'Received purchase orders cannot be deleted.');
        }

        $purchase->delete();

        return redirect()->route('admin.purchases.index')
            ->with('success', 'Purchase order deleted successfully.');
    }
}
