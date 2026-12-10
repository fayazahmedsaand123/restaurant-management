<?php

namespace App\Http\Controllers;

use App\Mail\FamilyOrderInviteMail;
use App\Mail\OrderReceiptMail;
use App\Models\BusinessSetting;
use App\Models\Category;
use App\Models\Customer;
use App\Models\GroupOrder;
use App\Models\GroupOrderInvite;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderEmailShare;
use App\Models\Payment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FamilyOrderController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Public/FamilyOrderCreate', [
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
            'taxRate' => (float) BusinessSetting::get('tax_rate', 0),
            'deliveryCharge' => (float) BusinessSetting::get('delivery_charge', 0),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'host_name' => ['required', 'string', 'max:255'],
            'host_email' => ['required', 'email', 'max:255'],
            'host_phone' => ['nullable', 'string', 'max:30'],
            'order_type' => ['required', 'in:dine_in,takeaway,delivery'],
            'message' => ['nullable', 'string', 'max:1000'],
            'items' => ['nullable', 'array', 'max:50'],
            'items.*.id' => ['required', 'integer', 'exists:menu_items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ]);

        $lineItems = collect($data['items'] ?? []);
        $menuItems = MenuItem::query()
            ->available()
            ->whereIn('id', $lineItems->pluck('id')->unique())
            ->get()
            ->keyBy('id');

        if ($menuItems->count() !== $lineItems->pluck('id')->unique()->count()) {
            throw ValidationException::withMessages([
                'items' => 'One or more selected dishes are no longer available.',
            ]);
        }

        $groupOrder = DB::transaction(function () use ($data, $lineItems, $menuItems) {
            do {
                $token = Str::random(40);
            } while (GroupOrder::query()->where('token', $token)->exists());

            $groupOrder = GroupOrder::query()->create([
                'token' => $token,
                'host_name' => $data['host_name'],
                'host_email' => strtolower($data['host_email']),
                'host_phone' => $data['host_phone'] ?? null,
                'order_type' => $data['order_type'],
                'status' => GroupOrder::STATUS_OPEN,
                'message' => $data['message'] ?? null,
                'expires_at' => now()->addDays(7),
            ]);

            foreach ($lineItems as $row) {
                $menu = $menuItems[$row['id']];
                $unitPrice = $this->unitPrice($menu);
                $quantity = (int) $row['quantity'];

                $groupOrder->items()->create([
                    'menu_item_id' => $menu->id,
                    'item_name' => $menu->name,
                    'unit_price' => $unitPrice,
                    'quantity' => $quantity,
                    'subtotal' => round($unitPrice * $quantity, 2),
                    'participant_name' => $data['host_name'],
                    'participant_email' => strtolower($data['host_email']),
                ]);
            }

            return $groupOrder;
        });

        return redirect()
            ->route('family-orders.show', $groupOrder->token)
            ->with('success', 'Family order started. Invite your loved ones to add dishes.');
    }

    public function show(string $token): Response
    {
        $groupOrder = GroupOrder::query()
            ->with([
                'items.menuItem:id,slug,image',
                'invites',
                'submittedOrder:id,order_number',
            ])
            ->where('token', $token)
            ->firstOrFail();

        $menuItems = MenuItem::query()
            ->with('category:id,name,slug')
            ->available()
            ->orderByDesc('is_featured')
            ->orderBy('name')
            ->get([
                'id', 'category_id', 'name', 'slug', 'description', 'image',
                'price', 'discount_price', 'preparation_time',
            ]);

        $subtotal = round((float) $groupOrder->items->sum('subtotal'), 2);
        $taxRate = (float) BusinessSetting::get('tax_rate', 0);
        $tax = round($subtotal * $taxRate / 100, 2);
        $delivery = $groupOrder->order_type === Order::TYPE_DELIVERY
            ? (float) BusinessSetting::get('delivery_charge', 0)
            : 0.0;

        return Inertia::render('Public/FamilyOrderShow', [
            'groupOrder' => [
                'id' => $groupOrder->id,
                'token' => $groupOrder->token,
                'host_name' => $groupOrder->host_name,
                'host_email' => $groupOrder->host_email,
                'host_phone' => $groupOrder->host_phone,
                'order_type' => $groupOrder->order_type,
                'status' => $groupOrder->status,
                'message' => $groupOrder->message,
                'expires_at' => $groupOrder->expires_at?->toIso8601String(),
                'is_open' => $groupOrder->isOpen(),
                'submitted_order_number' => $groupOrder->submittedOrder?->order_number,
                'items' => $groupOrder->items->map(fn ($item) => [
                    'id' => $item->id,
                    'item_name' => $item->item_name,
                    'unit_price' => $item->unit_price,
                    'quantity' => $item->quantity,
                    'subtotal' => $item->subtotal,
                    'participant_name' => $item->participant_name,
                    'participant_email' => $item->participant_email,
                    'notes' => $item->notes,
                    'image' => $item->menuItem?->image,
                    'slug' => $item->menuItem?->slug,
                ]),
                'invites' => $groupOrder->invites->map(fn ($invite) => [
                    'id' => $invite->id,
                    'email' => $invite->email,
                    'sent_at' => $invite->sent_at?->toIso8601String(),
                ]),
            ],
            'menuItems' => $menuItems,
            'categories' => Category::query()
                ->active()
                ->orderBy('sort_order')
                ->get(['id', 'name', 'slug']),
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
            'taxRate' => $taxRate,
            'deliveryCharge' => (float) BusinessSetting::get('delivery_charge', 0),
            'totals' => [
                'subtotal' => $subtotal,
                'tax' => $tax,
                'delivery' => $delivery,
                'grand_total' => round($subtotal + $tax + $delivery, 2),
            ],
        ]);
    }

    public function addItem(Request $request, string $token): RedirectResponse
    {
        $groupOrder = $this->openGroupOrder($token);

        $data = $request->validate([
            'menu_item_id' => ['required', 'integer', 'exists:menu_items,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:50'],
            'participant_name' => ['required', 'string', 'max:255'],
            'participant_email' => ['nullable', 'email', 'max:255'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $menu = MenuItem::query()->available()->findOrFail($data['menu_item_id']);
        $unitPrice = $this->unitPrice($menu);
        $quantity = (int) $data['quantity'];

        $existing = $groupOrder->items()
            ->where('menu_item_id', $menu->id)
            ->where('participant_name', $data['participant_name'])
            ->where('notes', $data['notes'] ?? null)
            ->first();

        if ($existing) {
            $newQuantity = $existing->quantity + $quantity;
            $existing->update([
                'quantity' => $newQuantity,
                'subtotal' => round((float) $existing->unit_price * $newQuantity, 2),
                'participant_email' => $data['participant_email'] ?? $existing->participant_email,
            ]);
        } else {
            $groupOrder->items()->create([
                'menu_item_id' => $menu->id,
                'item_name' => $menu->name,
                'unit_price' => $unitPrice,
                'quantity' => $quantity,
                'subtotal' => round($unitPrice * $quantity, 2),
                'participant_name' => $data['participant_name'],
                'participant_email' => $data['participant_email'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);
        }

        return back()->with('success', $menu->name.' added to the family order.');
    }

    public function removeItem(string $token, int $item): RedirectResponse
    {
        $groupOrder = $this->openGroupOrder($token);

        $groupItem = $groupOrder->items()->findOrFail($item);
        $groupItem->delete();

        return back()->with('success', 'Item removed from the family order.');
    }

    public function invite(Request $request, string $token): RedirectResponse
    {
        $groupOrder = $this->openGroupOrder($token);

        $data = $request->validate([
            'emails' => ['required', 'array', 'min:1', 'max:20'],
            'emails.*' => ['required', 'email', 'max:255'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $emails = collect($data['emails'])
            ->map(fn (string $email) => strtolower(trim($email)))
            ->unique()
            ->values();

        $inviteUrl = route('family-orders.show', $groupOrder->token);

        foreach ($emails as $email) {
            GroupOrderInvite::query()->updateOrCreate(
                ['group_order_id' => $groupOrder->id, 'email' => $email],
                ['sent_at' => now()],
            );

            Mail::to($email)->send(new FamilyOrderInviteMail(
                $groupOrder,
                $inviteUrl,
                $data['message'] ?? null,
            ));
        }

        return back()->with(
            'success',
            'Invitation sent to '.$emails->count().' recipient'.($emails->count() === 1 ? '' : 's').'.',
        );
    }

    public function checkout(Request $request, string $token): RedirectResponse
    {
        $groupOrder = $this->openGroupOrder($token);
        $groupOrder->load('items');

        if ($groupOrder->items->isEmpty()) {
            throw ValidationException::withMessages([
                'items' => 'Add at least one dish before placing the family order.',
            ]);
        }

        $addressRules = $groupOrder->order_type === Order::TYPE_DELIVERY
            ? ['required', 'string', 'max:500']
            : ['nullable', 'string', 'max:500'];

        $data = $request->validate([
            'phone' => ['required', 'string', 'max:30'],
            'address' => $addressRules,
            'payment_method' => ['required', 'in:cash,card'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $subtotal = round((float) $groupOrder->items->sum('subtotal'), 2);
        $taxRate = (float) BusinessSetting::get('tax_rate', 0);
        $tax = round($subtotal * $taxRate / 100, 2);
        $delivery = $groupOrder->order_type === Order::TYPE_DELIVERY
            ? (float) BusinessSetting::get('delivery_charge', 0)
            : 0.0;
        $grandTotal = round($subtotal + $tax + $delivery, 2);

        $order = DB::transaction(function () use ($groupOrder, $data, $subtotal, $tax, $delivery, $grandTotal) {
            $customer = Customer::query()
                ->where('email', $groupOrder->host_email)
                ->orWhere(fn ($query) => $query->where('phone', $data['phone']))
                ->first();

            $customerData = [
                'name' => $groupOrder->host_name,
                'email' => $groupOrder->host_email,
                'phone' => $data['phone'],
                'address' => $data['address'] ?? null,
            ];

            if ($customer) {
                $customer->update($customerData);
            } else {
                $customer = Customer::query()->create($customerData + ['is_active' => true]);
            }

            do {
                $orderNumber = 'ORD-'.now()->format('Ymd').'-'.Str::upper(Str::random(4));
            } while (Order::withTrashed()->where('order_number', $orderNumber)->exists());

            $notes = collect([
                $groupOrder->message ? 'Family order note: '.$groupOrder->message : null,
                $data['notes'] ?? null,
            ])->filter()->implode("\n\n");

            $order = Order::query()->create([
                'order_number' => $orderNumber,
                'customer_id' => $customer->id,
                'order_type' => $groupOrder->order_type,
                'status' => Order::STATUS_PENDING,
                'subtotal' => $subtotal,
                'discount' => 0,
                'tax' => $tax,
                'delivery_charge' => $delivery,
                'grand_total' => $grandTotal,
                'payment_status' => Order::PAYMENT_UNPAID,
                'notes' => $notes ?: null,
                'order_date' => now(),
            ]);

            $order->items()->createMany($groupOrder->items->map(fn ($item) => [
                'menu_item_id' => $item->menu_item_id,
                'item_name' => $item->item_name,
                'unit_price' => $item->unit_price,
                'quantity' => $item->quantity,
                'subtotal' => $item->subtotal,
                'notes' => collect([
                    'Ordered by '.$item->participant_name,
                    $item->notes,
                ])->filter()->implode(' · '),
            ])->all());

            Payment::query()->create([
                'order_id' => $order->id,
                'customer_id' => $customer->id,
                'payment_method' => $data['payment_method'],
                'amount' => $grandTotal,
                'status' => Payment::STATUS_PENDING,
                'payment_date' => now()->toDateString(),
            ]);

            $groupOrder->update([
                'status' => GroupOrder::STATUS_SUBMITTED,
                'submitted_order_id' => $order->id,
            ]);

            return $order;
        });

        $this->emailFamilyReceipt($order, $groupOrder);

        return redirect()
            ->route('order.show', $order->order_number)
            ->with('success', 'Family order placed successfully. A receipt was emailed to the group.');
    }

    private function openGroupOrder(string $token): GroupOrder
    {
        $groupOrder = GroupOrder::query()->where('token', $token)->firstOrFail();

        abort_unless($groupOrder->isOpen(), 403, 'This family order is no longer open.');

        return $groupOrder;
    }

    private function unitPrice(MenuItem $menu): float
    {
        if ($menu->discount_price !== null && (float) $menu->discount_price < (float) $menu->price) {
            return (float) $menu->discount_price;
        }

        return (float) $menu->price;
    }

    private function emailFamilyReceipt(Order $order, GroupOrder $groupOrder): void
    {
        $recipients = collect([$groupOrder->host_email])
            ->merge($groupOrder->invites()->pluck('email'))
            ->filter()
            ->map(fn (string $email) => strtolower(trim($email)))
            ->unique()
            ->values();

        if ($recipients->isEmpty()) {
            return;
        }

        try {
            foreach ($recipients as $email) {
                Mail::to($email)->send(new OrderReceiptMail($order, 'Your family and friends order is confirmed.'));
            }

            OrderEmailShare::query()->create([
                'order_id' => $order->id,
                'sent_by' => null,
                'recipients' => $recipients->all(),
                'message' => 'Family and friends order receipt.',
            ]);
        } catch (\Throwable $exception) {
            Log::warning('Family order receipt email failed.', [
                'order_id' => $order->id,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
