import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Check,
    ChevronLeft,
    ChevronRight,
    MessageSquare,
    RefreshCw,
    RotateCcw,
    Search,
    Star,
    Trash2,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../Components/Admin/StatusBadge';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['reviews', 'filters', 'stats'],
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        amber: 'bg-amber-100 text-amber-700',
        green: 'bg-green-100 text-green-700',
        gold: 'bg-gold/15 text-gold',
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

function Stars({ rating, size = 15 }) {
    return (
        <span className="inline-flex items-center gap-0.5 text-gold">
            {[1, 2, 3, 4, 5].map((value) => (
                <Star
                    key={value}
                    size={size}
                    className={value <= rating ? 'fill-gold' : 'text-charcoal/20'}
                />
            ))}
        </span>
    );
}

export default function ReviewsIndex({ reviews, filters = {}, stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.reviews.index'),
                { search, status: filters.status || '', rating: filters.rating || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.status, filters.rating]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.reviews.index'),
            { search, status: filters.status, rating: filters.rating, [key]: value },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.reviews.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const setStatus = (review, status) => {
        router.patch(
            route('admin.reviews.status', review.id),
            { status },
            { preserveScroll: true },
        );
    };

    const destroy = (review) => {
        if (!confirm(`Delete review by "${review.customer_name}"?`)) return;
        router.delete(route('admin.reviews.destroy', review.id), { preserveScroll: true });
    };

    const data = reviews?.data ?? [];
    const pageLinks = (reviews?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = reviews?.links?.[0];
    const nextLink = reviews?.links?.[reviews.links.length - 1];
    const hasFilters = filters.search || filters.status || filters.rating;

    return (
        <AuthenticatedLayout title="Reviews">
            <Head title="Reviews" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={MessageSquare} label="Total Reviews" value={stats.total ?? 0} />
                <StatCard icon={RefreshCw} label="Pending" value={stats.pending ?? 0} tone="amber" />
                <StatCard icon={Check} label="Approved" value={stats.approved ?? 0} tone="green" />
                <StatCard
                    icon={Star}
                    label="Average Rating"
                    value={`${stats.avg_rating ?? 0} / 5`}
                    tone="gold"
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
                            placeholder="Search reviews..."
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
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>

                    <select
                        value={filters.rating || ''}
                        onChange={(event) => applyFilter('rating', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All ratings</option>
                        {[5, 4, 3, 2, 1].map((rating) => (
                            <option key={rating} value={rating}>
                                {rating} stars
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

                <p className="text-sm text-charcoal/50">
                    {stats.pending ?? 0} awaiting moderation
                </p>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {data.length === 0 && (
                    <div className="rounded-2xl border border-charcoal/10 bg-white px-5 py-16 text-center shadow-sm lg:col-span-2">
                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                            <MessageSquare size={24} />
                        </span>
                        <p className="mt-4 font-semibold text-charcoal">No reviews found</p>
                        <p className="mt-1 text-sm text-charcoal/50">
                            Adjust your filters or wait for new customer feedback.
                        </p>
                    </div>
                )}

                {data.map((review) => (
                    <div
                        key={review.id}
                        className="flex flex-col rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="font-semibold text-charcoal">
                                    {review.customer_name}
                                </p>
                                <p className="text-xs text-charcoal/40">
                                    {review.customer
                                        ? `Linked to ${review.customer}`
                                        : 'Guest review'}{' '}
                                    · {review.created_at}
                                </p>
                            </div>
                            <StatusBadge status={review.status} />
                        </div>

                        <div className="mt-2">
                            <Stars rating={review.rating} />
                        </div>

                        <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/65">
                            {review.review}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-charcoal/10 pt-3">
                            {review.status !== 'approved' && (
                                <button
                                    type="button"
                                    onClick={() => setStatus(review, 'approved')}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700"
                                >
                                    <Check size={13} /> Approve
                                </button>
                            )}
                            {review.status !== 'rejected' && (
                                <button
                                    type="button"
                                    onClick={() => setStatus(review, 'rejected')}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-red-300 hover:text-red-600"
                                >
                                    <X size={13} /> Reject
                                </button>
                            )}
                            {review.status !== 'pending' && (
                                <button
                                    type="button"
                                    onClick={() => setStatus(review, 'pending')}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                >
                                    <RotateCcw size={13} /> Reopen
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => destroy(review)}
                                className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/60 transition hover:border-brand hover:bg-brand hover:text-cream"
                            >
                                <Trash2 size={13} /> Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {reviews?.last_page > 1 && (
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
