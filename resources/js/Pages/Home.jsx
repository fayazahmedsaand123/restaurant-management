import { Head } from '@inertiajs/react';
import { CheckCircle2, UtensilsCrossed, Palette, Code2, Database } from 'lucide-react';

export default function Home({ appName }) {
    const stack = [
        { icon: Code2, label: 'Laravel 12 + Inertia', detail: 'Server-driven React routing' },
        { icon: Palette, label: 'React 19 + Tailwind', detail: 'Utility-first premium UI' },
        { icon: Database, label: 'MySQL ready', detail: 'restaurant_management database' },
        { icon: UtensilsCrossed, label: 'Recharts + Lucide', detail: 'Charts and icon system' },
    ];

    return (
        <>
            <Head title="Setup Complete" />

            <div className="min-h-screen bg-cream">
                <header className="border-b border-charcoal/10">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
                        <div className="flex items-center gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-cream">
                                <UtensilsCrossed size={18} />
                            </span>
                            <span className="font-serif text-xl font-semibold tracking-tight text-charcoal">
                                {appName || 'Saffron House'}
                            </span>
                        </div>
                        <span className="rounded-full bg-charcoal px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-cream">
                            Phase 1
                        </span>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-20">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
                            <CheckCircle2 size={14} /> Stack verified
                        </span>
                        <h1 className="mt-6 font-serif text-5xl font-bold leading-tight text-charcoal">
                            Restaurant system foundation is ready
                        </h1>
                        <p className="mt-5 text-lg leading-relaxed text-charcoal/70">
                            Laravel 12 is now serving React pages through Inertia with a
                            Tailwind theme built around the premium restaurant palette. The
                            public homepage and admin dashboard will be built in later phases.
                        </p>
                    </div>

                    <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {stack.map(({ icon: Icon, label, detail }) => (
                            <div
                                key={label}
                                className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm"
                            >
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                                    <Icon size={20} />
                                </span>
                                <p className="mt-4 font-semibold text-charcoal">{label}</p>
                                <p className="mt-1 text-sm text-charcoal/60">{detail}</p>
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </>
    );
}
