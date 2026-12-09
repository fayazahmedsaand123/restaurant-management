<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\BusinessSetting;
use App\Models\Category;
use App\Models\MenuItem;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MenuItemController extends Controller
{
    use HandlesImages;

    public function index(Request $request): Response
    {
        $filters = [
            'search' => trim((string) $request->query('search', '')),
            'category' => (string) $request->query('category', ''),
            'availability' => (string) $request->query('availability', ''),
        ];

        $items = MenuItem::query()
            ->with('category:id,name')
            ->when($filters['search'] !== '', function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($query) use ($search) {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->when($filters['category'] !== '', fn ($query) => $query->where('category_id', $filters['category']))
            ->when($filters['availability'] === 'available', fn ($query) => $query->where('is_available', true)->where('is_active', true))
            ->when($filters['availability'] === 'unavailable', fn ($query) => $query->where(fn ($q) => $q->where('is_available', false)->orWhere('is_active', false)))
            ->latest()
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Admin/Menu/Items/Index', [
            'items' => $items,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'filters' => $filters,
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Menu/Items/Form', [
            'item' => null,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }

    public function edit(MenuItem $menuItem): Response
    {
        return Inertia::render('Admin/Menu/Items/Form', [
            'item' => $menuItem,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        MenuItem::query()->create([
            ...$this->payload($request, $data),
            'slug' => $this->uniqueSlug(($data['slug'] ?? '') ?: $data['name']),
            'image' => $this->storeImage($request->file('image')),
        ]);

        return redirect()
            ->route('admin.menu-items.index')
            ->with('success', 'Menu item created successfully.');
    }

    public function update(Request $request, MenuItem $menuItem): RedirectResponse
    {
        $data = $this->validated($request);

        $menuItem->update([
            ...$this->payload($request, $data),
            'slug' => $this->uniqueSlug(($data['slug'] ?? '') ?: $data['name'], $menuItem->id),
            'image' => $this->storeImage($request->file('image'), $menuItem->image),
        ]);

        return redirect()
            ->route('admin.menu-items.index')
            ->with('success', 'Menu item updated successfully.');
    }

    public function destroy(MenuItem $menuItem): RedirectResponse
    {
        $menuItem->delete();

        return back()->with('success', 'Menu item deleted successfully.');
    }

    public function toggleAvailability(MenuItem $menuItem): RedirectResponse
    {
        $menuItem->update(['is_available' => ! $menuItem->is_available]);

        return back()->with('success', 'Availability updated.');
    }

    public function toggleFeatured(MenuItem $menuItem): RedirectResponse
    {
        $menuItem->update(['is_featured' => ! $menuItem->is_featured]);

        return back()->with('success', 'Featured status updated.');
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function payload(Request $request, array $data): array
    {
        return [
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'price' => $data['price'],
            'discount_price' => $data['discount_price'] ?? null,
            'preparation_time' => $data['preparation_time'] ?? 15,
            'sku' => $data['sku'] ?? null,
            'is_available' => $request->boolean('is_available'),
            'is_featured' => $request->boolean('is_featured'),
            'is_active' => $request->boolean('is_active'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:3000'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999'],
            'discount_price' => ['nullable', 'numeric', 'min:0', 'max:999999'],
            'preparation_time' => ['nullable', 'integer', 'min:0', 'max:600'],
            'sku' => ['nullable', 'string', 'max:50'],
            'is_available' => ['nullable'],
            'is_featured' => ['nullable'],
            'is_active' => ['nullable'],
        ]);
    }

    private function uniqueSlug(string $base, ?int $ignoreId = null): string
    {
        $slug = Str::slug($base) ?: 'dish';
        $original = $slug;
        $counter = 1;

        while (
            MenuItem::withTrashed()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
                ->exists()
        ) {
            $slug = $original.'-'.$counter++;
        }

        return $slug;
    }
}
