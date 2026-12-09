import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { asset } from '../../lib/utils';

export default function MenuCategories({ categories = [] }) {
    if (!categories.length) {
        return null;
    }

    return (
        <section className="bg-white py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <SectionHeading
                    eyebrow="Our Menu"
                    title="Explore Our Categories"
                    description="From hearty breakfasts to indulgent desserts, every category is crafted with care."
                />

                <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
                    {categories.map((category) => (
                        <Link
                            key={category.id}
                            href={route('menu.index', { category: category.slug })}
                            className="group relative overflow-hidden rounded-2xl"
                        >
                            <img
                                src={asset(category.image)}
                                alt={category.name}
                                className="h-44 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-56"
                                loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
                                <div>
                                    <h3 className="font-serif text-lg font-bold text-cream sm:text-xl">
                                        {category.name}
                                    </h3>
                                    <p className="text-xs text-cream/70">
                                        {category.available_count} items
                                    </p>
                                </div>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream/15 text-cream backdrop-blur transition group-hover:bg-brand">
                                    <ArrowUpRight size={16} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
