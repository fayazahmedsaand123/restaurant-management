import { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Banknote,
    CalendarCheck,
    ChevronLeft,
    ChevronRight,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Trash2,
    TrendingUp,
    UserCheck,
    UserCog,
    UserPlus,
    UserX,
    Users,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import { asset, formatPrice } from '../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['staff', 'filters', 'stats'],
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

function Avatar({ member, size = 'h-10 w-10', text = 'text-sm' }) {
    if (member.image) {
        return (
            <img
                src={asset(member.image)}
                alt={member.name}
                className={`${size} shrink-0 rounded-full object-cover`}
            />
        );
    }

    return (
        <span
            className={`${size} flex shrink-0 items-center justify-center rounded-full bg-brand/10 font-serif ${text} font-bold text-brand`}
        >
            {initials(member.name)}
        </span>
    );
}

export default function StaffIndex({ staff, filters = {}, designations = [], users = [], stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [preview, setPreview] = useState(null);

    const form = useForm({
        user_id: '',
        staff_code: '',
        name: '',
        email: '',
        phone: '',
        designation: '',
        salary: '',
        joining_date: '',
        is_active: true,
        image: null,
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.staff.index'),
                {
                    search,
                    designation: filters.designation || '',
                    status: filters.status || '',
                },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.designation, filters.status]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.staff.index'),
            {
                search,
                designation: filters.designation,
                status: filters.status,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.staff.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const openCreate = () => {
        setEditing(null);
        setPreview(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (member) => {
        setEditing(member);
        setPreview(member.image ? asset(member.image) : null);
        form.clearErrors();
        form.setData({
            user_id: member.user_id ?? '',
            staff_code: member.staff_code ?? '',
            name: member.name,
            email: member.email ?? '',
            phone: member.phone ?? '',
            designation: member.designation,
            salary: member.salary ?? '',
            joining_date: member.joining_date ?? '',
            is_active: member.is_active,
            image: null,
        });
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setEditing(null);
        setPreview(null);
        form.reset();
        form.clearErrors();
    };

    const chooseImage = (event) => {
        const file = event.target.files?.[0] ?? null;
        form.setData('image', file);
        setPreview(file ? URL.createObjectURL(file) : editing?.image ? asset(editing.image) : null);
    };

    const submit = (event) => {
        event.preventDefault();

        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editing) {
            form.post(route('admin.staff.update', editing.id), options);
        } else {
            form.post(route('admin.staff.store'), options);
        }
    };

    const toggleStatus = (member) => {
        router.patch(
            route('admin.staff.status', member.id),
            { is_active: !member.is_active },
            { preserveScroll: true },
        );
    };

    const destroy = (member) => {
        if (!confirm(`Remove "${member.name}" from staff?`)) return;
        router.delete(route('admin.staff.destroy', member.id), { preserveScroll: true });
    };

    const data = staff?.data ?? [];
    const pageLinks = (staff?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = staff?.links?.[0];
    const nextLink = staff?.links?.[staff.links.length - 1];
    const hasFilters = filters.search || filters.designation || filters.status;

    return (
        <AuthenticatedLayout title="Staff">
            <Head title="Staff" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Users} label="Total Staff" value={stats.total ?? 0} />
                <StatCard icon={UserCheck} label="Active" value={stats.active ?? 0} tone="green" />
                <StatCard
                    icon={UserPlus}
                    label="Joined This Month"
                    value={stats.new_this_month ?? 0}
                    tone="amber"
                />
                <StatCard
                    icon={Banknote}
                    label="Monthly Payroll"
                    value={formatPrice(stats.monthly_payroll ?? 0, 'Rs')}
                    tone="brand"
                />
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
                            placeholder="Search name, code or contact..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.designation || ''}
                        onChange={(event) => applyFilter('designation', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All designations</option>
                        {designations.map((designation) => (
                            <option key={designation} value={designation}>
                                {designation}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-medium text-charcoal/60 transition hover:border-brand hover:text-brand"
                        >
                            <RefreshCw size={14} /> Reset
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href={route('admin.staff.attendance.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <CalendarCheck size={16} /> Attendance
                    </Link>
                    <Link
                        href={route('admin.staff.salaries.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <Banknote size={16} /> Payroll
                    </Link>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> Add Staff
                    </button>
                </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[960px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Staff Member</th>
                                <th className="px-5 py-3.5 font-semibold">Designation</th>
                                <th className="px-5 py-3.5 font-semibold">Contact</th>
                                <th className="px-5 py-3.5 font-semibold">Salary</th>
                                <th className="px-5 py-3.5 font-semibold">Joined</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <UserCog size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No staff members found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Adjust your filters or add your first team member.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((member) => (
                                <tr key={member.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <Avatar member={member} />
                                            <div>
                                                <p className="font-semibold text-charcoal">
                                                    {member.name}
                                                </p>
                                                <p className="text-xs text-charcoal/40">
                                                    {member.staff_code}
                                                    {member.user ? ` · ${member.user}` : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {member.designation}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <p className="text-charcoal/60">{member.email || '—'}</p>
                                        <p className="text-xs text-charcoal/40">
                                            {member.phone || 'No phone'}
                                        </p>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-charcoal">
                                        {formatPrice(member.salary, 'Rs')}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                        {member.joining_date || '—'}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                member.is_active
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-charcoal/10 text-charcoal/60'
                                            }`}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                            {member.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => toggleStatus(member)}
                                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-cream hover:text-brand"
                                                title={member.is_active ? 'Deactivate' : 'Activate'}
                                            >
                                                {member.is_active ? (
                                                    <UserX size={15} />
                                                ) : (
                                                    <UserCheck size={15} />
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openEdit(member)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(member)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:bg-brand hover:text-cream"
                                                aria-label="Delete"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {staff?.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        type="button"
                        onClick={() => goToPage(prevLink?.url)}
                        disabled={!prevLink?.url}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-40"
                        aria-label="Previous page"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    {pageLinks.map((link) => (
                        <button
                            key={link.label}
                            type="button"
                            onClick={() => goToPage(link.url)}
                            disabled={!link.url}
                            className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold transition ${
                                link.active
                                    ? 'bg-brand text-cream'
                                    : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-brand hover:text-brand'
                            } disabled:opacity-40`}
                        >
                            {link.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => goToPage(nextLink?.url)}
                        disabled={!nextLink?.url}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-40"
                        aria-label="Next page"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}

            {open && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4 backdrop-blur-sm sm:items-center">
                    <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                {editing ? 'Edit Staff Member' : 'Add Staff Member'}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-5 px-6 py-5">
                            <div className="flex items-center gap-4">
                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Preview"
                                        className="h-16 w-16 rounded-full object-cover"
                                    />
                                ) : (
                                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 font-serif text-xl font-bold text-brand">
                                        {initials(form.data.name || 'New Staff')}
                                    </span>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-charcoal/70">Photo</p>
                                    <p className="text-xs text-charcoal/40">
                                        JPG, PNG or WebP up to 4 MB
                                    </p>
                                    <label className="mt-1 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
                                        Choose image
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={chooseImage}
                                            className="hidden"
                                        />
                                    </label>
                                    <FieldError message={form.errors.image} />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Full Name
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData('name', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="e.g. Ayesha Khan"
                                    />
                                    <FieldError message={form.errors.name} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Staff Code
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.staff_code}
                                        onChange={(event) =>
                                            form.setData('staff_code', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="Auto-generated if blank"
                                    />
                                    <FieldError message={form.errors.staff_code} />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Designation
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.designation}
                                        onChange={(event) =>
                                            form.setData('designation', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="e.g. Head Chef"
                                    />
                                    <FieldError message={form.errors.designation} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Monthly Salary
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.salary}
                                        onChange={(event) =>
                                            form.setData('salary', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="0"
                                    />
                                    <FieldError message={form.errors.salary} />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Email
                                    </label>
                                    <input
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData('email', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.email} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData('phone', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.phone} />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Joining Date
                                    </label>
                                    <input
                                        type="date"
                                        value={form.data.joining_date}
                                        onChange={(event) =>
                                            form.setData('joining_date', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.joining_date} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Linked Account
                                    </label>
                                    <select
                                        value={form.data.user_id}
                                        onChange={(event) =>
                                            form.setData('user_id', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">No linked account</option>
                                        {users.map((user) => (
                                            <option key={user.id} value={user.id}>
                                                {user.name} ({user.email})
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError message={form.errors.user_id} />
                                </div>
                            </div>

                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-charcoal/15 px-3.5 py-2.5 text-sm text-charcoal">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(event) =>
                                        form.setData('is_active', event.target.checked)
                                    }
                                    className="h-4 w-4 accent-brand"
                                />
                                Active team member
                            </label>

                            <div className="flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-full border border-charcoal/15 px-5 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-charcoal/30"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    <Save size={15} />
                                    {editing ? 'Save Changes' : 'Add Staff'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
