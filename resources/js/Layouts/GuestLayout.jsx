import { Link } from '@inertiajs/react';
import { UtensilsCrossed } from 'lucide-react';

export default function GuestLayout({ title, subtitle, children }) {
    return (
        <div className="grid min-h-screen lg:grid-cols-2">
            <aside className="relative hidden overflow-hidden bg-charcoal lg:flex lg:flex-col lg:justify-between lg:p-12">
                <div className="absolute inset-0 bg-gradient-to-br from-charcoal via-charcoal to-brand/40" />
                <div className="relative">
                    <Link href={route('home')} className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-cream">
                            <UtensilsCrossed size={20} />
                        </span>
                        <span className="font-serif text-2xl font-semibold text-cream">
                            Saffron House
                        </span>
                    </Link>
                </div>
                <div className="relative max-w-md">
                    <p className="font-serif text-4xl font-medium leading-snug text-cream">
                        Where every service runs as smoothly as the kitchen.
                    </p>
                    <p className="mt-5 text-sm leading-relaxed text-cream/60">
                        One secure platform for orders, tables, inventory, and
                        everything in between.
                    </p>
                </div>
                <div className="relative text-xs uppercase tracking-widest text-cream/40">
                    Restaurant Management System
                </div>
            </aside>

            <main className="flex items-center justify-center bg-cream px-6 py-12">
                <div className="w-full max-w-md">
                    <Link
                        href={route('home')}
                        className="mb-8 flex items-center gap-2 lg:hidden"
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-cream">
                            <UtensilsCrossed size={18} />
                        </span>
                        <span className="font-serif text-xl font-semibold text-charcoal">
                            Saffron House
                        </span>
                    </Link>

                    <h1 className="font-serif text-3xl font-bold text-charcoal">{title}</h1>
                    {subtitle && (
                        <p className="mt-2 text-sm text-charcoal/60">{subtitle}</p>
                    )}

                    <div className="mt-8">{children}</div>
                </div>
            </main>
        </div>
    );
}
