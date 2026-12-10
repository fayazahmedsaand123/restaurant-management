import { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Banknote,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Trash2,
    UserCog,
    UserX,
    Users,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['attendances', 'filters', 'stats'],
};

const statusLabels = {
    present: 'Present',
    absent: 'Absent',
    late: 'Late',
    half_day: 'Half Day',
    leave: 'On Leave',
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
        red: 'bg-red-100 text-red-700',
        brand: 'bg-brand/10 text-brand',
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

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

function StaffAvatar({ member }) {
    if (member?.image) {
        return (
            <img
                src={`/${member.image.replace(/^\/+/, '')}`}
                alt={member.name}
                className="h-9 w-9 shrink-0 rounded-full object-cover"
            />
        );
    }

    return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
            {initials(member?.name || '?')}
        </span>
    );
}

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

export default function AttendanceIndex({
    attendances,
    filters = {},
    statuses = [],
    staffOptions = [],
    stats = {},
}) {
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        staff_id: '',
        date: filters.date,
        status: 'present',
        check_in: '09:00',
        check_out: '17:00',
        notes: '',
    });

    useEffect(() => {
        form.setData('date', filters.date);
    }, [filters.date]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.staff.attendance.index'),
            {
                date: filters.date,
                staff: filters.staff,
                status: filters.status,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.staff.attendance.index'), { date: filters.date }, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const openNew = (staffId = '') => {
        setEditing(null);
        form.setData({
            staff_id: staffId ? String(staffId) : '',
            date: filters.date,
            status: 'present',
            check_in: '09:00',
            check_out: '17:00',
            notes: '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (attendance) => {
        setEditing(attendance);
        form.setData({
            staff_id: String(attendance.staff_id),
            date: attendance.date,
            status: attendance.status,
            check_in: attendance.check_in || '',
            check_out: attendance.check_out || '',
            notes: attendance.notes || '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setEditing(null);
        form.clearErrors();
    };

    const changeStatus = (status) => {
        form.setData((current) => ({
            ...current,
            status,
            check_in: ['absent', 'leave'].includes(status) ? '' : current.check_in || '09:00',
            check_out: ['absent', 'leave'].includes(status) ? '' : current.check_out || '17:00',
        }));
    };

    const submit = (event) => {
        event.preventDefault();
        form.post(route('admin.staff.attendance.store'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        });
    };

    const destroy = (attendance) => {
        if (!confirm(`Delete attendance for ${attendance.staff?.name || 'this staff member'}?`)) {
            return;
        }
        router.delete(route('admin.staff.attendance.destroy', attendance.id), {
            preserveScroll: true,
        });
    };

    const data = attendances?.data ?? [];
    const filteredStaff = staffOptions.filter((member) =>
        `${member.name} ${member.staff_code} ${member.designation}`
            .toLowerCase()
            .includes(search.toLowerCase()),
    );
    const pageLinks = (attendances?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = attendances?.links?.[0];
    const nextLink = attendances?.links?.[attendances.links.length - 1];
    const hasFilters = filters.staff || filters.status;

    return (
        <AuthenticatedLayout title="Attendance">
            <Head title="Attendance" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard icon={Users} label="Active Staff" value={stats.active_staff ?? 0} />
                <StatCard
                    icon={CheckCircle2}
                    label="Present"
                    value={stats.present ?? 0}
                    tone="green"
                />
                <StatCard icon={Clock} label="Late" value={stats.late ?? 0} tone="amber" />
                <StatCard icon={UserX} label="Absent" value={stats.absent ?? 0} tone="red" />
                <StatCard
                    icon={CalendarDays}
                    label="Unmarked"
                    value={stats.unmarked ?? 0}
                    tone="brand"
                />
            </div>

            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                        type="date"
                        value={filters.date || ''}
                        onChange={(event) => applyFilter('date', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    />

                    <select
                        value={filters.staff || ''}
                        onChange={(event) => applyFilter('staff', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All staff</option>
                        {staffOptions.map((member) => (
                            <option key={member.id} value={member.id}>
                                {member.name} ({member.staff_code})
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        {statuses.map((status) => (
                            <option key={status} value={status}>
                                {statusLabels[status] || status}
                            </option>
                        ))}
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
                        href={route('admin.staff.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <UserCog size={16} /> Staff
                    </Link>
                    <Link
                        href={route('admin.staff.salaries.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <Banknote size={16} /> Payroll
                    </Link>
                    <button
                        type="button"
                        onClick={() => openNew()}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> Mark Attendance
                    </button>
                </div>
            </div>

            {stats.unmarked > 0 && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        <strong>{stats.unmarked}</strong> active staff member(s) have not been
                        marked for {filters.date}.
                    </p>
                    <button
                        type="button"
                        onClick={() => openNew()}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
                    >
                        <Plus size={14} /> Mark Attendance
                    </button>
                </div>
            )}

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Staff Member</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 font-semibold">Check In</th>
                                <th className="px-5 py-3.5 font-semibold">Check Out</th>
                                <th className="px-5 py-3.5 font-semibold">Notes</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <CalendarDays size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No attendance recorded
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Mark attendance for {filters.date} to get started.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((attendance) => (
                                <tr key={attendance.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <StaffAvatar member={attendance.staff} />
                                            <div>
                                                <p className="font-semibold text-charcoal">
                                                    {attendance.staff?.name || 'Deleted staff'}
                                                </p>
                                                <p className="text-xs text-charcoal/40">
                                                    {attendance.staff?.staff_code}
                                                    {attendance.staff?.designation
                                                        ? ` · ${attendance.staff.designation}`
                                                        : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge status={attendance.status} type="attendance" />
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {attendance.check_in || '—'}
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {attendance.check_out || '—'}
                                    </td>
                                    <td className="max-w-[240px] px-5 py-3.5 text-charcoal/60">
                                        <p className="truncate">{attendance.notes || '—'}</p>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(attendance)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(attendance)}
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

            {attendances?.last_page > 1 && (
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
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                {editing ? 'Edit Attendance' : 'Mark Attendance'}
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

                        <form onSubmit={submit} className="space-y-4 px-6 py-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Staff Member
                                </label>
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search staff..."
                                    className={`${inputClass} mb-2`}
                                />
                                <select
                                    value={form.data.staff_id}
                                    onChange={(event) =>
                                        form.setData('staff_id', event.target.value)
                                    }
                                    className={inputClass}
                                >
                                    <option value="">Select staff member</option>
                                    {filteredStaff.map((member) => (
                                        <option key={member.id} value={member.id}>
                                            {member.name} ({member.staff_code})
                                            {member.is_active ? '' : ' · Inactive'}
                                        </option>
                                    ))}
                                </select>
                                <FieldError message={form.errors.staff_id} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        value={form.data.date}
                                        onChange={(event) =>
                                            form.setData('date', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.date} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Status
                                    </label>
                                    <select
                                        value={form.data.status}
                                        onChange={(event) => changeStatus(event.target.value)}
                                        className={inputClass}
                                    >
                                        {statuses.map((status) => (
                                            <option key={status} value={status}>
                                                {statusLabels[status] || status}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError message={form.errors.status} />
                                </div>
                            </div>

                            {!['absent', 'leave'].includes(form.data.status) && (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                            Check In
                                        </label>
                                        <input
                                            type="time"
                                            value={form.data.check_in}
                                            onChange={(event) =>
                                                form.setData('check_in', event.target.value)
                                            }
                                            className={inputClass}
                                        />
                                        <FieldError message={form.errors.check_in} />
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                            Check Out
                                        </label>
                                        <input
                                            type="time"
                                            value={form.data.check_out}
                                            onChange={(event) =>
                                                form.setData('check_out', event.target.value)
                                            }
                                            className={inputClass}
                                        />
                                        <FieldError message={form.errors.check_out} />
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Notes
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.data.notes}
                                    onChange={(event) =>
                                        form.setData('notes', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Optional note..."
                                />
                                <FieldError message={form.errors.notes} />
                            </div>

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
                                    <Save size={15} /> Save Attendance
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
