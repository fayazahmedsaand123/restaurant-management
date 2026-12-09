import { Head, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import AuthenticatedLayout from '../../Layouts/AuthenticatedLayout';

export default function ProfileEdit({ user }) {
    const { flash } = usePage().props;

    const profileForm = useForm({
        name: user.name ?? '',
        email: user.email ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updateProfile = (e) => {
        e.preventDefault();
        profileForm.patch(route('profile.update'), { preserveScroll: true });
    };

    const updatePassword = (e) => {
        e.preventDefault();
        passwordForm.put(route('profile.password'), {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const fieldClass =
        'w-full rounded-lg border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

    return (
        <AuthenticatedLayout title="Profile">
            <Head title="Profile" />

            {flash?.success && (
                <div className="mb-5 flex items-center gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                    <CheckCircle2 size={16} /> {flash.success}
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <form
                    onSubmit={updateProfile}
                    className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm"
                >
                    <h2 className="font-serif text-xl font-bold text-charcoal">Account information</h2>
                    <p className="mt-1 text-sm text-charcoal/60">Update your name and email address.</p>

                    <div className="mt-5 space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Name</label>
                            <input
                                value={profileForm.data.name}
                                onChange={(e) => profileForm.setData('name', e.target.value)}
                                className={fieldClass}
                            />
                            {profileForm.errors.name && (
                                <p className="mt-1.5 text-sm text-brand">{profileForm.errors.name}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Email</label>
                            <input
                                type="email"
                                value={profileForm.data.email}
                                onChange={(e) => profileForm.setData('email', e.target.value)}
                                className={fieldClass}
                            />
                            {profileForm.errors.email && (
                                <p className="mt-1.5 text-sm text-brand">{profileForm.errors.email}</p>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={profileForm.processing}
                        className="mt-5 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                    >
                        {profileForm.processing ? 'Saving...' : 'Save changes'}
                    </button>
                </form>

                <form
                    onSubmit={updatePassword}
                    className="rounded-2xl border border-charcoal/10 bg-white p-6 shadow-sm"
                >
                    <h2 className="font-serif text-xl font-bold text-charcoal">Change password</h2>
                    <p className="mt-1 text-sm text-charcoal/60">Use a long, unique password.</p>

                    <div className="mt-5 space-y-4">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Current password</label>
                            <input
                                type="password"
                                value={passwordForm.data.current_password}
                                onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                className={fieldClass}
                            />
                            {passwordForm.errors.current_password && (
                                <p className="mt-1.5 text-sm text-brand">{passwordForm.errors.current_password}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">New password</label>
                            <input
                                type="password"
                                value={passwordForm.data.password}
                                onChange={(e) => passwordForm.setData('password', e.target.value)}
                                className={fieldClass}
                            />
                            {passwordForm.errors.password && (
                                <p className="mt-1.5 text-sm text-brand">{passwordForm.errors.password}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Confirm password</label>
                            <input
                                type="password"
                                value={passwordForm.data.password_confirmation}
                                onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                className={fieldClass}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={passwordForm.processing}
                        className="mt-5 rounded-lg bg-charcoal px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-charcoal/90 disabled:opacity-60"
                    >
                        {passwordForm.processing ? 'Updating...' : 'Update password'}
                    </button>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
