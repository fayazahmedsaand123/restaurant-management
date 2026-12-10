import { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Star,
    Trash2,
    TrendingUp,
    UserPlus,
    Users,
    Wallet,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import { formatPrice } from '../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['customers', 'filters', 'stats'],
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

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

export default function CustomersIndex({ customers, filters = {}, stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        is_active: true,
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.customers.index'),
                { search, status: filters.status || '', sort: filters.sort || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status, filters.sort]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.customers.index'),
            { search, status: filters.status, sort: filters.sort, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.customers.index'), {}, visitOptions);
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

    const openEdit = (customer) => {
        setEditing(customer);
        form.clearErrors();
        form.setData({
            name: customer.name,
            email: customer.email ?? '',
            phone: customer.phone ?? '',
            address: customer.address ?? '',
            is_active: customer.is_active,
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
            form.post(route('admin.customers.update', editing.id), options);
        } else {
            form.post(route('admin.customers.store'), options);
        }
    };

    const destroy = (customer) => {
        if (!confirm(`Delete customer "${customer.name}"?`)) return;
        router.delete(route('admin.customers.destroy', customer.id), { preserveScroll: true });
    };

    const data = customers?.data ?? [];
    const pageLinks = (customers?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = customers?.links?.[0];
    const nextLink = customers?.links?.[customers.links.length - 1];
    const hasFilters = filters.search || filters.status || filters.sort;

    return (
        <AuthenticatedLayout title="Customers">
            <Head title="Customers" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Users} label="Total Customers" value={stats.total ?? 0} />
                <StatCard icon={UserPlus} label="Active" value={stats.active ?? 0} tone="green" />
                <StatCard
                    icon={TrendingUp}
                    label="New This Month"
                    value={stats.new_this_month ?? 0}
                    tone="amber"
                />
                <StatCard
                    icon={Wallet}
                    label="Lifetime Value"
                    value={formatPrice(stats.lifetime_value ?? 0, 'Rs')}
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
                            placeholder="Search name, email or phone..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <select
                        value={filters.sort || ''}
                        onChange={(event) => applyFilter('sort', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">Newest first</option>
                        <option value="spend">Highest spend</option>
                        <option value="orders">Most orders</option>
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

                <div className="flex items-center gap-2">
                    <Link
                        href={route('admin.reviews.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <Star size={16} /> Reviews
                    </Link>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> Add Customer
                    </button>
                </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Customer</th>
                                <th className="px-5 py-3.5 font-semibold">Contact</th>
                                <th className="px-5 py-3.5 font-semibold">Orders</th>
                                <th className="px-5 py-3.5 font-semibold">Total Spent</th>
                                <th className="px-5 py-3.5 font-semibold">Last Order</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <Users size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No customers found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Customers appear here after checkout or manual add.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((customer) => (
                                <tr key={customer.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charcoal/5 font-serif text-sm font-bold text-charcoal/70">
                                                {initials(customer.name)}
                                            </span>
                                            <div>
                                                <p className="font-semibold text-charcoal">
                                                    {customer.name}
                                                </p>
                                                <p className="text-xs text-charcoal/40">
                                                    Joined {customer.created_at}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <p className="text-charcoal/60">{customer.email || '—'}</p>
                                        <p className="text-xs text-charcoal/40">
                                            {customer.phone || 'No phone'}
                                        </p>
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {customer.orders_count}
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold text-charcoal">
                                        {formatPrice(customer.total_spent, 'Rs')}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                        {customer.last_order_at
                                            ? String(customer.last_order_at).slice(0, 10)
                                            : '—'}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                customer.is_active
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-charcoal/10 text-charcoal/60'
                                            }`}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                            {customer.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={route('admin.customers.show', customer.id)}
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-cream transition hover:bg-brand"
                                            >
                                                <Eye size={13} /> View
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => openEdit(customer)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(customer)}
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

            {customers?.last_page > 1 && (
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
                                {editing ? 'Edit Customer' : 'Add Customer'}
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
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    className={inputClass}
                                />
                                <FieldError message={form.errors.name} />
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

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Address
                                </label>
                                <textarea
                                    rows={2}
                                    value={form.data.address}
                                    onChange={(event) => form.setData('address', event.target.value)}
                                    className={inputClass}
                                />
                                <FieldError message={form.errors.address} />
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
                                Active customer
                            </label>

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
                                    {editing ? 'Save Changes' : 'Create Customer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
