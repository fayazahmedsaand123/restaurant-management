<?php

namespace App\Http\Controllers;

use App\Models\BusinessSetting;
use App\Models\Category;
use App\Models\GalleryImage;
use App\Models\MenuItem;
use App\Models\Offer;
use App\Models\Review;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $settings = BusinessSetting::query()
            ->whereIn('key', [
                'restaurant_name', 'tagline', 'email', 'phone', 'address',
                'opening_hours', 'currency', 'currency_symbol', 'facebook',
                'instagram', 'twitter', 'youtube', 'google_map', 'logo',
                'homepage_hero_title', 'homepage_hero_subtitle',
                'about_title', 'about_text',
            ])
            ->pluck('value', 'key');

        $featuredDishes = MenuItem::query()
            ->with('category:id,name')
            ->available()
            ->featured()
            ->orderBy('id')
            ->take(6)
            ->get(['id', 'category_id', 'name', 'slug', 'description', 'image', 'price', 'discount_price']);

        $categories = Category::query()
            ->active()
            ->withCount(['menuItems as available_count' => function ($query) {
                $query->where('is_available', true)->where('is_active', true);
            }])
            ->orderBy('sort_order')
            ->get(['id', 'name', 'slug', 'image']);

        $offers = Offer::query()
            ->active()
            ->orderBy('end_date')
            ->get(['id', 'name', 'description', 'image', 'discount_type', 'discount_value', 'start_date', 'end_date']);

        $gallery = GalleryImage::query()
            ->active()
            ->orderBy('sort_order')
            ->get(['id', 'title', 'image_path', 'category']);

        $reviews = Review::query()
            ->approved()
            ->latest()
            ->take(6)
            ->get(['id', 'customer_name', 'rating', 'review']);

        return Inertia::render('Public/Home', [
            'settings' => $settings,
            'featuredDishes' => $featuredDishes,
            'categories' => $categories,
            'offers' => $offers,
            'gallery' => $gallery,
            'reviews' => $reviews,
            'stats' => [
                'dishes' => MenuItem::query()->available()->count(),
                'categories' => $categories->count(),
            ],
        ]);
    }
}
