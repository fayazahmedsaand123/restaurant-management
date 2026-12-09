<?php

namespace Database\Seeders;

use App\Models\Ingredient;
use App\Models\IngredientCategory;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\Unit;
use Illuminate\Database\Seeder;

class InventoryDemoSeeder extends Seeder
{
    public function run(): void
    {
        $suppliers = [
            ['name' => 'Fresh Valley Produce', 'contact_person' => 'Imran Ali', 'phone' => '+92 300 5550001', 'email' => 'sales@freshvalley.test'],
            ['name' => 'Prime Meats Co.', 'contact_person' => 'Sara Khan', 'phone' => '+92 300 5550002', 'email' => 'orders@primemeats.test'],
            ['name' => 'Ocean Catch Seafood', 'contact_person' => 'Danish Raza', 'phone' => '+92 300 5550003', 'email' => 'hello@oceancatch.test'],
        ];

        foreach ($suppliers as $supplier) {
            Supplier::query()->firstOrCreate(['name' => $supplier['name']], $supplier + ['is_active' => true]);
        }

        $rows = [
            ['Tomatoes', 'ING-TOM-01', 'Vegetables', 'kg', 'Fresh Valley Produce', 24, 10, 120, 6],
            ['Onions', 'ING-ONI-01', 'Vegetables', 'kg', 'Fresh Valley Produce', 30, 12, 90, 20],
            ['Chicken Breast', 'ING-CHK-01', 'Meats', 'kg', 'Prime Meats Co.', 8, 10, 650, 4],
            ['Beef Ribeye', 'ING-BEE-01', 'Meats', 'kg', 'Prime Meats Co.', 14, 6, 2200, 5],
            ['Atlantic Salmon', 'ING-SAL-01', 'Seafood', 'kg', 'Ocean Catch Seafood', 0, 5, 1800, 2],
            ['Mozzarella', 'ING-MOZ-01', 'Dairy', 'kg', 'Fresh Valley Produce', 9, 4, 950, 15],
            ['Cream', 'ING-CRE-01', 'Dairy', 'L', 'Fresh Valley Produce', 6, 3, 420, 12],
            ['Olive Oil', 'ING-OIL-01', 'Dry Goods', 'L', 'Fresh Valley Produce', 18, 5, 1100, 180],
            ['Sea Salt', 'ING-SLT-01', 'Spices', 'kg', 'Fresh Valley Produce', 3, 4, 80, 365],
            ['Coffee Beans', 'ING-COF-01', 'Beverages', 'kg', 'Fresh Valley Produce', 12, 5, 2600, 90],
        ];

        foreach ($rows as [$name, $sku, $categoryName, $abbr, $supplierName, $qty, $min, $price, $expiryDays]) {
            $category = IngredientCategory::query()->where('name', $categoryName)->first();
            $unit = Unit::query()->where('abbreviation', $abbr)->first();
            $supplier = Supplier::query()->where('name', $supplierName)->first();

            $ingredient = Ingredient::query()->updateOrCreate(
                ['sku' => $sku],
                [
                    'name' => $name,
                    'ingredient_category_id' => $category?->id,
                    'unit_id' => $unit?->id,
                    'supplier_id' => $supplier?->id,
                    'current_quantity' => $qty,
                    'minimum_stock' => $min,
                    'purchase_price' => $price,
                    'expiry_date' => now()->addDays($expiryDays)->toDateString(),
                    'is_active' => true,
                ],
            );

            if ($qty > 0 && ! $ingredient->stockMovements()->exists()) {
                StockMovement::query()->create([
                    'ingredient_id' => $ingredient->id,
                    'type' => StockMovement::TYPE_IN,
                    'quantity' => $qty,
                    'unit_cost' => $price,
                    'note' => 'Opening stock',
                ]);
            }
        }
    }
}
