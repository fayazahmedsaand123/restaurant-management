<?php

namespace App\Http\Controllers;

use App\Models\BusinessSetting;
use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('search', ''));
        $category = (string) $request->query('category', '');

        $categories = Category::query()
            ->active()
            ->withCount(['menuItems as available_count' => function ($query) {
                $query->where('is_available', true)->where('is_active', true);
            }])
            ->orderBy('sort_order')
            ->get(['id', 'name', 'slug']);

        $items = MenuItem::query()
            ->with('category:id,name,slug')
            ->available()
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when($category !== '', function ($query) use ($category) {
                $query->whereHas('category', fn ($categoryQuery) => $categoryQuery->where('slug', $category));
            })
            ->orderByDesc('is_featured')
            ->orderBy('name')
            ->paginate(9)
            ->withQueryString();

        return Inertia::render('Public/Menu', [
            'categories' => $categories,
            'items' => $items,
            'filters' => [
                'search' => $search,
                'category' => $category,
            ],
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }

    public function show(MenuItem $menuItem): Response
    {
        abort_unless($menuItem->is_active, 404);

        $menuItem->load('category:id,name,slug');

        $related = MenuItem::query()
            ->with('category:id,name,slug')
            ->available()
            ->where('category_id', $menuItem->category_id)
            ->whereKeyNot($menuItem->id)
            ->orderByDesc('is_featured')
            ->take(4)
            ->get();

        return Inertia::render('Public/FoodDetails', [
            'item' => $menuItem,
            'related' => $related,
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }
}
