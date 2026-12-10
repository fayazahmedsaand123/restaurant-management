<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SettingsSeeder::class,
            LookupSeeder::class,
            RolePermissionSeeder::class,
            RestaurantDemoSeeder::class,
            InventoryDemoSeeder::class,
            ExpenseDemoSeeder::class,
            CustomerDemoSeeder::class,
            StaffDemoSeeder::class,
        ]);
    }
}
