<?php

namespace App\Http\Controllers;

use App\Models\GalleryImage;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function index(): Response
    {
        $images = GalleryImage::query()
            ->active()
            ->orderBy('sort_order')
            ->get(['id', 'title', 'image_path', 'category']);

        $categories = $images
            ->pluck('category')
            ->filter()
            ->unique()
            ->values();

        return Inertia::render('Public/Gallery', [
            'images' => $images,
            'categories' => $categories,
        ]);
    }
}
