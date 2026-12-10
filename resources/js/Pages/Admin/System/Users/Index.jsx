import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    KeyRound,
    Pencil,
    Plus,
    Search,
    ShieldCheck,
    Trash2,
    UserCog,
    UserPlus,
    Users,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['users', 'filters', 'stats'],
};

const roleTones = {
    'Super Admin': 'bg-brand/10 text-brand border-brand/20',
    Admin: 'bg-amber-100 text-amber-700 border-amber-200',
    Manager: 'bg-blue-100 text-blue-700 border-blue-200',
    Cashier: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Chef: 'bg-purple-100 text-purple-700 border-purple-200',
    Waiter: 'bg-sky-100 text-sky-700 border-sky-200',
    'Inventory Manager': 'bg-charcoal/5 text-charcoal/70 border-charcoal/10',
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        brand: 'bg-brand/10 text-brand',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
    };

    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                        {label}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-charcoal">{value}</p>
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${tones[tone]}`}>
                    <Icon size={20} />
                </span>
            </div>
        </div>
    );
}

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

function RoleBadge({ role }) {
    return (
        <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                roleTones[role] ?? roleTones['Inventory Manager']
            }`}
        >
            {role}
        </span>
    );
}

export default function UsersIndex({ users, filters = {}, roles = [], stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        roles: [],
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.users.index'),
                { search, role: filters.role || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.role]);

    const applyRoleFilter = (role) => {
        router.get(
            route('admin.users.index'),
            { search, role },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.users.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (user) => {
        setEditing(user);
        form.clearErrors();
        form.setData({
            name: user.name,
            email: user.email,
            password: '',
            password_confirmation: '',
            roles: [...(user.roles ?? [])],
        });
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setEditing(null);
        form.reset();
        form.clearErrors();
    };

    const toggleRole = (role) => {
        const selected = form.data.roles.includes(role)
            ? form.data.roles.filter((item) => item !== role)
            : [...form.data.roles, role];
        form.setData('roles', selected);
    };

    const submit = (event) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editing) {
            form.patch(route('admin.users.update', editing.id), options);
        } else {
            form.post(route('admin.users.store'), options);
        }
    };

    const destroy = (user) => {
        if (user.is_self) return;
        if (!confirm(`Delete user account "${user.name}"?`)) return;
        router.delete(route('admin.users.destroy', user.id), { preserveScroll: true });
    };

    const data = users?.data ?? [];
    const pageLinks = (users?.links ?? []).filter(
        (link) => !/previous|next|A�|A�/i.test(link.label),
    );
    const prevLink = users?.links?.[0];
    const nextLink = users?.links?.[users.links.length - 1];
    const hasFilters = filters.search || filters.role;

    return (
        <AuthenticatedLayout title="User Accounts">
            <Head title="User Accounts" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Users} label="Total Users" value={stats.total ?? 0} />
                <StatCard icon={ShieldCheck} label="Super Admins" value={stats.super_admins ?? 0} tone="brand" />
                <StatCard icon={UserCog} label="Staff Accounts" value={stats.staff_accounts ?? 0} tone="green" />
                <StatCard icon={KeyRound} label="Roles" value={stats.roles ?? 0} tone="amber" />
            </div>

            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search users..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.role || ''}
                        onChange={(event) => applyRoleFilter(event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All roles</option>
                        {roles.map((role) => (
                            <option key={role.id} value={role.name}>
                                {role.name}
                            </option>
                        ))}
                    </select>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-charcoal/50 transition hover:text-brand"
                        >
                            <X size={14} /> Clear
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                >
                    <Plus size={17} /> New User
                </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="bg-cream/50 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3 font-semibold">User</th>
                                <th className="px-5 py-3 font-semibold">Roles</th>
                                <th className="px-5 py-3 font-semibold">Created</th>
                                <th className="px-5 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-5 py-12 text-center text-charcoal/45">
                                        No user accounts found.
                                    </td>
                                </tr>
                            )}
                            {data.map((user) => (
                                <tr key={user.id} className="transition hover:bg-cream/20">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/10 font-serif text-sm font-bold text-brand">
                                                {initials(user.name)}
                                            </span>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="truncate font-semibold text-charcoal">
                                                        {user.name}
                                                    </p>
                                                    {user.is_self && (
                                                        <span className="rounded-full bg-charcoal/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-charcoal/50">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="truncate text-xs text-charcoal/50">{user.email}</p>
                                                {user.staff_designation && (
                                                    <p className="truncate text-xs text-charcoal/40">
                                                        {user.staff_designation}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {user.roles.length === 0 && (
                                                <span className="text-xs text-charcoal/40">No roles</span>
                                            )}
                                            {user.roles.map((role) => (
                                                <RoleBadge key={role} role={role} />
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-xs text-charcoal/50">{user.created_at}</td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(user)}
                                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-brand"
                                                title="Edit user"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(user)}
                                                disabled={user.is_self}
                                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                                                title={user.is_self ? 'You cannot delete your own account' : 'Delete user'}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-3 border-t border-charcoal/10 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-charcoal/45">
                        Showing {users?.from ?? 0}-{users?.to ?? 0} of {users?.total ?? 0} users
                    </p>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => goToPage(prevLink?.url)}
                            disabled={!prevLink?.url}
                            className="rounded-lg p-2 text-charcoal/60 transition hover:bg-charcoal/5 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <ChevronLeft size={17} />
                        </button>
                        {pageLinks.map((link, index) => (
                            <button
                                key={`${link.label}-${index}`}
                                type="button"
                                onClick={() => goToPage(link.url)}
                                disabled={!link.url}
                                className={`min-w-8 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                                    link.active
                                        ? 'bg-brand text-cream'
                                        : 'text-charcoal/60 hover:bg-charcoal/5'
                                }`}
                            >
                                {link.label}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => goToPage(nextLink?.url)}
                            disabled={!nextLink?.url}
                            className="rounded-lg p-2 text-charcoal/60 transition hover:bg-charcoal/5 disabled:cursor-not-allowed disabled:opacity-30"
                        >
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-5 py-4">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-charcoal">
                                    {editing ? 'Edit User Account' : 'New User Account'}
                                </h2>
                                <p className="mt-0.5 text-xs text-charcoal/50">
                                    {editing
                                        ? 'Update account details and access roles.'
                                        : 'Create an account and assign its roles.'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-4 px-5 py-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal">
                                    Full Name <span className="text-brand">*</span>
                                </label>
                                <input
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    placeholder="e.g. Ayesha Khan"
                                    className={inputClass}
                                />
                                <FieldError message={form.errors.name} />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal">
                                    Email Address <span className="text-brand">*</span>
                                </label>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    placeholder="name@restaurant.test"
                                    className={inputClass}
                                />
                                <FieldError message={form.errors.email} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal">
                                        {editing ? 'New Password' : 'Password'}{' '}
                                        {!editing && <span className="text-brand">*</span>}
                                    </label>
                                    <input
                                        type="password"
                                        value={form.data.password}
                                        onChange={(event) => form.setData('password', event.target.value)}
                                        placeholder={editing ? 'Leave blank to keep' : 'Minimum 8 characters'}
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.password} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal">
                                        Confirm Password
                                    </label>
                                    <input
                                        type="password"
                                        value={form.data.password_confirmation}
                                        onChange={(event) =>
                                            form.setData('password_confirmation', event.target.value)
                                        }
                                        placeholder="Repeat password"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="text-sm font-medium text-charcoal">
                                        Roles <span className="text-brand">*</span>
                                    </label>
                                    <span className="text-xs text-charcoal/45">
                                        {form.data.roles.length} selected
                                    </span>
                                </div>
                                <div className="grid gap-2 sm:grid-cols-2">
                                    {roles.map((role) => {
                                        const checked = form.data.roles.includes(role.name);
                                        return (
                                            <button
                                                key={role.id}
                                                type="button"
                                                onClick={() => toggleRole(role.name)}
                                                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                                                    checked
                                                        ? 'border-brand bg-brand/5'
                                                        : 'border-charcoal/10 hover:border-charcoal/25'
                                                }`}
                                            >
                                                <span
                                                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                                                        checked
                                                            ? 'border-brand bg-brand text-cream'
                                                            : 'border-charcoal/25 bg-white'
                                                    }`}
                                                >
                                                    {checked && <span className="text-[10px]">✓</span>}
                                                </span>
                                                <span>
                                                    <span className="block text-sm font-medium text-charcoal">
                                                        {role.name}
                                                    </span>
                                                    <span className="block text-[11px] text-charcoal/45">
                                                        {role.permissions_count} permissions
                                                    </span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                <FieldError message={form.errors.roles} />
                                <FieldError message={form.errors['roles.0']} />
                            </div>

                            <div className="flex items-center justify-end gap-2 border-t border-charcoal/10 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-charcoal/15 px-4 py-2.5 text-sm font-medium text-charcoal transition hover:bg-charcoal/5"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    <UserPlus size={16} />
                                    {form.processing
                                        ? 'Saving...'
                                        : editing
                                          ? 'Update User'
                                          : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
