import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ eyebrow, title, description, breadcrumbs = [] }) {
    return (
        <section className="relative overflow-hidden bg-charcoal pb-16 pt-32 text-cream lg:pb-20 lg:pt-40">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-6">
                <nav className="flex flex-wrap items-center gap-1.5 text-xs text-cream/50">
                    <Link href={route('home')} className="transition hover:text-gold">
                        Home
                    </Link>
                    {breadcrumbs.map((crumb) => (
                        <span key={crumb.label} className="flex items-center gap-1.5">
                            <ChevronRight size={12} />
                            {crumb.href ? (
                                <Link href={crumb.href} className="transition hover:text-gold">
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className="text-gold">{crumb.label}</span>
                            )}
                        </span>
                    ))}
                </nav>

                {eyebrow && (
                    <p className="mt-6 text-sm font-semibold uppercase tracking-[0.25em] text-gold">
                        {eyebrow}
                    </p>
                )}
                <h1 className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-cream/70">
                        {description}
                    </p>
                )}
            </div>
        </section>
    );
}
