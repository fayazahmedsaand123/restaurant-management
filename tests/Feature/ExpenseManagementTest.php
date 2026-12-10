<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExpenseManagementTest extends TestCase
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

    private function makeExpense(array $attributes = []): Expense
    {
        static $counter = 0;
        $counter++;

        return Expense::query()->create(array_merge([
            'title' => 'Expense '.$counter,
            'amount' => 100,
            'payment_method' => 'cash',
            'expense_date' => now()->toDateString(),
            'created_by' => $this->admin()->id,
        ], $attributes));
    }

    public function test_admin_can_view_expenses_with_stats_and_filters(): void
    {
        $category = ExpenseCategory::query()->create(['name' => 'Utilities']);

        $this->makeExpense(['title' => 'Electricity', 'amount' => 100, 'expense_category_id' => $category->id]);
        $this->makeExpense(['title' => 'Internet', 'amount' => 200, 'payment_method' => 'card', 'expense_category_id' => $category->id]);
        $this->makeExpense(['title' => 'Last month', 'amount' => 50, 'expense_date' => now()->subMonth()->toDateString()]);

        $this->actingAs($this->admin())
            ->get('/admin/expenses')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Finance/Expenses/Index')
                ->has('expenses.data', 3)
                ->has('monthly', 6)
                ->where('stats.total_amount', 350)
                ->where('stats.this_month', 300)
                ->where('stats.count', 3)
                ->has('byCategory', 2)
            );

        $this->actingAs($this->admin())
            ->get('/admin/expenses?search=Electricity')
            ->assertInertia(fn (Assert $page) => $page->has('expenses.data', 1));

        $this->actingAs($this->admin())
            ->get('/admin/expenses?method=card')
            ->assertInertia(fn (Assert $page) => $page
                ->has('expenses.data', 1)
                ->where('expenses.data.0.title', 'Internet')
            );

        $this->actingAs($this->admin())
            ->get('/admin/expenses?category='.$category->id)
            ->assertInertia(fn (Assert $page) => $page->has('expenses.data', 2));
    }

    public function test_admin_can_record_an_expense_with_a_receipt(): void
    {
        $category = ExpenseCategory::query()->create(['name' => 'Supplies']);

        $this->actingAs($this->admin())
            ->post('/admin/expenses', [
                'expense_category_id' => $category->id,
                'title' => 'Paper towels',
                'amount' => 250,
                'payment_method' => 'cash',
                'expense_date' => now()->toDateString(),
                'description' => 'Bulk purchase',
                'attachment' => UploadedFile::fake()->image('receipt.jpg'),
            ])
            ->assertRedirect(route('admin.expenses.index'));

        $expense = Expense::query()->where('title', 'Paper towels')->firstOrFail();

        $this->assertSame(250.0, (float) $expense->amount);
        $this->assertNotNull($expense->attachment);
        $this->assertStringStartsWith('assets/images/expenses/', $expense->attachment);
        $this->assertFileExists(public_path($expense->attachment));

        @unlink(public_path($expense->attachment));
    }

    public function test_admin_can_update_and_delete_an_expense(): void
    {
        $expense = $this->makeExpense(['title' => 'Old title', 'amount' => 80]);

        $this->actingAs($this->admin())
            ->post(route('admin.expenses.update', $expense), [
                'title' => 'New title',
                'amount' => 120,
                'payment_method' => 'online',
                'expense_date' => now()->toDateString(),
            ])
            ->assertRedirect(route('admin.expenses.index'));

        $expense->refresh();
        $this->assertSame('New title', $expense->title);
        $this->assertSame(120.0, (float) $expense->amount);

        $this->actingAs($this->admin())
            ->delete(route('admin.expenses.destroy', $expense))
            ->assertRedirect(route('admin.expenses.index'));

        $this->assertSoftDeleted($expense);
    }

    public function test_expense_categories_can_be_managed_and_guarded(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/expense-categories', [
            'name' => 'Cleaning Crew',
        ])->assertSessionHas('success');

        $category = ExpenseCategory::query()->where('name', 'Cleaning Crew')->firstOrFail();

        $this->actingAs($admin)->post(route('admin.expense-categories.update', $category), [
            'name' => 'Repairs',
        ])->assertSessionHas('success');
        $this->assertSame('Repairs', $category->refresh()->name);

        $this->makeExpense(['expense_category_id' => $category->id]);

        $this->actingAs($admin)
            ->delete(route('admin.expense-categories.destroy', $category))
            ->assertSessionHas('error');
        $this->assertDatabaseHas('expense_categories', ['id' => $category->id]);

        $unused = ExpenseCategory::query()->create(['name' => 'Unused']);

        $this->actingAs($admin)
            ->delete(route('admin.expense-categories.destroy', $unused))
            ->assertSessionHas('success');
        $this->assertDatabaseMissing('expense_categories', ['id' => $unused->id]);
    }

    public function test_expense_permissions_are_enforced(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();
        $manager = User::query()->where('email', 'manager@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/expenses')->assertForbidden();
        $this->actingAs($chef)->get('/admin/expenses/create')->assertForbidden();

        $this->actingAs($manager)->get('/admin/expenses')->assertOk();
        $this->actingAs($manager)->get('/admin/expenses/create')->assertOk();
    }
}
