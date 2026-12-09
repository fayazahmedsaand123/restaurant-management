import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '../../Layouts/GuestLayout';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout
            title="Reset your password"
            subtitle="Enter your email and we will send you a reset link."
        >
            <Head title="Forgot Password" />

            {status && (
                <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-charcoal">
                        Email address
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={data.email}
                        autoFocus
                        onChange={(e) => setData('email', e.target.value)}
                        className="w-full rounded-lg border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
                    />
                    {errors.email && <p className="mt-1.5 text-sm text-brand">{errors.email}</p>}
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {processing ? 'Sending...' : 'Email password reset link'}
                </button>
            </form>

            <p className="mt-6 text-center text-sm text-charcoal/60">
                <Link href={route('login')} className="font-medium text-brand hover:text-brand-dark">
                    Back to login
                </Link>
            </p>
        </GuestLayout>
    );
}
