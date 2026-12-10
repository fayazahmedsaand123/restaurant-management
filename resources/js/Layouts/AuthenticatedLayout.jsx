import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    Armchair,
    ArrowLeftRight,
    ArrowUpRight,
    Banknote,
    BarChart3,
    CalendarCheck,
    CalendarDays,
    ClipboardList,
    FolderTree,
    Images,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Settings,
    ShieldCheck,
    ShoppingCart,
    Star,
    Tag,
    Truck,
    User,
    UserCog,
    Users,
    UtensilsCrossed,
    Wallet,
    X,
} from 'lucide-react';

const sections = [
    {
        label: 'Overview',
        items: [
            {
                label: 'Dashboard',
                routeName: 'dashboard',
                match: 'dashboard',
                icon: LayoutDashboard,
                permission: 'view dashboard',
            },
        ],
    },
    {
        label: 'Operations',
        items: [
            {
                label: 'Orders',
                routeName: 'admin.orders.index',
                match: 'admin.orders.*',
                icon: ClipboardList,
                permission: 'view orders',
            },
        ],
    },
    {
        label: 'Menu',
        items: [
            {
                label: 'Categories',
                routeName: 'admin.categories.index',
                match: 'admin.categories.*',
                icon: FolderTree,
                permission: 'manage menu',
            },
            {
                label: 'Menu Items',
                routeName: 'admin.menu-items.index',
                match: 'admin.menu-items.*',
                icon: UtensilsCrossed,
                permission: 'manage menu',
            },
        ],
    },
    {
        label: 'Front of House',
        items: [
            {
                label: 'Reservations',
                routeName: 'admin.reservations.index',
                match: 'admin.reservations.*',
                icon: CalendarDays,
                permission: 'manage reservations',
            },
            {
                label: 'Tables',
                routeName: 'admin.tables.index',
                match: 'admin.tables.*',
                icon: Armchair,
                permission: 'manage tables',
            },
        ],
    },
    {
        label: 'Guests',
        items: [
            {
                label: 'Customers',
                routeName: 'admin.customers.index',
                match: 'admin.customers.*',
                icon: Users,
                permission: 'manage customers',
            },
            {
                label: 'Reviews',
                routeName: 'admin.reviews.index',
                match: 'admin.reviews.*',
                icon: Star,
                permission: 'manage reviews',
            },
        ],
    },
    {
        label: 'Content',
        items: [
            {
                label: 'Offers',
                routeName: 'admin.offers.index',
                match: 'admin.offers.*',
                icon: Tag,
                permission: 'manage offers',
            },
            {
                label: 'Gallery',
                routeName: 'admin.gallery.index',
                match: 'admin.gallery.*',
                icon: Images,
                permission: 'manage gallery',
            },
        ],
    },
    {
        label: 'Team',
        items: [
            {
                label: 'Staff',
                routeName: 'admin.staff.index',
                match: 'admin.staff.index',
                icon: UserCog,
                permission: 'manage staff',
            },
            {
                label: 'Attendance',
                routeName: 'admin.staff.attendance.index',
                match: 'admin.staff.attendance.*',
                icon: CalendarCheck,
                permission: 'manage staff',
            },
            {
                label: 'Payroll',
                routeName: 'admin.staff.salaries.index',
                match: 'admin.staff.salaries.*',
                icon: Banknote,
                permission: 'manage staff',
            },
        ],
    },
    {
        label: 'Inventory',
        items: [
            {
                label: 'Ingredients',
                routeName: 'admin.inventory.ingredients.index',
                match: 'admin.inventory.ingredients.*',
                icon: Package,
                permission: 'manage inventory',
            },
            {
                label: 'Stock Movements',
                routeName: 'admin.inventory.movements.index',
                match: 'admin.inventory.movements.*',
                icon: ArrowLeftRight,
                permission: 'view inventory',
            },
        ],
    },
    {
        label: 'Procurement',
        items: [
            {
                label: 'Suppliers',
                routeName: 'admin.suppliers.index',
                match: 'admin.suppliers.*',
                icon: Truck,
                permission: 'manage suppliers',
            },
            {
                label: 'Purchase Orders',
                routeName: 'admin.purchases.index',
                match: 'admin.purchases.*',
                icon: ShoppingCart,
                permission: 'manage purchases',
            },
        ],
    },
    {
        label: 'Finance',
        items: [
            {
                label: 'Expenses',
                routeName: 'admin.expenses.index',
                match: 'admin.expenses.*',
                icon: Wallet,
                permission: 'manage expenses',
            },
            {
                label: 'Reports',
                routeName: 'admin.reports.index',
                match: 'admin.reports.*',
                icon: BarChart3,
                permission: 'view reports',
            },
        ],
    },
    {
        label: 'System',
        items: [
            {
                label: 'Settings',
                routeName: 'admin.settings.index',
                match: 'admin.settings.*',
                icon: Settings,
                permission: 'manage settings',
            },
            {
                label: 'Users',
                routeName: 'admin.users.index',
                match: 'admin.users.*',
                icon: ShieldCheck,
                permission: 'manage users',
            },
        ],
    },
    {
        label: 'Account',
        items: [
            {
                label: 'Profile',
                routeName: 'profile.edit',
                match: 'profile.*',
                icon: User,
            },
        ],
    },
];

function initials(name = '') {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
}

function SidebarContent({ onNavigate }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const roles = auth?.roles ?? [];
    const permissions = auth?.permissions ?? [];

    const can = (permission) => !permission || permissions.includes(permission);

    const navSections = sections
        .map((section) => ({
            ...section,
            items: section.items.filter((item) => can(item.permission)),
        }))
        .filter((section) => section.items.length > 0);

    return (
        <div className="flex h-full flex-col bg-charcoal text-cream">
            <div className="flex items-center gap-3 border-b border-cream/10 px-6 py-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-cream">
                    <UtensilsCrossed size={20} />
                </span>
                <div>
                    <p className="font-serif text-lg font-semibold leading-tight">Saffron House</p>
                    <p className="text-[11px] uppercase tracking-widest text-cream/40">
                        Admin Panel
                    </p>
                </div>
            </div>

            <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
                {navSections.map((section) => (
                    <div key={section.label}>
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-cream/35">
                            {section.label}
                        </p>
                        <div className="mt-2 space-y-1">
                            {section.items.map((item) => {
                                const active = route().current(item.match);
                                return (
                                    <Link
                                        key={item.label}
                                        href={route(item.routeName)}
                                        onClick={onNavigate}
                                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-brand text-cream shadow-sm'
                                                : 'text-cream/65 hover:bg-cream/10 hover:text-cream'
                                        }`}
                                    >
                                        <item.icon size={18} />
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="border-t border-cream/10 p-4">
                <a
                    href={route('home')}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-cream/65 transition hover:bg-cream/10 hover:text-cream"
                >
                    <span className="flex items-center gap-3">
                        <ArrowUpRight size={18} /> View Website
                    </span>
                </a>

                <div className="mt-3 flex items-center gap-3 rounded-xl bg-cream/5 px-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-charcoal">
                        {initials(user?.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-cream">{user?.name}</p>
                        <p className="truncate text-xs text-cream/50">
                            {roles.length ? roles.join(', ') : 'No role'}
                        </p>
                    </div>
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="rounded-lg p-2 text-cream/50 transition hover:bg-brand/20 hover:text-cream"
                        aria-label="Logout"
                    >
                        <LogOut size={16} />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function AuthenticatedLayout({ title, children }) {
    const { auth, flash = {} } = usePage().props;
    const user = auth?.user;
    const [open, setOpen] = useState(false);

    return (
        <div className="min-h-screen bg-cream">
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
                <SidebarContent />
            </aside>

            {open && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <div
                        className="absolute inset-0 bg-charcoal/60 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />
                    <aside className="absolute inset-y-0 left-0 w-72 shadow-2xl">
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="absolute right-3 top-4 z-10 rounded-lg p-2 text-cream/60 transition hover:bg-cream/10 hover:text-cream"
                            aria-label="Close menu"
                        >
                            <X size={18} />
                        </button>
                        <SidebarContent onNavigate={() => setOpen(false)} />
                    </aside>
                </div>
            )}

            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 border-b border-charcoal/10 bg-cream/85 backdrop-blur">
                    <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setOpen(true)}
                                className="rounded-lg border border-charcoal/15 bg-white p-2 text-charcoal lg:hidden"
                                aria-label="Open menu"
                            >
                                <Menu size={18} />
                            </button>
                            <h1 className="font-serif text-xl font-bold text-charcoal sm:text-2xl">
                                {title}
                            </h1>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="hidden text-right sm:block">
                                <p className="text-sm font-semibold text-charcoal">{user?.name}</p>
                                <p className="text-xs text-charcoal/50">
                                    {(auth?.roles ?? []).join(', ') || 'No role'}
                                </p>
                            </div>
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-charcoal text-sm font-bold text-cream">
                                {initials(user?.name)}
                            </span>
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    {flash.success && (
                        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                            {flash.success}
                        </div>
                    )}
                    {flash.error && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
