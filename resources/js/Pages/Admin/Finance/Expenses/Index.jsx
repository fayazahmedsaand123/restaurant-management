import { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Pencil,
    Plus,
    ReceiptText,
    RefreshCw,
    Search,
    Tags,
    Trash2,
    Wallet,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { asset, formatPrice } from '../../../../lib/utils';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['expenses', 'filters', 'stats', 'byCategory', 'monthly', 'categories'],
};

const methodLabels = {
    cash: 'Cash',
    card: 'Card',
    bank_transfer: 'Bank Transfer',
    online: 'Online',
    cheque: 'Cheque',
};

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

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

export default function ExpensesIndex({
    expenses,
    filters = {},
    categories = [],
    paymentMethods = [],
    byCategory = [],
    monthly = [],
    stats = {},
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoriesOpen, setCategoriesOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const categoryForm = useForm({ name: '', description: '' });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.expenses.index'),
                {
                    search,
                    category: filters.category || '',
                    method: filters.method || '',
                    from: filters.from || '',
                    to: filters.to || '',
                },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.category, filters.method, filters.from, filters.to]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.expenses.index'),
            {
                search,
                category: filters.category,
                method: filters.method,
                from: filters.from,
                to: filters.to,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.expenses.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const openCategories = () => {
        categoryForm.reset();
        categoryForm.clearErrors();
        setEditingCategory(null);
        setCategoriesOpen(true);
    };

    const startEditCategory = (category) => {
        setEditingCategory(category);
        categoryForm.clearErrors();
        categoryForm.setData({
            name: category.name,
            description: category.description ?? '',
        });
    };

    const submitCategory = (event) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                categoryForm.reset();
                setEditingCategory(null);
            },
        };

        if (editingCategory) {
            categoryForm.post(route('admin.expense-categories.update', editingCategory.id), options);
        } else {
            categoryForm.post(route('admin.expense-categories.store'), options);
        }
    };

    const destroyCategory = (category) => {
        if (!confirm(`Delete category "${category.name}"?`)) return;
        router.delete(route('admin.expense-categories.destroy', category.id), {
            preserveScroll: true,
        });
    };

    const destroyExpense = (expense) => {
        if (!confirm(`Delete expense "${expense.title}"?`)) return;
        router.delete(route('admin.expenses.destroy', expense.id), { preserveScroll: true });
    };

    const data = expenses?.data ?? [];
    const pageLinks = (expenses?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = expenses?.links?.[0];
    const nextLink = expenses?.links?.[expenses.links.length - 1];
    const hasFilters =
        filters.search || filters.category || filters.method || filters.from || filters.to;

    const maxMonthly = Math.max(1, ...monthly.map((month) => Number(month.amount)));
    const categoryTotal = byCategory.reduce((sum, row) => sum + Number(row.amount), 0);

    return (
        <AuthenticatedLayout title="Expenses">
            <Head title="Expenses" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={Wallet}
                    label="This Month"
                    value={formatPrice(stats.this_month ?? 0, 'Rs')}
                    tone="brand"
                />
                <StatCard
                    icon={CircleDollarSign}
                    label="Today"
                    value={formatPrice(stats.today ?? 0, 'Rs')}
                    tone="amber"
                />
                <StatCard
                    icon={ReceiptText}
                    label="Total Recorded"
                    value={formatPrice(stats.total_amount ?? 0, 'Rs')}
                    tone="green"
                />
                <StatCard icon={ReceiptText} label="Entries" value={stats.count ?? 0} />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                    <h2 className="font-serif text-lg font-bold text-charcoal">Last 6 Months</h2>
                    <div className="mt-4 flex h-36 items-end gap-3">
                        {monthly.map((month) => (
                            <div key={month.label} className="flex flex-1 flex-col items-center gap-2">
                                <div className="flex h-28 w-full items-end justify-center">
                                    <div
                                        className="w-full max-w-10 rounded-t-lg bg-brand/80 transition hover:bg-brand"
                                        style={{
                                            height: `${Math.max(4, (Number(month.amount) / maxMonthly) * 100)}%`,
                                        }}
                                        title={formatPrice(month.amount, 'Rs')}
                                    />
                                </div>
                                <span className="text-xs font-medium text-charcoal/50">
                                    {month.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                    <h2 className="font-serif text-lg font-bold text-charcoal">By Category</h2>
                    <div className="mt-4 space-y-3">
                        {byCategory.length === 0 && (
                            <p className="text-sm text-charcoal/50">No expenses recorded yet.</p>
                        )}
                        {byCategory.slice(0, 5).map((row) => {
                            const percentage = categoryTotal > 0 ? (row.amount / categoryTotal) * 100 : 0;
                            return (
                                <div key={row.name}>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-charcoal/70">{row.name}</span>
                                        <span className="font-semibold text-charcoal">
                                            {formatPrice(row.amount, 'Rs')}
                                        </span>
                                    </div>
                                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-charcoal/5">
                                        <div
                                            className="h-full rounded-full bg-gold"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
                                placeholder="Search expense..."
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
                            value={filters.method || ''}
                            onChange={(event) => applyFilter('method', event.target.value)}
                            className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                        >
                            <option value="">All methods</option>
                            {paymentMethods.map((method) => (
                                <option key={method} value={method}>
                                    {methodLabels[method] || method}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={openCategories}
                            className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                        >
                            <Tags size={16} /> Categories
                        </button>
                        <Link
                            href={route('admin.expenses.create')}
                            className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                        >
                            <Plus size={16} /> Add Expense
                        </Link>
                    </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="flex items-center gap-2 text-xs font-medium text-charcoal/50">
                        From
                        <input
                            type="date"
                            value={filters.from || ''}
                            onChange={(event) => applyFilter('from', event.target.value)}
                            className="rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-brand"
                        />
                    </label>
                    <label className="flex items-center gap-2 text-xs font-medium text-charcoal/50">
                        To
                        <input
                            type="date"
                            value={filters.to || ''}
                            onChange={(event) => applyFilter('to', event.target.value)}
                            className="rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-brand"
                        />
                    </label>
                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-4 py-2 text-sm font-medium text-charcoal/60 transition hover:border-brand hover:text-brand"
                        >
                            <RefreshCw size={14} /> Reset
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[880px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Expense</th>
                                <th className="px-5 py-3.5 font-semibold">Category</th>
                                <th className="px-5 py-3.5 font-semibold">Date</th>
                                <th className="px-5 py-3.5 font-semibold">Method</th>
                                <th className="px-5 py-3.5 font-semibold">Amount</th>
                                <th className="px-5 py-3.5 font-semibold">Receipt</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <Wallet size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No expenses found
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Record expenses to track your spending.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {data.map((expense) => (
                                <tr key={expense.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <p className="font-semibold text-charcoal">
                                            {expense.title}
                                        </p>
                                        {expense.description && (
                                            <p className="max-w-[260px] truncate text-xs text-charcoal/40">
                                                {expense.description}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {expense.category || '—'}
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 text-charcoal/60">
                                        {expense.expense_date}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span className="rounded-full bg-charcoal/5 px-2.5 py-1 text-xs font-semibold text-charcoal/70">
                                            {methodLabels[expense.payment_method] ||
                                                expense.payment_method}
                                        </span>
                                    </td>
                                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-charcoal">
                                        {formatPrice(expense.amount, 'Rs')}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        {expense.attachment ? (
                                            <a
                                                href={asset(expense.attachment)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs font-semibold text-brand hover:underline"
                                            >
                                                View
                                            </a>
                                        ) : (
                                            <span className="text-xs text-charcoal/30">—</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={route('admin.expenses.edit', expense.id)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => destroyExpense(expense)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:bg-brand hover:text-cream"
                                            >
                                                <Trash2 size={13} /> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {expenses?.last_page > 1 && (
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

            {categoriesOpen && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4 backdrop-blur-sm sm:items-center">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                Expense Categories
                            </h2>
                            <button
                                type="button"
                                onClick={() => setCategoriesOpen(false)}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="max-h-72 overflow-y-auto border-b border-charcoal/10 px-6 py-4">
                            <div className="space-y-2">
                                {categories.length === 0 && (
                                    <p className="text-sm text-charcoal/50">
                                        No categories yet. Add your first below.
                                    </p>
                                )}
                                {categories.map((category) => (
                                    <div
                                        key={category.id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-charcoal/10 px-3 py-2"
                                    >
                                        <div>
                                            <p className="text-sm font-semibold text-charcoal">
                                                {category.name}
                                            </p>
                                            <p className="text-xs text-charcoal/40">
                                                {category.expenses_count} expense
                                                {category.expenses_count === 1 ? '' : 's'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => startEditCategory(category)}
                                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-brand"
                                                aria-label="Edit"
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroyCategory(category)}
                                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-brand"
                                                aria-label="Delete"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={submitCategory} className="space-y-4 px-6 py-5">
                            <h3 className="text-sm font-semibold text-charcoal">
                                {editingCategory ? 'Edit Category' : 'Add Category'}
                            </h3>
                            <input
                                type="text"
                                value={categoryForm.data.name}
                                onChange={(event) =>
                                    categoryForm.setData('name', event.target.value)
                                }
                                className={inputClass}
                                placeholder="Category name"
                            />
                            {categoryForm.errors.name && (
                                <p className="text-xs font-medium text-brand">
                                    {categoryForm.errors.name}
                                </p>
                            )}
                            <input
                                type="text"
                                value={categoryForm.data.description}
                                onChange={(event) =>
                                    categoryForm.setData('description', event.target.value)
                                }
                                className={inputClass}
                                placeholder="Description (optional)"
                            />

                            <div className="flex justify-end gap-2">
                                {editingCategory && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingCategory(null);
                                            categoryForm.reset();
                                        }}
                                        className="rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/60 transition hover:border-charcoal/30"
                                    >
                                        Cancel Edit
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={categoryForm.processing}
                                    className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    {editingCategory ? 'Save Changes' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
