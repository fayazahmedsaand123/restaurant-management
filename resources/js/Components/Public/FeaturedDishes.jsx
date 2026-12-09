import { Link } from '@inertiajs/react';
import { ArrowRight, Plus } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { useCart } from '../../Contexts/CartContext';
import { asset, formatPrice } from '../../lib/utils';

export default function FeaturedDishes({ dishes = [], currencySymbol = 'Rs' }) {
    const { addItem } = useCart();

    if (!dishes.length) {
        return null;
    }

    return (
        <section id="menu" className="scroll-mt-24 bg-cream py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <SectionHeading
                    eyebrow="Featured Dishes"
                    title="Chef's Favourites"
                    description="A curated selection of our most-loved dishes, prepared fresh to order."
                />

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {dishes.map((dish) => {
                        const discounted =
                            dish.discount_price !== null &&
                            Number(dish.discount_price) < Number(dish.price);
                        const finalPrice = discounted ? dish.discount_price : dish.price;

                        return (
                            <article
                                key={dish.id}
                                className="group overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm transition hover:shadow-lg"
                            >
                                <div className="relative h-56 overflow-hidden">
                                    <img
                                        src={asset(dish.image)}
                                        alt={dish.name}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <span className="absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-charcoal">
                                        {dish.category?.name}
                                    </span>
                                    {discounted && (
                                        <span className="absolute right-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-cream">
                                            Sale
                                        </span>
                                    )}
                                </div>

                                <div className="p-6">
                                    <h3 className="font-serif text-xl font-bold text-charcoal">
                                        {dish.name}
                                    </h3>
                                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal/60">
                                        {dish.description}
                                    </p>

                                    <div className="mt-5 flex items-center justify-between">
                                        <div className="flex items-baseline gap-2">
                                            <span className="font-serif text-xl font-bold text-brand">
                                                {formatPrice(finalPrice, currencySymbol)}
                                            </span>
                                            {discounted && (
                                                <span className="text-sm text-charcoal/40 line-through">
                                                    {formatPrice(dish.price, currencySymbol)}
                                                </span>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => addItem(dish)}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-cream transition hover:bg-brand"
                                        >
                                            <Plus size={14} /> Add to Cart
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>

                <div className="mt-12 flex justify-center">
                    <Link
                        href={route('menu.index')}
                        className="inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand"
                    >
                        Explore Full Menu <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </section>
    );
}
