import { Link } from '@inertiajs/react';
import { ArrowRight, Clock, Plus } from 'lucide-react';
import { useCart } from '../../Contexts/CartContext';
import { asset, formatPrice } from '../../lib/utils';

export default function MenuItemCard({ dish, currencySymbol = 'Rs' }) {
    const { addItem } = useCart();
    const discounted =
        dish.discount_price !== null && Number(dish.discount_price) < Number(dish.price);
    const finalPrice = discounted ? dish.discount_price : dish.price;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <Link
                href={route('menu.show', dish.slug)}
                className="relative block h-52 overflow-hidden"
            >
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
            </Link>

            <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                    <Link
                        href={route('menu.show', dish.slug)}
                        className="font-serif text-xl font-bold text-charcoal transition hover:text-brand"
                    >
                        {dish.name}
                    </Link>
                    {dish.preparation_time ? (
                        <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-medium text-charcoal/50">
                            <Clock size={13} /> {dish.preparation_time} min
                        </span>
                    ) : null}
                </div>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal/60">
                    {dish.description}
                </p>

                <div className="mt-auto flex items-center justify-between pt-5">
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
                        <Plus size={14} /> Add
                    </button>
                </div>

                <Link
                    href={route('menu.show', dish.slug)}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-charcoal/40 transition hover:text-brand"
                >
                    View details <ArrowRight size={13} />
                </Link>
            </div>
        </article>
    );
}
