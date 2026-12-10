<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'role' => $request->string('role')->toString(),
        ];

        $users = User::query()
            ->with(['roles:id,name', 'staff:id,user_id,designation'])
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")))
            ->when($filters['role'], fn ($query, $role) => $query->whereHas('roles', fn ($q) => $q->where('name', $role)))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name')->values(),
                'staff_designation' => $user->staff?->designation,
                'is_self' => $user->id === auth()->id(),
                'created_at' => $user->created_at?->toDateString(),
            ]);

        return Inertia::render('Admin/System/Users/Index', [
            'users' => $users,
            'filters' => $filters,
            'roles' => Role::query()
                ->withCount('permissions')
                ->orderBy('name')
                ->get(['id', 'name']),
            'stats' => [
                'total' => User::query()->count(),
                'super_admins' => User::query()->whereHas('roles', fn ($query) => $query->where('name', 'Super Admin'))->count(),
                'staff_accounts' => User::query()->whereHas('staff')->count(),
                'roles' => Role::query()->count(),
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', 'exists:roles,name'],
        ]);

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);

        $user->syncRoles($data['roles']);

        return back()->with('success', 'User account created successfully.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', 'exists:roles,name'],
        ]);

        if ($user->is(auth()->user()) && $this->roleNames($user) !== collect($data['roles'])->sort()->values()->all()) {
            return back()->withErrors([
                'roles' => 'You cannot change your own role assignments.',
            ]);
        }

        if (
            $user->hasRole('Super Admin')
            && ! in_array('Super Admin', $data['roles'], true)
            && User::query()->whereHas('roles', fn ($query) => $query->where('name', 'Super Admin'))->count() <= 1
        ) {
            return back()->withErrors([
                'roles' => 'At least one Super Admin account must remain.',
            ]);
        }

        $attributes = [
            'name' => $data['name'],
            'email' => $data['email'],
        ];

        if (filled($data['password'] ?? null)) {
            $attributes['password'] = $data['password'];
        }

        $user->update($attributes);
        $user->syncRoles($data['roles']);

        return back()->with('success', 'User account updated successfully.');
    }

    public function destroy(User $user): RedirectResponse
    {
        if ($user->is(auth()->user())) {
            return back()->with('error', 'You cannot delete your own account.');
        }

        if (
            $user->hasRole('Super Admin')
            && User::query()->whereHas('roles', fn ($query) => $query->where('name', 'Super Admin'))->count() <= 1
        ) {
            return back()->with('error', 'At least one Super Admin account must remain.');
        }

        $user->delete();

        return back()->with('success', 'User account deleted successfully.');
    }

    /**
     * @return array<int, string>
     */
    private function roleNames(User $user): array
    {
        return $user->roles()->pluck('name')->sort()->values()->all();
    }
}
