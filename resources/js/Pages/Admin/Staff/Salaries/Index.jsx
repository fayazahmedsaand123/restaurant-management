import { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Banknote,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    FileText,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Trash2,
    UserCog,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['salaries', 'filters', 'stats', 'periodLabel'],
};

const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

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

export default function SalariesIndex({
    salaries,
    filters = {},
    statuses = [],
    periodLabel,
    stats = {},
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        basic: '',
        allowances: '',
        deductions: '',
        status: 'pending',
        paid_on: '',
        notes: '',
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.staff.salaries.index'),
                {
                    month: filters.month,
                    year: filters.year,
                    status: filters.status || '',
                    search,
                },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.month, filters.year, filters.status]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.staff.salaries.index'),
            {
                month: filters.month,
                year: filters.year,
                status: filters.status,
                search,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(
            route('admin.staff.salaries.index'),
            { month: filters.month, year: filters.year },
            visitOptions,
        );
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const generate = () => {
        if (!confirm(`Generate payroll for ${periodLabel}? Existing payslips are kept.`)) return;
        router.post(
            route('admin.staff.salaries.generate'),
            { month: filters.month, year: filters.year },
            { preserveScroll: true },
        );
    };

    const openEdit = (salary) => {
        setEditing(salary);
        form.setData({
            basic: salary.basic,
            allowances: salary.allowances,
            deductions: salary.deductions,
            status: salary.status,
            paid_on: salary.paid_on || '',
            notes: salary.notes || '',
        });
        form.clearErrors();
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setEditing(null);
        form.reset();
        form.clearErrors();
    };

    const changeStatus = (status) => {
        form.setData((current) => ({
            ...current,
            status,
            paid_on:
                status === 'paid' && !current.paid_on
                    ? new Date().toISOString().slice(0, 10)
                    : current.paid_on,
        }));
    };

    const submit = (event) => {
        event.preventDefault();
        form.post(route('admin.staff.salaries.update', editing.id), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        });
    };

    const destroy = (salary) => {
        if (!confirm(`Delete the payslip for ${salary.staff?.name || 'this staff member'}?`)) {
            return;
        }
        router.delete(route('admin.staff.salaries.destroy', salary.id), {
            preserveScroll: true,
        });
    };

    const data = salaries?.data ?? [];
    const year = Number(filters.year);
    const years = Array.from({ length: 5 }, (_, index) => year - 2 + index).sort(
        (a, b) => b - a,
    );
    const pageLinks = (salaries?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = salaries?.links?.[0];
    const nextLink = salaries?.links?.[salaries.links.length - 1];
    const hasFilters = filters.status || filters.search;
    const previewNet = Math.max(
        0,
        Number(form.data.basic || 0) +
            Number(form.data.allowances || 0) -
            Number(form.data.deductions || 0),
    );

    return (
        <AuthenticatedLayout title="Payroll">
            <Head title="Payroll" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={Banknote}
                    label={`Payroll · ${periodLabel}`}
                    value={formatPrice(stats.payroll_total ?? 0, 'Rs')}
                />
                <StatCard
                    icon={CheckCircle2}
                    label="Paid"
                    value={formatPrice(stats.paid_total ?? 0, 'Rs')}
                    tone="green"
                />
                <StatCard
                    icon={Clock}
                    label="Pending"
                    value={formatPrice(stats.pending_total ?? 0, 'Rs')}
                    tone="amber"
                />
                <StatCard icon={FileText} label="Payslips" value={stats.payslips ?? 0} tone="brand" />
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
                            placeholder="Search staff..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.month || ''}
                        onChange={(event) => applyFilter('month', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        {months.map((month, index) => (
                            <option key={month} value={index + 1}>
                                {month}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.year || ''}
                        onChange={(event) => applyFilter('year', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        {years.map((option) => (
                            <option key={option} value={option}>
                                {option}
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
                                {status === 'paid' ? 'Paid' : 'Pending'}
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
                        href={route('admin.staff.attendance.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <CalendarDays size={16} /> Attendance
                    </Link>
                    <button
                        type="button"
                        onClick={generate}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> Generate Payroll
                    </button>
                </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Staff Member</th>
                                <th className="px-5 py-3.5 font-semibold">Period</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Basic</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Allowances</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Deductions</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Net Salary</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <Banknote size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No payslips for {periodLabel}
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Generate payroll to create payslips for active staff.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((salary) => (
                                <tr key={salary.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <StaffAvatar member={salary.staff} />
                                            <div>
                                                <p className="font-semibold text-charcoal">
                                                    {salary.staff?.name || 'Deleted staff'}
                                                </p>
                                                <p className="text-xs text-charcoal/40">
                                                    {salary.staff?.staff_code}
                                                    {salary.staff?.designation
                                                        ? ` · ${salary.staff.designation}`
                                                        : ''}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                        {months[salary.month - 1]} {salary.year}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-charcoal/60">
                                        {formatPrice(salary.basic, 'Rs')}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-green-600">
                                        +{formatPrice(salary.allowances, 'Rs')}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-red-600">
                                        -{formatPrice(salary.deductions, 'Rs')}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-bold text-charcoal">
                                        {formatPrice(salary.net_salary, 'Rs')}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge status={salary.status} type="salary" />
                                        {salary.paid_on && (
                                            <p className="mt-1 text-[11px] text-charcoal/40">
                                                {salary.paid_on}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(salary)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(salary)}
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

            {salaries?.last_page > 1 && (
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
                        <div className="flex items-start justify-between border-b border-charcoal/10 px-6 py-4">
                            <div>
                                <h2 className="font-serif text-lg font-bold text-charcoal">
                                    Edit Payslip
                                </h2>
                                <p className="text-xs text-charcoal/45">
                                    {editing?.staff?.name} ·{' '}
                                    {editing ? `${months[editing.month - 1]} ${editing.year}` : ''}
                                </p>
                            </div>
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
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Basic
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.basic}
                                        onChange={(event) =>
                                            form.setData('basic', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.basic} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Allowances
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.allowances}
                                        onChange={(event) =>
                                            form.setData('allowances', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.allowances} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Deductions
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.deductions}
                                        onChange={(event) =>
                                            form.setData('deductions', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.deductions} />
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-xl bg-cream/70 px-4 py-3">
                                <span className="text-sm font-medium text-charcoal/60">
                                    Net Salary
                                </span>
                                <span className="font-serif text-lg font-bold text-brand">
                                    {formatPrice(previewNet, 'Rs')}
                                </span>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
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
                                                {status === 'paid' ? 'Paid' : 'Pending'}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError message={form.errors.status} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Paid On
                                    </label>
                                    <input
                                        type="date"
                                        value={form.data.paid_on}
                                        onChange={(event) =>
                                            form.setData('paid_on', event.target.value)
                                        }
                                        className={inputClass}
                                        disabled={form.data.status !== 'paid'}
                                    />
                                    <FieldError message={form.errors.paid_on} />
                                </div>
                            </div>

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
                                    placeholder="Optional payroll note..."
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
                                    <Save size={15} /> Save Payslip
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
