import { Armchair, BadgeCheck, ChefHat, HeartHandshake, Leaf, Timer } from 'lucide-react';
import SectionHeading from './SectionHeading';

const features = [
    { icon: Leaf, title: 'Fresh Ingredients', description: 'Seasonal produce sourced from trusted local growers.' },
    { icon: ChefHat, title: 'Experienced Chefs', description: 'A culinary team with a passion for precise, flavourful cooking.' },
    { icon: BadgeCheck, title: 'Quality Food', description: 'Consistent standards on every plate, every service.' },
    { icon: Armchair, title: 'Comfortable Dining', description: 'Thoughtfully designed spaces for intimate or group dining.' },
    { icon: Timer, title: 'Fast Service', description: 'Attentive, efficient service that respects your time.' },
    { icon: HeartHandshake, title: 'Customer Experience', description: 'Genuine hospitality that makes every guest feel at home.' },
];

export default function WhyChooseUs() {
    return (
        <section className="bg-white py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <SectionHeading
                    eyebrow="Why Choose Us"
                    title="An Experience to Savour"
                    description="Everything we do is designed around great food and genuine hospitality."
                />

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map(({ icon: Icon, title, description }) => (
                        <div
                            key={title}
                            className="rounded-2xl border border-charcoal/10 bg-cream p-7 transition hover:border-gold/60"
                        >
                            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                <Icon size={22} />
                            </span>
                            <h3 className="mt-5 font-serif text-lg font-bold text-charcoal">{title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
