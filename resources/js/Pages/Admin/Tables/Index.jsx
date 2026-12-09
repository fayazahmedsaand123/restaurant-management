import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Armchair,
    MapPin,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Trash2,
    Users,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';

const statusMeta = {
    available: { label: 'Available', badge: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
    occupied: { label: 'Occupied', badge: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
    reserved: { label: 'Reserved', badge: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    cleaning: { label: 'Cleaning', badge: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    maintenance: { label: 'Maintenance', badge: 'bg-slate-200 text-slate-600', dot: 'bg-slate-500' },
};

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['tables', 'filters', 'stats'],
};

function Stat({ label, value, tone }) {
    const tones = {
        brand: 'bg-brand/10 text-brand',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
        blue: 'bg-blue-100 text-blue-700',
    };
    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tones[tone]}`}>
                    <Armchair size={18} />
                </span>
                <div>
                    <p className="text-xl font-bold text-charcoal">{value}</p>
                    <p className="text-xs font-medium text-charcoal/50">{label}</p>
                </div>
            </div>
        </div>
    );
}

export default function TablesIndex({ tables = [], filters = {}, stats = {}, statuses = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        table_number: '',
        name: '',
        capacity: 2,
        location: '',
        status: 'available',
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.tables.index'),
                { search, status: filters.status || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.tables.index'),
            { search, status: filters.status, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.tables.index'), {}, visitOptions);
    };

    const openCreate = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (table) => {
        setEditing(table);
        form.clearErrors();
        form.setData({
            table_number: table.table_number,
            name: table.name ?? '',
            capacity: table.capacity,
            location: table.location ?? '',
            status: table.status,
        });
        setOpen(true);
    };

    const submit = (event) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                form.reset();
            },
        };

        if (editing) {
            form.post(route('admin.tables.update', editing.id), options);
        } else {
            form.post(route('admin.tables.store'), options);
        }
    };

    const updateStatus = (table, status) => {
        router.patch(route('admin.tables.status', table.id), { status }, { preserveScroll: true });
    };

    const destroy = (table) => {
        if (!confirm(`Delete table #${table.table_number}?`)) return;
        router.delete(route('admin.tables.destroy', table.id), { preserveScroll: true });
    };

    const hasFilters = filters.search || filters.status;

    return (
        <AuthenticatedLayout title="Tables">
            <Head title="Tables" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <Stat label="Total Tables" value={stats.total ?? 0} tone="brand" />
                <Stat label="Available" value={stats.available ?? 0} tone="green" />
                <Stat label="Occupied" value={stats.occupied ?? 0} tone="amber" />
                <Stat label="Reserved" value={stats.reserved ?? 0} tone="blue" />
            </div>

            <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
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
                            placeholder="Search table or location..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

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

                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                >
                    <Plus size={16} /> Add Table
                </button>
            </div>

            {tables.length === 0 ? (
                <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-charcoal/15 bg-white/60 py-20 text-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
                        <Armchair size={28} />
                    </span>
                    <h2 className="mt-5 font-serif text-xl font-bold text-charcoal">
                        No tables yet
                    </h2>
                    <p className="mt-1 text-sm text-charcoal/55">
                        Add your first table to start taking reservations.
                    </p>
                </div>
            ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {tables.map((table) => {
                        const meta = statusMeta[table.status] || statusMeta.available;
                        return (
                            <div
                                key={table.id}
                                className="flex flex-col rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm transition hover:shadow-md"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-serif text-2xl font-bold text-charcoal">
                                            #{table.table_number}
                                        </p>
                                        <p className="text-sm text-charcoal/55">
                                            {table.name || 'Unnamed table'}
                                        </p>
                                    </div>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.badge}`}
                                    >
                                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                        {meta.label}
                                    </span>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-3 text-xs text-charcoal/55">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Users size={14} /> {table.capacity} seats
                                    </span>
                                    {table.location && (
                                        <span className="inline-flex items-center gap-1.5">
                                            <MapPin size={14} /> {table.location}
                                        </span>
                                    )}
                                    <span className="inline-flex items-center gap-1.5">
                                        <Armchair size={14} />{' '}
                                        {table.upcoming_reservations_count} upcoming
                                    </span>
                                </div>

                                <div className="mt-4">
                                    <select
                                        value={table.status}
                                        onChange={(event) => updateStatus(table, event.target.value)}
                                        className="w-full rounded-lg border border-charcoal/15 bg-cream/40 px-3 py-2 text-xs font-medium text-charcoal outline-none transition focus:border-brand focus:bg-white"
                                    >
                                        {statuses.map((status) => (
                                            <option key={status.value} value={status.value}>
                                                {status.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mt-4 flex items-center gap-2 border-t border-charcoal/10 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(table)}
                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-2 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                    >
                                        <Pencil size={13} /> Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => destroy(table)}
                                        className="inline-flex items-center justify-center rounded-lg border border-charcoal/15 p-2 text-charcoal/60 transition hover:border-brand hover:bg-brand hover:text-cream"
                                        aria-label="Delete table"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                {editing ? 'Edit Table' : 'Add Table'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-4 px-6 py-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Table Number
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.table_number}
                                        onChange={(event) =>
                                            form.setData('table_number', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="e.g. 12"
                                    />
                                    {form.errors.table_number && (
                                        <p className="mt-1 text-xs font-medium text-brand">
                                            {form.errors.table_number}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Capacity
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={form.data.capacity}
                                        onChange={(event) =>
                                            form.setData('capacity', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    {form.errors.capacity && (
                                        <p className="mt-1 text-xs font-medium text-brand">
                                            {form.errors.capacity}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Name (optional)
                                </label>
                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. Window Booth"
                                />
                                {form.errors.name && (
                                    <p className="mt-1 text-xs font-medium text-brand">
                                        {form.errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Location (optional)
                                </label>
                                <input
                                    type="text"
                                    value={form.data.location}
                                    onChange={(event) =>
                                        form.setData('location', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="e.g. Terrace"
                                />
                                {form.errors.location && (
                                    <p className="mt-1 text-xs font-medium text-brand">
                                        {form.errors.location}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Status
                                </label>
                                <select
                                    value={form.data.status}
                                    onChange={(event) => form.setData('status', event.target.value)}
                                    className={inputClass}
                                >
                                    {statuses.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.status && (
                                    <p className="mt-1 text-xs font-medium text-brand">
                                        {form.errors.status}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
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
                                    {editing ? 'Save Changes' : 'Create Table'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
