import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Armchair,
    CalendarCheck,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    Clock,
    RefreshCw,
    Search,
    Trash2,
    Users,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../Components/Admin/StatusBadge';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['reservations', 'filters', 'stats'],
};

function formatTime(value) {
    if (!value) return '';
    const [hour, minute] = value.split(':');
    const date = new Date();
    date.setHours(Number(hour), Number(minute));
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function Stat({ icon: Icon, label, value, tone }) {
    const tones = {
        brand: 'bg-brand/10 text-brand',
        amber: 'bg-amber-100 text-amber-700',
        green: 'bg-green-100 text-green-700',
        charcoal: 'bg-charcoal/5 text-charcoal',
    };
    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
                    <Icon size={18} />
                </span>
                <div>
                    <p className="text-xl font-bold text-charcoal">{value}</p>
                    <p className="text-xs font-medium text-charcoal/50">{label}</p>
                </div>
            </div>
        </div>
    );
}

export default function ReservationsIndex({
    reservations,
    filters = {},
    stats = {},
    statuses = [],
    tables = [],
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [assigning, setAssigning] = useState(null);
    const assignForm = useForm({ table_id: '' });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.reservations.index'),
                { search, status: filters.status || '', date: filters.date || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status, filters.date]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.reservations.index'),
            { search, status: filters.status, date: filters.date, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.reservations.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const updateStatus = (reservation, status) => {
        router.patch(
            route('admin.reservations.status', reservation.id),
            { status },
            { preserveScroll: true },
        );
    };

    const openAssign = (reservation) => {
        setAssigning(reservation);
        assignForm.clearErrors();
        assignForm.setData('table_id', reservation.table_id ?? '');
    };

    const submitAssign = (event) => {
        event.preventDefault();
        assignForm.patch(route('admin.reservations.table', assigning.id), {
            preserveScroll: true,
            onSuccess: () => setAssigning(null),
        });
    };

    const destroy = (reservation) => {
        if (!confirm(`Remove the reservation for ${reservation.guest_name}?`)) return;
        router.delete(route('admin.reservations.destroy', reservation.id), {
            preserveScroll: true,
        });
    };

    const data = reservations?.data ?? [];
    const pageLinks = (reservations?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = reservations?.links?.[0];
    const nextLink = reservations?.links?.[reservations.links.length - 1];
    const hasFilters = filters.search || filters.status || filters.date;

    return (
        <AuthenticatedLayout title="Reservations">
            <Head title="Reservations" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Stat icon={CalendarDays} label="Today" value={stats.today ?? 0} tone="brand" />
                <Stat icon={Clock} label="Pending" value={stats.pending ?? 0} tone="amber" />
                <Stat icon={CalendarCheck} label="Upcoming" value={stats.upcoming ?? 0} tone="green" />
                <Stat icon={Users} label="Total" value={stats.total ?? 0} tone="charcoal" />
            </div>

            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-xs">
                    <Search
                        size={17}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search guest, phone or email..."
                        className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        {statuses.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={filters.date || ''}
                        onChange={(event) => applyFilter('date', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    />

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
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[940px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Guest</th>
                                <th className="px-5 py-3.5 font-semibold">Date &amp; Time</th>
                                <th className="px-5 py-3.5 font-semibold">Party</th>
                                <th className="px-5 py-3.5 font-semibold">Table</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 font-semibold">Update</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <CalendarDays size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No reservations found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Adjust the filters or wait for new bookings.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((reservation) => (
                                <tr key={reservation.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <p className="font-semibold text-charcoal">
                                            {reservation.guest_name}
                                        </p>
                                        <p className="text-xs text-charcoal/40">
                                            {reservation.phone || reservation.email || '—'}
                                        </p>
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        <p className="font-medium text-charcoal">
                                            {new Date(
                                                reservation.reservation_date,
                                            ).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        </p>
                                        <p className="text-xs text-charcoal/40">
                                            {formatTime(reservation.reservation_time)}
                                        </p>
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {reservation.guests} guests
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {reservation.table ? (
                                            <span>
                                                #{reservation.table.table_number}
                                                {reservation.table.name
                                                    ? ` · ${reservation.table.name}`
                                                    : ''}
                                            </span>
                                        ) : (
                                            <span className="text-charcoal/35">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge status={reservation.status} />
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <select
                                            value={reservation.status}
                                            onChange={(event) =>
                                                updateStatus(reservation, event.target.value)
                                            }
                                            className="rounded-lg border border-charcoal/15 bg-white px-2.5 py-1.5 text-xs text-charcoal outline-none transition focus:border-brand"
                                        >
                                            {statuses.map((status) => (
                                                <option key={status.value} value={status.value}>
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openAssign(reservation)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Armchair size={13} /> Table
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(reservation)}
                                                className="inline-flex items-center justify-center rounded-lg border border-charcoal/15 p-1.5 text-charcoal/60 transition hover:border-brand hover:bg-brand hover:text-cream"
                                                aria-label="Delete reservation"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {reservations?.last_page > 1 && (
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

            {assigning && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <div>
                                <h2 className="font-serif text-lg font-bold text-charcoal">
                                    Assign Table
                                </h2>
                                <p className="text-xs text-charcoal/50">
                                    {assigning.guest_name} · {assigning.guests} guests
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setAssigning(null)}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submitAssign} className="space-y-4 px-6 py-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Table
                                </label>
                                <select
                                    value={assignForm.data.table_id}
                                    onChange={(event) =>
                                        assignForm.setData('table_id', event.target.value)
                                    }
                                    className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                                >
                                    <option value="">Unassigned</option>
                                    {tables.map((table) => (
                                        <option key={table.id} value={table.id}>
                                            #{table.table_number}
                                            {table.name ? ` · ${table.name}` : ''} — {table.capacity}{' '}
                                            seats ({table.status})
                                        </option>
                                    ))}
                                </select>
                                {assignForm.errors.table_id && (
                                    <p className="mt-1 text-xs font-medium text-brand">
                                        {assignForm.errors.table_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setAssigning(null)}
                                    className="rounded-full border border-charcoal/15 px-5 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-charcoal/30"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={assignForm.processing}
                                    className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    <Armchair size={15} /> Save Table
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
