import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    Mail,
    MapPin,
    Phone,
    Receipt,
    Send,
    Users,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import { formatPrice } from '../../lib/utils';

const orderTypeLabels = {
    dine_in: 'Dine In',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
};

const statusStyles = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-indigo-100 text-indigo-700',
    ready: 'bg-cyan-100 text-cyan-700',
    served: 'bg-teal-100 text-teal-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
};

export default function OrderConfirmation({ order, currencySymbol = 'Rs' }) {
    const { settings = {}, flash = {} } = usePage().props;

    const shareForm = useForm({
        recipients: '',
        message: '',
    });

    const placedAt = new Date(order.order_date).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    const shareOrder = (event) => {
        event.preventDefault();
        const recipients = shareForm.data.recipients
            .split(/[,\n;]+/)
            .map((email) => email.trim())
            .filter(Boolean)
            .slice(0, 20);

        shareForm.transform((data) => ({ recipients, message: data.message }));
        shareForm.post(route('order.email', order.order_number), {
            preserveScroll: true,
            onSuccess: () => shareForm.reset(),
        });
    };

    return (
        <PublicLayout settings={settings}>
            <Head title={`Order ${order.order_number}`} />

            <PageHeader
                eyebrow="Thank You"
                title="Order Confirmed"
                description="We've received your order and our team is getting started. A confirmation has been recorded under your details."
                breadcrumbs={[{ label: 'Order' }]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <div className="mx-auto max-w-5xl px-6">
                    <div className="flex flex-col items-start gap-4 rounded-2xl border border-green-200 bg-green-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 size={36} className="shrink-0 text-green-600" />
                            <div>
                                <p className="font-serif text-lg font-bold text-green-800">
                                    {flash.success || 'Your order has been placed successfully.'}
                                </p>
                                <p className="text-sm text-green-700/80">
                                    Order number{' '}
                                    <span className="font-semibold">{order.order_number}</span>
                                </p>
                            </div>
                        </div>
                        <span className="rounded-full bg-charcoal px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-cream">
                            {orderTypeLabels[order.order_type] || order.order_type}
                        </span>
                    </div>

                    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <h2 className="font-serif text-xl font-bold text-charcoal">
                                    Order Items
                                </h2>
                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                        statusStyles[order.status] || 'bg-charcoal/10 text-charcoal'
                                    }`}
                                >
                                    {order.status}
                                </span>
                            </div>

                            <ul className="mt-5 divide-y divide-charcoal/10">
                                {order.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex items-center justify-between gap-4 py-3"
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-charcoal">
                                                {item.item_name}
                                            </p>
                                            <p className="text-xs text-charcoal/50">
                                                {item.quantity} ×{' '}
                                                {formatPrice(item.unit_price, currencySymbol)}
                                            </p>
                                        </div>
                                        <span className="text-sm font-semibold text-charcoal">
                                            {formatPrice(item.subtotal, currencySymbol)}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            <dl className="mt-4 space-y-2.5 border-t border-charcoal/10 pt-4 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Subtotal</dt>
                                    <dd className="font-medium text-charcoal">
                                        {formatPrice(order.subtotal, currencySymbol)}
                                    </dd>
                                </div>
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
                            </dl>

                            <div className="mt-4 flex items-center justify-between border-t border-charcoal/10 pt-4">
                                <span className="text-sm font-semibold text-charcoal">
                                    Total Paid on Delivery
                                </span>
                                <span className="font-serif text-2xl font-bold text-brand">
                                    {formatPrice(order.grand_total, currencySymbol)}
                                </span>
                            </div>
                        </div>

                        <aside className="space-y-4">
                            <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                                <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                                    <Receipt size={18} className="text-brand" /> Details
                                </h3>
                                <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
                                    <li className="flex items-center gap-2">
                                        <Clock size={15} className="text-charcoal/40" /> {placedAt}
                                    </li>
                                    <li className="flex items-center justify-between">
                                        <span className="text-charcoal/50">Payment</span>
                                        <span className="font-medium capitalize text-charcoal">
                                            {order.payment_status}
                                        </span>
                                    </li>
                                </ul>
                            </div>

                            <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                                <h3 className="font-serif text-lg font-bold text-charcoal">
                                    Customer
                                </h3>
                                <ul className="mt-4 space-y-3 text-sm text-charcoal/70">
                                    <li className="font-medium text-charcoal">
                                        {order.customer?.name}
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Phone size={15} className="text-charcoal/40" />
                                        {order.customer?.phone}
                                    </li>
                                    {order.customer?.email && (
                                        <li className="flex items-center gap-2">
                                            <Mail size={15} className="text-charcoal/40" />
                                            {order.customer.email}
                                        </li>
                                    )}
                                    {order.customer?.address && (
                                        <li className="flex items-start gap-2">
                                            <MapPin size={15} className="mt-0.5 shrink-0 text-charcoal/40" />
                                            {order.customer.address}
                                        </li>
                                    )}
                                </ul>
                            </div>

                            <form
                                onSubmit={shareOrder}
                                className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm"
                            >
                                <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                                    <Users size={18} className="text-brand" /> Share with Family & Friends
                                </h3>
                                <p className="mt-1 text-xs text-charcoal/50">
                                    Email this order receipt to up to 20 people. Separate addresses with commas.
                                </p>

                                <div className="mt-4 space-y-3">
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                                            Recipient Emails
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={shareForm.data.recipients}
                                            onChange={(event) =>
                                                shareForm.setData('recipients', event.target.value)
                                            }
                                            className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                            placeholder="family@example.com, friend@example.com"
                                        />
                                        {shareForm.errors.recipients && (
                                            <p className="mt-1 text-xs font-medium text-brand">
                                                {shareForm.errors.recipients}
                                            </p>
                                        )}
                                        {shareForm.errors['recipients.0'] && (
                                            <p className="mt-1 text-xs font-medium text-brand">
                                                {shareForm.errors['recipients.0']}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                                            Message (optional)
                                        </label>
                                        <input
                                            value={shareForm.data.message}
                                            onChange={(event) =>
                                                shareForm.setData('message', event.target.value)
                                            }
                                            className="w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                                            placeholder="Dinner is on the way!"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={shareForm.processing}
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-60"
                                >
                                    <Send size={15} />
                                    {shareForm.processing ? 'Sending...' : 'Email Order'}
                                </button>
                            </form>

                            <div className="flex flex-col gap-3">
                                <Link
                                    href={route('menu.index')}
                                    className="flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                                >
                                    Order Again <ArrowRight size={16} />
                                </Link>
                                <Link
                                    href={route('home')}
                                    className="flex items-center justify-center rounded-full border border-charcoal/15 px-6 py-3 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand"
                                >
                                    Back to Home
                                </Link>
                            </div>
                        </aside>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
