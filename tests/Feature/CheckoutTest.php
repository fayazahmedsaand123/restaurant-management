<?php

namespace Tests\Feature;

use App\Mail\OrderReceiptMail;
use App\Models\MenuItem;
use App\Models\Order;
use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    private function burger(): MenuItem
    {
        return MenuItem::query()->where('slug', 'signature-double-burger')->firstOrFail();
    }

    public function test_cart_and_checkout_pages_render(): void
    {
        $this->get('/cart')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Public/Cart')
            ->where('currencySymbol', 'Rs')
            ->where('taxRate', 5)
        );

        $this->get('/checkout')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Public/Checkout')
            ->where('deliveryCharge', 150)
        );
    }

    public function test_guest_can_place_a_takeaway_order_with_server_side_totals(): void
    {
        $burger = $this->burger();

        $response = $this->post('/checkout', [
            'order_type' => 'takeaway',
            'name' => 'Ali Khan',
            'email' => 'ali@example.com',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [
                ['id' => $burger->id, 'quantity' => 2, 'price' => 1],
            ],
        ]);

        $order = Order::query()->firstOrFail();

        $response->assertRedirect(route('order.show', $order->order_number));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'order_type' => 'takeaway',
            'status' => Order::STATUS_PENDING,
            'subtotal' => 2998,
            'tax' => 149.9,
            'delivery_charge' => 0,
            'grand_total' => 3147.9,
        ]);

        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'menu_item_id' => $burger->id,
            'item_name' => 'Signature Double Burger',
            'unit_price' => 1499,
            'quantity' => 2,
            'subtotal' => 2998,
        ]);

        $this->assertDatabaseHas('customers', ['email' => 'ali@example.com']);
        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'payment_method' => 'cash',
            'status' => 'pending',
        ]);
    }

    public function test_receipt_is_emailed_when_customer_provides_an_email(): void
    {
        Mail::fake();

        $burger = $this->burger();

        $this->post('/checkout', [
            'order_type' => 'takeaway',
            'name' => 'Ali Khan',
            'email' => 'ali@example.com',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ])->assertRedirect();

        Mail::assertSent(OrderReceiptMail::class, fn (OrderReceiptMail $mail) => $mail->hasTo('ali@example.com'));
    }

    public function test_delivery_orders_require_an_address_and_add_delivery_charge(): void
    {
        $burger = $this->burger();

        $this->post('/checkout', [
            'order_type' => 'delivery',
            'name' => 'Ali Khan',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ])->assertSessionHasErrors('address');

        $this->post('/checkout', [
            'order_type' => 'delivery',
            'name' => 'Ali Khan',
            'phone' => '+92 300 1112223',
            'address' => '12 Mall Road, Lahore',
            'payment_method' => 'card',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ])->assertRedirect();

        $order = Order::query()->firstOrFail();
        $this->assertSame('150.00', $order->delivery_charge);
        $this->assertSame('1723.95', $order->grand_total);
    }

    public function test_unavailable_items_cannot_be_ordered(): void
    {
        $burger = $this->burger();
        $burger->update(['is_available' => false]);

        $this->post('/checkout', [
            'order_type' => 'takeaway',
            'name' => 'Ali Khan',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ])->assertSessionHasErrors('items');

        $this->assertDatabaseCount('orders', 0);
    }

    public function test_checkout_requires_customer_details(): void
    {
        $burger = $this->burger();

        $this->post('/checkout', [
            'order_type' => 'takeaway',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ])->assertSessionHasErrors(['name', 'phone', 'payment_method']);
    }

    public function test_order_confirmation_page_shows_order(): void
    {
        $burger = $this->burger();

        $this->post('/checkout', [
            'order_type' => 'takeaway',
            'name' => 'Ali Khan',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ]);

        $order = Order::query()->firstOrFail();

        $this->get(route('order.show', $order->order_number))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/OrderConfirmation')
                ->where('order.order_number', $order->order_number)
                ->has('order.items', 1)
                ->where('order.customer.name', 'Ali Khan')
            );
    }

    public function test_unknown_order_number_returns_not_found(): void
    {
        $this->get('/order/ORD-00000000-XXXX')->assertNotFound();
    }
}
