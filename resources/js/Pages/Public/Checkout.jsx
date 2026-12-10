import { Head, Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Banknote,
    CreditCard,
    Mail,
    MapPin,
    Phone,
    ShoppingBag,
    Store,
    Truck,
    UtensilsCrossed,
    User,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import { useCart } from '../../Contexts/CartContext';
import { asset, formatPrice } from '../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-4 py-3 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const orderTypes = [
    { value: 'dine_in', label: 'Dine In', description: 'Enjoy at our restaurant', icon: UtensilsCrossed },
    { value: 'takeaway', label: 'Takeaway', description: 'Pick up your order', icon: Store },
    { value: 'delivery', label: 'Delivery', description: 'Delivered to your door', icon: Truck },
];

const paymentMethods = [
    { value: 'cash', label: 'Cash', description: 'Pay on delivery or pickup', icon: Banknote },
    { value: 'card', label: 'Card', description: 'Pay with your card', icon: CreditCard },
];

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1.5 text-xs font-medium text-brand">{message}</p>;
}

export default function Checkout({
    currencySymbol = 'Rs',
    taxRate = 0,
    deliveryCharge = 0,
}) {
    const { settings = {} } = usePage().props;
    const { items, total, clear } = useCart();

    const form = useForm({
        order_type: 'delivery',
        name: '',
        email: '',
        phone: '',
        address: '',
        notes: '',
        payment_method: 'cash',
    });

    const subtotal = total;
    const tax = Math.round(subtotal * taxRate) / 100;
    const delivery = form.data.order_type === 'delivery' ? Number(deliveryCharge) : 0;
    const grandTotal = subtotal + tax + delivery;

    const submit = (event) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            items: items.map((item) => ({ id: item.id, quantity: item.qty })),
        }));
        form.post(route('checkout.store'), {
            onSuccess: () => clear(),
        });
    };

    if (items.length === 0) {
        return (
            <PublicLayout settings={settings}>
                <Head title="Checkout" />
                <PageHeader
                    eyebrow="Checkout"
                    title="Checkout"
                    breadcrumbs={[{ label: 'Checkout' }]}
                />
                <section className="bg-cream py-20">
                    <div className="mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
                        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand/10 text-brand">
                            <ShoppingBag size={34} />
                        </span>
                        <h2 className="mt-6 font-serif text-2xl font-bold text-charcoal">
                            Nothing to check out yet
                        </h2>
                        <p className="mt-2 text-sm text-charcoal/60">
                            Add a few dishes to your cart and come back to complete your order.
                        </p>
                        <Link
                            href={route('menu.index')}
                            className="mt-6 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                        >
                            Browse the Menu
                        </Link>
                    </div>
                </section>
            </PublicLayout>
        );
    }

    return (
        <PublicLayout settings={settings}>
            <Head title="Checkout" />

            <PageHeader
                eyebrow="Almost there"
                title="Checkout"
                description="Complete your details and place your order in a few simple steps."
                breadcrumbs={[
                    { label: 'Cart', href: route('cart.index') },
                    { label: 'Checkout' },
                ]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <form
                    onSubmit={submit}
                    className="mx-auto grid max-w-7xl gap-8 px-6 lg:grid-cols-[1fr_380px]"
                >
                    <div className="space-y-8">
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <h2 className="font-serif text-xl font-bold text-charcoal">
                                How would you like your order?
                            </h2>
                            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                {orderTypes.map(({ value, label, description, icon: Icon }) => {
                                    const active = form.data.order_type === value;
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => form.setData('order_type', value)}
                                            className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition ${
                                                active
                                                    ? 'border-brand bg-brand/5 ring-2 ring-brand/20'
                                                    : 'border-charcoal/15 hover:border-brand/50'
                                            }`}
                                        >
                                            <Icon
                                                size={22}
                                                className={active ? 'text-brand' : 'text-charcoal/50'}
                                            />
                                            <span className="text-sm font-semibold text-charcoal">
                                                {label}
                                            </span>
                                            <span className="text-xs text-charcoal/50">
                                                {description}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <FieldError message={form.errors.order_type} />
                        </div>

                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <h2 className="font-serif text-xl font-bold text-charcoal">
                                Your Details
                            </h2>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                        <User size={15} /> Full Name
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.name}
                                        onChange={(event) => form.setData('name', event.target.value)}
                                        className={inputClass}
                                        placeholder="Jane Doe"
                                    />
                                    <FieldError message={form.errors.name} />
                                </div>
                                <div>
                                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                        <Phone size={15} /> Phone
                                    </label>
                                    <input
                                        type="text"
                                        value={form.data.phone}
                                        onChange={(event) => form.setData('phone', event.target.value)}
                                        className={inputClass}
                                        placeholder="+92 300 0000000"
                                    />
                                    <FieldError message={form.errors.phone} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                        <Mail size={15} /> Email (optional)
                                    </label>
                                    <input
                                        type="email"
                                        value={form.data.email}
                                        onChange={(event) => form.setData('email', event.target.value)}
                                        className={inputClass}
                                        placeholder="jane@example.com"
                                    />
                                    <FieldError message={form.errors.email} />
                                </div>
                                {form.data.order_type === 'delivery' && (
                                    <div className="sm:col-span-2">
                                        <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-charcoal/70">
                                            <MapPin size={15} /> Delivery Address
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.data.address}
                                            onChange={(event) =>
                                                form.setData('address', event.target.value)
                                            }
                                            className={inputClass}
                                            placeholder="House, street, area, city"
                                        />
                                        <FieldError message={form.errors.address} />
                                    </div>
                                )}
                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Order Notes (optional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={form.data.notes}
                                        onChange={(event) => form.setData('notes', event.target.value)}
                                        className={inputClass}
                                        placeholder="Any special instructions for the kitchen?"
                                    />
                                    <FieldError message={form.errors.notes} />
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <h2 className="font-serif text-xl font-bold text-charcoal">
                                Payment Method
                            </h2>
                            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                {paymentMethods.map(({ value, label, description, icon: Icon }) => {
                                    const active = form.data.payment_method === value;
                                    return (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => form.setData('payment_method', value)}
                                            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                                                active
                                                    ? 'border-brand bg-brand/5 ring-2 ring-brand/20'
                                                    : 'border-charcoal/15 hover:border-brand/50'
                                            }`}
                                        >
                                            <Icon
                                                size={22}
                                                className={active ? 'text-brand' : 'text-charcoal/50'}
                                            />
                                            <span>
                                                <span className="block text-sm font-semibold text-charcoal">
                                                    {label}
                                                </span>
                                                <span className="block text-xs text-charcoal/50">
                                                    {description}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                            <FieldError message={form.errors.payment_method} />
                        </div>
                    </div>

                    <aside className="lg:sticky lg:top-28 lg:self-start">
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                            <h2 className="font-serif text-xl font-bold text-charcoal">
                                Order Summary
                            </h2>

                            <ul className="mt-5 space-y-3">
                                {items.map((item) => (
                                    <li key={item.id} className="flex items-center gap-3">
                                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                                            <img
                                                src={asset(item.image)}
                                                alt={item.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-charcoal">
                                                {item.name}
                                            </p>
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

                            <dl className="mt-5 space-y-2.5 border-t border-charcoal/10 pt-4 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Subtotal</dt>
                                    <dd className="font-medium text-charcoal">
                                        {formatPrice(subtotal, currencySymbol)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Tax ({taxRate}%)</dt>
                                    <dd className="font-medium text-charcoal">
                                        {formatPrice(tax, currencySymbol)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-charcoal/60">Delivery</dt>
                                    <dd className="font-medium text-charcoal">
                                        {delivery > 0
                                            ? formatPrice(delivery, currencySymbol)
                                            : 'Free'}
                                    </dd>
                                </div>
                            </dl>

                            <div className="mt-4 flex items-center justify-between border-t border-charcoal/10 pt-4">
                                <span className="text-sm font-semibold text-charcoal">Total</span>
                                <span className="font-serif text-2xl font-bold text-brand">
                                    {formatPrice(grandTotal, currencySymbol)}
                                </span>
                            </div>

                            <FieldError message={form.errors.items} />

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {form.processing ? 'Placing order...' : 'Place Order'}
                            </button>

                            <Link
                                href={route('cart.index')}
                                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/50 transition hover:text-brand"
                            >
                                <ArrowLeft size={15} /> Back to cart
                            </Link>
                        </div>
                    </aside>
                </form>
            </section>
        </PublicLayout>
    );
}
