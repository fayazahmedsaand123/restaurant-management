<?php

namespace Tests\Feature;

use App\Models\Ingredient;
use App\Models\Purchase;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProcurementTest extends TestCase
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

    private function makeSupplier(array $attributes = []): Supplier
    {
        static $counter = 0;
        $counter++;

        return Supplier::query()->create(array_merge([
            'name' => 'Supplier '.$counter,
            'is_active' => true,
        ], $attributes));
    }

    private function makeIngredient(array $attributes = []): Ingredient
    {
        static $counter = 0;
        $counter++;

        return Ingredient::query()->create(array_merge([
            'name' => 'Ingredient '.$counter,
            'sku' => 'PRC-'.$counter,
            'current_quantity' => 10,
            'minimum_stock' => 2,
            'purchase_price' => 100,
            'is_active' => true,
        ], $attributes));
    }

    private function makePurchase(Supplier $supplier, array $lines, array $overrides = []): Purchase
    {
        $subtotal = collect($lines)->sum(fn ($line) => $line['quantity'] * $line['unit_cost']);

        $purchase = Purchase::query()->create(array_merge([
            'purchase_number' => 'PO-TEST-'.uniqid(),
            'supplier_id' => $supplier->id,
            'purchase_date' => now()->toDateString(),
            'subtotal' => $subtotal,
            'tax' => 0,
            'discount' => 0,
            'total' => $subtotal,
            'paid_amount' => 0,
            'payment_status' => 'unpaid',
            'status' => Purchase::STATUS_PENDING,
        ], $overrides));

        foreach ($lines as $line) {
            $purchase->items()->create([
                'ingredient_id' => $line['ingredient_id'],
                'quantity' => $line['quantity'],
                'unit_cost' => $line['unit_cost'],
                'subtotal' => $line['quantity'] * $line['unit_cost'],
            ]);
        }

        return $purchase;
    }

    public function test_admin_can_view_and_filter_suppliers(): void
    {
        $this->makeSupplier(['name' => 'Active Co']);
        $this->makeSupplier(['name' => 'Dormant Co', 'is_active' => false]);

        $this->actingAs($this->admin())
            ->get('/admin/suppliers')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Procurement/Suppliers/Index')
                ->has('suppliers.data', 2)
                ->where('stats.total', 2)
                ->where('stats.active', 1)
                ->where('stats.inactive', 1)
            );

        $this->actingAs($this->admin())
            ->get('/admin/suppliers?active=inactive')
            ->assertInertia(fn (Assert $page) => $page
                ->has('suppliers.data', 1)
                ->where('suppliers.data.0.name', 'Dormant Co')
            );
    }

    public function test_admin_can_create_update_and_delete_a_supplier(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/suppliers', [
            'name' => 'Prime Produce',
            'contact_person' => 'Ali',
            'email' => 'ali@prime.test',
            'phone' => '12345',
            'is_active' => true,
        ])->assertSessionHas('success');

        $supplier = Supplier::query()->where('name', 'Prime Produce')->firstOrFail();

        $this->actingAs($admin)->post(route('admin.suppliers.update', $supplier), [
            'name' => 'Prime Produce Ltd',
            'is_active' => false,
        ])->assertSessionHas('success');

        $supplier->refresh();
        $this->assertSame('Prime Produce Ltd', $supplier->name);
        $this->assertFalse($supplier->is_active);

        $this->actingAs($admin)
            ->delete(route('admin.suppliers.destroy', $supplier))
            ->assertSessionHas('success');

        $this->assertSoftDeleted($supplier);
    }

    public function test_supplier_with_purchase_orders_cannot_be_deleted(): void
    {
        $supplier = $this->makeSupplier();
        $ingredient = $this->makeIngredient();
        $this->makePurchase($supplier, [['ingredient_id' => $ingredient->id, 'quantity' => 1, 'unit_cost' => 10]]);

        $this->actingAs($this->admin())
            ->delete(route('admin.suppliers.destroy', $supplier))
            ->assertSessionHas('error');

        $this->assertNotSoftDeleted($supplier);
    }

    public function test_admin_can_create_purchase_order_with_computed_totals(): void
    {
        $supplier = $this->makeSupplier();
        $first = $this->makeIngredient(['current_quantity' => 4]);
        $second = $this->makeIngredient();

        $this->actingAs($this->admin())
            ->post('/admin/purchases', [
                'supplier_id' => $supplier->id,
                'purchase_date' => now()->toDateString(),
                'tax' => 50,
                'discount' => 20,
                'notes' => 'Weekly restock',
                'items' => [
                    ['ingredient_id' => $first->id, 'quantity' => 2, 'unit_cost' => 100],
                    ['ingredient_id' => $second->id, 'quantity' => 3, 'unit_cost' => 50],
                ],
            ])
            ->assertRedirect();

        $purchase = Purchase::query()->latest('id')->firstOrFail();
        $this->assertSame(350.0, (float) $purchase->subtotal);
        $this->assertSame(380.0, (float) $purchase->total);
        $this->assertSame(Purchase::STATUS_PENDING, $purchase->status);
        $this->assertSame('unpaid', $purchase->payment_status);
        $this->assertCount(2, $purchase->items);

        $this->assertSame(4.0, (float) $first->refresh()->current_quantity);

        $this->actingAs($this->admin())
            ->get(route('admin.purchases.show', $purchase))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Procurement/Purchases/Show')
                ->where('purchase.purchase_number', $purchase->purchase_number)
                ->has('purchase.items', 2)
            );
    }

    public function test_receiving_purchase_updates_stock_and_cannot_be_received_twice(): void
    {
        $supplier = $this->makeSupplier();
        $ingredient = $this->makeIngredient(['current_quantity' => 10, 'purchase_price' => 100]);

        $purchase = $this->makePurchase($supplier, [
            ['ingredient_id' => $ingredient->id, 'quantity' => 5, 'unit_cost' => 200],
        ]);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.receive', $purchase))
            ->assertSessionHas('success');

        $purchase->refresh();
        $ingredient->refresh();

        $this->assertSame(Purchase::STATUS_RECEIVED, $purchase->status);
        $this->assertNotNull($purchase->received_at);
        $this->assertSame(15.0, (float) $ingredient->current_quantity);
        $this->assertSame(200.0, (float) $ingredient->purchase_price);

        $this->assertDatabaseHas('stock_movements', [
            'ingredient_id' => $ingredient->id,
            'type' => StockMovement::TYPE_IN,
            'quantity' => 5,
            'reference_type' => Purchase::class,
            'reference_id' => $purchase->id,
        ]);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.receive', $purchase))
            ->assertSessionHas('error');

        $this->assertSame(15.0, (float) $ingredient->refresh()->current_quantity);
        $this->assertSame(1, StockMovement::query()->where('reference_id', $purchase->id)->count());
    }

    public function test_cancelled_purchase_cannot_be_received(): void
    {
        $supplier = $this->makeSupplier();
        $ingredient = $this->makeIngredient(['current_quantity' => 10]);
        $purchase = $this->makePurchase($supplier, [
            ['ingredient_id' => $ingredient->id, 'quantity' => 4, 'unit_cost' => 50],
        ]);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.cancel', $purchase))
            ->assertSessionHas('success');
        $this->assertSame(Purchase::STATUS_CANCELLED, $purchase->refresh()->status);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.receive', $purchase))
            ->assertSessionHas('error');

        $this->assertSame(10.0, (float) $ingredient->refresh()->current_quantity);
    }

    public function test_payment_status_is_derived_from_paid_amount(): void
    {
        $supplier = $this->makeSupplier();
        $ingredient = $this->makeIngredient();
        $purchase = $this->makePurchase($supplier, [
            ['ingredient_id' => $ingredient->id, 'quantity' => 2, 'unit_cost' => 100],
        ]);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.payment', $purchase), ['paid_amount' => 50])
            ->assertSessionHas('success');
        $this->assertSame('partial', $purchase->refresh()->payment_status);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.payment', $purchase), ['paid_amount' => 200])
            ->assertSessionHas('success');
        $this->assertSame('paid', $purchase->refresh()->payment_status);

        $this->actingAs($this->admin())
            ->post(route('admin.purchases.payment', $purchase), ['paid_amount' => 500])
            ->assertSessionHasErrors('paid_amount');
    }

    public function test_received_purchase_cannot_be_deleted_but_pending_can(): void
    {
        $supplier = $this->makeSupplier();
        $ingredient = $this->makeIngredient();

        $received = $this->makePurchase($supplier, [
            ['ingredient_id' => $ingredient->id, 'quantity' => 1, 'unit_cost' => 20],
        ], ['status' => Purchase::STATUS_RECEIVED, 'received_at' => now()]);

        $pending = $this->makePurchase($supplier, [
            ['ingredient_id' => $ingredient->id, 'quantity' => 1, 'unit_cost' => 20],
        ]);

        $this->actingAs($this->admin())
            ->delete(route('admin.purchases.destroy', $received))
            ->assertSessionHas('error');
        $this->assertNotSoftDeleted($received);

        $this->actingAs($this->admin())
            ->delete(route('admin.purchases.destroy', $pending))
            ->assertSessionHas('success');
        $this->assertSoftDeleted($pending);
    }

    public function test_procurement_permissions_are_enforced(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();
        $inventory = User::query()->where('email', 'inventory@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/suppliers')->assertForbidden();
        $this->actingAs($chef)->get('/admin/purchases')->assertForbidden();

        $this->actingAs($inventory)->get('/admin/suppliers')->assertOk();
        $this->actingAs($inventory)->get('/admin/purchases')->assertOk();
    }
}
