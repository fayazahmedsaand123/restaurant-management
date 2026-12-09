import { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, UtensilsCrossed } from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import MenuItemCard from '../../Components/Public/MenuItemCard';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['items', 'filters'],
};

export default function Menu({ categories = [], items, filters = {}, currencySymbol = 'Rs' }) {
    const { settings = {} } = usePage().props;
    const [search, setSearch] = useState(filters.search || '');
    const [category, setCategory] = useState(filters.category || '');

    useEffect(() => {
        setCategory(filters.category || '');
    }, [filters.category]);

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;

        const timer = setTimeout(() => {
            router.get(
                route('menu.index'),
                { search, category: filters.category || '' },
                visitOptions,
            );
        }, 350);

        return () => clearTimeout(timer);
    }, [search, filters.search, filters.category]);

    const selectCategory = (slug) => {
        setCategory(slug);
        router.get(route('menu.index'), { search, category: slug }, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, {
            preserveScroll: true,
            preserveState: true,
            only: ['items', 'filters'],
        });
    };

    const dishes = items?.data ?? [];
    const paginationLinks = (items?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = items?.links?.[0];
    const nextLink = items?.links?.[items.links.length - 1];

    return (
        <PublicLayout settings={settings}>
            <Head title="Our Menu" />

            <PageHeader
                eyebrow="Our Menu"
                title="Crafted with Passion, Served with Love"
                description="Explore our full selection of starters, mains, desserts and drinks. Filter by category or search for your favourite dish."
                breadcrumbs={[{ label: 'Menu' }]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative w-full lg:max-w-sm">
                            <Search
                                size={18}
                                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40"
                            />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search dishes..."
                                className="w-full rounded-full border border-charcoal/15 bg-white py-3 pl-11 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                            />
                        </div>
                        <p className="text-sm font-medium text-charcoal/50">
                            {items?.total ?? dishes.length} dish
                            {(items?.total ?? dishes.length) === 1 ? '' : 'es'} available
                        </p>
                    </div>

                    <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
                        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-charcoal/40">
                            <SlidersHorizontal size={14} /> Filter
                        </span>
                        <button
                            type="button"
                            onClick={() => selectCategory('')}
                            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                                category === ''
                                    ? 'bg-brand text-cream'
                                    : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-brand hover:text-brand'
                            }`}
                        >
                            All Dishes
                        </button>
                        {categories.map((item) => (
                            <button
                                key={item.slug}
                                type="button"
                                onClick={() => selectCategory(item.slug)}
                                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                                    category === item.slug
                                        ? 'bg-brand text-cream'
                                        : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-brand hover:text-brand'
                                }`}
                            >
                                {item.name}
                                <span className="ml-1.5 text-xs opacity-60">
                                    {item.available_count}
                                </span>
                            </button>
                        ))}
                    </div>

                    {dishes.length ? (
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {dishes.map((dish) => (
                                <MenuItemCard
                                    key={dish.id}
                                    dish={dish}
                                    currencySymbol={currencySymbol}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="mt-16 flex flex-col items-center justify-center rounded-3xl border border-dashed border-charcoal/15 bg-white/60 py-20 text-center">
                            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-brand">
                                <UtensilsCrossed size={28} />
                            </span>
                            <h2 className="mt-5 font-serif text-2xl font-bold text-charcoal">
                                No dishes found
                            </h2>
                            <p className="mt-2 max-w-sm text-sm text-charcoal/60">
                                We couldn't find anything matching your search. Try a different
                                keyword or browse all of our dishes.
                            </p>
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    selectCategory('');
                                }}
                                className="mt-6 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand"
                            >
                                Reset filters
                            </button>
                        </div>
                    )}

                    {items?.last_page > 1 && (
                        <div className="mt-12 flex items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => goToPage(prevLink?.url)}
                                disabled={!prevLink?.url}
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Previous page"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {paginationLinks.map((link) => (
                                <button
                                    key={link.label}
                                    type="button"
                                    onClick={() => goToPage(link.url)}
                                    disabled={!link.url}
                                    className={`h-10 min-w-10 rounded-full px-3 text-sm font-semibold transition ${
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
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label="Next page"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            </section>

            <section className="border-t border-charcoal/10 bg-white py-14">
                <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-6 text-center">
                    <h2 className="font-serif text-2xl font-bold text-charcoal sm:text-3xl">
                        Prefer to dine in?
                    </h2>
                    <p className="max-w-xl text-sm text-charcoal/60">
                        Reserve a table and let our team take care of the rest — from the first
                        bite to the last.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                        <a
                            href="/#reservations"
                            className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                        >
                            Book a Table
                        </a>
                        <Link
                            href={route('home')}
                            className="rounded-full border border-charcoal/15 px-6 py-3 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand"
                        >
                            Back to Home
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
