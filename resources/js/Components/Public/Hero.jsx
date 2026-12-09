import { Link } from '@inertiajs/react';
import { ArrowRight, CalendarDays, Star } from 'lucide-react';

export default function Hero({ settings = {} }) {
    return (
        <section id="home" className="relative isolate overflow-hidden bg-charcoal">
            <img
                src="/assets/images/banners/hero-restaurant.jpg"
                alt="Warm, modern dining room at Saffron House"
                className="absolute inset-0 h-full w-full object-cover"
                fetchpriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-charcoal/90 via-charcoal/70 to-charcoal/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />

            <div className="relative mx-auto flex min-h-[88vh] max-w-7xl flex-col justify-center px-6 py-24">
                <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-cream/20 bg-cream/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-cream/80 backdrop-blur">
                        {settings.tagline || 'Modern fine dining, rooted in tradition'}
                    </span>

                    <h1 className="mt-6 font-serif text-5xl font-bold leading-[1.05] text-cream sm:text-6xl lg:text-7xl">
                        {settings.homepage_hero_title || 'A Taste Worth Remembering'}
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/70">
                        {settings.homepage_hero_subtitle ||
                            'Seasonal ingredients, timeless recipes, and a table waiting for you.'}
                    </p>

                    <div className="mt-9 flex flex-wrap items-center gap-3">
                        <Link
                            href={route('menu.index')}
                            className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                        >
                            View Our Menu <ArrowRight size={16} />
                        </Link>
                        <a
                            href="#reservations"
                            className="inline-flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3.5 text-sm font-semibold text-cream transition hover:bg-cream/10"
                        >
                            <CalendarDays size={16} /> Book a Table
                        </a>
                        <Link
                            href={route('menu.index')}
                            className="inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-cream/80 transition hover:text-cream"
                        >
                            Order Online
                        </Link>
                    </div>

                    <div className="mt-10 flex items-center gap-3 text-cream/70">
                        <div className="flex">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <Star key={index} size={16} className="fill-gold text-gold" />
                            ))}
                        </div>
                        <span className="text-sm">Loved by our guests for exceptional dining</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
