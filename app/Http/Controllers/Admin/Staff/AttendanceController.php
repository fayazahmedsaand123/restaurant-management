<?php

namespace App\Http\Controllers\Admin\Staff;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Staff;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function index(Request $request): Response
    {
        $date = $request->string('date')->toString() ?: now()->toDateString();

        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            $date = now()->toDateString();
        }

        $filters = [
            'date' => $date,
            'staff' => $request->string('staff')->toString(),
            'status' => $request->string('status')->toString(),
        ];

        $attendances = Attendance::query()
            ->with('staff:id,staff_code,name,designation,image,is_active')
            ->whereDate('date', $date)
            ->when($filters['staff'], fn ($query, $staff) => $query->where('staff_id', $staff))
            ->when($filters['status'], fn ($query, $status) => $query->where('status', $status))
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Attendance $attendance) => [
                'id' => $attendance->id,
                'staff_id' => $attendance->staff_id,
                'staff' => $attendance->staff ? [
                    'id' => $attendance->staff->id,
                    'name' => $attendance->staff->name,
                    'staff_code' => $attendance->staff->staff_code,
                    'designation' => $attendance->staff->designation,
                    'image' => $attendance->staff->image,
                    'is_active' => (bool) $attendance->staff->is_active,
                ] : null,
                'date' => $attendance->date?->toDateString(),
                'check_in' => $attendance->check_in ? substr($attendance->check_in, 0, 5) : null,
                'check_out' => $attendance->check_out ? substr($attendance->check_out, 0, 5) : null,
                'status' => $attendance->status,
                'notes' => $attendance->notes,
            ]);

        $activeStaffIds = Staff::query()->where('is_active', true)->pluck('id');

        return Inertia::render('Admin/Staff/Attendance/Index', [
            'attendances' => $attendances,
            'filters' => $filters,
            'statuses' => Attendance::STATUSES,
            'staffOptions' => Staff::query()
                ->orderBy('name')
                ->get(['id', 'staff_code', 'name', 'designation', 'is_active']),
            'stats' => [
                'active_staff' => $activeStaffIds->count(),
                'marked' => Attendance::query()->whereDate('date', $date)->count(),
                'present' => Attendance::query()->whereDate('date', $date)->where('status', Attendance::STATUS_PRESENT)->count(),
                'late' => Attendance::query()->whereDate('date', $date)->where('status', Attendance::STATUS_LATE)->count(),
                'absent' => Attendance::query()->whereDate('date', $date)->where('status', Attendance::STATUS_ABSENT)->count(),
                'on_leave' => Attendance::query()->whereDate('date', $date)->where('status', Attendance::STATUS_LEAVE)->count(),
                'unmarked' => max(
                    $activeStaffIds->count() - Attendance::query()
                        ->whereDate('date', $date)
                        ->whereIn('staff_id', $activeStaffIds)
                        ->count(),
                    0,
                ),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'staff_id' => ['required', 'exists:staff,id'],
            'date' => ['required', 'date'],
            'status' => ['required', Rule::in(Attendance::STATUSES)],
            'check_in' => ['nullable', 'date_format:H:i'],
            'check_out' => ['nullable', 'date_format:H:i'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($data['check_in'] && $data['check_out'] && strtotime($data['check_out']) <= strtotime($data['check_in'])) {
            throw ValidationException::withMessages([
                'check_out' => 'Check-out must be after check-in.',
            ]);
        }

        Attendance::query()->updateOrCreate(
            ['staff_id' => $data['staff_id'], 'date' => $data['date']],
            [
                'status' => $data['status'],
                'check_in' => $data['check_in'] ?? null,
                'check_out' => $data['check_out'] ?? null,
                'notes' => $data['notes'] ?? null,
            ],
        );

        return back()->with('success', 'Attendance saved successfully.');
    }

    public function destroy(Attendance $attendance): RedirectResponse
    {
        $attendance->delete();

        return back()->with('success', 'Attendance record deleted successfully.');
    }
}
