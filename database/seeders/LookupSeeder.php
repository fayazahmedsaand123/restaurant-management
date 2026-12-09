<?php

namespace Database\Seeders;

use App\Models\ExpenseCategory;
use App\Models\IngredientCategory;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class LookupSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            ['name' => 'Gram', 'abbreviation' => 'g'],
            ['name' => 'Kilogram', 'abbreviation' => 'kg'],
            ['name' => 'Milliliter', 'abbreviation' => 'ml'],
            ['name' => 'Liter', 'abbreviation' => 'L'],
            ['name' => 'Piece', 'abbreviation' => 'pc'],
            ['name' => 'Dozen', 'abbreviation' => 'dz'],
            ['name' => 'Ounce', 'abbreviation' => 'oz'],
            ['name' => 'Pound', 'abbreviation' => 'lb'],
        ];

        foreach ($units as $unit) {
            Unit::query()->firstOrCreate($unit);
        }

        $ingredientCategories = [
            'Vegetables', 'Meats', 'Seafood', 'Dairy', 'Spices',
            'Beverages', 'Dry Goods', 'Bakery',
        ];

        foreach ($ingredientCategories as $name) {
            IngredientCategory::query()->firstOrCreate(['name' => $name]);
        }

        $expenseCategories = [
            'Rent', 'Utilities', 'Salaries', 'Maintenance',
            'Marketing', 'Supplies', 'Miscellaneous',
        ];

        foreach ($expenseCategories as $name) {
            ExpenseCategory::query()->firstOrCreate(['name' => $name]);
        }
    }
}
