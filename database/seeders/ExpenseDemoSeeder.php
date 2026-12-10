<?php

namespace Database\Seeders;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\User;
use Illuminate\Database\Seeder;

class ExpenseDemoSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->where('email', 'admin@restaurant.test')->first();

        $rows = [
            ['Rent', 'Monthly rent', 85000, 'bank_transfer', 0],
            ['Utilities', 'Electricity bill', 24500, 'online', 0],
            ['Salaries', 'Kitchen staff salaries', 145000, 'bank_transfer', 0],
            ['Supplies', 'Cleaning supplies', 6800, 'cash', 0],
            ['Marketing', 'Social media campaign', 15000, 'card', 1],
            ['Utilities', 'Water bill', 5400, 'online', 1],
            ['Maintenance', 'Oven servicing', 12000, 'cash', 2],
            ['Marketing', 'Local flyers', 9000, 'card', 3],
            ['Utilities', 'Electricity bill', 21800, 'online', 3],
            ['Supplies', 'Packaging boxes', 11200, 'bank_transfer', 4],
            ['Maintenance', 'AC repair', 16000, 'cash', 4],
            ['Rent', 'Monthly rent', 85000, 'bank_transfer', 5],
        ];

        foreach ($rows as [$categoryName, $title, $amount, $method, $monthsAgo]) {
            $category = ExpenseCategory::query()->where('name', $categoryName)->first();
            $date = now()->subMonths($monthsAgo)->startOfMonth()->addDays(($monthsAgo * 3) % 20)->toDateString();

            Expense::query()->firstOrCreate(
                ['title' => $title, 'expense_date' => $date],
                [
                    'expense_category_id' => $category?->id,
                    'amount' => $amount,
                    'payment_method' => $method,
                    'description' => $title,
                    'created_by' => $admin?->id,
                ],
            );
        }
    }
}
