import { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    Pencil,
    Plus,
    RefreshCw,
    Search,
    Star,
    Trash2,
    UtensilsCrossed,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { asset, formatPrice } from '../../../../lib/utils';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['items', 'filters'],
};

export default function MenuItemsIndex({
    items,
    categories = [],
    filters = {},
    currencySymbol = 'Rs',
}) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.menu-items.index'),
                {
                    search,
                    category: filters.category || '',
                    availability: filters.availability || '',
                },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.category, filters.availability]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.menu-items.index'),
            {
                search,
                category: filters.category,
                availability: filters.availability,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.menu-items.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const toggleAvailability = (item) => {
        router.patch(route('admin.menu-items.availability', item.id), {}, { preserveScroll: true });
    };

    const toggleFeatured = (item) => {
        router.patch(route('admin.menu-items.featured', item.id), {}, { preserveScroll: true });
    };

    const destroy = (item) => {
        if (!confirm(`Delete "${item.name}"?`)) return;
        router.delete(route('admin.menu-items.destroy', item.id), { preserveScroll: true });
    };

    const data = items?.data ?? [];
    const pageLinks = (items?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = items?.links?.[0];
    const nextLink = items?.links?.[items.links.length - 1];
    const hasFilters = filters.search || filters.category || filters.availability;

    return (
        <AuthenticatedLayout title="Menu Items">
            <Head title="Menu Items" />

            <div className="flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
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
                            placeholder="Search dish or SKU..."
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
                        value={filters.availability || ''}
                        onChange={(event) => applyFilter('availability', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All availability</option>
                        <option value="available">Available</option>
                        <option value="unavailable">Unavailable</option>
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

                <Link
                    href={route('admin.menu-items.create')}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                >
                    <Plus size={16} /> Add Item
                </Link>
            </div>

            <p className="mt-4 text-sm text-charcoal/50">
                {items?.total ?? data.length} dish{(items?.total ?? data.length) === 1 ? '' : 'es'}
            </p>

            <div className="mt-2 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[880px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Dish</th>
                                <th className="px-5 py-3.5 font-semibold">Category</th>
                                <th className="px-5 py-3.5 font-semibold">Price</th>
                                <th className="px-5 py-3.5 font-semibold">Prep</th>
                                <th className="px-5 py-3.5 font-semibold">Available</th>
                                <th className="px-5 py-3.5 font-semibold">Featured</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <UtensilsCrossed size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No dishes found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Adjust your filters or add a new dish.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((item) => {
                                const discounted =
                                    item.discount_price !== null &&
                                    Number(item.discount_price) < Number(item.price);
                                return (
                                    <tr key={item.id} className="transition hover:bg-cream/40">
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
                                                    {item.image && (
                                                        <img
                                                            src={asset(item.image)}
                                                            alt={item.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-charcoal">
                                                        {item.name}
                                                    </p>
                                                    {item.sku && (
                                                        <p className="text-xs text-charcoal/40">
                                                            {item.sku}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {item.category?.name}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="font-semibold text-charcoal">
                                                {formatPrice(
                                                    discounted ? item.discount_price : item.price,
                                                    currencySymbol,
                                                )}
                                            </span>
                                            {discounted && (
                                                <span className="ml-1.5 text-xs text-charcoal/40 line-through">
                                                    {formatPrice(item.price, currencySymbol)}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {item.preparation_time} min
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <button
                                                type="button"
                                                onClick={() => toggleAvailability(item)}
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                                                    item.is_available && item.is_active
                                                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                        : 'bg-charcoal/10 text-charcoal/60 hover:bg-charcoal/15'
                                                }`}
                                            >
                                                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                                {item.is_available && item.is_active
                                                    ? 'Available'
                                                    : 'Hidden'}
                                            </button>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <button
                                                type="button"
                                                onClick={() => toggleFeatured(item)}
                                                className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                                                    item.is_featured
                                                        ? 'border-gold bg-gold/15 text-gold'
                                                        : 'border-charcoal/15 text-charcoal/30 hover:text-gold'
                                                }`}
                                                aria-label="Toggle featured"
                                            >
                                                <Star
                                                    size={15}
                                                    className={item.is_featured ? 'fill-gold' : ''}
                                                />
                                            </button>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={route('admin.menu-items.edit', item.id)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                                >
                                                    <Pencil size={13} /> Edit
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => destroy(item)}
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:bg-brand hover:text-cream"
                                                >
                                                    <Trash2 size={13} /> Delete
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

            {items?.last_page > 1 && (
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
