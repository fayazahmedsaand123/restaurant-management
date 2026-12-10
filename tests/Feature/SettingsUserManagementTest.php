<?php

namespace Tests\Feature;

use App\Models\BusinessSetting;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\SettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SettingsUserManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(SettingsSeeder::class);
        $this->seed(RolePermissionSeeder::class);
    }

    private function admin(): User
    {
        return User::query()->where('email', 'admin@restaurant.test')->firstOrFail();
    }

    private function demoAdmin(): User
    {
        return User::query()->where('email', 'admin.demo@restaurant.test')->firstOrFail();
    }

    private function manager(): User
    {
        return User::query()->where('email', 'manager@restaurant.test')->firstOrFail();
    }

    private function settingsPayload(array $overrides = []): array
    {
        return array_merge([
            'restaurant_name' => 'Saffron House',
            'tagline' => 'Modern fine dining, rooted in tradition',
            'opening_hours' => 'Mon - Sun, 12:00 PM - 01:00 AM',
            'currency' => 'PKR',
            'currency_symbol' => 'Rs',
            'email' => 'hello@saffronhouse.test',
            'phone' => '+92 300 0000000',
            'address' => '12 Gourmet Avenue, Lahore',
            'google_map' => '',
            'tax_rate' => '5',
            'service_charge' => '0',
            'delivery_charge' => '150',
            'invoice_prefix' => 'INV',
            'facebook' => '#',
            'instagram' => '#',
            'twitter' => '#',
            'youtube' => '#',
            'homepage_hero_title' => 'A Taste Worth Remembering',
            'homepage_hero_subtitle' => 'Seasonal ingredients, timeless recipes.',
            'about_title' => 'Our Story',
            'about_text' => 'Fresh, locally sourced ingredients.',
        ], $overrides);
    }

    public function test_admin_can_view_business_settings(): void
    {
        $this->actingAs($this->admin())
            ->get('/admin/settings')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/System/Settings/Index')
                ->where('settings.restaurant_name', 'Saffron House')
                ->has('groups', 5)
                ->has('groups.0.fields'));
    }

    public function test_admin_can_update_business_settings_and_upload_logo(): void
    {
        $response = $this->actingAs($this->admin())
            ->from('/admin/settings')
            ->post('/admin/settings', $this->settingsPayload([
                'restaurant_name' => 'Saffron Table',
                'tagline' => 'A new tagline',
                'email' => 'new@example.test',
                'tax_rate' => '12.5',
                'facebook' => 'https://facebook.com/saffrontable',
                'homepage_hero_title' => 'Welcome to Saffron Table',
                'logo' => UploadedFile::fake()->image('logo.png', 300, 300),
            ]))
            ->assertRedirect('/admin/settings')
            ->assertSessionHas('success');

        $this->assertSame('Saffron Table', BusinessSetting::get('restaurant_name'));
        $this->assertSame('A new tagline', BusinessSetting::get('tagline'));
        $this->assertSame('new@example.test', BusinessSetting::get('email'));
        $this->assertSame('12.5', BusinessSetting::get('tax_rate'));
        $this->assertSame('https://facebook.com/saffrontable', BusinessSetting::get('facebook'));
        $this->assertSame('Welcome to Saffron Table', BusinessSetting::get('homepage_hero_title'));

        $logo = BusinessSetting::get('logo');
        $this->assertStringStartsWith('assets/images/settings/', $logo);
        $this->assertFileExists(public_path($logo));

        @unlink(public_path($logo));
    }

    public function test_business_settings_are_validated(): void
    {
        $this->actingAs($this->admin())
            ->from('/admin/settings')
            ->post('/admin/settings', $this->settingsPayload([
                'restaurant_name' => '',
                'tax_rate' => '150',
                'email' => 'not-an-email',
            ]))
            ->assertRedirect('/admin/settings')
            ->assertSessionHasErrors(['restaurant_name', 'tax_rate', 'email']);
    }

    public function test_settings_permissions_are_enforced(): void
    {
        $this->actingAs($this->demoAdmin())
            ->get('/admin/settings')
            ->assertOk();

        $this->actingAs($this->manager())
            ->get('/admin/settings')
            ->assertForbidden();
    }

    public function test_admin_can_view_search_and_filter_users(): void
    {
        $this->actingAs($this->admin())
            ->get('/admin/users')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/System/Users/Index')
                ->has('users.data', 7)
                ->where('stats.total', 7)
                ->where('stats.super_admins', 1)
                ->has('roles', 7));

        $this->actingAs($this->admin())
            ->get('/admin/users?role=Chef')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 1)
                ->where('users.data.0.email', 'chef@restaurant.test'));

        $this->actingAs($this->admin())
            ->get('/admin/users?search=manager')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('users.data', 1)
                ->where('users.data.0.email', 'manager@restaurant.test'));
    }

    public function test_user_management_permissions_are_enforced(): void
    {
        $this->actingAs($this->demoAdmin())
            ->get('/admin/users')
            ->assertForbidden();

        $this->actingAs($this->manager())
            ->get('/admin/users')
            ->assertForbidden();
    }

    public function test_admin_can_create_update_and_delete_user_accounts(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/users', [
                'name' => 'New Cashier',
                'email' => 'new.cashier@restaurant.test',
                'password' => 'secret-pass',
                'password_confirmation' => 'secret-pass',
                'roles' => ['Cashier'],
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $user = User::query()->where('email', 'new.cashier@restaurant.test')->firstOrFail();
        $this->assertTrue($user->hasRole('Cashier'));

        $this->actingAs($this->admin())
            ->patch("/admin/users/{$user->id}", [
                'name' => 'Promoted User',
                'email' => 'promoted@restaurant.test',
                'password' => 'another-secret',
                'password_confirmation' => 'another-secret',
                'roles' => ['Manager'],
            ])
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success');

        $user->refresh();
        $this->assertSame('Promoted User', $user->name);
        $this->assertSame('promoted@restaurant.test', $user->email);
        $this->assertTrue($user->hasRole('Manager'));
        $this->assertTrue(Hash::check('another-secret', $user->password));

        $this->actingAs($this->admin())
            ->delete("/admin/users/{$user->id}")
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }

    public function test_user_roles_and_accounts_are_validated(): void
    {
        $this->actingAs($this->admin())
            ->from('/admin/users')
            ->post('/admin/users', [
                'name' => 'Invalid Role User',
                'email' => 'invalid-role@restaurant.test',
                'password' => 'secret-pass',
                'password_confirmation' => 'secret-pass',
                'roles' => ['Nonexistent Role'],
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('roles.0');

        $this->actingAs($this->admin())
            ->from('/admin/users')
            ->post('/admin/users', [
                'name' => 'Mismatch User',
                'email' => 'mismatch@restaurant.test',
                'password' => 'secret-pass',
                'password_confirmation' => 'wrong-pass',
                'roles' => ['Waiter'],
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('password');
    }

    public function test_admin_cannot_change_own_roles_or_delete_own_account(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->from('/admin/users')
            ->patch("/admin/users/{$admin->id}", [
                'name' => $admin->name,
                'email' => $admin->email,
                'password' => '',
                'password_confirmation' => '',
                'roles' => ['Manager'],
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHasErrors('roles');

        $this->assertTrue($admin->fresh()->hasRole('Super Admin'));

        $this->actingAs($admin)
            ->from('/admin/users')
            ->delete("/admin/users/{$admin->id}")
            ->assertRedirect('/admin/users')
            ->assertSessionHas('error');

        $this->assertDatabaseHas('users', ['id' => $admin->id]);
    }
}
