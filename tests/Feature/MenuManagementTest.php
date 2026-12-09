<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\MenuItem;
use App\Models\User;
use Database\Seeders\RestaurantDemoSeeder;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MenuManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RolePermissionSeeder::class);
        $this->seed(RestaurantDemoSeeder::class);
    }

    private function admin(): User
    {
        return User::query()->where('email', 'admin@restaurant.test')->firstOrFail();
    }

    public function test_admin_can_view_categories(): void
    {
        $this->actingAs($this->admin())
            ->get('/admin/categories')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Menu/Categories/Index')
                ->has('categories', 9)
            );
    }

    public function test_admin_can_create_and_update_a_category(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/categories', [
            'name' => 'Chef Specials',
            'description' => 'Limited-time plates',
            'sort_order' => 4,
            'is_active' => true,
        ])->assertRedirect();

        $category = Category::query()->where('slug', 'chef-specials')->firstOrFail();

        $this->actingAs($admin)->post(route('admin.categories.update', $category), [
            'name' => 'Chef Specials Deluxe',
            'sort_order' => 5,
            'is_active' => false,
        ])->assertRedirect();

        $category->refresh();

        $this->assertSame('Chef Specials Deluxe', $category->name);
        $this->assertSame('chef-specials-deluxe', $category->slug);
        $this->assertFalse($category->is_active);
    }

    public function test_category_with_dishes_cannot_be_deleted(): void
    {
        $category = Category::query()->where('slug', 'burgers')->firstOrFail();

        $this->actingAs($this->admin())
            ->delete(route('admin.categories.destroy', $category))
            ->assertSessionHas('error');

        $this->assertNotSoftDeleted($category);
    }

    public function test_empty_category_can_be_deleted(): void
    {
        $category = Category::query()->create([
            'name' => 'Empty Category',
            'slug' => 'empty-category',
            'is_active' => true,
        ]);

        $this->actingAs($this->admin())
            ->delete(route('admin.categories.destroy', $category))
            ->assertSessionHas('success');

        $this->assertSoftDeleted($category);
    }

    public function test_admin_can_view_and_filter_menu_items(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->get('/admin/menu-items')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Menu/Items/Index')
                ->where('items.total', 15)
                ->has('categories', 9)
            );

        $this->actingAs($admin)
            ->get('/admin/menu-items?search=steak')
            ->assertInertia(fn (Assert $page) => $page->where('items.total', 1));
    }

    public function test_admin_can_create_a_menu_item(): void
    {
        $category = Category::query()->where('slug', 'desserts')->firstOrFail();

        $this->actingAs($this->admin())->post('/admin/menu-items', [
            'category_id' => $category->id,
            'name' => 'Chocolate Lava Cake',
            'description' => 'Warm molten centre',
            'price' => 1200,
            'discount_price' => 999,
            'preparation_time' => 12,
            'sku' => 'DST-99',
            'is_active' => true,
            'is_available' => true,
            'is_featured' => true,
        ])->assertRedirect(route('admin.menu-items.index'));

        $item = MenuItem::query()->where('slug', 'chocolate-lava-cake')->firstOrFail();

        $this->assertSame('999.00', $item->discount_price);
        $this->assertTrue($item->is_featured);
        $this->assertSame($category->id, $item->category_id);
    }

    public function test_admin_can_upload_a_menu_item_image(): void
    {
        $category = Category::query()->where('slug', 'desserts')->firstOrFail();

        $this->actingAs($this->admin())->post('/admin/menu-items', [
            'category_id' => $category->id,
            'name' => 'Photo Dish',
            'price' => 500,
            'preparation_time' => 5,
            'is_active' => true,
            'is_available' => true,
            'image' => UploadedFile::fake()->image('photo-dish.jpg', 600, 400),
        ])->assertRedirect();

        $item = MenuItem::query()->where('slug', 'photo-dish')->firstOrFail();

        $this->assertNotNull($item->image);
        $this->assertStringStartsWith('assets/images/menu/', $item->image);
        $this->assertFileExists(public_path($item->image));

        @unlink(public_path($item->image));
    }

    public function test_admin_can_update_and_toggle_a_menu_item(): void
    {
        $admin = $this->admin();
        $item = MenuItem::query()->where('slug', 'margherita-pizza')->firstOrFail();

        $this->actingAs($admin)->post(route('admin.menu-items.update', $item), [
            'category_id' => $item->category_id,
            'name' => 'Margherita Pizza Supreme',
            'price' => 1900,
            'preparation_time' => 22,
            'is_active' => true,
            'is_available' => true,
            'is_featured' => false,
        ])->assertRedirect(route('admin.menu-items.index'));

        $item->refresh();
        $this->assertSame('Margherita Pizza Supreme', $item->name);
        $this->assertSame('1900.00', $item->price);

        $this->actingAs($admin)
            ->patch(route('admin.menu-items.availability', $item))
            ->assertRedirect();
        $this->assertFalse($item->refresh()->is_available);

        $this->actingAs($admin)
            ->patch(route('admin.menu-items.featured', $item))
            ->assertRedirect();
        $this->assertTrue($item->refresh()->is_featured);
    }

    public function test_admin_can_soft_delete_a_menu_item(): void
    {
        $item = MenuItem::query()->where('slug', 'vanilla-panna-cotta')->firstOrFail();

        $this->actingAs($this->admin())
            ->delete(route('admin.menu-items.destroy', $item))
            ->assertSessionHas('success');

        $this->assertSoftDeleted($item);
    }

    public function test_cashier_cannot_manage_the_menu(): void
    {
        $cashier = User::query()->where('email', 'cashier@restaurant.test')->firstOrFail();

        $this->actingAs($cashier)->get('/admin/menu-items')->assertForbidden();
        $this->actingAs($cashier)->get('/admin/categories')->assertForbidden();
    }
}
