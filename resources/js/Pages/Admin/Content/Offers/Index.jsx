import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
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
    Tag,
    Trash2,
    X,
    XCircle,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';
import { asset } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['offers', 'filters', 'stats'],
};

const statusLabels = {
    active: 'Active',
    upcoming: 'Upcoming',
    expired: 'Expired',
    inactive: 'Inactive',
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
        red: 'bg-red-100 text-red-700',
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

function todayString() {
    return new Date().toISOString().slice(0, 10);
}

function dateString(daysFromToday) {
    return new Date(Date.now() + daysFromToday * 86400000).toISOString().slice(0, 10);
}

function discountLabel(offer) {
    return offer.discount_type === 'percentage'
        ? `${Number(offer.discount_value)}% OFF`
        : `Rs ${Number(offer.discount_value).toLocaleString()} OFF`;
}

export default function OffersIndex({ offers, filters = {}, discountTypes = [], stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [preview, setPreview] = useState(null);

    const form = useForm({
        name: '',
        description: '',
        image: null,
        discount_type: 'percentage',
        discount_value: '',
        start_date: todayString(),
        end_date: dateString(30),
        is_active: true,
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.offers.index'),
                { search, status: filters.status || '', type: filters.type || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status, filters.type]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.offers.index'),
            {
                search,
                status: filters.status,
                type: filters.type,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.offers.index'), {}, visitOptions);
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

    const openEdit = (offer) => {
        setEditing(offer);
        setPreview(offer.image ? asset(offer.image) : null);
        form.clearErrors();
        form.setData({
            name: offer.name,
            description: offer.description ?? '',
            image: null,
            discount_type: offer.discount_type,
            discount_value: offer.discount_value,
            start_date: offer.start_date,
            end_date: offer.end_date,
            is_active: offer.is_active,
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
            form.post(route('admin.offers.update', editing.id), options);
        } else {
            form.post(route('admin.offers.store'), options);
        }
    };

    const toggleStatus = (offer) => {
        router.patch(
            route('admin.offers.status', offer.id),
            { is_active: !offer.is_active },
            { preserveScroll: true },
        );
    };

    const destroy = (offer) => {
        if (!confirm(`Delete offer "${offer.name}"?`)) return;
        router.delete(route('admin.offers.destroy', offer.id), { preserveScroll: true });
    };

    const data = offers?.data ?? [];
    const pageLinks = (offers?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = offers?.links?.[0];
    const nextLink = offers?.links?.[offers.links.length - 1];
    const hasFilters = filters.search || filters.status || filters.type;

    return (
        <AuthenticatedLayout title="Offers">
            <Head title="Offers" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Tag} label="Total Offers" value={stats.total ?? 0} />
                <StatCard
                    icon={CheckCircle2}
                    label="Active"
                    value={stats.active ?? 0}
                    tone="green"
                />
                <StatCard icon={Clock} label="Upcoming" value={stats.upcoming ?? 0} tone="amber" />
                <StatCard icon={XCircle} label="Expired" value={stats.expired ?? 0} tone="red" />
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
                            placeholder="Search offers..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        {Object.entries(statusLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.type || ''}
                        onChange={(event) => applyFilter('type', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All discount types</option>
                        {discountTypes.map((type) => (
                            <option key={type} value={type}>
                                {type === 'percentage' ? 'Percentage' : 'Fixed amount'}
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
                    <Plus size={16} /> Add Offer
                </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Offer</th>
                                <th className="px-5 py-3.5 font-semibold">Discount</th>
                                <th className="px-5 py-3.5 font-semibold">Validity</th>
                                <th className="px-5 py-3.5 font-semibold">Type</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <Tag size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No offers found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Adjust your filters or create a new promotion.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((offer) => (
                                <tr key={offer.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            {offer.image ? (
                                                <img
                                                    src={asset(offer.image)}
                                                    alt={offer.name}
                                                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                                                />
                                            ) : (
                                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                                    <Tag size={18} />
                                                </span>
                                            )}
                                            <div className="max-w-xs">
                                                <p className="font-semibold text-charcoal">
                                                    {offer.name}
                                                </p>
                                                <p className="truncate text-xs text-charcoal/45">
                                                    {offer.description || 'No description'}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-brand">
                                        {discountLabel(offer)}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                        {offer.start_date} — {offer.end_date}
                                    </td>
                                    <td className="px-5 py-3.5 capitalize text-charcoal/60">
                                        {offer.discount_type === 'percentage'
                                            ? 'Percentage'
                                            : 'Fixed'}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge status={offer.status} type="offer" />
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => toggleStatus(offer)}
                                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-cream hover:text-brand"
                                                title={offer.is_active ? 'Deactivate' : 'Activate'}
                                            >
                                                {offer.is_active ? (
                                                    <XCircle size={15} />
                                                ) : (
                                                    <CheckCircle2 size={15} />
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openEdit(offer)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(offer)}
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

            {offers?.last_page > 1 && (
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
                    <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                {editing ? 'Edit Offer' : 'Create Offer'}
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
                                    Offer Image
                                </label>
                                {preview ? (
                                    <div className="relative overflow-hidden rounded-xl">
                                        <img
                                            src={preview}
                                            alt="Offer preview"
                                            className="h-40 w-full object-cover"
                                        />
                                        <label className="absolute bottom-2 right-2 cursor-pointer rounded-full bg-charcoal/80 px-3 py-1.5 text-xs font-semibold text-cream backdrop-blur transition hover:bg-brand">
                                            Change image
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={chooseImage}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-charcoal/20 bg-cream/40 text-charcoal/50 transition hover:border-brand hover:text-brand">
                                        <Tag size={22} />
                                        <span className="mt-1 text-xs font-medium">
                                            Upload a cover image
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={chooseImage}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                                <p className="mt-1 text-[11px] text-charcoal/40">
                                    JPG, PNG or WebP up to 4 MB
                                </p>
                                <FieldError message={form.errors.image} />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Offer Name
                                </label>
                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. Weekend Feast"
                                />
                                <FieldError message={form.errors.name} />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Description
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData('description', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Short description for the public site..."
                                />
                                <FieldError message={form.errors.description} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Discount Type
                                    </label>
                                    <select
                                        value={form.data.discount_type}
                                        onChange={(event) =>
                                            form.setData('discount_type', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        {discountTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type === 'percentage'
                                                    ? 'Percentage (%)'
                                                    : 'Fixed amount (Rs)'}
                                            </option>
                                        ))}
                                    </select>
                                    <FieldError message={form.errors.discount_type} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Discount Value
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.discount_value}
                                        onChange={(event) =>
                                            form.setData('discount_value', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="0"
                                    />
                                    <FieldError message={form.errors.discount_value} />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Start Date
                                    </label>
                                    <input
                                        type="date"
                                        value={form.data.start_date}
                                        onChange={(event) =>
                                            form.setData('start_date', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.start_date} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        End Date
                                    </label>
                                    <input
                                        type="date"
                                        value={form.data.end_date}
                                        onChange={(event) =>
                                            form.setData('end_date', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.end_date} />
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
                                Publish this offer on the website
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
                                    {editing ? 'Save Changes' : 'Create Offer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
