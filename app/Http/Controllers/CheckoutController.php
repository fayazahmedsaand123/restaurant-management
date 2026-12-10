<?php

namespace App\Http\Controllers;

use App\Mail\OrderReceiptMail;
use App\Models\BusinessSetting;
use App\Models\Customer;
use App\Models\MenuItem;
use App\Models\Order;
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

class CheckoutController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Public/Checkout', [
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
            'taxRate' => (float) BusinessSetting::get('tax_rate', 0),
            'deliveryCharge' => (float) BusinessSetting::get('delivery_charge', 0),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'order_type' => ['required', 'in:dine_in,takeaway,delivery'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:500', 'required_if:order_type,delivery'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'payment_method' => ['required', 'in:cash,card'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.id' => ['required', 'integer', 'exists:menu_items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ]);

        $ids = collect($data['items'])->pluck('id')->unique()->values();
        $menuItems = MenuItem::query()
            ->available()
            ->whereIn('id', $ids)
            ->get()
            ->keyBy('id');

        if ($menuItems->count() !== $ids->count()) {
            throw ValidationException::withMessages([
                'items' => 'One or more items in your cart are no longer available.',
            ]);
        }

        $lineItems = collect($data['items'])->map(function (array $row) use ($menuItems) {
            $menu = $menuItems[$row['id']];
            $unit = $menu->discount_price !== null && (float) $menu->discount_price < (float) $menu->price
                ? (float) $menu->discount_price
                : (float) $menu->price;
            $quantity = (int) $row['quantity'];

            return [
                'menu_item_id' => $menu->id,
                'item_name' => $menu->name,
                'unit_price' => $unit,
                'quantity' => $quantity,
                'subtotal' => round($unit * $quantity, 2),
            ];
        });

        $subtotal = round($lineItems->sum('subtotal'), 2);
        $taxRate = (float) BusinessSetting::get('tax_rate', 0);
        $tax = round($subtotal * $taxRate / 100, 2);
        $delivery = $data['order_type'] === Order::TYPE_DELIVERY
            ? (float) BusinessSetting::get('delivery_charge', 0)
            : 0.0;
        $grandTotal = round($subtotal + $tax + $delivery, 2);

        $order = DB::transaction(function () use ($data, $lineItems, $subtotal, $tax, $delivery, $grandTotal) {
            $customer = Customer::query()
                ->when(! empty($data['email']), fn ($query) => $query->where('email', $data['email']))
                ->when(empty($data['email']), fn ($query) => $query->where('phone', $data['phone']))
                ->first();

            $customerData = [
                'name' => $data['name'],
                'phone' => $data['phone'],
                'address' => $data['address'] ?? null,
            ];

            if (! empty($data['email'])) {
                $customerData['email'] = $data['email'];
            }

            if ($customer) {
                $customer->update($customerData);
            } else {
                $customer = Customer::query()->create($customerData + ['is_active' => true]);
            }

            do {
                $orderNumber = 'ORD-'.now()->format('Ymd').'-'.Str::upper(Str::random(4));
            } while (Order::withTrashed()->where('order_number', $orderNumber)->exists());

            $order = Order::query()->create([
                'order_number' => $orderNumber,
                'customer_id' => $customer->id,
                'order_type' => $data['order_type'],
                'status' => Order::STATUS_PENDING,
                'subtotal' => $subtotal,
                'discount' => 0,
                'tax' => $tax,
                'delivery_charge' => $delivery,
                'grand_total' => $grandTotal,
                'payment_status' => Order::PAYMENT_UNPAID,
                'notes' => $data['notes'] ?? null,
                'order_date' => now(),
            ]);

            $order->items()->createMany($lineItems->all());

            Payment::query()->create([
                'order_id' => $order->id,
                'customer_id' => $customer->id,
                'payment_method' => $data['payment_method'],
                'amount' => $grandTotal,
                'status' => Payment::STATUS_PENDING,
                'payment_date' => now()->toDateString(),
            ]);

            return $order;
        });

        if (! empty($data['email'])) {
            try {
                $order->loadMissing(['items', 'customer']);
                Mail::to($order->customer->email)->send(new OrderReceiptMail($order));
            } catch (\Throwable $exception) {
                Log::warning('Order receipt email failed.', [
                    'order_id' => $order->id,
                    'error' => $exception->getMessage(),
                ]);
            }
        }

        return redirect()
            ->route('order.show', $order->order_number)
            ->with('success', 'Your order has been placed successfully.');
    }
}
