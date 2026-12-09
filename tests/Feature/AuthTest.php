<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(RolePermissionSeeder::class);
    }

    public function test_login_screen_can_be_rendered(): void
    {
        $this->get('/login')->assertOk();
    }

    public function test_users_can_authenticate(): void
    {
        $user = User::factory()->create();

        $response = $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect('/dashboard');
    }

    public function test_users_cannot_authenticate_with_invalid_password(): void
    {
        $user = User::factory()->create();

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $this->assertGuest();
    }

    public function test_users_can_logout(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post('/logout');

        $this->assertGuest();
    }

    public function test_dashboard_requires_authentication(): void
    {
        $this->get('/dashboard')->assertRedirect('/login');
    }

    public function test_role_middleware_blocks_unauthorized_users(): void
    {
        Route::middleware(['web', 'auth', 'role:Super Admin'])
            ->get('/__test-admin-only', fn () => 'ok');

        $admin = User::query()->where('email', 'admin@restaurant.test')->firstOrFail();
        $cashier = User::query()->where('email', 'cashier@restaurant.test')->firstOrFail();

        $this->actingAs($admin)->get('/__test-admin-only')->assertOk();
        $this->actingAs($cashier)->get('/__test-admin-only')->assertForbidden();
    }

    public function test_super_admin_bypasses_all_permission_checks(): void
    {
        $admin = User::query()->where('email', 'admin@restaurant.test')->firstOrFail();

        $this->assertTrue($admin->hasRole('Super Admin'));
        $this->assertTrue($admin->can('any-ability-at-all'));
    }

    public function test_cashier_has_expected_permissions_only(): void
    {
        $cashier = User::query()->where('email', 'cashier@restaurant.test')->firstOrFail();

        $this->assertTrue($cashier->can('manage pos'));
        $this->assertFalse($cashier->can('manage settings'));
        $this->assertFalse($cashier->can('manage users'));
    }
}
