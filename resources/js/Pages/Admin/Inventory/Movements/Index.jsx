import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDownToLine,
    ArrowLeft,
    ArrowUpFromLine,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    RefreshCw,
    Search,
    SlidersHorizontal,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../../lib/utils';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['movements', 'filters', 'stats'],
};

const typeLabels = {
    in: 'Stock In',
    out: 'Stock Out',
    adjustment: 'Adjustment',
    waste: 'Waste',
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        brand: 'bg-brand/10 text-brand',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
        blue: 'bg-blue-100 text-blue-700',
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

export default function MovementsIndex({
    movements,
    filters = {},
    types = [],
    ingredients = [],
    stats = {},
}) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.inventory.movements.index'),
                {
                    search,
                    type: filters.type || '',
                    ingredient: filters.ingredient || '',
                },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.type, filters.ingredient]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.inventory.movements.index'),
            { search, type: filters.type, ingredient: filters.ingredient, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.inventory.movements.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const data = movements?.data ?? [];
    const pageLinks = (movements?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = movements?.links?.[0];
    const nextLink = movements?.links?.[movements.links.length - 1];
    const hasFilters = filters.search || filters.type || filters.ingredient;

    return (
        <AuthenticatedLayout title="Stock Movements">
            <Head title="Stock Movements" />

            <Link
                href={route('admin.inventory.ingredients.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to ingredients
            </Link>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={ClipboardList} label="Total Movements" value={stats.total ?? 0} />
                <StatCard
                    icon={ArrowDownToLine}
                    label="Total Stock In"
                    value={Number(stats.stock_in ?? 0).toLocaleString()}
                    tone="green"
                />
                <StatCard
                    icon={ArrowUpFromLine}
                    label="Total Stock Out"
                    value={Number(stats.stock_out ?? 0).toLocaleString()}
                    tone="amber"
                />
                <StatCard
                    icon={SlidersHorizontal}
                    label="Adjustments"
                    value={stats.adjustments ?? 0}
                    tone="blue"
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
                            placeholder="Search ingredient or SKU..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.type || ''}
                        onChange={(event) => applyFilter('type', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All types</option>
                        {types.map((type) => (
                            <option key={type} value={type}>
                                {typeLabels[type] || type}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.ingredient || ''}
                        onChange={(event) => applyFilter('ingredient', event.target.value)}
                        className="max-w-full rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All ingredients</option>
                        {ingredients.map((ingredient) => (
                            <option key={ingredient.id} value={ingredient.id}>
                                {ingredient.name}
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

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[860px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Date</th>
                                <th className="px-5 py-3.5 font-semibold">Ingredient</th>
                                <th className="px-5 py-3.5 font-semibold">Type</th>
                                <th className="px-5 py-3.5 font-semibold">Quantity</th>
                                <th className="px-5 py-3.5 font-semibold">Unit Cost</th>
                                <th className="px-5 py-3.5 font-semibold">Note</th>
                                <th className="px-5 py-3.5 font-semibold">By</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <ClipboardList size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No stock movements yet
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Record stock activity from the ingredients page.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((movement) => {
                                const positive = Number(movement.quantity) >= 0;
                                return (
                                    <tr key={movement.id} className="transition hover:bg-cream/40">
                                        <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                            {movement.created_at}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-charcoal">
                                                {movement.ingredient?.name || '—'}
                                            </p>
                                            <p className="text-xs text-charcoal/40">
                                                {movement.ingredient?.sku}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge status={movement.type} type="stock" />
                                        </td>
                                        <td
                                            className={`whitespace-nowrap px-5 py-3.5 font-semibold ${
                                                positive ? 'text-green-600' : 'text-red-600'
                                            }`}
                                        >
                                            {positive ? '+' : ''}
                                            {Number(movement.quantity).toLocaleString()}
                                            {movement.ingredient?.unit
                                                ? ` ${movement.ingredient.unit}`
                                                : ''}
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {movement.unit_cost !== null
                                                ? formatPrice(movement.unit_cost, 'Rs')
                                                : '—'}
                                        </td>
                                        <td className="max-w-[220px] truncate px-5 py-3.5 text-charcoal/60">
                                            {movement.note || '—'}
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {movement.created_by || 'System'}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {movements?.last_page > 1 && (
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
