import { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Clock,
    Minus,
    Plus,
    ShieldCheck,
    ShoppingBag,
    Tag,
    Utensils,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import MenuItemCard from '../../Components/Public/MenuItemCard';
import SectionHeading from '../../Components/Public/SectionHeading';
import { useCart } from '../../Contexts/CartContext';
import { asset, formatPrice } from '../../lib/utils';

export default function FoodDetails({ item, related = [], currencySymbol = 'Rs' }) {
    const { settings = {} } = usePage().props;
    const { addItem } = useCart();
    const [quantity, setQuantity] = useState(1);

    const discounted =
        item.discount_price !== null && Number(item.discount_price) < Number(item.price);
    const finalPrice = discounted ? item.discount_price : item.price;
    const saving = discounted ? Number(item.price) - Number(item.discount_price) : 0;

    const addToCart = () => {
        for (let i = 0; i < quantity; i += 1) {
            addItem(item);
        }
    };

    return (
        <PublicLayout settings={settings}>
            <Head title={item.name} />

            <PageHeader
                eyebrow={item.category?.name || 'Menu'}
                title={item.name}
                description={item.description}
                breadcrumbs={[
                    { label: 'Menu', href: route('menu.index') },
                    { label: item.name },
                ]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                        <div className="relative overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-sm">
                            <img
                                src={asset(item.image)}
                                alt={item.name}
                                className="h-full max-h-[520px] w-full object-cover"
                            />
                            {discounted && (
                                <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-cream">
                                    <Tag size={14} /> Save{' '}
                                    {formatPrice(saving, currencySymbol)}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-col">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-full bg-charcoal/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-charcoal/60">
                                    {item.category?.name}
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                        item.is_available
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-red-100 text-red-700'
                                    }`}
                                >
                                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                    {item.is_available ? 'Available' : 'Unavailable'}
                                </span>
                            </div>

                            <h2 className="mt-4 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
                                {item.name}
                            </h2>

                            <p className="mt-4 leading-relaxed text-charcoal/60">
                                {item.description ||
                                    'A thoughtfully prepared dish made with the freshest seasonal ingredients.'}
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-4">
                                <div className="flex items-baseline gap-2">
                                    <span className="font-serif text-3xl font-bold text-brand">
                                        {formatPrice(finalPrice, currencySymbol)}
                                    </span>
                                    {discounted && (
                                        <span className="text-lg text-charcoal/40 line-through">
                                            {formatPrice(item.price, currencySymbol)}
                                        </span>
                                    )}
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-sm text-charcoal/50">
                                    <Clock size={16} /> {item.preparation_time} min prep
                                </span>
                            </div>

                            <div className="mt-8 grid gap-3 sm:grid-cols-3">
                                {[
                                    { icon: Utensils, label: 'Freshly prepared' },
                                    { icon: ShieldCheck, label: 'Quality ingredients' },
                                    { icon: ShoppingBag, label: 'Takeaway ready' },
                                ].map(({ icon: Icon, label }) => (
                                    <div
                                        key={label}
                                        className="flex items-center gap-2 rounded-xl border border-charcoal/10 bg-white px-3 py-3 text-xs font-medium text-charcoal/70"
                                    >
                                        <Icon size={16} className="text-brand" /> {label}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-10 flex flex-wrap items-center gap-4">
                                <div className="flex items-center rounded-full border border-charcoal/15 bg-white">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                                        className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition hover:text-brand"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="w-10 text-center text-base font-semibold text-charcoal">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((value) => value + 1)}
                                        className="flex h-11 w-11 items-center justify-center rounded-full text-charcoal transition hover:text-brand"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={addToCart}
                                    disabled={!item.is_available}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-brand px-8 py-3.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <ShoppingBag size={18} />
                                    Add to Cart — {formatPrice(finalPrice * quantity, currencySymbol)}
                                </button>
                            </div>

                            <Link
                                href={route('menu.index')}
                                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/50 transition hover:text-brand"
                            >
                                <ArrowLeft size={15} /> Back to menu
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {related.length > 0 && (
                <section className="border-t border-charcoal/10 bg-white py-16 lg:py-20">
                    <div className="mx-auto max-w-7xl px-6">
                        <SectionHeading
                            eyebrow="You may also like"
                            title="More From This Category"
                            description="Pair your dish with something else from our menu."
                        />
                        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((dish) => (
                                <MenuItemCard
                                    key={dish.id}
                                    dish={dish}
                                    currencySymbol={currencySymbol}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
