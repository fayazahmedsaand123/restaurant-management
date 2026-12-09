import { Quote, Star } from 'lucide-react';
import SectionHeading from './SectionHeading';

export default function Testimonials({ reviews = [] }) {
    if (!reviews.length) {
        return null;
    }

    return (
        <section className="bg-cream py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <SectionHeading
                    eyebrow="Testimonials"
                    title="What Our Guests Say"
                    description="A selection of feedback from guests who have dined with us."
                />

                <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                    {reviews.slice(0, 4).map((review) => (
                        <figure
                            key={review.id}
                            className="flex flex-col rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm"
                        >
                            <Quote size={26} className="text-gold" />
                            <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-charcoal/70">
                                "{review.review}"
                            </blockquote>
                            <div className="mt-5 flex">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <Star
                                        key={index}
                                        size={15}
                                        className={
                                            index < review.rating
                                                ? 'fill-gold text-gold'
                                                : 'text-charcoal/20'
                                        }
                                    />
                                ))}
                            </div>
                            <figcaption className="mt-4 flex items-center gap-3 border-t border-charcoal/10 pt-4">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 font-serif text-sm font-bold text-brand">
                                    {review.customer_name.charAt(0).toUpperCase()}
                                </span>
                                <span className="text-sm font-semibold text-charcoal">
                                    {review.customer_name}
                                </span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}
