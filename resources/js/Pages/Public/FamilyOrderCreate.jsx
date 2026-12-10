import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Mail,
    Phone,
    ShoppingBag,
    User,
    Users,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import { useCart } from '../../Contexts/CartContext';
import { asset, formatPrice } from '../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const orderTypes = [
    { value: 'takeaway', label: 'Takeaway' },
    { value: 'delivery', label: 'Delivery' },
    { value: 'dine_in', label: 'Dine In' },
];

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1.5 text-xs font-medium text-brand">{message}</p>;
}

export default function FamilyOrderCreate({
    currencySymbol = 'Rs',
    taxRate = 0,
    deliveryCharge = 0,
}) {
    const { settings = {} } = usePage().props;
    const { items, total, clear } = useCart();

    const form = useForm({
        host_name: '',
        host_email: '',
        host_phone: '',
        order_type: 'takeaway',
        message: '',
    });

    const tax = Math.round(total * taxRate) / 100;
    const delivery = form.data.order_type === 'delivery' ? Number(deliveryCharge) : 0;

    const submit = (event) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            items: items.map((item) => ({ id: item.id, quantity: item.qty })),
        }));
        form.post(route('family-orders.store'), {
            onSuccess: () => clear(),
        });
    };

    return (
        <PublicLayout settings={settings}>
            <Head title="Family & Friends Order" />

            <PageHeader
                eyebrow="Order Together"
                title="Family & Friends Order"
                description="Start a shared order, then email the link to family and friends so everyone can add their favourite dishes."
                breadcrumbs={[
                    { label: 'Cart', href: route('cart.index') },
                    { label: 'Family Order' },
                ]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <form
                    onSubmit={submit}
                    className="mx-auto grid max-w-6xl gap-8 px-6 lg:grid-cols-[1fr_360px]"
                >
                    <div className="space-y-6">
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <Users size={21} />
                                </span>
                                <div>
                                    <h2 className="font-serif text-xl font-bold text-charcoal">
                                        Who is hosting?
                                    </h2>
                                    <p className="text-sm text-charcoal/50">
                                        We&apos;ll use your details for the final order.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                        <User size={15} /> Your Name
                                    </label>
                                    <input
                                        value={form.data.host_name}
                                        onChange={(event) => form.setData('host_name', event.target.value)}
                                        className={inputClass}
                                        placeholder="e.g. Ayesha Khan"
                                    />
                                    <FieldError message={form.errors.host_name} />
                                </div>
                                <div>
                                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                        <Mail size={15} /> Your Email
                                    </label>
                                    <input
                                        type="email"
                                        value={form.data.host_email}
                                        onChange={(event) => form.setData('host_email', event.target.value)}
                                        className={inputClass}
                                        placeholder="you@example.com"
                                    />
                                    <FieldError message={form.errors.host_email} />
                                </div>
                                <div>
                                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                        <Phone size={15} /> Phone (optional)
                                    </label>
                                    <input
                                        value={form.data.host_phone}
                                        onChange={(event) => form.setData('host_phone', event.target.value)}
                                        className={inputClass}
                                        placeholder="+92 300 0000000"
                                    />
                                    <FieldError message={form.errors.host_phone} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Order Type
                                    </label>
                                    <div className="flex gap-2">
                                        {orderTypes.map((type) => (
                                            <button
                                                key={type.value}
                                                type="button"
                                                onClick={() => form.setData('order_type', type.value)}
                                                className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                                                    form.data.order_type === type.value
                                                        ? 'border-brand bg-brand/5 text-brand'
                                                        : 'border-charcoal/15 text-charcoal/60 hover:border-brand/40'
                                                }`}
                                            >
                                                {type.label}
                                            </button>
                                        ))}
                                    </div>
                                    <FieldError message={form.errors.order_type} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Invitation Message (optional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={form.data.message}
                                        onChange={(event) => form.setData('message', event.target.value)}
                                        className={inputClass}
                                        placeholder="Join us for a family dinner! Add whatever you'd like."
                                    />
                                    <FieldError message={form.errors.message} />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <h2 className="font-serif text-xl font-bold text-charcoal">
                                    Start with Your Cart
                                </h2>
                                <span className="rounded-full bg-charcoal/5 px-3 py-1 text-xs font-semibold text-charcoal/60">
                                    {items.length} dish{items.length === 1 ? '' : 'es'}
                                </span>
                            </div>

                            {items.length === 0 ? (
                                <div className="mt-4 rounded-xl border border-dashed border-charcoal/15 bg-cream/40 p-6 text-center">
                                    <ShoppingBag size={26} className="mx-auto text-charcoal/25" />
                                    <p className="mt-2 text-sm text-charcoal/55">
                                        Your cart is empty, but that&apos;s okay. You can create the group and add dishes together.
                                    </p>
                                </div>
                            ) : (
                                <ul className="mt-4 divide-y divide-charcoal/10">
                                    {items.map((item) => (
                                        <li key={item.id} className="flex items-center gap-3 py-3">
                                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                                                <img
                                                    src={asset(item.image)}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-charcoal">{item.name}</p>
                                                <p className="text-xs text-charcoal/50">
                                                    {item.qty} × {formatPrice(item.price, currencySymbol)}
                                                </p>
                                            </div>
                                            <span className="text-sm font-semibold text-charcoal">
                                                {formatPrice(item.price * item.qty, currencySymbol)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    <aside className="lg:sticky lg:top-28 lg:self-start">
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <h2 className="font-serif text-xl font-bold text-charcoal">Summary</h2>
                            <dl className="mt-4 space-y-2.5 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Subtotal</dt>
                                    <dd className="font-medium">{formatPrice(total, currencySymbol)}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Tax ({taxRate}%)</dt>
                                    <dd className="font-medium">{formatPrice(tax, currencySymbol)}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Delivery</dt>
                                    <dd className="font-medium">{formatPrice(delivery, currencySymbol)}</dd>
                                </div>
                            </dl>
                            <div className="mt-4 flex items-center justify-between border-t border-charcoal/10 pt-4">
                                <span className="text-sm font-semibold text-charcoal">Starting Total</span>
                                <span className="font-serif text-2xl font-bold text-brand">
                                    {formatPrice(total + tax + delivery, currencySymbol)}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                            >
                                {form.processing ? 'Creating...' : 'Create & Invite'}
                                {!form.processing && <ArrowRight size={16} />}
                            </button>
                            <p className="mt-3 text-center text-xs text-charcoal/45">
                                You&apos;ll get a private link to email your family and friends.
                            </p>
                            <Link
                                href={route('menu.index')}
                                className="mt-4 flex items-center justify-center text-xs font-medium text-charcoal/50 transition hover:text-brand"
                            >
                                Continue browsing the menu
                            </Link>
                        </div>
                    </aside>
                </form>
            </section>
        </PublicLayout>
    );
}
