<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Reservation;
use App\Models\RestaurantTable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    public const STATUS_OPTIONS = [
        ['value' => 'pending', 'label' => 'Pending'],
        ['value' => 'approved', 'label' => 'Approved'],
        ['value' => 'completed', 'label' => 'Completed'],
        ['value' => 'rejected', 'label' => 'Rejected'],
        ['value' => 'cancelled', 'label' => 'Cancelled'],
    ];

    public function index(Request $request): Response
    {
        $filters = [
            'status' => (string) $request->query('status', ''),
            'date' => (string) $request->query('date', ''),
            'search' => trim((string) $request->query('search', '')),
        ];

        $reservations = Reservation::query()
            ->with(['table:id,table_number,name,capacity', 'customer:id,name,phone'])
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->when($filters['date'] !== '', fn ($query) => $query->whereDate('reservation_date', $filters['date']))
            ->when($filters['search'] !== '', function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($query) use ($search) {
                    $query->where('guest_name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderByDesc('reservation_date')
            ->orderBy('reservation_time')
            ->paginate(15)
            ->withQueryString();

        $stats = [
            'today' => Reservation::query()->whereDate('reservation_date', now()->toDateString())->count(),
            'pending' => Reservation::query()->where('status', Reservation::STATUS_PENDING)->count(),
            'upcoming' => Reservation::query()
                ->whereDate('reservation_date', '>=', now()->toDateString())
                ->whereIn('status', [Reservation::STATUS_PENDING, Reservation::STATUS_APPROVED])
                ->count(),
            'total' => Reservation::query()->count(),
        ];

        return Inertia::render('Admin/Reservations/Index', [
            'reservations' => $reservations,
            'filters' => $filters,
            'stats' => $stats,
            'statuses' => self::STATUS_OPTIONS,
            'tables' => RestaurantTable::query()->orderBy('table_number')->get(['id', 'table_number', 'name', 'capacity', 'status']),
        ]);
    }

    public function updateStatus(Request $request, Reservation $reservation): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(array_column(self::STATUS_OPTIONS, 'value'))],
        ]);

        DB::transaction(function () use ($reservation, $data) {
            $reservation->update(['status' => $data['status']]);
            $this->syncTableStatus($reservation);
        });

        return back()->with('success', 'Reservation updated.');
    }

    public function assignTable(Request $request, Reservation $reservation): RedirectResponse
    {
        $data = $request->validate([
            'table_id' => ['nullable', 'exists:restaurant_tables,id'],
        ]);

        if ($data['table_id']) {
            $table = RestaurantTable::query()->findOrFail($data['table_id']);

            if ($table->capacity < $reservation->guests) {
                throw ValidationException::withMessages([
                    'table_id' => "This table seats {$table->capacity}, but the party has {$reservation->guests} guests.",
                ]);
            }
        }

        $reservation->update(['table_id' => $data['table_id'] ?? null]);
        $this->syncTableStatus($reservation);

        return back()->with('success', 'Table assigned.');
    }

    public function destroy(Reservation $reservation): RedirectResponse
    {
        $reservation->delete();

        return back()->with('success', 'Reservation removed.');
    }

    private function syncTableStatus(Reservation $reservation): void
    {
        if (! $reservation->table_id) {
            return;
        }

        $table = RestaurantTable::query()->find($reservation->table_id);

        if (! $table) {
            return;
        }

        if ($reservation->status === Reservation::STATUS_APPROVED) {
            $table->update(['status' => RestaurantTable::STATUS_RESERVED]);
        } elseif (
            in_array($reservation->status, [
                Reservation::STATUS_CANCELLED,
                Reservation::STATUS_REJECTED,
                Reservation::STATUS_COMPLETED,
            ], true)
            && $table->status === RestaurantTable::STATUS_RESERVED
        ) {
            $table->update(['status' => RestaurantTable::STATUS_AVAILABLE]);
        }
    }
}
