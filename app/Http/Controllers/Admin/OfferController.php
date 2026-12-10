<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class OfferController extends Controller
{
    use HandlesImages;

    public function index(Request $request): Response
    {
        $today = now()->toDateString();

        $filters = [
            'search' => $request->string('search')->toString(),
            'status' => $request->string('status')->toString(),
            'type' => $request->string('type')->toString(),
        ];

        $offers = Offer::query()
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")))
            ->when($filters['type'], fn ($query, $type) => $query->where('discount_type', $type))
            ->when($filters['status'] === 'active', fn ($query) => $query->active())
            ->when($filters['status'] === 'upcoming', fn ($query) => $query
                ->where('is_active', true)
                ->whereDate('start_date', '>', $today))
            ->when($filters['status'] === 'expired', fn ($query) => $query->whereDate('end_date', '<', $today))
            ->when($filters['status'] === 'inactive', fn ($query) => $query->where('is_active', false))
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString()
            ->through(function (Offer $offer) use ($today) {
                $start = $offer->start_date?->toDateString();
                $end = $offer->end_date?->toDateString();

                $status = match (true) {
                    ! $offer->is_active => 'inactive',
                    $start > $today => 'upcoming',
                    $end < $today => 'expired',
                    default => 'active',
                };

                return [
                    'id' => $offer->id,
                    'name' => $offer->name,
                    'description' => $offer->description,
                    'image' => $offer->image,
                    'discount_type' => $offer->discount_type,
                    'discount_value' => (float) $offer->discount_value,
                    'start_date' => $start,
                    'end_date' => $end,
                    'is_active' => (bool) $offer->is_active,
                    'status' => $status,
                ];
            });

        return Inertia::render('Admin/Content/Offers/Index', [
            'offers' => $offers,
            'filters' => $filters,
            'discountTypes' => [Offer::TYPE_PERCENTAGE, Offer::TYPE_FIXED],
            'stats' => [
                'total' => Offer::query()->count(),
                'active' => Offer::query()->active()->count(),
                'upcoming' => Offer::query()->where('is_active', true)->whereDate('start_date', '>', $today)->count(),
                'expired' => Offer::query()->whereDate('end_date', '<', $today)->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $data['image'] = $this->storeImage($request->file('image'), null, 'offers');

        Offer::query()->create($data);

        return back()->with('success', 'Offer created successfully.');
    }

    public function update(Request $request, Offer $offer): RedirectResponse
    {
        $data = $this->validated($request, $offer);
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $data['image'] = $this->storeImage($request->file('image'), $offer->image, 'offers');

        $offer->update($data);

        return back()->with('success', 'Offer updated successfully.');
    }

    public function updateStatus(Request $request, Offer $offer): RedirectResponse
    {
        $offer->update(['is_active' => $request->boolean('is_active')]);

        return back()->with('success', 'Offer status updated successfully.');
    }

    public function destroy(Offer $offer): RedirectResponse
    {
        $this->deleteImage($offer->image, 'offers');
        $offer->delete();

        return back()->with('success', 'Offer deleted successfully.');
    }

    private function validated(Request $request, ?Offer $offer = null): array
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'image' => [Rule::requiredIf($offer === null), 'nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'discount_type' => ['required', Rule::in([Offer::TYPE_PERCENTAGE, Offer::TYPE_FIXED])],
            'discount_value' => ['required', 'numeric', 'gt:0', 'max:9999999'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if ($data['discount_type'] === Offer::TYPE_PERCENTAGE && (float) $data['discount_value'] > 100) {
            throw ValidationException::withMessages([
                'discount_value' => 'A percentage discount cannot exceed 100%.',
            ]);
        }

        return $data;
    }
}
