import { useMemo, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Image as ImageIcon,
    LayoutTemplate,
    MapPin,
    Save,
    Share2,
    Store,
    Upload,
    Wallet,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { asset } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const groupIcons = {
    general: Store,
    contact: MapPin,
    finance: Wallet,
    social: Share2,
    homepage: LayoutTemplate,
};

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

export default function SettingsIndex({ settings = {}, groups = [] }) {
    const initialData = useMemo(() => {
        const data = { logo: null };
        groups.forEach((group) => {
            group.fields.forEach((field) => {
                if (field.key !== 'logo') {
                    data[field.key] = settings[field.key] ?? '';
                }
            });
        });
        return data;
    }, [groups, settings]);

    const form = useForm(initialData);
    const [activeGroup, setActiveGroup] = useState(groups[0]?.key ?? 'general');
    const [logoPreview, setLogoPreview] = useState(
        settings.logo ? asset(settings.logo) : null,
    );

    const currentGroup = groups.find((group) => group.key === activeGroup) ?? groups[0];

    const chooseLogo = (event) => {
        const file = event.target.files?.[0] ?? null;
        form.setData('logo', file);
        if (file) {
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const submit = (event) => {
        event.preventDefault();
        form.post(route('admin.settings.update'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => form.setData('logo', null),
        });
    };

    const renderField = (field) => {
        if (field.type === 'image') {
            return (
                <div className="sm:col-span-2">
                    <p className="mb-1.5 text-sm font-medium text-charcoal">{field.label}</p>
                    <div className="flex flex-col gap-4 rounded-xl border border-dashed border-charcoal/20 bg-cream/30 p-4 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-charcoal/10 bg-white">
                            {logoPreview ? (
                                <img
                                    src={logoPreview}
                                    alt="Restaurant logo preview"
                                    className="h-full w-full object-contain p-2"
                                />
                            ) : (
                                <ImageIcon size={28} className="text-charcoal/30" />
                            )}
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-charcoal/60">
                                {field.hint || 'Upload a square logo for the best results.'}
                            </p>
                            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-charcoal/15 bg-white px-4 py-2 text-sm font-medium text-charcoal transition hover:border-brand hover:text-brand">
                                <Upload size={15} />
                                Choose image
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={chooseLogo}
                                    className="hidden"
                                />
                            </label>
                        </div>
                    </div>
                    <FieldError message={form.errors.logo} />
                </div>
            );
        }

        const value = form.data[field.key] ?? '';
        const common = {
            id: field.key,
            name: field.key,
            value,
            onChange: (event) => form.setData(field.key, event.target.value),
            placeholder: field.placeholder,
            required: field.required,
            className: inputClass,
        };

        return (
            <div className={field.span === 'full' ? 'sm:col-span-2' : ''}>
                <label htmlFor={field.key} className="mb-1.5 block text-sm font-medium text-charcoal">
                    {field.label}
                    {field.required && <span className="ml-1 text-brand">*</span>}
                </label>

                {field.type === 'textarea' ? (
                    <textarea {...common} rows={field.rows ?? 3} />
                ) : (
                    <input
                        {...common}
                        type={field.type === 'email' ? 'email' : field.type === 'number' ? 'number' : 'text'}
                        step={field.step}
                        min={field.min}
                        max={field.max}
                    />
                )}

                {field.hint && field.type !== 'image' && (
                    <p className="mt-1 text-xs text-charcoal/45">{field.hint}</p>
                )}
                <FieldError message={form.errors[field.key]} />
            </div>
        );
    };

    return (
        <AuthenticatedLayout title="Business Settings">
            <Head title="Business Settings" />

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="font-serif text-2xl font-bold text-charcoal">Business Settings</h1>
                    <p className="mt-1 text-sm text-charcoal/55">
                        Manage the identity, contact details and public website content.
                    </p>
                </div>
                <button
                    type="submit"
                    form="business-settings-form"
                    disabled={form.processing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                >
                    {form.processing ? <CheckCircle2 size={17} /> : <Save size={17} />}
                    {form.processing ? 'Saving...' : 'Save Settings'}
                </button>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[240px_1fr]">
                <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-charcoal/10 bg-white p-2 shadow-sm lg:flex-col lg:overflow-visible">
                    {groups.map((group) => {
                        const Icon = groupIcons[group.key] ?? Store;
                        const active = group.key === currentGroup?.key;

                        return (
                            <button
                                key={group.key}
                                type="button"
                                onClick={() => setActiveGroup(group.key)}
                                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-medium transition ${
                                    active
                                        ? 'bg-brand text-cream shadow-sm'
                                        : 'text-charcoal/65 hover:bg-charcoal/5 hover:text-charcoal'
                                }`}
                            >
                                <Icon size={17} />
                                {group.label}
                            </button>
                        );
                    })}
                </nav>

                <form
                    id="business-settings-form"
                    onSubmit={submit}
                    className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm sm:p-6"
                >
                    <div className="border-b border-charcoal/10 pb-4">
                        <h2 className="font-serif text-xl font-bold text-charcoal">
                            {currentGroup?.label}
                        </h2>
                        <p className="mt-1 text-sm text-charcoal/55">
                            {currentGroup?.description}
                        </p>
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        {currentGroup?.fields.map(renderField)}
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-charcoal/10 pt-4">
                        <p className="text-xs text-charcoal/45">
                            Changes are applied to the public website immediately.
                        </p>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-charcoal/90 disabled:opacity-60"
                        >
                            <Save size={16} />
                            {form.processing ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
