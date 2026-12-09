<?php

namespace Tests\Feature;

use App\Models\Ingredient;
use App\Models\StockMovement;
use App\Models\User;
use Database\Seeders\LookupSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InventoryManagementTest extends TestCase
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

    private function makeIngredient(array $attributes = []): Ingredient
    {
        static $counter = 0;
        $counter++;

        return Ingredient::query()->create(array_merge([
            'name' => 'Ingredient '.$counter,
            'sku' => 'ING-'.$counter,
            'current_quantity' => 10,
            'minimum_stock' => 2,
            'purchase_price' => 100,
            'is_active' => true,
        ], $attributes));
    }

    public function test_admin_can_view_and_filter_ingredients_with_stats(): void
    {
        $this->makeIngredient(['name' => 'Low Item', 'current_quantity' => 1, 'minimum_stock' => 5]);
        $this->makeIngredient(['name' => 'Out Item', 'current_quantity' => 0, 'minimum_stock' => 1]);
        $this->makeIngredient(['name' => 'Healthy Item', 'current_quantity' => 50, 'minimum_stock' => 5]);

        $this->actingAs($this->admin())
            ->get('/admin/inventory/ingredients')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Inventory/Ingredients/Index')
                ->has('ingredients.data', 3)
                ->where('stats.total', 3)
                ->where('stats.low_stock', 2)
                ->where('stats.out_of_stock', 1)
            );

        $this->actingAs($this->admin())
            ->get('/admin/inventory/ingredients?stock=out')
            ->assertInertia(fn (Assert $page) => $page
                ->has('ingredients.data', 1)
                ->where('ingredients.data.0.name', 'Out Item')
            );

        $this->actingAs($this->admin())
            ->get('/admin/inventory/ingredients?search=Healthy')
            ->assertInertia(fn (Assert $page) => $page->has('ingredients.data', 1));
    }

    public function test_admin_can_create_ingredient_with_opening_stock(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/inventory/ingredients', [
                'name' => 'Basmati Rice',
                'sku' => 'ING-RICE-01',
                'current_quantity' => 25,
                'minimum_stock' => 5,
                'purchase_price' => 320,
                'is_active' => true,
            ])
            ->assertRedirect(route('admin.inventory.ingredients.index'));

        $ingredient = Ingredient::query()->where('sku', 'ING-RICE-01')->firstOrFail();
        $this->assertSame(25.0, (float) $ingredient->current_quantity);

        $this->assertDatabaseHas('stock_movements', [
            'ingredient_id' => $ingredient->id,
            'type' => StockMovement::TYPE_ADJUSTMENT,
            'quantity' => 25,
            'created_by' => $this->admin()->id,
        ]);
    }

    public function test_updating_an_ingredient_does_not_change_its_stock(): void
    {
        $ingredient = $this->makeIngredient(['current_quantity' => 7]);

        $this->actingAs($this->admin())
            ->post(route('admin.inventory.ingredients.update', $ingredient), [
                'name' => 'Renamed Ingredient',
                'sku' => $ingredient->sku,
                'current_quantity' => 99,
                'minimum_stock' => 3,
                'purchase_price' => 150,
                'is_active' => true,
            ])
            ->assertRedirect();

        $ingredient->refresh();
        $this->assertSame('Renamed Ingredient', $ingredient->name);
        $this->assertSame(7.0, (float) $ingredient->current_quantity);
    }

    public function test_stock_in_increases_quantity_and_records_movement(): void
    {
        $ingredient = $this->makeIngredient(['current_quantity' => 5]);

        $this->actingAs($this->admin())
            ->post(route('admin.inventory.ingredients.stock', $ingredient), [
                'type' => 'in',
                'quantity' => 10,
                'unit_cost' => 120,
                'note' => 'Delivery from supplier',
            ])
            ->assertSessionHas('success');

        $this->assertSame(15.0, (float) $ingredient->refresh()->current_quantity);
        $this->assertDatabaseHas('stock_movements', [
            'ingredient_id' => $ingredient->id,
            'type' => 'in',
            'quantity' => 10,
        ]);
    }

    public function test_stock_out_cannot_exceed_available_quantity(): void
    {
        $ingredient = $this->makeIngredient(['current_quantity' => 3]);

        $this->actingAs($this->admin())
            ->post(route('admin.inventory.ingredients.stock', $ingredient), [
                'type' => 'out',
                'quantity' => 2,
            ])
            ->assertSessionHas('success');

        $this->assertSame(1.0, (float) $ingredient->refresh()->current_quantity);

        $this->actingAs($this->admin())
            ->post(route('admin.inventory.ingredients.stock', $ingredient), [
                'type' => 'out',
                'quantity' => 5,
            ])
            ->assertSessionHasErrors('quantity');

        $this->assertSame(1.0, (float) $ingredient->refresh()->current_quantity);
    }

    public function test_adjustment_sets_absolute_quantity_and_waste_reduces_stock(): void
    {
        $ingredient = $this->makeIngredient(['current_quantity' => 5]);

        $this->actingAs($this->admin())
            ->post(route('admin.inventory.ingredients.stock', $ingredient), [
                'type' => 'adjustment',
                'quantity' => 12,
                'note' => 'Stocktake',
            ])
            ->assertSessionHas('success');

        $this->assertSame(12.0, (float) $ingredient->refresh()->current_quantity);
        $this->assertDatabaseHas('stock_movements', [
            'ingredient_id' => $ingredient->id,
            'type' => 'adjustment',
            'quantity' => 7,
        ]);

        $this->actingAs($this->admin())
            ->post(route('admin.inventory.ingredients.stock', $ingredient), [
                'type' => 'waste',
                'quantity' => 2.5,
            ])
            ->assertSessionHas('success');

        $this->assertSame(9.5, (float) $ingredient->refresh()->current_quantity);
    }

    public function test_admin_can_delete_an_ingredient(): void
    {
        $ingredient = $this->makeIngredient();

        $this->actingAs($this->admin())
            ->delete(route('admin.inventory.ingredients.destroy', $ingredient))
            ->assertSessionHas('success');

        $this->assertSoftDeleted($ingredient);
    }

    public function test_admin_can_view_and_filter_stock_movements(): void
    {
        $ingredient = $this->makeIngredient();

        StockMovement::query()->create([
            'ingredient_id' => $ingredient->id,
            'type' => 'in',
            'quantity' => 10,
            'created_by' => $this->admin()->id,
        ]);
        StockMovement::query()->create([
            'ingredient_id' => $ingredient->id,
            'type' => 'out',
            'quantity' => -3,
            'created_by' => $this->admin()->id,
        ]);

        $this->actingAs($this->admin())
            ->get('/admin/inventory/movements')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Inventory/Movements/Index')
                ->has('movements.data', 2)
                ->where('stats.total', 2)
                ->where('stats.stock_in', 10)
            );

        $this->actingAs($this->admin())
            ->get('/admin/inventory/movements?type=out')
            ->assertInertia(fn (Assert $page) => $page->has('movements.data', 1));
    }

    public function test_chef_can_view_movements_but_cannot_manage_inventory(): void
    {
        $chef = User::query()->where('email', 'chef@restaurant.test')->firstOrFail();

        $this->actingAs($chef)->get('/admin/inventory/ingredients')->assertForbidden();
        $this->actingAs($chef)->get('/admin/inventory/movements')->assertOk();
    }
}
