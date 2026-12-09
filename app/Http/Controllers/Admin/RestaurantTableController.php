<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\RestaurantTable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RestaurantTableController extends Controller
{
    public const STATUS_OPTIONS = [
        ['value' => 'available', 'label' => 'Available'],
        ['value' => 'occupied', 'label' => 'Occupied'],
        ['value' => 'reserved', 'label' => 'Reserved'],
        ['value' => 'cleaning', 'label' => 'Cleaning'],
        ['value' => 'maintenance', 'label' => 'Maintenance'],
    ];

    public function index(Request $request): Response
    {
        $filters = [
            'status' => (string) $request->query('status', ''),
            'search' => trim((string) $request->query('search', '')),
        ];

        $tables = RestaurantTable::query()
            ->withCount(['reservations as upcoming_reservations_count' => function ($query) {
                $query->whereIn('status', [Reservation::STATUS_PENDING, Reservation::STATUS_APPROVED])
                    ->whereDate('reservation_date', '>=', now()->toDateString());
            }])
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->when($filters['search'] !== '', function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($query) use ($search) {
                    $query->where('table_number', 'like', "%{$search}%")
                        ->orWhere('name', 'like', "%{$search}%")
                        ->orWhere('location', 'like', "%{$search}%");
                });
            })
            ->orderBy('table_number')
            ->get();

        $stats = [
            'total' => RestaurantTable::query()->count(),
            'available' => RestaurantTable::query()->where('status', RestaurantTable::STATUS_AVAILABLE)->count(),
            'occupied' => RestaurantTable::query()->where('status', RestaurantTable::STATUS_OCCUPIED)->count(),
            'reserved' => RestaurantTable::query()->where('status', RestaurantTable::STATUS_RESERVED)->count(),
        ];

        return Inertia::render('Admin/Tables/Index', [
            'tables' => $tables,
            'filters' => $filters,
            'stats' => $stats,
            'statuses' => self::STATUS_OPTIONS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        RestaurantTable::query()->create($data);

        return back()->with('success', 'Table created successfully.');
    }

    public function update(Request $request, RestaurantTable $table): RedirectResponse
    {
        $data = $this->validated($request, $table->id);

        $table->update($data);

        return back()->with('success', 'Table updated successfully.');
    }

    public function updateStatus(Request $request, RestaurantTable $table): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(array_column(self::STATUS_OPTIONS, 'value'))],
        ]);

        $table->update(['status' => $data['status']]);

        return back()->with('success', 'Table status updated.');
    }

    public function destroy(RestaurantTable $table): RedirectResponse
    {
        $hasUpcoming = $table->reservations()
            ->whereIn('status', [Reservation::STATUS_PENDING, Reservation::STATUS_APPROVED])
            ->whereDate('reservation_date', '>=', now()->toDateString())
            ->exists();

        if ($hasUpcoming) {
            return back()->with('error', 'This table has upcoming reservations. Reassign them first.');
        }

        $table->delete();

        return back()->with('success', 'Table deleted successfully.');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?int $ignoreId = null): array
    {
        return $request->validate([
            'table_number' => [
                'required', 'string', 'max:50',
                Rule::unique('restaurant_tables', 'table_number')->ignore($ignoreId),
            ],
            'name' => ['nullable', 'string', 'max:100'],
            'capacity' => ['required', 'integer', 'min:1', 'max:100'],
            'location' => ['nullable', 'string', 'max:100'],
            'status' => ['required', Rule::in(array_column(self::STATUS_OPTIONS, 'value'))],
        ]);
    }
}
