import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Clock,
    Package,
    Plus,
    RefreshCw,
    Search,
    ShoppingCart,
    Truck,
    Wallet,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../../lib/utils';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['purchases', 'filters', 'stats'],
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        amber: 'bg-amber-100 text-amber-700',
        green: 'bg-green-100 text-green-700',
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

export default function PurchasesIndex({ purchases, filters = {}, suppliers = [], stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.purchases.index'),
                {
                    search,
                    status: filters.status || '',
                    supplier: filters.supplier || '',
                },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status, filters.supplier]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.purchases.index'),
            { search, status: filters.status, supplier: filters.supplier, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.purchases.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const data = purchases?.data ?? [];
    const pageLinks = (purchases?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = purchases?.links?.[0];
    const nextLink = purchases?.links?.[purchases.links.length - 1];
    const hasFilters = filters.search || filters.status || filters.supplier;

    return (
        <AuthenticatedLayout title="Purchase Orders">
            <Head title="Purchase Orders" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={ShoppingCart} label="Total Orders" value={stats.total ?? 0} />
                <StatCard icon={Clock} label="Pending" value={stats.pending ?? 0} tone="amber" />
                <StatCard icon={Package} label="Received" value={stats.received ?? 0} tone="green" />
                <StatCard
                    icon={Wallet}
                    label="Purchase Value"
                    value={formatPrice(stats.total_amount ?? 0, 'Rs')}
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
                            placeholder="Search PO number or supplier..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="received">Received</option>
                        <option value="cancelled">Cancelled</option>
                    </select>

                    <select
                        value={filters.supplier || ''}
                        onChange={(event) => applyFilter('supplier', event.target.value)}
                        className="max-w-full rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All suppliers</option>
                        {suppliers.map((supplier) => (
                            <option key={supplier.id} value={supplier.id}>
                                {supplier.name}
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

                <div className="flex items-center gap-2">
                    <Link
                        href={route('admin.suppliers.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <Truck size={16} /> Suppliers
                    </Link>
                    <Link
                        href={route('admin.purchases.create')}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> New Purchase
                    </Link>
                </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[820px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">PO Number</th>
                                <th className="px-5 py-3.5 font-semibold">Supplier</th>
                                <th className="px-5 py-3.5 font-semibold">Date</th>
                                <th className="px-5 py-3.5 font-semibold">Items</th>
                                <th className="px-5 py-3.5 font-semibold">Total</th>
                                <th className="px-5 py-3.5 font-semibold">Payment</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <ShoppingCart size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No purchase orders yet
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Create a purchase order and receive it to restock
                                            ingredients.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((purchase) => (
                                <tr key={purchase.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5 font-semibold text-charcoal">
                                        {purchase.purchase_number}
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {purchase.supplier || '—'}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                        {purchase.purchase_date}
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {purchase.items_count}
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold text-charcoal">
                                        {formatPrice(purchase.total, 'Rs')}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge
                                            status={purchase.payment_status}
                                            type="payment"
                                        />
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge status={purchase.status} />
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <Link
                                            href={route('admin.purchases.show', purchase.id)}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                        >
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {purchases?.last_page > 1 && (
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
        </AuthenticatedLayout>
    );
}
