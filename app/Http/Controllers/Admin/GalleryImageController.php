<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\GalleryImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class GalleryImageController extends Controller
{
    use HandlesImages;

    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'category' => $request->string('category')->toString(),
            'status' => $request->string('status')->toString(),
        ];

        $images = GalleryImage::query()
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%")))
            ->when($filters['category'], fn ($query, $category) => $query->where('category', $category))
            ->when($filters['status'] === 'active', fn ($query) => $query->where('is_active', true))
            ->when($filters['status'] === 'inactive', fn ($query) => $query->where('is_active', false))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (GalleryImage $image) => [
                'id' => $image->id,
                'title' => $image->title,
                'image_path' => $image->image_path,
                'category' => $image->category,
                'sort_order' => $image->sort_order,
                'is_active' => (bool) $image->is_active,
                'updated_at' => $image->updated_at?->toDateString(),
            ]);

        return Inertia::render('Admin/Content/Gallery/Index', [
            'images' => $images,
            'filters' => $filters,
            'categories' => GalleryImage::query()
                ->whereNotNull('category')
                ->distinct()
                ->orderBy('category')
                ->pluck('category'),
            'stats' => [
                'total' => GalleryImage::query()->count(),
                'active' => GalleryImage::query()->where('is_active', true)->count(),
                'categories' => GalleryImage::query()->whereNotNull('category')->distinct()->count('category'),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $data['image_path'] = $this->storeImage($request->file('image'), null, 'gallery');

        GalleryImage::query()->create($data);

        return back()->with('success', 'Gallery image uploaded successfully.');
    }

    public function update(Request $request, GalleryImage $galleryImage): RedirectResponse
    {
        $data = $this->validated($request, $galleryImage);
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $data['image_path'] = $this->storeImage($request->file('image'), $galleryImage->image_path, 'gallery');

        $galleryImage->update($data);

        return back()->with('success', 'Gallery image updated successfully.');
    }

    public function updateStatus(Request $request, GalleryImage $galleryImage): RedirectResponse
    {
        $galleryImage->update(['is_active' => $request->boolean('is_active')]);

        return back()->with('success', 'Gallery image status updated successfully.');
    }

    public function destroy(GalleryImage $galleryImage): RedirectResponse
    {
        $this->deleteImage($galleryImage->image_path, 'gallery');
        $galleryImage->delete();

        return back()->with('success', 'Gallery image deleted successfully.');
    }

    private function validated(Request $request, ?GalleryImage $image = null): array
    {
        return $request->validate([
            'title' => ['nullable', 'string', 'max:255'],
            'image' => [Rule::requiredIf($image === null), 'nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:6144'],
            'category' => ['nullable', 'string', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
