import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    Camera,
    Clock,
    Mail,
    MapPin,
    Menu,
    MessageCircle,
    Phone,
    PlayCircle,
    ShoppingBag,
    ThumbsUp,
    UtensilsCrossed,
    X,
} from 'lucide-react';
import { useCart } from '../Contexts/CartContext';
import { asset } from '../lib/utils';

const sectionIds = ['home', 'about', 'reservations', 'contact'];

const navLinks = [
    { label: 'Home', type: 'section', href: '/', section: 'home' },
    { label: 'About', type: 'section', href: '/#about', section: 'about' },
    { label: 'Menu', type: 'page', href: '/menu', routeMatch: 'menu.*' },
    { label: 'Gallery', type: 'page', href: '/gallery', routeMatch: 'gallery.*' },
    { label: 'Family Orders', type: 'page', href: '/family-orders', routeMatch: 'family-orders.*' },
    { label: 'Reservations', type: 'section', href: '/#reservations', section: 'reservations' },
    { label: 'Contact', type: 'section', href: '/#contact', section: 'contact' },
];

const socials = [
    { key: 'facebook', icon: ThumbsUp },
    { key: 'instagram', icon: Camera },
    { key: 'twitter', icon: MessageCircle },
    { key: 'youtube', icon: PlayCircle },
];

export default function PublicLayout({ settings = {}, children }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [activeSection, setActiveSection] = useState('home');
    const { count } = useCart();
    const { url } = usePage();

    const name = settings.restaurant_name || 'Saffron House';
    const logo = asset(settings.logo) || '/assets/images/logo/logo.svg';
    const onHome = url === '/' || url.startsWith('/?');

    useEffect(() => {
        if (!onHome) return undefined;
        const onScroll = () => {
            let current = 'home';
            for (const id of sectionIds) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= 140) {
                    current = id;
                }
            }
            setActiveSection(current);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, [onHome]);

    const isActive = (link) => {
        if (link.type === 'page') {
            return route().current(link.routeMatch);
        }
        return onHome && activeSection === link.section;
    };

    return (
        <div className="min-h-screen bg-cream">
            <header className="sticky top-0 z-50 border-b border-charcoal/10 bg-cream/90 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                    <a href="#home" className="flex items-center gap-3">
                        <img
                            src={logo}
                            alt={`${name} logo`}
                            className="h-10 w-10"
                            width="40"
                            height="40"
                        />
                        <span className="font-serif text-xl font-semibold tracking-tight text-charcoal">
                            {name}
                        </span>
                    </a>

                    <nav className="hidden items-center gap-1 lg:flex">
                        {navLinks.map((link) => {
                            const active = isActive(link);
                            const className = `rounded-full px-4 py-2 text-sm font-medium transition ${
                                active
                                    ? 'bg-brand/10 text-brand'
                                    : 'text-charcoal/70 hover:text-brand'
                            }`;

                            return link.type === 'page' ? (
                                <Link key={link.label} href={link.href} className={className}>
                                    {link.label}
                                </Link>
                            ) : (
                                <a key={link.label} href={link.href} className={className}>
                                    {link.label}
                                </a>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('cart.index')}
                            className="relative rounded-full p-2.5 text-charcoal/70 transition hover:bg-charcoal/5 hover:text-brand"
                            aria-label="Cart"
                        >
                            <ShoppingBag size={20} />
                            {count > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-cream">
                                    {count}
                                </span>
                            )}
                        </Link>
                        <Link
                            href={route('login')}
                            className="hidden rounded-full px-4 py-2 text-sm font-medium text-charcoal/70 transition hover:text-brand sm:inline-flex"
                        >
                            Login
                        </Link>
                        <a
                            href="/menu"
                            className="hidden rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark md:inline-flex"
                        >
                            Order Online
                        </a>
                        <button
                            type="button"
                            onClick={() => setMobileOpen((open) => !open)}
                            className="rounded-full p-2.5 text-charcoal lg:hidden"
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="border-t border-charcoal/10 bg-cream px-6 py-4 lg:hidden">
                        <nav className="flex flex-col gap-1">
                            {navLinks.map((link) =>
                                link.type === 'page' ? (
                                    <Link
                                        key={link.label}
                                        href={link.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`rounded-lg px-4 py-2.5 text-sm font-medium transition hover:bg-charcoal/5 hover:text-brand ${
                                            isActive(link) ? 'text-brand' : 'text-charcoal/80'
                                        }`}
                                    >
                                        {link.label}
                                    </Link>
                                ) : (
                                    <a
                                        key={link.label}
                                        href={link.href}
                                        onClick={() => setMobileOpen(false)}
                                        className="rounded-lg px-4 py-2.5 text-sm font-medium text-charcoal/80 transition hover:bg-charcoal/5 hover:text-brand"
                                    >
                                        {link.label}
                                    </a>
                                ),
                            )}
                            <div className="mt-2 flex items-center gap-3 border-t border-charcoal/10 pt-3">
                                <Link
                                    href={route('login')}
                                    className="flex-1 rounded-lg border border-charcoal/15 px-4 py-2.5 text-center text-sm font-medium text-charcoal"
                                >
                                    Login
                                </Link>
                                <a
                                    href="/menu"
                                    onClick={() => setMobileOpen(false)}
                                    className="flex-1 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-semibold text-cream"
                                >
                                    Order Online
                                </a>
                            </div>
                        </nav>
                    </div>
                )}
            </header>

            <main>{children}</main>

            <footer className="bg-charcoal text-cream/70">
                <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <div className="flex items-center gap-3">
                            <img
                                src={logo}
                                alt={`${name} logo`}
                                className="h-10 w-10"
                                width="40"
                                height="40"
                            />
                            <span className="font-serif text-xl font-semibold text-cream">
                                {name}
                            </span>
                        </div>
                        <p className="mt-4 text-sm leading-relaxed">
                            {settings.tagline || 'Modern fine dining, rooted in tradition.'}
                        </p>
                        <div className="mt-5 flex items-center gap-3">
                            {socials.map(({ key, icon: Icon }) => (
                                <a
                                    key={key}
                                    href={settings[key] || '#'}
                                    className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/15 text-cream/70 transition hover:border-gold hover:text-gold"
                                    aria-label={key}
                                >
                                    <Icon size={16} />
                                </a>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="font-serif text-lg font-semibold text-cream">Explore</h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {navLinks.map((link) => (
                                <li key={link.label}>
                                    <a href={link.href} className="transition hover:text-gold">
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-serif text-lg font-semibold text-cream">Contact</h3>
                        <ul className="mt-4 space-y-3 text-sm">
                            <li className="flex gap-3">
                                <MapPin size={18} className="mt-0.5 shrink-0 text-gold" />
                                <span>{settings.address || '12 Gourmet Avenue, Lahore'}</span>
                            </li>
                            <li className="flex gap-3">
                                <Phone size={18} className="shrink-0 text-gold" />
                                <span>{settings.phone || '+92 300 0000000'}</span>
                            </li>
                            <li className="flex gap-3">
                                <Mail size={18} className="shrink-0 text-gold" />
                                <span>{settings.email || 'hello@saffronhouse.test'}</span>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="font-serif text-lg font-semibold text-cream">Opening Hours</h3>
                        <ul className="mt-4 space-y-3 text-sm">
                            <li className="flex gap-3">
                                <Clock size={18} className="mt-0.5 shrink-0 text-gold" />
                                <span>{settings.opening_hours || 'Mon - Sun, 12:00 PM - 01:00 AM'}</span>
                            </li>
                        </ul>
                        <a
                            href="/#reservations"
                            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                        >
                            <UtensilsCrossed size={16} /> Book a Table
                        </a>
                    </div>
                </div>

                <div className="border-t border-cream/10">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-cream/50 sm:flex-row">
                        <p>
                            &copy; {new Date().getFullYear()} {name}. All rights reserved.
                        </p>
                        <p>Crafted for an exceptional dining experience.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
