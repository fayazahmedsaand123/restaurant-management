import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    BarChart3,
    CalendarRange,
    PieChart,
    ReceiptText,
    ShoppingCart,
    TrendingDown,
    TrendingUp,
    Trophy,
    Wallet,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../lib/utils';

function StatCard({ icon: Icon, label, value, subtitle, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        brand: 'bg-brand/10 text-brand',
        green: 'bg-green-100 text-green-700',
        red: 'bg-red-100 text-red-700',
        amber: 'bg-amber-100 text-amber-700',
    };

    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                        {label}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-charcoal">{value}</p>
                    {subtitle && <p className="mt-1 text-xs text-charcoal/45">{subtitle}</p>}
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${tones[tone]}`}>
                    <Icon size={20} />
                </span>
            </div>
        </div>
    );
}

function toDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export default function ReportsIndex({
    filters = {},
    stats = {},
    salesChart = [],
    topItems = [],
    orderTypes = [],
    paymentStatuses = [],
    categoryPerformance = [],
    expenseBreakdown = [],
    paymentMethods = [],
}) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const apply = (nextFrom, nextTo) => {
        router.get(
            route('admin.reports.index'),
            { from: nextFrom, to: nextTo },
            { preserveScroll: true, preserveState: true },
        );
    };

    const applyPreset = (days) => {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - (days - 1));
        const nextFrom = toDateString(start);
        const nextTo = toDateString(end);
        setFrom(nextFrom);
        setTo(nextTo);
        apply(nextFrom, nextTo);
    };

    const thisMonth = () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const nextFrom = toDateString(start);
        const nextTo = toDateString(now);
        setFrom(nextFrom);
        setTo(nextTo);
        apply(nextFrom, nextTo);
    };

    const submitRange = (event) => {
        event.preventDefault();
        apply(from, to);
    };

    const maxCategory = Math.max(1, ...categoryPerformance.map((row) => row.revenue));
    const totalExpenses = expenseBreakdown.reduce((sum, row) => sum + Number(row.amount), 0);
    const totalMethods = paymentMethods.reduce((sum, row) => sum + Number(row.amount), 0);

    return (
        <AuthenticatedLayout title="Reports & Analytics">
            <Head title="Reports & Analytics" />

            <div className="rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-charcoal/60">
                            <CalendarRange size={16} /> Range
                        </span>
                        <button
                            type="button"
                            onClick={() => applyPreset(7)}
                            className="rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                        >
                            Last 7 days
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(30)}
                            className="rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                        >
                            Last 30 days
                        </button>
                        <button
                            type="button"
                            onClick={() => applyPreset(90)}
                            className="rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                        >
                            Last 90 days
                        </button>
                        <button
                            type="button"
                            onClick={thisMonth}
                            className="rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                        >
                            This month
                        </button>
                    </div>

                    <form onSubmit={submitRange} className="flex flex-wrap items-center gap-2">
                        <input
                            type="date"
                            value={from}
                            onChange={(event) => setFrom(event.target.value)}
                            className="rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-brand"
                        />
                        <span className="text-charcoal/30">→</span>
                        <input
                            type="date"
                            value={to}
                            onChange={(event) => setTo(event.target.value)}
                            className="rounded-full border border-charcoal/15 bg-white px-3 py-2 text-sm text-charcoal outline-none focus:border-brand"
                        />
                        <button
                            type="submit"
                            className="rounded-full bg-charcoal px-4 py-2 text-sm font-semibold text-cream transition hover:bg-brand"
                        >
                            Apply
                        </button>
                    </form>
                </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={TrendingUp}
                    label="Revenue"
                    value={formatPrice(stats.revenue ?? 0, 'Rs')}
                    subtitle={`${stats.orders ?? 0} orders · avg ${formatPrice(stats.avg_order ?? 0, 'Rs')}`}
                    tone="brand"
                />
                <StatCard
                    icon={TrendingDown}
                    label="Expenses"
                    value={formatPrice(stats.expenses ?? 0, 'Rs')}
                    subtitle="In selected range"
                    tone="amber"
                />
                <StatCard
                    icon={Wallet}
                    label="Net Profit"
                    value={formatPrice(stats.profit ?? 0, 'Rs')}
                    subtitle={`${stats.margin ?? 0}% margin`}
                    tone={(stats.profit ?? 0) >= 0 ? 'green' : 'red'}
                />
                <StatCard
                    icon={ShoppingCart}
                    label="Orders"
                    value={stats.orders ?? 0}
                    subtitle={`Paid ${formatPrice(stats.paid_revenue ?? 0, 'Rs')}`}
                />
            </div>

            <div className="mt-4 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <BarChart3 size={18} className="text-brand" /> Revenue vs Expenses
                        </h2>
                        <p className="text-xs text-charcoal/45">
                            Daily totals from {filters.from} to {filters.to}
                        </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-charcoal/60">
                            <span className="h-2 w-2 rounded-full bg-brand" /> Revenue
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-charcoal/60">
                            <span className="h-2 w-2 rounded-full bg-gold" /> Expenses
                        </span>
                    </div>
                </div>

                <div className="mt-5 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={salesChart} margin={{ left: -18, right: 8, top: 8 }}>
                            <defs>
                                <linearGradient id="reportRevenue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#B83A32" stopOpacity={0.25} />
                                    <stop offset="100%" stopColor="#B83A32" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="reportExpenses" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#C9A45C" stopOpacity={0.25} />
                                    <stop offset="100%" stopColor="#C9A45C" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E7DFD2" vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: '#8a8378' }}
                                interval="preserveStartEnd"
                                minTickGap={24}
                            />
                            <YAxis
                                tickLine={false}
                                axisLine={false}
                                tick={{ fontSize: 11, fill: '#8a8378' }}
                                width={52}
                            />
                            <Tooltip
                                formatter={(value) => formatPrice(value, 'Rs')}
                                contentStyle={{
                                    borderRadius: 12,
                                    border: '1px solid #eee5d6',
                                    fontSize: 12,
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="#B83A32"
                                strokeWidth={2.5}
                                fill="url(#reportRevenue)"
                            />
                            <Area
                                type="monotone"
                                dataKey="expenses"
                                stroke="#C9A45C"
                                strokeWidth={2.5}
                                fill="url(#reportExpenses)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm lg:col-span-2">
                    <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                        <Trophy size={18} className="text-gold" /> Top Selling Items
                    </h2>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs uppercase tracking-wide text-charcoal/40">
                                <tr>
                                    <th className="pb-2 font-semibold">#</th>
                                    <th className="pb-2 font-semibold">Item</th>
                                    <th className="pb-2 text-right font-semibold">Qty</th>
                                    <th className="pb-2 text-right font-semibold">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-charcoal/5">
                                {topItems.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="py-6 text-center text-charcoal/40">
                                            No sales in this range.
                                        </td>
                                    </tr>
                                )}
                                {topItems.map((item, index) => (
                                    <tr key={item.name}>
                                        <td className="py-2.5 text-charcoal/40">{index + 1}</td>
                                        <td className="py-2.5 font-medium text-charcoal">
                                            {item.name}
                                        </td>
                                        <td className="py-2.5 text-right text-charcoal/60">
                                            {item.quantity}
                                        </td>
                                        <td className="py-2.5 text-right font-semibold text-charcoal">
                                            {formatPrice(item.revenue, 'Rs')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                    <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                        <PieChart size={18} className="text-brand" /> Order Types
                    </h2>
                    <div className="mt-4 space-y-3">
                        {orderTypes.length === 0 && (
                            <p className="text-sm text-charcoal/40">No orders in this range.</p>
                        )}
                        {orderTypes.map((type) => (
                            <div key={type.type}>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-charcoal/70">{type.label}</span>
                                    <span className="font-semibold text-charcoal">
                                        {type.count} · {type.percentage}%
                                    </span>
                                </div>
                                <div className="mt-1 h-2 overflow-hidden rounded-full bg-charcoal/5">
                                    <div
                                        className="h-full rounded-full bg-brand"
                                        style={{ width: `${type.percentage}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-charcoal/40">
                        Payment Status
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {paymentStatuses.map((row) => (
                            <div key={row.status} className="flex items-center gap-1.5">
                                <StatusBadge status={row.status} type="payment" />
                                <span className="text-xs text-charcoal/50">{row.count}</span>
                            </div>
                        ))}
                        {paymentStatuses.length === 0 && (
                            <span className="text-xs text-charcoal/40">—</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                    <h2 className="font-serif text-lg font-bold text-charcoal">Category Performance</h2>
                    <p className="text-xs text-charcoal/45">Revenue by menu category</p>
                    <div className="mt-4 space-y-3">
                        {categoryPerformance.length === 0 && (
                            <p className="text-sm text-charcoal/40">No category sales yet.</p>
                        )}
                        {categoryPerformance.map((row) => (
                            <div key={row.name}>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-charcoal/70">{row.name}</span>
                                    <span className="font-semibold text-charcoal">
                                        {formatPrice(row.revenue, 'Rs')}
                                    </span>
                                </div>
                                <div className="mt-1 h-2 overflow-hidden rounded-full bg-charcoal/5">
                                    <div
                                        className="h-full rounded-full bg-gold"
                                        style={{
                                            width: `${Math.max(4, (row.revenue / maxCategory) * 100)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                    <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                        <ReceiptText size={18} className="text-brand" /> Expense Breakdown
                    </h2>
                    <p className="text-xs text-charcoal/45">
                        {formatPrice(totalExpenses, 'Rs')} total in range
                    </p>
                    <div className="mt-4 space-y-3">
                        {expenseBreakdown.length === 0 && (
                            <p className="text-sm text-charcoal/40">No expenses in this range.</p>
                        )}
                        {expenseBreakdown.map((row) => {
                            const percentage =
                                totalExpenses > 0 ? (row.amount / totalExpenses) * 100 : 0;
                            return (
                                <div key={row.name}>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-charcoal/70">
                                            {row.name}{' '}
                                            <span className="text-xs text-charcoal/35">
                                                ({row.count})
                                            </span>
                                        </span>
                                        <span className="font-semibold text-charcoal">
                                            {formatPrice(row.amount, 'Rs')}
                                        </span>
                                    </div>
                                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-charcoal/5">
                                        <div
                                            className="h-full rounded-full bg-charcoal/60"
                                            style={{ width: `${percentage}%` }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="mt-4 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                <h2 className="font-serif text-lg font-bold text-charcoal">Payments Received</h2>
                <p className="text-xs text-charcoal/45">
                    Completed payments totalling {formatPrice(totalMethods, 'Rs')}
                </p>
                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left text-sm">
                        <thead className="text-xs uppercase tracking-wide text-charcoal/40">
                            <tr>
                                <th className="pb-2 font-semibold">Method</th>
                                <th className="pb-2 text-right font-semibold">Transactions</th>
                                <th className="pb-2 text-right font-semibold">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {paymentMethods.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="py-6 text-center text-charcoal/40">
                                        No completed payments in this range.
                                    </td>
                                </tr>
                            )}
                            {paymentMethods.map((row) => (
                                <tr key={row.method}>
                                    <td className="py-2.5 font-medium text-charcoal">{row.label}</td>
                                    <td className="py-2.5 text-right text-charcoal/60">
                                        {row.count}
                                    </td>
                                    <td className="py-2.5 text-right font-semibold text-charcoal">
                                        {formatPrice(row.amount, 'Rs')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
