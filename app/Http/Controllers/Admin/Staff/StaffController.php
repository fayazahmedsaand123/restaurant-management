<?php

namespace App\Http\Controllers\Admin\Staff;

use App\Http\Controllers\Admin\Concerns\HandlesImages;
use App\Http\Controllers\Controller;
use App\Models\Staff;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    use HandlesImages;

    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'designation' => $request->string('designation')->toString(),
            'status' => $request->string('status')->toString(),
        ];

        $staff = Staff::query()
            ->with('user:id,name,email')
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('staff_code', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")))
            ->when($filters['designation'], fn ($query, $designation) => $query->where('designation', $designation))
            ->when($filters['status'] === 'active', fn ($query) => $query->where('is_active', true))
            ->when($filters['status'] === 'inactive', fn ($query) => $query->where('is_active', false))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Staff $member) => [
                'id' => $member->id,
                'user_id' => $member->user_id,
                'user' => $member->user?->name,
                'staff_code' => $member->staff_code,
                'name' => $member->name,
                'email' => $member->email,
                'phone' => $member->phone,
                'designation' => $member->designation,
                'salary' => (float) $member->salary,
                'joining_date' => $member->joining_date?->toDateString(),
                'image' => $member->image,
                'is_active' => (bool) $member->is_active,
            ]);

        return Inertia::render('Admin/Staff/Index', [
            'staff' => $staff,
            'filters' => $filters,
            'designations' => Staff::query()->distinct()->orderBy('designation')->pluck('designation'),
            'users' => User::query()->orderBy('name')->get(['id', 'name', 'email']),
            'stats' => [
                'total' => Staff::query()->count(),
                'active' => Staff::query()->where('is_active', true)->count(),
                'inactive' => Staff::query()->where('is_active', false)->count(),
                'monthly_payroll' => (float) Staff::query()->where('is_active', true)->sum('salary'),
                'new_this_month' => Staff::query()->whereBetween('joining_date', [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()])->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);

        $data['staff_code'] = filled($data['staff_code'] ?? null)
            ? $data['staff_code']
            : $this->generateStaffCode();
        $data['salary'] = $data['salary'] ?? 0;
        $data['user_id'] = filled($data['user_id'] ?? null) ? $data['user_id'] : null;
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $data['image'] = $this->storeImage($request->file('image'), null, 'staff');

        Staff::query()->create($data);

        return redirect()->route('admin.staff.index')
            ->with('success', 'Staff member added successfully.');
    }

    public function update(Request $request, Staff $staff): RedirectResponse
    {
        $data = $this->validated($request, $staff);

        if (blank($data['staff_code'] ?? null)) {
            unset($data['staff_code']);
        }

        $data['salary'] = $data['salary'] ?? 0;
        $data['user_id'] = filled($data['user_id'] ?? null) ? $data['user_id'] : null;
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);
        $data['image'] = $this->storeImage($request->file('image'), $staff->image, 'staff');

        $staff->update($data);

        return redirect()->route('admin.staff.index')
            ->with('success', 'Staff member updated successfully.');
    }

    public function updateStatus(Request $request, Staff $staff): RedirectResponse
    {
        $staff->update(['is_active' => $request->boolean('is_active')]);

        return back()->with('success', 'Staff status updated successfully.');
    }

    public function destroy(Staff $staff): RedirectResponse
    {
        $this->deleteImage($staff->image, 'staff');

        $staff->update(['user_id' => null]);
        $staff->delete();

        return redirect()->route('admin.staff.index')
            ->with('success', 'Staff member removed successfully.');
    }

    private function validated(Request $request, ?Staff $staff = null): array
    {
        return $request->validate([
            'user_id' => [
                'nullable',
                'exists:users,id',
                Rule::unique('staff', 'user_id')->ignore($staff?->id)->whereNull('deleted_at'),
            ],
            'staff_code' => [
                'nullable',
                'string',
                'max:50',
                Rule::unique('staff', 'staff_code')->ignore($staff?->id),
            ],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'designation' => ['required', 'string', 'max:100'],
            'salary' => ['nullable', 'numeric', 'min:0', 'max:9999999'],
            'joining_date' => ['nullable', 'date'],
            'image' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }

    private function generateStaffCode(): string
    {
        $next = ((int) Staff::withTrashed()->max('id')) + 1;

        do {
            $code = 'STF-'.str_pad((string) $next, 4, '0', STR_PAD_LEFT);
            $next++;
        } while (Staff::withTrashed()->where('staff_code', $code)->exists());

        return $code;
    }
}
