import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Minus,
    Plus,
    ShoppingBag,
    Trash2,
    Users,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import { useCart } from '../../Contexts/CartContext';
import { asset, formatPrice } from '../../lib/utils';

export default function Cart({ currencySymbol = 'Rs', taxRate = 0 }) {
    const { settings = {} } = usePage().props;
    const { items, increment, decrement, removeItem, clear, count, total } = useCart();

    const tax = Math.round(total * taxRate) / 100;

    return (
        <PublicLayout settings={settings}>
            <Head title="Your Cart" />

            <PageHeader
                eyebrow="Your Order"
                title="Your Cart"
                description="Review your selections before heading to checkout."
                breadcrumbs={[{ label: 'Cart' }]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-charcoal/15 bg-white/60 py-20 text-center">
                            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand/10 text-brand">
                                <ShoppingBag size={34} />
                            </span>
                            <h2 className="mt-6 font-serif text-2xl font-bold text-charcoal">
                                Your cart is empty
                            </h2>
                            <p className="mt-2 max-w-sm text-sm text-charcoal/60">
                                Looks like you haven't added anything yet. Explore our menu and
                                find something delicious.
                            </p>
                            <Link
                                href={route('menu.index')}
                                className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                            >
                                Browse the Menu <ArrowRight size={16} />
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
                            <div>
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-charcoal/60">
                                        {count} item{count === 1 ? '' : 's'} in your cart
                                    </p>
                                    <button
                                        type="button"
                                        onClick={clear}
                                        className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/50 transition hover:text-brand"
                                    >
                                        <Trash2 size={15} /> Clear cart
                                    </button>
                                </div>

                                <ul className="mt-4 space-y-4">
                                    {items.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                                        >
                                            <Link
                                                href={
                                                    item.slug
                                                        ? route('menu.show', item.slug)
                                                        : route('menu.index')
                                                }
                                                className="h-24 w-full shrink-0 overflow-hidden rounded-xl sm:w-28"
                                            >
                                                <img
                                                    src={asset(item.image)}
                                                    alt={item.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            </Link>

                                            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                <div>
                                                    <h3 className="font-serif text-lg font-bold text-charcoal">
                                                        {item.name}
                                                    </h3>
                                                    <p className="mt-0.5 text-sm text-charcoal/50">
                                                        {formatPrice(item.price, currencySymbol)} each
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                                    <div className="flex items-center rounded-full border border-charcoal/15">
                                                        <button
                                                            type="button"
                                                            onClick={() => decrement(item.id)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal transition hover:text-brand"
                                                            aria-label="Decrease quantity"
                                                        >
                                                            <Minus size={14} />
                                                        </button>
                                                        <span className="w-8 text-center text-sm font-semibold text-charcoal">
                                                            {item.qty}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => increment(item.id)}
                                                            className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal transition hover:text-brand"
                                                            aria-label="Increase quantity"
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    </div>

                                                    <span className="w-24 text-right font-serif text-lg font-bold text-brand">
                                                        {formatPrice(item.price * item.qty, currencySymbol)}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(item.id)}
                                                        className="flex h-9 w-9 items-center justify-center rounded-full text-charcoal/40 transition hover:bg-brand/10 hover:text-brand"
                                                        aria-label="Remove item"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={route('menu.index')}
                                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
                                >
                                    <ArrowLeft size={15} /> Continue shopping
                                </Link>
                            </div>

                            <aside className="lg:sticky lg:top-28 lg:self-start">
                                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                                    <h2 className="font-serif text-xl font-bold text-charcoal">
                                        Order Summary
                                    </h2>

                                    <dl className="mt-5 space-y-3 text-sm">
                                        <div className="flex items-center justify-between">
                                            <dt className="text-charcoal/60">Subtotal</dt>
                                            <dd className="font-medium text-charcoal">
                                                {formatPrice(total, currencySymbol)}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <dt className="text-charcoal/60">
                                                Tax ({taxRate}%)
                                            </dt>
                                            <dd className="font-medium text-charcoal">
                                                {formatPrice(tax, currencySymbol)}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-charcoal/40">
                                            <dt>Delivery</dt>
                                            <dd>Calculated at checkout</dd>
                                        </div>
                                    </dl>

                                    <div className="mt-4 flex items-center justify-between border-t border-charcoal/10 pt-4">
                                        <span className="text-sm font-semibold text-charcoal">
                                            Estimated Total
                                        </span>
                                        <span className="font-serif text-2xl font-bold text-brand">
                                            {formatPrice(total + tax, currencySymbol)}
                                        </span>
                                    </div>

                                    <Link
                                        href={route('checkout.index')}
                                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                                    >
                                        Proceed to Checkout <ArrowRight size={16} />
                                    </Link>
                                    <Link
                                        href={route('family-orders.create')}
                                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-6 py-3 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand"
                                    >
                                        <Users size={16} /> Order with Family & Friends
                                    </Link>
                                </div>
                            </aside>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
