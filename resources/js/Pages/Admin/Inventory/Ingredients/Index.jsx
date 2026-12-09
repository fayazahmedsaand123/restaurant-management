import { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Package,
    PackageX,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    TrendingDown,
    Trash2,
    Wallet,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { formatPrice } from '../../../../lib/utils';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['ingredients', 'filters', 'stats'],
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
        amber: 'bg-amber-100 text-amber-700',
        red: 'bg-red-100 text-red-700',
        green: 'bg-green-100 text-green-700',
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

export default function IngredientsIndex({ ingredients, categories = [], filters = {}, stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [active, setActive] = useState(null);

    const stockForm = useForm({ type: 'in', quantity: '', unit_cost: '', note: '' });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.inventory.ingredients.index'),
                { search, category: filters.category || '', stock: filters.stock || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.category, filters.stock]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.inventory.ingredients.index'),
            { search, category: filters.category, stock: filters.stock, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.inventory.ingredients.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const openStock = (ingredient) => {
        setActive(ingredient);
        stockForm.reset();
        stockForm.clearErrors();
        stockForm.setData('unit_cost', ingredient.purchase_price || '');
    };

    const closeStock = () => {
        setActive(null);
        stockForm.reset();
        stockForm.clearErrors();
    };

    const submitStock = (event) => {
        event.preventDefault();
        stockForm.post(route('admin.inventory.ingredients.stock', active.id), {
            preserveScroll: true,
            onSuccess: () => closeStock(),
        });
    };

    const destroy = (ingredient) => {
        if (!confirm(`Delete "${ingredient.name}"?`)) return;
        router.delete(route('admin.inventory.ingredients.destroy', ingredient.id), {
            preserveScroll: true,
        });
    };

    const data = ingredients?.data ?? [];
    const pageLinks = (ingredients?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = ingredients?.links?.[0];
    const nextLink = ingredients?.links?.[ingredients.links.length - 1];
    const hasFilters = filters.search || filters.category || filters.stock;

    return (
        <AuthenticatedLayout title="Ingredients">
            <Head title="Ingredients" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Package} label="Total Ingredients" value={stats.total ?? 0} />
                <StatCard
                    icon={TrendingDown}
                    label="Low Stock"
                    value={stats.low_stock ?? 0}
                    tone="amber"
                />
                <StatCard
                    icon={PackageX}
                    label="Out of Stock"
                    value={stats.out_of_stock ?? 0}
                    tone="red"
                />
                <StatCard
                    icon={Wallet}
                    label="Stock Value"
                    value={formatPrice(stats.stock_value ?? 0, 'Rs')}
                    tone="green"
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
                        value={filters.category || ''}
                        onChange={(event) => applyFilter('category', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All categories</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.stock || ''}
                        onChange={(event) => applyFilter('stock', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All stock levels</option>
                        <option value="low">Low stock</option>
                        <option value="out">Out of stock</option>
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
                        href={route('admin.inventory.movements.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <ClipboardList size={16} /> Movements
                    </Link>
                    <Link
                        href={route('admin.inventory.ingredients.create')}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> Add Ingredient
                    </Link>
                </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Ingredient</th>
                                <th className="px-5 py-3.5 font-semibold">Category</th>
                                <th className="px-5 py-3.5 font-semibold">Stock</th>
                                <th className="px-5 py-3.5 font-semibold">Supplier</th>
                                <th className="px-5 py-3.5 font-semibold">Value</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <Package size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No ingredients found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Adjust your filters or add a new ingredient.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((ingredient) => {
                                const out = Number(ingredient.current_quantity) <= 0;
                                const low =
                                    !out &&
                                    Number(ingredient.current_quantity) <=
                                        Number(ingredient.minimum_stock);
                                return (
                                    <tr key={ingredient.id} className="transition hover:bg-cream/40">
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-charcoal">
                                                {ingredient.name}
                                            </p>
                                            <p className="text-xs text-charcoal/40">
                                                {ingredient.sku}
                                            </p>
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {ingredient.category || '—'}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`font-semibold ${
                                                    out
                                                        ? 'text-red-600'
                                                        : low
                                                          ? 'text-amber-600'
                                                          : 'text-charcoal'
                                                }`}
                                            >
                                                {Number(ingredient.current_quantity).toLocaleString()}
                                                {ingredient.unit ? ` ${ingredient.unit}` : ''}
                                            </span>
                                            <span className="ml-1 text-xs text-charcoal/40">
                                                / min {Number(ingredient.minimum_stock).toLocaleString()}
                                            </span>
                                            {out && (
                                                <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700">
                                                    Out
                                                </span>
                                            )}
                                            {low && (
                                                <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700">
                                                    Low
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {ingredient.supplier || '—'}
                                        </td>
                                        <td className="px-5 py-3.5 font-semibold text-charcoal">
                                            {formatPrice(ingredient.stock_value, 'Rs')}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openStock(ingredient)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-charcoal px-3 py-1.5 text-xs font-semibold text-cream transition hover:bg-brand"
                                                >
                                                    <Package size={13} /> Stock
                                                </button>
                                                <Link
                                                    href={route(
                                                        'admin.inventory.ingredients.edit',
                                                        ingredient.id,
                                                    )}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                                >
                                                    <Pencil size={13} /> Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => destroy(ingredient)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                                    aria-label="Delete"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {ingredients?.last_page > 1 && (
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

            {active && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <h3 className="font-serif text-lg font-bold text-charcoal">
                                    Record Stock Movement
                                </h3>
                                <p className="text-sm text-charcoal/50">
                                    {active.name} · currently{' '}
                                    {Number(active.current_quantity).toLocaleString()}
                                    {active.unit ? ` ${active.unit}` : ''}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={closeStock}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submitStock} className="mt-4 space-y-4">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Movement type
                                </label>
                                <select
                                    value={stockForm.data.type}
                                    onChange={(event) =>
                                        stockForm.setData('type', event.target.value)
                                    }
                                    className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                >
                                    {['in', 'out', 'adjustment', 'waste'].map((type) => (
                                        <option key={type} value={type}>
                                            {typeLabels[type]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    {stockForm.data.type === 'adjustment'
                                        ? 'New quantity on hand'
                                        : 'Quantity'}
                                    {active.unit ? ` (${active.unit})` : ''}
                                </label>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0"
                                    value={stockForm.data.quantity}
                                    onChange={(event) =>
                                        stockForm.setData('quantity', event.target.value)
                                    }
                                    className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                    placeholder="0"
                                />
                                {stockForm.errors.quantity && (
                                    <p className="mt-1 text-xs font-medium text-brand">
                                        {stockForm.errors.quantity}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Unit cost
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={stockForm.data.unit_cost}
                                        onChange={(event) =>
                                            stockForm.setData('unit_cost', event.target.value)
                                        }
                                        className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                        placeholder="Optional"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Note
                                    </label>
                                    <input
                                        type="text"
                                        value={stockForm.data.note}
                                        onChange={(event) =>
                                            stockForm.setData('note', event.target.value)
                                        }
                                        className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                        placeholder="Optional"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={closeStock}
                                    className="rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/60 transition hover:border-brand hover:text-brand"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={stockForm.processing}
                                    className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    Save Movement
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
