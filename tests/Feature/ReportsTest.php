<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportsTest extends TestCase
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

    private function makeOrder(array $attributes = []): Order
    {
        static $counter = 0;
        $counter++;

        return Order::query()->create(array_merge([
            'order_number' => 'ORD-TEST-'.$counter,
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

    private function makeExpense(array $attributes = []): Expense
    {
        return Expense::query()->create(array_merge([
            'title' => 'Report expense',
            'amount' => 100,
            'payment_method' => 'cash',
            'expense_date' => now()->toDateString(),
            'created_by' => $this->admin()->id,
        ], $attributes));
    }

    public function test_report_aggregates_revenue_expenses_and_breakdowns(): void
    {
        $from = now()->subDays(6)->toDateString();
        $to = now()->toDateString();

        $utilities = ExpenseCategory::query()->where('name', 'Utilities')->firstOrFail();

        $order = $this->makeOrder(['grand_total' => 1000, 'subtotal' => 1000]);
        $order->items()->create([
            'item_name' => 'Steak',
            'unit_price' => 500,
            'quantity' => 2,
            'subtotal' => 1000,
        ]);

        $cancelled = $this->makeOrder([
            'status' => Order::STATUS_CANCELLED,
            'grand_total' => 500,
        ]);
        $cancelled->items()->create([
            'item_name' => 'Cancelled Dish',
            'unit_price' => 500,
            'quantity' => 1,
            'subtotal' => 500,
        ]);

        $this->makeOrder([
            'grand_total' => 800,
            'subtotal' => 800,
            'order_date' => now()->subDays(10),
        ]);

        $this->makeExpense(['amount' => 300, 'expense_category_id' => $utilities->id]);
        $this->makeExpense(['amount' => 100, 'expense_date' => now()->subDays(10)->toDateString()]);

        Payment::query()->create([
            'order_id' => $order->id,
            'payment_method' => 'cash',
            'amount' => 1000,
            'status' => Payment::STATUS_COMPLETED,
            'payment_date' => now()->toDateString(),
            'created_by' => $this->admin()->id,
        ]);

        $this->actingAs($this->admin())
            ->get("/admin/reports?from={$from}&to={$to}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Reports/Index')
                ->where('filters.from', $from)
                ->where('filters.to', $to)
                ->where('stats.revenue', 1000)
                ->where('stats.orders', 1)
                ->where('stats.expenses', 300)
                ->where('stats.profit', 700)
                ->where('stats.margin', 70)
                ->where('stats.best_day_revenue', 1000)
                ->has('salesChart', 7)
                ->has('topItems', 1)
                ->where('topItems.0.name', 'Steak')
                ->where('topItems.0.quantity', 2)
                ->where('orderTypes.0.type', 'dine_in')
                ->where('paymentStatuses.0.status', 'paid')
                ->where('expenseBreakdown.0.name', 'Utilities')
                ->where('expenseBreakdown.0.amount', 300)
                ->where('paymentMethods.0.method', 'cash')
                ->where('paymentMethods.0.amount', 1000)
            );
    }

    public function test_report_respects_the_selected_date_range(): void
    {
        $this->makeOrder(['grand_total' => 800, 'order_date' => now()->subDays(10)]);
        $this->makeOrder(['grand_total' => 1000, 'order_date' => now()]);
        $this->makeExpense(['amount' => 100, 'expense_date' => now()->subDays(10)->toDateString()]);

        $from = now()->subDays(10)->toDateString();
        $to = now()->subDays(9)->toDateString();

        $this->actingAs($this->admin())
            ->get("/admin/reports?from={$from}&to={$to}")
            ->assertInertia(fn (Assert $page) => $page
                ->where('stats.revenue', 800)
                ->where('stats.orders', 1)
                ->where('stats.expenses', 100)
                ->has('salesChart', 2)
            );
    }

    public function test_report_permissions_are_enforced(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();
        $manager = User::query()->where('email', 'manager@restaurant.test')->firstOrFail();
        $inventory = User::query()->where('email', 'inventory@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/reports')->assertForbidden();
        $this->actingAs($manager)->get('/admin/reports')->assertOk();
        $this->actingAs($inventory)->get('/admin/reports')->assertOk();
    }
}
