import { ArrowRight, Check } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { formatPrice } from '../../lib/utils';

const highlights = [
    'Locally sourced, seasonal ingredients',
    'Handcrafted dishes by experienced chefs',
    'A warm, welcoming dining atmosphere',
];

export default function About({ settings = {}, stats = {} }) {
    return (
        <section id="about" className="scroll-mt-24 bg-white py-20 lg:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
                <div className="relative">
                    <div className="overflow-hidden rounded-3xl">
                        <img
                            src="/assets/images/banners/about-interior.jpg"
                            alt="Guests enjoying a meal inside Saffron House"
                            className="h-[420px] w-full object-cover lg:h-[520px]"
                            loading="lazy"
                        />
                    </div>
                    <div className="absolute -bottom-6 -right-4 hidden rounded-2xl bg-brand px-7 py-5 text-cream shadow-xl sm:block">
                        <p className="font-serif text-3xl font-bold">{stats.dishes ?? 0}+</p>
                        <p className="mt-1 text-xs uppercase tracking-widest text-cream/80">
                            Signature dishes
                        </p>
                    </div>
                    <div className="absolute -left-3 -top-3 hidden h-24 w-24 rounded-2xl border-2 border-gold/50 sm:block" />
                </div>

                <div>
                    <SectionHeading
                        align="left"
                        eyebrow="About Us"
                        title={settings.about_title || 'Our Story'}
                    />
                    <p className="mt-6 text-base leading-relaxed text-charcoal/70">
                        {settings.about_text ||
                            'Saffron House blends traditional technique with modern creativity. Every plate is crafted from fresh, locally sourced ingredients.'}
                    </p>

                    <ul className="mt-6 space-y-3">
                        {highlights.map((item) => (
                            <li key={item} className="flex items-center gap-3 text-sm text-charcoal/80">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <Check size={14} />
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-8 grid grid-cols-2 gap-6 border-t border-charcoal/10 pt-6">
                        <div>
                            <p className="font-serif text-2xl font-bold text-charcoal">
                                {stats.categories ?? 0}
                            </p>
                            <p className="text-xs uppercase tracking-widest text-charcoal/50">
                                Menu categories
                            </p>
                        </div>
                        <div>
                            <p className="font-serif text-2xl font-bold text-charcoal">
                                Fresh Daily
                            </p>
                            <p className="text-xs uppercase tracking-widest text-charcoal/50">
                                Prepared in-house
                            </p>
                        </div>
                    </div>

                    <a
                        href="#menu"
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-sm font-semibold text-cream transition hover:bg-charcoal/90"
                    >
                        Learn More <ArrowRight size={16} />
                    </a>
                </div>
            </div>
        </section>
    );
}
