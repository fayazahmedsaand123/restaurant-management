<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StockMovementController extends Controller
{
    public const TYPES = [
        StockMovement::TYPE_IN,
        StockMovement::TYPE_OUT,
        StockMovement::TYPE_ADJUSTMENT,
        StockMovement::TYPE_WASTE,
    ];

    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'type' => $request->string('type')->toString(),
            'ingredient' => $request->string('ingredient')->toString(),
        ];

        $movements = StockMovement::query()
            ->with(['ingredient:id,name,sku,unit_id', 'ingredient.unit:id,abbreviation', 'creator:id,name'])
            ->when($filters['search'], fn ($query, $search) => $query->whereHas('ingredient', fn ($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('sku', 'like', "%{$search}%")))
            ->when($filters['type'], fn ($query, $type) => $query->where('type', $type))
            ->when($filters['ingredient'], fn ($query, $ingredient) => $query->where('ingredient_id', $ingredient))
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (StockMovement $movement) => [
                'id' => $movement->id,
                'type' => $movement->type,
                'quantity' => (float) $movement->quantity,
                'unit_cost' => $movement->unit_cost !== null ? (float) $movement->unit_cost : null,
                'note' => $movement->note,
                'ingredient' => [
                    'id' => $movement->ingredient?->id,
                    'name' => $movement->ingredient?->name,
                    'sku' => $movement->ingredient?->sku,
                    'unit' => $movement->ingredient?->unit?->abbreviation,
                ],
                'created_by' => $movement->creator?->name,
                'created_at' => $movement->created_at?->toDateTimeString(),
            ]);

        return Inertia::render('Admin/Inventory/Movements/Index', [
            'movements' => $movements,
            'filters' => $filters,
            'types' => self::TYPES,
            'ingredients' => Ingredient::query()->orderBy('name')->get(['id', 'name', 'sku']),
            'stats' => [
                'total' => StockMovement::query()->count(),
                'stock_in' => (float) StockMovement::query()->where('type', StockMovement::TYPE_IN)->sum('quantity'),
                'stock_out' => (float) StockMovement::query()->whereIn('type', [StockMovement::TYPE_OUT, StockMovement::TYPE_WASTE])->sum('quantity'),
                'adjustments' => StockMovement::query()->where('type', StockMovement::TYPE_ADJUSTMENT)->count(),
            ],
        ]);
    }
}
