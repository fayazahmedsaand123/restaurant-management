<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SettingsSeeder::class,
            LookupSeeder::class,
        ]);

        User::query()->firstOrCreate(
            ['email' => 'admin@restaurant.test'],
            [
                'name' => 'Restaurant Admin',
                'password' => 'password',
            ],
        );
    }
}
