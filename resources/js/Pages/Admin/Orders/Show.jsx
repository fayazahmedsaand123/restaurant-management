import { useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    CreditCard,
    Mail,
    MapPin,
    Package,
    Phone,
    Save,
    Send,
} from 'lucide-react';
import AuthenticatedLayout from '../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../lib/utils';

const orderTypeLabels = {
    dine_in: 'Dine In',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
};

export default function OrderShow({ order, statuses = [], paymentStatuses = [], currencySymbol = 'Rs' }) {
    const { auth } = usePage().props;
    const canManage = (auth?.permissions ?? []).includes('manage orders');

    const statusForm = useForm({ status: order.status });
    const paymentForm = useForm({ payment_status: order.payment_status });
    const emailForm = useForm({ recipients: '', message: '' });

    useEffect(() => {
        statusForm.setData('status', order.status);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [order.status]);

    useEffect(() => {
        paymentForm.setData('payment_status', order.payment_status);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [order.payment_status]);

    const placedAt = new Date(order.order_date).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    const submitStatus = (event) => {
        event.preventDefault();
        statusForm.patch(route('admin.orders.status', order.id), { preserveScroll: true });
    };

    const submitPayment = (event) => {
        event.preventDefault();
        paymentForm.patch(route('admin.orders.payment', order.id), { preserveScroll: true });
    };

    const submitEmail = (event) => {
        event.preventDefault();
        const recipients = emailForm.data.recipients
            .split(/[,\n;]+/)
            .map((email) => email.trim())
            .filter(Boolean)
            .slice(0, 20);

        emailForm.transform((data) => ({ recipients, message: data.message }));
        emailForm.post(route('admin.orders.email', order.id), {
            preserveScroll: true,
            onSuccess: () => emailForm.reset(),
        });
    };

    return (
        <AuthenticatedLayout title={`Order ${order.order_number}`}>
            <Head title={`Order ${order.order_number}`} />

            <Link
                href={route('admin.orders.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to orders
            </Link>

            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-serif text-2xl font-bold text-charcoal">
                            {order.order_number}
                        </h2>
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.payment_status} type="payment" />
                    </div>
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-charcoal/50">
                        <Clock size={14} /> {placedAt}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2 text-sm">
                    <span className="rounded-full bg-charcoal/5 px-3 py-1.5 font-medium text-charcoal/70">
                        {orderTypeLabels[order.order_type] || order.order_type}
                    </span>
                    <span className="rounded-full bg-charcoal/5 px-3 py-1.5 font-medium text-charcoal/70">
                        {order.items.length} item{order.items.length === 1 ? '' : 's'}
                    </span>
                </div>
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                        <h3 className="border-b border-charcoal/10 px-5 py-4 font-serif text-lg font-bold text-charcoal">
                            Items
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[480px] text-left text-sm">
                                <thead className="bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Item</th>
                                        <th className="px-5 py-3 font-semibold">Unit Price</th>
                                        <th className="px-5 py-3 font-semibold">Qty</th>
                                        <th className="px-5 py-3 text-right font-semibold">Subtotal</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-charcoal/5">
                                    {order.items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-5 py-3.5">
                                                <p className="font-medium text-charcoal">
                                                    {item.item_name}
                                                </p>
                                                {item.menu_item?.slug && (
                                                    <Link
                                                        href={route('menu.show', item.menu_item.slug)}
                                                        target="_blank"
                                                        className="text-xs text-brand hover:underline"
                                                    >
                                                        View dish
                                                    </Link>
                                                )}
                                            </td>
                                            <td className="px-5 py-3.5 text-charcoal/60">
                                                {formatPrice(item.unit_price, currencySymbol)}
                                            </td>
                                            <td className="px-5 py-3.5 text-charcoal/60">
                                                {item.quantity}
                                            </td>
                                            <td className="px-5 py-3.5 text-right font-semibold text-charcoal">
                                                {formatPrice(item.subtotal, currencySymbol)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="border-t border-charcoal/10 px-5 py-4">
                            <dl className="ml-auto max-w-xs space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Subtotal</dt>
                                    <dd className="font-medium text-charcoal">
                                        {formatPrice(order.subtotal, currencySymbol)}
                                    </dd>
                                </div>
                                {Number(order.discount) > 0 && (
                                    <div className="flex items-center justify-between">
                                        <dt className="text-charcoal/60">Discount</dt>
                                        <dd className="font-medium text-green-700">
                                            -{formatPrice(order.discount, currencySymbol)}
                                        </dd>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Tax</dt>
                                    <dd className="font-medium text-charcoal">
                                        {formatPrice(order.tax, currencySymbol)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Delivery</dt>
                                    <dd className="font-medium text-charcoal">
                                        {Number(order.delivery_charge) > 0
                                            ? formatPrice(order.delivery_charge, currencySymbol)
                                            : 'Free'}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between border-t border-charcoal/10 pt-2">
                                    <dt className="font-semibold text-charcoal">Grand Total</dt>
                                    <dd className="font-serif text-xl font-bold text-brand">
                                        {formatPrice(order.grand_total, currencySymbol)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {order.notes && (
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                            <h3 className="font-serif text-lg font-bold text-charcoal">
                                Order Notes
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                                {order.notes}
                            </p>
                        </div>
                    )}

                    <div className="rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                        <h3 className="flex items-center gap-2 border-b border-charcoal/10 px-5 py-4 font-serif text-lg font-bold text-charcoal">
                            <CreditCard size={18} className="text-brand" /> Payments
                        </h3>
                        {order.payments?.length ? (
                            <ul className="divide-y divide-charcoal/5">
                                {order.payments.map((payment) => (
                                    <li
                                        key={payment.id}
                                        className="flex items-center justify-between px-5 py-3.5 text-sm"
                                    >
                                        <div>
                                            <p className="font-medium capitalize text-charcoal">
                                                {payment.payment_method?.replace('_', ' ')}
                                            </p>
                                            <p className="text-xs text-charcoal/40">
                                                {new Date(
                                                    payment.payment_date,
                                                ).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                })}
                                                {payment.transaction_ref
                                                    ? ` · ${payment.transaction_ref}`
                                                    : ''}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-semibold text-charcoal">
                                                {formatPrice(payment.amount, currencySymbol)}
                                            </span>
                                            <StatusBadge
                                                status={payment.status}
                                                type="payment"
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-5 py-4 text-sm text-charcoal/50">
                                No payment records yet.
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h3 className="font-serif text-lg font-bold text-charcoal">Customer</h3>
                        <ul className="mt-3 space-y-3 text-sm text-charcoal/70">
                            <li className="flex items-center gap-2 font-medium text-charcoal">
                                <Package size={15} className="text-charcoal/40" />
                                {order.customer?.name || 'Guest'}
                            </li>
                            {order.customer?.phone && (
                                <li className="flex items-center gap-2">
                                    <Phone size={15} className="text-charcoal/40" />
                                    {order.customer.phone}
                                </li>
                            )}
                            {order.customer?.email && (
                                <li className="flex items-center gap-2">
                                    <Mail size={15} className="text-charcoal/40" />
                                    {order.customer.email}
                                </li>
                            )}
                            {order.customer?.address && (
                                <li className="flex items-start gap-2">
                                    <MapPin
                                        size={15}
                                        className="mt-0.5 shrink-0 text-charcoal/40"
                                    />
                                    {order.customer.address}
                                </li>
                            )}
                        </ul>
                    </div>

                    {canManage ? (
                        <>
                            <form
                                onSubmit={submitStatus}
                                className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm"
                            >
                                <h3 className="font-serif text-lg font-bold text-charcoal">
                                    Update Status
                                </h3>
                                <select
                                    value={statusForm.data.status}
                                    onChange={(event) =>
                                        statusForm.setData('status', event.target.value)
                                    }
                                    className="mt-3 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                                >
                                    {statuses.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                                {statusForm.errors.status && (
                                    <p className="mt-1.5 text-xs font-medium text-brand">
                                        {statusForm.errors.status}
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={statusForm.processing}
                                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand disabled:opacity-60"
                                >
                                    <Save size={15} /> Save Status
                                </button>
                            </form>

                            <form
                                onSubmit={submitPayment}
                                className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm"
                            >
                                <h3 className="font-serif text-lg font-bold text-charcoal">
                                    Update Payment
                                </h3>
                                <select
                                    value={paymentForm.data.payment_status}
                                    onChange={(event) =>
                                        paymentForm.setData('payment_status', event.target.value)
                                    }
                                    className="mt-3 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                                >
                                    {paymentStatuses.map((status) => (
                                        <option key={status.value} value={status.value}>
                                            {status.label}
                                        </option>
                                    ))}
                                </select>
                                {paymentForm.errors.payment_status && (
                                    <p className="mt-1.5 text-xs font-medium text-brand">
                                        {paymentForm.errors.payment_status}
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={paymentForm.processing}
                                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    <CheckCircle2 size={15} /> Save Payment
                                </button>
                            </form>

                            <form
                                onSubmit={submitEmail}
                                className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm"
                            >
                                <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                                    <Mail size={17} className="text-brand" /> Email Receipt
                                </h3>
                                <p className="mt-1 text-xs text-charcoal/50">
                                    Share this order with up to 20 family or friends. Separate addresses with commas.
                                </p>
                                <textarea
                                    rows={2}
                                    value={emailForm.data.recipients}
                                    onChange={(event) =>
                                        emailForm.setData('recipients', event.target.value)
                                    }
                                    className="mt-3 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                                    placeholder="family@example.com, friend@example.com"
                                />
                                {emailForm.errors.recipients && (
                                    <p className="mt-1.5 text-xs font-medium text-brand">
                                        {emailForm.errors.recipients}
                                    </p>
                                )}
                                {emailForm.errors['recipients.0'] && (
                                    <p className="mt-1.5 text-xs font-medium text-brand">
                                        {emailForm.errors['recipients.0']}
                                    </p>
                                )}
                                <input
                                    value={emailForm.data.message}
                                    onChange={(event) =>
                                        emailForm.setData('message', event.target.value)
                                    }
                                    className="mt-2 w-full rounded-xl border border-charcoal/15 bg-white px-3 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                                    placeholder="Optional message"
                                />
                                <button
                                    type="submit"
                                    disabled={emailForm.processing}
                                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-60"
                                >
                                    <Send size={15} /> Send Receipt
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="rounded-2xl border border-charcoal/10 bg-cream/50 p-5 text-sm text-charcoal/50">
                            You have view-only access to orders.
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
