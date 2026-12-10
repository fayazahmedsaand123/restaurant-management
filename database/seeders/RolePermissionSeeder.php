<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'view dashboard',
            'manage orders',
            'view orders',
            'manage pos',
            'manage kitchen',
            'manage tables',
            'manage reservations',
            'manage menu',
            'view menu',
            'manage customers',
            'manage inventory',
            'view inventory',
            'manage suppliers',
            'manage purchases',
            'manage staff',
            'manage expenses',
            'manage payments',
            'view reports',
            'manage offers',
            'manage gallery',
            'manage reviews',
            'manage settings',
            'manage users',
        ];

        foreach ($permissions as $permission) {
            Permission::query()->firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        $roles = [
            'Super Admin' => $permissions,
            'Admin' => array_values(array_diff($permissions, ['manage users'])),
            'Manager' => [
                'view dashboard', 'manage orders', 'view orders', 'manage tables',
                'manage reservations', 'manage menu', 'view menu', 'manage customers',
                'manage inventory', 'view inventory', 'manage suppliers', 'manage purchases',
                'manage expenses', 'view reports', 'manage offers', 'manage gallery', 'manage reviews', 'manage staff',
            ],
            'Cashier' => [
                'view dashboard', 'manage orders', 'view orders', 'manage pos',
                'manage payments', 'manage customers', 'view menu', 'manage tables',
            ],
            'Chef' => [
                'view dashboard', 'view orders', 'manage kitchen', 'view menu', 'view inventory',
            ],
            'Waiter' => [
                'view dashboard', 'manage orders', 'view orders', 'manage tables',
                'manage reservations', 'view menu',
            ],
            'Inventory Manager' => [
                'view dashboard', 'manage inventory', 'view inventory', 'manage suppliers',
                'manage purchases', 'view reports',
            ],
        ];

        foreach ($roles as $roleName => $rolePermissions) {
            $role = Role::query()->firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
            $role->syncPermissions($rolePermissions);
        }

        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@restaurant.test'],
            ['name' => 'Restaurant Admin', 'password' => 'password'],
        );
        $admin->syncRoles(['Super Admin']);

        $demoUsers = [
            ['name' => 'Demo Admin', 'email' => 'admin.demo@restaurant.test', 'role' => 'Admin'],
            ['name' => 'Demo Manager', 'email' => 'manager@restaurant.test', 'role' => 'Manager'],
            ['name' => 'Demo Cashier', 'email' => 'cashier@restaurant.test', 'role' => 'Cashier'],
            ['name' => 'Demo Chef', 'email' => 'chef@restaurant.test', 'role' => 'Chef'],
            ['name' => 'Demo Waiter', 'email' => 'waiter@restaurant.test', 'role' => 'Waiter'],
            ['name' => 'Demo Inventory', 'email' => 'inventory@restaurant.test', 'role' => 'Inventory Manager'],
        ];

        foreach ($demoUsers as $demo) {
            $user = User::query()->firstOrCreate(
                ['email' => $demo['email']],
                ['name' => $demo['name'], 'password' => 'password'],
            );
            $user->syncRoles([$demo['role']]);
        }
    }
}
