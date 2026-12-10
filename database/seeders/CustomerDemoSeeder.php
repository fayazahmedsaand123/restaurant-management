<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;

class CustomerDemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->where('email', 'admin@restaurant.test')->first();

        $customers = [
            ['Ayesha Khan', 'ayesha.khan@example.com', '+92 300 1110001', 'House 12, Gulberg, Lahore'],
            ['Daniel Foster', 'daniel.foster@example.com', '+92 321 1110002', 'Apartment 4B, Clifton, Karachi'],
            ['Bilal Ahmed', 'bilal.ahmed@example.com', '+92 333 1110003', 'Street 7, F-7, Islamabad'],
            ['Maria Santos', 'maria.santos@example.com', '+92 345 1110004', 'Model Town, Lahore'],
            ['Hamza Sheikh', 'hamza.sheikh@example.com', '+92 301 1110005', 'DHA Phase 5, Karachi'],
        ];

        $created = [];

        foreach ($customers as [$name, $email, $phone, $address]) {
            $created[] = Customer::query()->updateOrCreate(
                ['email' => $email],
                ['name' => $name, 'phone' => $phone, 'address' => $address, 'is_active' => true],
            );
        }

        $menuItems = MenuItem::query()->where('is_active', true)->orderBy('id')->take(6)->get();

        if ($menuItems->isNotEmpty()) {
            $types = [Order::TYPE_DINE_IN, Order::TYPE_TAKEAWAY, Order::TYPE_DELIVERY];

            foreach ($created as $index => $customer) {
                $orderCount = ($index % 3) + 1;

                for ($n = 1; $n <= $orderCount; $n++) {
                    $orderNumber = 'ORD-DEMO-'.($index + 1).str_pad((string) $n, 2, '0', STR_PAD_LEFT);

                    if (Order::withTrashed()->where('order_number', $orderNumber)->exists()) {
                        continue;
                    }

                    $picked = $menuItems->slice(($index + $n) % max(1, $menuItems->count() - 1), 2);
                    if ($picked->isEmpty()) {
                        $picked = $menuItems->take(2);
                    }

                    $lines = $picked->map(function (MenuItem $item) use ($n) {
                        $quantity = ($n % 2) + 1;
                        $price = (float) ($item->discount_price ?: $item->price);

                        return [
                            'menu_item_id' => $item->id,
                            'item_name' => $item->name,
                            'unit_price' => $price,
                            'quantity' => $quantity,
                            'subtotal' => round($price * $quantity, 2),
                        ];
                    });

                    $subtotal = round((float) $lines->sum('subtotal'), 2);
                    $tax = round($subtotal * 0.05, 2);
                    $type = $types[$n % 3];
                    $delivery = $type === Order::TYPE_DELIVERY ? 150 : 0;
                    $orderDate = now()->subDays(($index * 3) + $n)->setTime(12 + $n, 30);

                    $order = Order::query()->create([
                        'order_number' => $orderNumber,
                        'customer_id' => $customer->id,
                        'order_type' => $type,
                        'status' => Order::STATUS_COMPLETED,
                        'subtotal' => $subtotal,
                        'discount' => 0,
                        'tax' => $tax,
                        'delivery_charge' => $delivery,
                        'grand_total' => round($subtotal + $tax + $delivery, 2),
                        'payment_status' => Order::PAYMENT_PAID,
                        'order_date' => $orderDate,
                        'created_by' => $admin?->id,
                    ]);

                    $order->items()->createMany($lines->all());

                    Payment::query()->create([
                        'order_id' => $order->id,
                        'customer_id' => $customer->id,
                        'payment_method' => $n % 2 === 0 ? 'card' : 'cash',
                        'amount' => $order->grand_total,
                        'status' => Payment::STATUS_COMPLETED,
                        'payment_date' => $orderDate->toDateString(),
                        'created_by' => $admin?->id,
                    ]);
                }
            }
        }

        $reviews = [
            ['Sana Malik', 4, 'Warm service and a lovely ambience. The pasta was a highlight of our evening.', Review::STATUS_PENDING],
            ['Omar Farooq', 5, 'Easily the best steak I have had in the city. Will be back with friends soon.', Review::STATUS_PENDING],
            ['Nida Hasan', 3, 'Food was good but the wait was longer than expected on a Friday night.', Review::STATUS_PENDING],
            ['Tariq Javed', 5, 'Every dish we tried was fresh and beautifully presented. Highly recommend.', Review::STATUS_APPROVED],
        ];

        foreach ($reviews as [$name, $rating, $text, $status]) {
            Review::query()->updateOrCreate(
                ['customer_name' => $name, 'review' => $text],
                ['rating' => $rating, 'status' => $status],
            );
        }
    }
}
