import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Eye,
    RefreshCw,
    Search,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../lib/utils';

const orderTypeLabels = {
    dine_in: 'Dine In',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
};

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['orders', 'filters'],
};

export default function OrdersIndex({ orders, filters = {}, statuses = [], types = [], currencySymbol = 'Rs' }) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;

        const timer = setTimeout(() => {
            router.get(
                route('admin.orders.index'),
                { search, status: filters.status || '', type: filters.type || '' },
                visitOptions,
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status, filters.type]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.orders.index'),
            { search, status: filters.status, type: filters.type, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.orders.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const data = orders?.data ?? [];
    const pageLinks = (orders?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = orders?.links?.[0];
    const nextLink = orders?.links?.[orders.links.length - 1];
    const hasFilters = filters.search || filters.status || filters.type;

    return (
        <AuthenticatedLayout title="Orders">
            <Head title="Orders" />

            <div className="flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                    <Search
                        size={17}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40"
                    />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search order # or customer..."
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

                    <select
                        value={filters.type || ''}
                        onChange={(event) => applyFilter('type', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All types</option>
                        {types.map((type) => (
                            <option key={type.value} value={type.value}>
                                {type.label}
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
            </div>

            <p className="mt-4 text-sm text-charcoal/50">
                {orders?.total ?? data.length} order{(orders?.total ?? data.length) === 1 ? '' : 's'}
            </p>

            <div className="mt-2 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Order</th>
                                <th className="px-5 py-3.5 font-semibold">Customer</th>
                                <th className="px-5 py-3.5 font-semibold">Type</th>
                                <th className="px-5 py-3.5 font-semibold">Items</th>
                                <th className="px-5 py-3.5 font-semibold">Total</th>
                                <th className="px-5 py-3.5 font-semibold">Payment</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 font-semibold">Date</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <ClipboardList size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No orders found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Try adjusting your filters or search.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((order) => (
                                <tr key={order.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <Link
                                            href={route('admin.orders.show', order.id)}
                                            className="font-semibold text-charcoal transition hover:text-brand"
                                        >
                                            {order.order_number}
                                        </Link>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <p className="font-medium text-charcoal">
                                            {order.customer?.name || 'Guest'}
                                        </p>
                                        {order.customer?.phone && (
                                            <p className="text-xs text-charcoal/40">
                                                {order.customer.phone}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {orderTypeLabels[order.order_type] || order.order_type}
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {order.items_count}
                                    </td>
                                    <td className="px-5 py-3.5 font-semibold text-charcoal">
                                        {formatPrice(order.grand_total, currencySymbol)}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge
                                            status={order.payment_status}
                                            type="payment"
                                        />
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <StatusBadge status={order.status} />
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/50">
                                        {new Date(order.order_date).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric',
                                        })}
                                    </td>
                                    <td className="px-5 py-3.5 text-right">
                                        <Link
                                            href={route('admin.orders.show', order.id)}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                        >
                                            <Eye size={14} /> View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {orders?.last_page > 1 && (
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
