import { Link, usePage } from '@inertiajs/react';
import { LayoutDashboard, LogOut, User, UtensilsCrossed } from 'lucide-react';

export default function AuthenticatedLayout({ title, children }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const roles = auth?.roles ?? [];

    const nav = [
        { label: 'Dashboard', href: route('dashboard'), icon: LayoutDashboard, active: route().current('dashboard') },
        { label: 'Profile', href: route('profile.edit'), icon: User, active: route().current('profile.*') },
    ];

    return (
        <div className="min-h-screen bg-cream">
            <header className="border-b border-charcoal/10 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                    <Link href={route('dashboard')} className="flex items-center gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-cream">
                            <UtensilsCrossed size={18} />
                        </span>
                        <span className="font-serif text-lg font-semibold text-charcoal">
                            Saffron House
                        </span>
                    </Link>

                    <nav className="flex items-center gap-1">
                        {nav.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                    item.active
                                        ? 'bg-brand/10 text-brand'
                                        : 'text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal'
                                }`}
                            >
                                <item.icon size={16} />
                                <span className="hidden sm:inline">{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium text-charcoal">{user?.name}</p>
                            <p className="text-xs text-charcoal/50">
                                {roles.length ? roles.join(', ') : 'No role'}
                            </p>
                        </div>
                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="flex items-center gap-2 rounded-lg border border-charcoal/15 px-3 py-2 text-sm font-medium text-charcoal/70 transition hover:border-brand hover:text-brand"
                        >
                            <LogOut size={16} />
                            <span className="hidden sm:inline">Logout</span>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">
                {title && (
                    <h1 className="mb-6 font-serif text-2xl font-bold text-charcoal">{title}</h1>
                )}
                {children}
            </main>
        </div>
    );
}
