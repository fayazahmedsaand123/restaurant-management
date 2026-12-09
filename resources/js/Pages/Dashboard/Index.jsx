import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    Banknote,
    Clock,
    ShoppingBag,
    TrendingUp,
    Users,
    UtensilsCrossed,
} from 'lucide-react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import AuthenticatedLayout from '../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../Components/Admin/StatusBadge';
import { formatPrice } from '../../lib/utils';

const orderTypeLabels = {
    dine_in: 'Dine In',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
};

function StatCard({ icon: Icon, label, value, hint, tone = 'brand' }) {
    const tones = {
        brand: 'bg-brand/10 text-brand',
        gold: 'bg-gold/15 text-gold',
        green: 'bg-green-100 text-green-700',
        charcoal: 'bg-charcoal/5 text-charcoal',
        amber: 'bg-amber-100 text-amber-700',
    };

    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}
                >
                    <Icon size={20} />
                </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-charcoal">{value}</p>
            <p className="mt-0.5 text-sm font-medium text-charcoal/60">{label}</p>
            {hint && <p className="mt-1 text-xs text-charcoal/40">{hint}</p>}
        </div>
    );
}

export default function DashboardIndex({
    user,
    stats = {},
    recentOrders = [],
    topItems = [],
    salesChart = [],
}) {
    const { settings = {} } = usePage().props;
    const currencySymbol = settings.currency_symbol || 'Rs';
    const roles = user?.roles?.map((role) => role.name) ?? [];
    const topQty = Math.max(1, ...topItems.map((item) => Number(item.total_qty)));

    return (
        <AuthenticatedLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="rounded-2xl border border-charcoal/10 bg-gradient-to-r from-charcoal to-charcoal/90 p-6 text-cream shadow-sm sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                    Welcome back
                </p>
                <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                    {user?.name}
                </h2>
                <p className="mt-1 text-sm text-cream/60">
                    Signed in as {roles.length ? roles.join(', ') : 'No role assigned'}. Here is
                    what is happening in your restaurant today.
                </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    icon={ShoppingBag}
                    label="Today's Orders"
                    value={stats.today_orders ?? 0}
                    hint="Orders placed today"
                />
                <StatCard
                    icon={Banknote}
                    label="Today's Revenue"
                    value={formatPrice(stats.today_revenue ?? 0, currencySymbol)}
                    hint="Excludes cancelled orders"
                    tone="green"
                />
                <StatCard
                    icon={Clock}
                    label="Active Orders"
                    value={stats.pending_orders ?? 0}
                    hint="Open / in progress"
                    tone="amber"
                />
                <StatCard
                    icon={Users}
                    label="Customers"
                    value={stats.total_customers ?? 0}
                    hint={`${stats.menu_items ?? 0} menu items`}
                    tone="gold"
                />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="font-serif text-lg font-bold text-charcoal">
                                Revenue — Last 7 Days
                            </h3>
                            <p className="text-xs text-charcoal/50">
                                Total {formatPrice(stats.total_revenue ?? 0, currencySymbol)} all
                                time
                            </p>
                        </div>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                            <TrendingUp size={18} />
                        </span>
                    </div>

                    <div className="mt-5 h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesChart} margin={{ left: -18, right: 8, top: 8 }}>
                                <defs>
                                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#B83A32" stopOpacity={0.25} />
                                        <stop offset="100%" stopColor="#B83A32" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#E7DFD2" vertical={false} />
                                <XAxis
                                    dataKey="date"
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fontSize: 12, fill: '#8a8378' }}
                                />
                                <YAxis
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{ fontSize: 12, fill: '#8a8378' }}
                                    width={48}
                                />
                                <Tooltip
                                    formatter={(value) => formatPrice(value, currencySymbol)}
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
                                    fill="url(#revenueFill)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                    <div className="flex items-center gap-2">
                        <UtensilsCrossed size={18} className="text-brand" />
                        <h3 className="font-serif text-lg font-bold text-charcoal">
                            Top Sellers
                        </h3>
                    </div>

                    {topItems.length === 0 ? (
                        <p className="mt-6 text-sm text-charcoal/50">
                            No sales data yet.
                        </p>
                    ) : (
                        <ul className="mt-5 space-y-4">
                            {topItems.map((item) => (
                                <li key={item.item_name}>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="font-medium text-charcoal">
                                            {item.item_name}
                                        </span>
                                        <span className="text-charcoal/50">
                                            {item.total_qty} sold
                                        </span>
                                    </div>
                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-charcoal/5">
                                        <div
                                            className="h-full rounded-full bg-brand"
                                            style={{
                                                width: `${(Number(item.total_qty) / topQty) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-charcoal/10 bg-white shadow-sm lg:col-span-2">
                    <div className="flex items-center justify-between px-5 py-4">
                        <h3 className="font-serif text-lg font-bold text-charcoal">
                            Recent Orders
                        </h3>
                        <Link
                            href={route('admin.orders.index')}
                            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-brand transition hover:text-brand-dark"
                        >
                            View all <ArrowRight size={13} />
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                            <thead className="border-y border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                                <tr>
                                    <th className="px-5 py-3 font-semibold">Order</th>
                                    <th className="px-5 py-3 font-semibold">Customer</th>
                                    <th className="px-5 py-3 font-semibold">Type</th>
                                    <th className="px-5 py-3 font-semibold">Total</th>
                                    <th className="px-5 py-3 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-charcoal/5">
                                {recentOrders.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-8 text-center text-charcoal/50">
                                            No orders yet.
                                        </td>
                                    </tr>
                                )}
                                {recentOrders.map((order) => (
                                    <tr key={order.id} className="transition hover:bg-cream/40">
                                        <td className="px-5 py-3">
                                            <Link
                                                href={route('admin.orders.show', order.id)}
                                                className="font-semibold text-charcoal transition hover:text-brand"
                                            >
                                                {order.order_number}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3 text-charcoal/70">
                                            {order.customer?.name || 'Guest'}
                                        </td>
                                        <td className="px-5 py-3 text-charcoal/60">
                                            {orderTypeLabels[order.order_type] || order.order_type}
                                        </td>
                                        <td className="px-5 py-3 font-medium text-charcoal">
                                            {formatPrice(order.grand_total, currencySymbol)}
                                        </td>
                                        <td className="px-5 py-3">
                                            <StatusBadge status={order.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    <StatCard
                        icon={UtensilsCrossed}
                        label="Menu Items"
                        value={stats.menu_items ?? 0}
                        tone="charcoal"
                    />
                    <StatCard
                        icon={AlertTriangle}
                        label="Low Stock Alerts"
                        value={stats.low_stock ?? 0}
                        hint="Ingredients at or below minimum"
                        tone="amber"
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
