<?php

namespace Tests\Feature;

use App\Models\MenuItem;
use App\Models\Order;
use App\Models\User;
use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RolePermissionSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    private function user(string $email): User
    {
        return User::query()->where('email', $email)->firstOrFail();
    }

    private function placeOrder(): Order
    {
        $burger = MenuItem::query()->where('slug', 'signature-double-burger')->firstOrFail();

        $this->post('/checkout', [
            'order_type' => 'takeaway',
            'name' => 'Ali Khan',
            'phone' => '+92 300 1112223',
            'payment_method' => 'cash',
            'items' => [['id' => $burger->id, 'quantity' => 1]],
        ]);

        return Order::query()->firstOrFail();
    }

    public function test_guests_are_redirected_from_the_dashboard(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_admin_can_view_the_dashboard_with_live_stats(): void
    {
        $this->placeOrder();

        $this->actingAs($this->user('admin@restaurant.test'))
            ->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard/Index')
                ->where('stats.today_orders', 1)
                ->where('stats.total_customers', 1)
                ->has('recentOrders', 1)
                ->has('salesChart', 7)
                ->has('topItems')
            );
    }

    public function test_admin_can_browse_and_filter_orders(): void
    {
        $order = $this->placeOrder();
        $admin = $this->user('admin@restaurant.test');

        $this->actingAs($admin)
            ->get('/admin/orders')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Index')
                ->has('orders.data', 1)
                ->where('orders.data.0.order_number', $order->order_number)
            );

        $this->actingAs($admin)
            ->get('/admin/orders?status=pending')
            ->assertInertia(fn (Assert $page) => $page->has('orders.data', 1));

        $this->actingAs($admin)
            ->get('/admin/orders?status=completed')
            ->assertInertia(fn (Assert $page) => $page->has('orders.data', 0));

        $this->actingAs($admin)
            ->get('/admin/orders?search=Ali')
            ->assertInertia(fn (Assert $page) => $page->has('orders.data', 1));
    }

    public function test_admin_can_view_an_order(): void
    {
        $order = $this->placeOrder();

        $this->actingAs($this->user('admin@restaurant.test'))
            ->get(route('admin.orders.show', $order))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Show')
                ->where('order.order_number', $order->order_number)
                ->has('order.items', 1)
                ->has('order.payments', 1)
            );
    }

    public function test_admin_can_update_order_status_and_payment(): void
    {
        $order = $this->placeOrder();
        $admin = $this->user('admin@restaurant.test');

        $this->actingAs($admin)
            ->patch(route('admin.orders.status', $order), ['status' => 'confirmed'])
            ->assertRedirect();

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'confirmed']);

        $this->actingAs($admin)
            ->patch(route('admin.orders.payment', $order), ['payment_status' => 'paid'])
            ->assertRedirect();

        $this->assertDatabaseHas('orders', ['id' => $order->id, 'payment_status' => 'paid']);
        $this->assertDatabaseHas('payments', ['order_id' => $order->id, 'status' => 'completed']);
    }

    public function test_invalid_status_is_rejected(): void
    {
        $order = $this->placeOrder();

        $this->actingAs($this->user('admin@restaurant.test'))
            ->patch(route('admin.orders.status', $order), ['status' => 'teleported'])
            ->assertSessionHasErrors('status');
    }

    public function test_user_without_permissions_is_forbidden(): void
    {
        $order = $this->placeOrder();

        $this->actingAs($this->user('inventory@restaurant.test'))
            ->get('/admin/orders')
            ->assertForbidden();

        $this->actingAs($this->user('chef@restaurant.test'))
            ->patch(route('admin.orders.status', $order), ['status' => 'confirmed'])
            ->assertForbidden();
    }
}
