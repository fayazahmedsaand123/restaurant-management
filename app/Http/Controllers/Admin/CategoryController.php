<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    use HandlesImages;

    public function index(): Response
    {
        $categories = Category::query()
            ->withCount('menuItems')
            ->withCount(['menuItems as available_count' => fn ($query) => $query->where('is_available', true)->where('is_active', true)])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        return Inertia::render('Admin/Menu/Categories/Index', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        Category::query()->create([
            'name' => $data['name'],
            'slug' => $this->uniqueSlug(($data['slug'] ?? '') ?: $data['name']),
            'description' => $data['description'] ?? null,
            'image' => $this->storeImage($request->file('image')),
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('success', 'Category created successfully.');
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $data = $this->validated($request);

        $category->update([
            'name' => $data['name'],
            'slug' => $this->uniqueSlug(($data['slug'] ?? '') ?: $data['name'], $category->id),
            'description' => $data['description'] ?? null,
            'image' => $this->storeImage($request->file('image'), $category->image),
            'sort_order' => $data['sort_order'] ?? 0,
            'is_active' => $request->boolean('is_active', true),
        ]);

        return back()->with('success', 'Category updated successfully.');
    }

    public function destroy(Category $category): RedirectResponse
    {
        if (MenuItem::withTrashed()->where('category_id', $category->id)->exists()) {
            return back()->with('error', 'Move or delete the dishes in this category first.');
        }

        $this->deleteImage($category->image);
        $category->delete();

        return back()->with('success', 'Category deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_active' => ['nullable'],
        ]);
    }

    private function uniqueSlug(string $base, ?int $ignoreId = null): string
    {
        $slug = Str::slug($base) ?: 'category';
        $original = $slug;
        $counter = 1;

        while (
            Category::withTrashed()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
                ->exists()
        ) {
            $slug = $original.'-'.$counter++;
        }

        return $slug;
    }
}
