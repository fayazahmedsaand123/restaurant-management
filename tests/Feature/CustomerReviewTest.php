<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\Order;
use App\Models\Review;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CustomerReviewTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(LookupSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    private function admin(): User
    {
        return User::query()->where('email', 'admin@restaurant.test')->firstOrFail();
    }

    private function makeCustomer(array $attributes = []): Customer
    {
        static $counter = 0;
        $counter++;

        return Customer::query()->create(array_merge([
            'name' => 'Customer '.$counter,
            'email' => 'customer'.$counter.'@example.com',
            'phone' => '+92 300 00000'.$counter,
            'is_active' => true,
        ], $attributes));
    }

    private function makeOrder(Customer $customer, array $attributes = []): Order
    {
        static $counter = 0;
        $counter++;

        return Order::query()->create(array_merge([
            'order_number' => 'ORD-TEST-'.$counter,
            'customer_id' => $customer->id,
            'order_type' => Order::TYPE_DINE_IN,
            'status' => Order::STATUS_COMPLETED,
            'subtotal' => 1000,
            'discount' => 0,
            'tax' => 0,
            'delivery_charge' => 0,
            'grand_total' => 1000,
            'payment_status' => Order::PAYMENT_PAID,
            'order_date' => now(),
            'created_by' => $this->admin()->id,
        ], $attributes));
    }

    private function makeReview(array $attributes = []): Review
    {
        static $counter = 0;
        $counter++;

        return Review::query()->create(array_merge([
            'customer_name' => 'Guest '.$counter,
            'rating' => 5,
            'review' => 'Great food and service.',
            'status' => Review::STATUS_PENDING,
        ], $attributes));
    }

    public function test_admin_can_view_and_filter_customers_with_stats(): void
    {
        $first = $this->makeCustomer(['name' => 'Ayesha Khan', 'email' => 'ayesha@example.com']);
        $second = $this->makeCustomer(['name' => 'Bilal Ahmed', 'email' => 'bilal@example.com', 'is_active' => false]);

        $this->makeOrder($first, ['grand_total' => 1000]);
        $this->makeOrder($first, ['grand_total' => 500, 'status' => Order::STATUS_CANCELLED]);
        $this->makeOrder($second, ['grand_total' => 300]);

        $this->actingAs($this->admin())
            ->get('/admin/customers')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Customers/Index')
                ->has('customers.data', 2)
                ->where('stats.total', 2)
                ->where('stats.active', 1)
                ->where('stats.lifetime_value', 1300)
            );

        $this->actingAs($this->admin())
            ->get('/admin/customers?search=ayesha')
            ->assertInertia(fn (Assert $page) => $page->has('customers.data', 1));

        $this->actingAs($this->admin())
            ->get('/admin/customers?sort=spend')
            ->assertInertia(fn (Assert $page) => $page
                ->where('customers.data.0.name', 'Ayesha Khan')
                ->where('customers.data.0.total_spent', 1000)
            );

        $this->actingAs($this->admin())
            ->get('/admin/customers?status=inactive')
            ->assertInertia(fn (Assert $page) => $page
                ->has('customers.data', 1)
                ->where('customers.data.0.name', 'Bilal Ahmed')
            );
    }

    public function test_admin_can_create_update_and_delete_a_customer(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/customers', [
            'name' => 'New Guest',
            'email' => 'new.guest@example.com',
            'phone' => '1234567',
            'is_active' => true,
        ])->assertSessionHas('success');

        $customer = Customer::query()->where('email', 'new.guest@example.com')->firstOrFail();

        $this->actingAs($admin)->post(route('admin.customers.update', $customer), [
            'name' => 'Renamed Guest',
            'email' => 'new.guest@example.com',
            'is_active' => false,
        ])->assertSessionHas('success');

        $customer->refresh();
        $this->assertSame('Renamed Guest', $customer->name);
        $this->assertFalse($customer->is_active);

        $this->actingAs($admin)
            ->delete(route('admin.customers.destroy', $customer))
            ->assertRedirect(route('admin.customers.index'));
        $this->assertSoftDeleted($customer);
    }

    public function test_customer_profile_shows_order_history_and_stats(): void
    {
        $customer = $this->makeCustomer();
        $this->makeOrder($customer, ['grand_total' => 1200]);
        $this->makeOrder($customer, ['grand_total' => 800]);

        $this->actingAs($this->admin())
            ->get(route('admin.customers.show', $customer))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Customers/Show')
                ->where('stats.orders', 2)
                ->where('stats.total_spent', 2000)
                ->where('stats.avg_order', 1000)
                ->has('orders', 2)
            );
    }

    public function test_admin_can_view_and_filter_reviews(): void
    {
        $this->makeReview(['status' => Review::STATUS_PENDING, 'rating' => 4]);
        $this->makeReview(['status' => Review::STATUS_APPROVED, 'rating' => 5, 'customer_name' => 'Happy Guest']);
        $this->makeReview(['status' => Review::STATUS_REJECTED, 'rating' => 1]);

        $this->actingAs($this->admin())
            ->get('/admin/reviews')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Reviews/Index')
                ->has('reviews.data', 3)
                ->where('stats.total', 3)
                ->where('stats.pending', 1)
                ->where('stats.approved', 1)
                ->where('stats.rejected', 1)
                ->where('stats.avg_rating', 3.3)
            );

        $this->actingAs($this->admin())
            ->get('/admin/reviews?status=approved')
            ->assertInertia(fn (Assert $page) => $page
                ->has('reviews.data', 1)
                ->where('reviews.data.0.customer_name', 'Happy Guest')
            );

        $this->actingAs($this->admin())
            ->get('/admin/reviews?search=Happy')
            ->assertInertia(fn (Assert $page) => $page->has('reviews.data', 1));
    }

    public function test_admin_can_moderate_and_delete_reviews(): void
    {
        $review = $this->makeReview();

        $this->actingAs($this->admin())
            ->patch(route('admin.reviews.status', $review), ['status' => 'approved'])
            ->assertSessionHas('success');
        $this->assertSame(Review::STATUS_APPROVED, $review->refresh()->status);

        $this->actingAs($this->admin())
            ->patch(route('admin.reviews.status', $review), ['status' => 'invalid'])
            ->assertSessionHasErrors('status');

        $this->actingAs($this->admin())
            ->delete(route('admin.reviews.destroy', $review))
            ->assertSessionHas('success');
        $this->assertSoftDeleted($review);
    }

    public function test_customer_and_review_permissions_are_enforced(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();
        $cashier = User::query()->where('email', 'cashier@restaurant.test')->firstOrFail();
        $manager = User::query()->where('email', 'manager@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/customers')->assertForbidden();
        $this->actingAs($chef)->get('/admin/reviews')->assertForbidden();

        $this->actingAs($cashier)->get('/admin/customers')->assertOk();
        $this->actingAs($cashier)->get('/admin/reviews')->assertForbidden();

        $this->actingAs($manager)->get('/admin/reviews')->assertOk();
    }
}
