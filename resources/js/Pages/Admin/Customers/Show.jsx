import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Mail,
    MapPin,
    Phone,
    ShoppingCart,
    Star,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../lib/utils';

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

function Stars({ rating }) {
    return (
        <span className="inline-flex items-center gap-0.5 text-gold">
            {[1, 2, 3, 4, 5].map((value) => (
                <Star
                    key={value}
                    size={13}
                    className={value <= rating ? 'fill-gold' : 'text-charcoal/20'}
                />
            ))}
        </span>
    );
}

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

export default function CustomerShow({ customer, stats = {}, orders = [], reservations = [], reviews = [] }) {
    return (
        <AuthenticatedLayout title={customer.name}>
            <Head title={customer.name} />

            <Link
                href={route('admin.customers.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to customers
            </Link>

            <div className="mt-4 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 font-serif text-xl font-bold text-brand">
                            {initials(customer.name)}
                        </span>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="font-serif text-2xl font-bold text-charcoal">
                                    {customer.name}
                                </h1>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                        customer.is_active
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-charcoal/10 text-charcoal/60'
                                    }`}
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                    {customer.is_active ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-charcoal/45">
                                Customer since {customer.created_at}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1.5 text-sm text-charcoal/60">
                        {customer.email && (
                            <p className="flex items-center gap-2">
                                <Mail size={14} className="text-charcoal/40" /> {customer.email}
                            </p>
                        )}
                        {customer.phone && (
                            <p className="flex items-center gap-2">
                                <Phone size={14} className="text-charcoal/40" /> {customer.phone}
                            </p>
                        )}
                        {customer.address && (
                            <p className="flex items-start gap-2">
                                <MapPin size={14} className="mt-0.5 text-charcoal/40" />{' '}
                                {customer.address}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={ShoppingCart} label="Orders" value={stats.orders ?? 0} />
                <StatCard
                    icon={Wallet}
                    label="Total Spent"
                    value={formatPrice(stats.total_spent ?? 0, 'Rs')}
                    tone="brand"
                />
                <StatCard
                    icon={TrendingUp}
                    label="Avg Order"
                    value={formatPrice(stats.avg_order ?? 0, 'Rs')}
                    tone="green"
                />
                <StatCard
                    icon={CalendarDays}
                    label="Reservations"
                    value={stats.reservations ?? 0}
                    tone="amber"
                />
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-5 py-4">
                            <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                                <ShoppingCart size={18} className="text-brand" /> Order History
                            </h2>
                            <span className="text-xs text-charcoal/40">
                                {stats.orders ?? 0} total
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[620px] text-left text-sm">
                                <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Order</th>
                                        <th className="px-5 py-3 font-semibold">Date</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 font-semibold">Payment</th>
                                        <th className="px-5 py-3 text-right font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-charcoal/5">
                                    {orders.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-5 py-10 text-center text-charcoal/40">
                                                No orders yet.
                                            </td>
                                        </tr>
                                    )}
                                    {orders.map((order) => (
                                        <tr key={order.id} className="transition hover:bg-cream/40">
                                            <td className="px-5 py-3">
                                                <Link
                                                    href={route('admin.orders.show', order.id)}
                                                    className="font-semibold text-brand hover:underline"
                                                >
                                                    {order.order_number}
                                                </Link>
                                                <p className="text-xs capitalize text-charcoal/40">
                                                    {order.order_type.replace('_', ' ')} ·{' '}
                                                    {order.items_count} items
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3 text-charcoal/60">
                                                {String(order.order_date).slice(0, 10)}
                                            </td>
                                            <td className="px-5 py-3">
                                                <StatusBadge status={order.status} />
                                            </td>
                                            <td className="px-5 py-3">
                                                <StatusBadge
                                                    status={order.payment_status}
                                                    type="payment"
                                                />
                                            </td>
                                            <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-charcoal">
                                                {formatPrice(order.grand_total, 'Rs')}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Star size={18} className="text-gold" /> Reviews
                        </h2>
                        <div className="mt-3 space-y-3">
                            {reviews.length === 0 && (
                                <p className="text-sm text-charcoal/40">No reviews yet.</p>
                            )}
                            {reviews.map((review) => (
                                <div
                                    key={review.id}
                                    className="rounded-xl border border-charcoal/10 p-3"
                                >
                                    <div className="flex items-center justify-between">
                                        <Stars rating={review.rating} />
                                        <StatusBadge status={review.status} />
                                    </div>
                                    <p className="mt-2 text-sm text-charcoal/60">{review.review}</p>
                                    <p className="mt-1 text-xs text-charcoal/35">
                                        {review.created_at}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Users size={18} className="text-brand" /> Reservations
                        </h2>
                        <div className="mt-3 space-y-2">
                            {reservations.length === 0 && (
                                <p className="text-sm text-charcoal/40">No reservations yet.</p>
                            )}
                            {reservations.map((reservation) => (
                                <div
                                    key={reservation.id}
                                    className="flex items-center justify-between rounded-xl border border-charcoal/10 px-3 py-2"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-charcoal">
                                            {reservation.reservation_date} ·{' '}
                                            {reservation.reservation_time}
                                        </p>
                                        <p className="text-xs text-charcoal/40">
                                            {reservation.guests} guests
                                        </p>
                                    </div>
                                    <StatusBadge status={reservation.status} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
