import { Head } from '@inertiajs/react';
import { ShieldCheck, KeyRound, LayoutDashboard } from 'lucide-react';
import AuthenticatedLayout from '../../Layouts/AuthenticatedLayout';

export default function DashboardIndex({ user }) {
    const roles = user?.roles?.map((role) => role.name) ?? [];

    return (
        <AuthenticatedLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="rounded-2xl border border-charcoal/10 bg-white p-8 shadow-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
                    <ShieldCheck size={14} /> Authenticated
                </span>
                <h2 className="mt-5 font-serif text-3xl font-bold text-charcoal">
                    Welcome, {user?.name}
                </h2>
                <p className="mt-2 text-charcoal/60">
                    You are signed in as{' '}
                    <span className="font-medium text-charcoal">
                        {roles.length ? roles.join(', ') : 'No role assigned'}
                    </span>
                    .
                </p>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/10 text-brand">
                        <LayoutDashboard size={20} />
                    </span>
                    <p className="mt-4 font-semibold text-charcoal">Role-based access</p>
                    <p className="mt-1 text-sm text-charcoal/60">
                        Permissions are enforced on every protected route and action.
                    </p>
                </div>
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
                        <KeyRound size={20} />
                    </span>
                    <p className="mt-4 font-semibold text-charcoal">Secure sessions</p>
                    <p className="mt-1 text-sm text-charcoal/60">
                        Rate-limited login, hashed passwords, and CSRF protection.
                    </p>
                </div>
                <div className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-charcoal/5 text-charcoal">
                        <ShieldCheck size={20} />
                    </span>
                    <p className="mt-4 font-semibold text-charcoal">Full admin panel</p>
                    <p className="mt-1 text-sm text-charcoal/60">
                        The complete dashboard and module navigation arrive in Phase 6.
                    </p>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
