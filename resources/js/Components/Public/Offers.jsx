import { CalendarDays, Tag } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { asset } from '../../lib/utils';

const formatDate = (value) =>
    new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export default function Offers({ offers = [] }) {
    if (!offers.length) {
        return null;
    }

    return (
        <section className="bg-white py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <SectionHeading
                    eyebrow="Special Offers"
                    title="Limited-Time Indulgence"
                    description="Make the most of our current offers, available for a limited time."
                />

                <div className="mt-12 grid gap-6 md:grid-cols-2">
                    {offers.map((offer) => (
                        <article
                            key={offer.id}
                            className="group relative overflow-hidden rounded-2xl border border-charcoal/10 bg-cream"
                        >
                            <div className="flex flex-col sm:flex-row">
                                <div className="relative h-48 w-full overflow-hidden sm:h-auto sm:w-2/5">
                                    <img
                                        src={asset(offer.image)}
                                        alt={offer.name}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-xs font-bold text-cream">
                                        {offer.discount_type === 'percentage'
                                            ? `${Number(offer.discount_value)}% OFF`
                                            : `Rs ${Number(offer.discount_value)} OFF`}
                                    </span>
                                </div>
                                <div className="flex flex-1 flex-col justify-center p-6">
                                    <h3 className="font-serif text-xl font-bold text-charcoal">
                                        {offer.name}
                                    </h3>
                                    <p className="mt-2 text-sm leading-relaxed text-charcoal/60">
                                        {offer.description}
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-charcoal/50">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays size={14} /> {formatDate(offer.start_date)} - {formatDate(offer.end_date)}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Tag size={14} /> Active
                                        </span>
                                    </div>
                                    <a
                                        href="#reservations"
                                        className="mt-5 inline-flex w-fit items-center rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-brand"
                                    >
                                        View Offer
                                    </a>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
