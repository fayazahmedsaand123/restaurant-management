<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\IngredientCategory;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\Unit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class IngredientController extends Controller
{
    private const STOCK_TYPES = ['in', 'out', 'adjustment', 'waste'];

    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'category' => $request->string('category')->toString(),
            'stock' => $request->string('stock')->toString(),
        ];

        $ingredients = Ingredient::query()
            ->with(['category:id,name', 'unit:id,name,abbreviation', 'supplier:id,name'])
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('sku', 'like', "%{$search}%")))
            ->when($filters['category'], fn ($query, $category) => $query->where('ingredient_category_id', $category))
            ->when($filters['stock'] === 'low', fn ($query) => $query->lowStock()->where('current_quantity', '>', 0))
            ->when($filters['stock'] === 'out', fn ($query) => $query->where('current_quantity', '<=', 0))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Ingredient $ingredient) => [
                'id' => $ingredient->id,
                'name' => $ingredient->name,
                'sku' => $ingredient->sku,
                'category' => $ingredient->category?->name,
                'unit' => $ingredient->unit?->abbreviation,
                'supplier' => $ingredient->supplier?->name,
                'current_quantity' => (float) $ingredient->current_quantity,
                'minimum_stock' => (float) $ingredient->minimum_stock,
                'purchase_price' => (float) $ingredient->purchase_price,
                'stock_value' => (float) $ingredient->current_quantity * (float) $ingredient->purchase_price,
                'expiry_date' => $ingredient->expiry_date?->toDateString(),
                'is_active' => (bool) $ingredient->is_active,
            ]);

        return Inertia::render('Admin/Inventory/Ingredients/Index', [
            'ingredients' => $ingredients,
            'filters' => $filters,
            'categories' => IngredientCategory::query()->orderBy('name')->get(['id', 'name']),
            'stockTypes' => self::STOCK_TYPES,
            'stats' => [
                'total' => Ingredient::query()->count(),
                'low_stock' => Ingredient::query()->lowStock()->count(),
                'out_of_stock' => Ingredient::query()->where('current_quantity', '<=', 0)->count(),
                'stock_value' => (float) Ingredient::query()->selectRaw('COALESCE(SUM(current_quantity * purchase_price), 0) as value')->value('value'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Inventory/Ingredients/Form', [
            'ingredient' => null,
            'options' => $this->options(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $quantity = (float) ($data['current_quantity'] ?? 0);

        DB::transaction(function () use ($data, $quantity) {
            $ingredient = Ingredient::query()->create([
                ...$data,
                'current_quantity' => $quantity,
                'minimum_stock' => $data['minimum_stock'] ?? 0,
                'purchase_price' => $data['purchase_price'] ?? 0,
                'is_active' => filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN),
            ]);

            if ($quantity > 0) {
                StockMovement::query()->create([
                    'ingredient_id' => $ingredient->id,
                    'type' => StockMovement::TYPE_ADJUSTMENT,
                    'quantity' => $quantity,
                    'unit_cost' => $data['purchase_price'] ?? 0,
                    'note' => 'Opening stock',
                    'created_by' => auth()->id(),
                ]);
            }
        });

        return redirect()->route('admin.inventory.ingredients.index')
            ->with('success', 'Ingredient created successfully.');
    }

    public function edit(Ingredient $ingredient): Response
    {
        return Inertia::render('Admin/Inventory/Ingredients/Form', [
            'ingredient' => [
                'id' => $ingredient->id,
                'name' => $ingredient->name,
                'sku' => $ingredient->sku,
                'ingredient_category_id' => $ingredient->ingredient_category_id,
                'unit_id' => $ingredient->unit_id,
                'supplier_id' => $ingredient->supplier_id,
                'current_quantity' => (float) $ingredient->current_quantity,
                'minimum_stock' => (float) $ingredient->minimum_stock,
                'purchase_price' => (float) $ingredient->purchase_price,
                'expiry_date' => $ingredient->expiry_date?->toDateString(),
                'is_active' => (bool) $ingredient->is_active,
            ],
            'options' => $this->options(),
        ]);
    }

    public function update(Request $request, Ingredient $ingredient): RedirectResponse
    {
        $data = $this->validated($request, $ingredient);

        unset($data['current_quantity']);

        $ingredient->update([
            ...$data,
            'minimum_stock' => $data['minimum_stock'] ?? 0,
            'purchase_price' => $data['purchase_price'] ?? 0,
            'is_active' => filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN),
        ]);

        return redirect()->route('admin.inventory.ingredients.index')
            ->with('success', 'Ingredient updated successfully.');
    }

    public function destroy(Ingredient $ingredient): RedirectResponse
    {
        $ingredient->delete();

        return redirect()->route('admin.inventory.ingredients.index')
            ->with('success', 'Ingredient deleted successfully.');
    }

    public function recordStock(Request $request, Ingredient $ingredient): RedirectResponse
    {
        $type = $request->string('type')->toString();

        if (! in_array($type, self::STOCK_TYPES, true)) {
            throw ValidationException::withMessages(['type' => 'Invalid stock movement type.']);
        }

        $data = $request->validate([
            'type' => ['required', Rule::in(self::STOCK_TYPES)],
            'quantity' => ['required', 'numeric', $type === StockMovement::TYPE_ADJUSTMENT ? 'min:0' : 'gt:0'],
            'unit_cost' => ['nullable', 'numeric', 'min:0'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $old = (float) $ingredient->current_quantity;
        $qty = (float) $data['quantity'];

        $delta = match ($type) {
            StockMovement::TYPE_IN => $qty,
            StockMovement::TYPE_OUT, StockMovement::TYPE_WASTE => -$qty,
            StockMovement::TYPE_ADJUSTMENT => $qty - $old,
        };

        if (in_array($type, [StockMovement::TYPE_OUT, StockMovement::TYPE_WASTE], true) && $qty > $old) {
            throw ValidationException::withMessages([
                'quantity' => 'Only '.number_format($old, 3).' units are available in stock.',
            ]);
        }

        $new = max(0, round($old + $delta, 3));

        DB::transaction(function () use ($ingredient, $data, $type, $delta, $new) {
            $ingredient->update(['current_quantity' => $new]);

            StockMovement::query()->create([
                'ingredient_id' => $ingredient->id,
                'type' => $type,
                'quantity' => round($delta, 3),
                'unit_cost' => $data['unit_cost'] ?? null,
                'note' => $data['note'] ?? null,
                'created_by' => auth()->id(),
            ]);
        });

        $labels = [
            StockMovement::TYPE_IN => 'Stock received',
            StockMovement::TYPE_OUT => 'Stock deducted',
            StockMovement::TYPE_ADJUSTMENT => 'Stock adjusted from '.number_format($old, 3).' to '.number_format($new, 3),
            StockMovement::TYPE_WASTE => 'Waste recorded',
        ];

        return back()->with('success', $labels[$type].' successfully.');
    }

    private function validated(Request $request, ?Ingredient $ingredient = null): array
    {
        return $request->validate([
            'ingredient_category_id' => ['nullable', 'exists:ingredient_categories,id'],
            'unit_id' => ['nullable', 'exists:units,id'],
            'supplier_id' => ['nullable', 'exists:suppliers,id'],
            'name' => ['required', 'string', 'max:255'],
            'sku' => ['required', 'string', 'max:50', Rule::unique('ingredients', 'sku')->ignore($ingredient?->id)],
            'current_quantity' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'minimum_stock' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'purchase_price' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'expiry_date' => ['nullable', 'date'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }

    private function options(): array
    {
        return [
            'categories' => IngredientCategory::query()->orderBy('name')->get(['id', 'name']),
            'units' => Unit::query()->orderBy('name')->get(['id', 'name', 'abbreviation']),
            'suppliers' => Supplier::query()->where('is_active', true)->orderBy('name')->get(['id', 'name']),
        ];
    }
}
