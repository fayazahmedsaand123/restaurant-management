import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ImagePlus,
    Save,
    Trash2,
    UtensilsCrossed,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { asset } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

function Field({ label, error, children }) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal/70">{label}</label>
            {children}
            {error && <p className="mt-1 text-xs font-medium text-brand">{error}</p>}
        </div>
    );
}

function Toggle({ label, description, checked, onChange }) {
    return (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/15 px-3.5 py-3 transition hover:border-brand/40">
            <input
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand"
            />
            <span>
                <span className="block text-sm font-medium text-charcoal">{label}</span>
                {description && (
                    <span className="block text-xs text-charcoal/50">{description}</span>
                )}
            </span>
        </label>
    );
}

export default function MenuItemForm({ item, categories = [] }) {
    const isEdit = Boolean(item);
    const [preview, setPreview] = useState(item?.image ? asset(item.image) : null);

    const form = useForm({
        category_id: item?.category_id ?? categories[0]?.id ?? '',
        name: item?.name ?? '',
        slug: item?.slug ?? '',
        description: item?.description ?? '',
        image: null,
        price: item?.price ?? '',
        discount_price: item?.discount_price ?? '',
        preparation_time: item?.preparation_time ?? 15,
        sku: item?.sku ?? '',
        is_available: item?.is_available ?? true,
        is_featured: item?.is_featured ?? false,
        is_active: item?.is_active ?? true,
    });

    const onImageChange = (event) => {
        const file = event.target.files?.[0] ?? null;
        form.setData('image', file);
        setPreview(file ? URL.createObjectURL(file) : item?.image ? asset(item.image) : null);
    };

    const submit = (event) => {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            form.post(route('admin.menu-items.update', item.id), options);
        } else {
            form.post(route('admin.menu-items.store'), options);
        }
    };

    const destroy = () => {
        if (!item || !confirm(`Delete "${item.name}"?`)) return;
        router.delete(route('admin.menu-items.destroy', item.id));
    };

    return (
        <AuthenticatedLayout title={isEdit ? 'Edit Menu Item' : 'New Menu Item'}>
            <Head title={isEdit ? 'Edit Menu Item' : 'New Menu Item'} />

            <Link
                href={route('admin.menu-items.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to menu items
            </Link>

            <form onSubmit={submit} className="mt-4 grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <UtensilsCrossed size={18} className="text-brand" /> Basic Information
                        </h2>
                        <div className="mt-4 space-y-4">
                            <Field label="Dish Name" error={form.errors.name}>
                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. Grilled Ribeye Steak"
                                />
                            </Field>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Category" error={form.errors.category_id}>
                                    <select
                                        value={form.data.category_id}
                                        onChange={(event) =>
                                            form.setData('category_id', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">Select a category</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Slug (optional)" error={form.errors.slug}>
                                    <input
                                        type="text"
                                        value={form.data.slug}
                                        onChange={(event) => form.setData('slug', event.target.value)}
                                        className={inputClass}
                                        placeholder="auto-generated from name"
                                    />
                                </Field>
                            </div>

                            <Field label="Description" error={form.errors.description}>
                                <textarea
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData('description', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Describe the dish, ingredients and sides..."
                                />
                            </Field>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="font-serif text-lg font-bold text-charcoal">Pricing & Prep</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field label="Price" error={form.errors.price}>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.data.price}
                                    onChange={(event) => form.setData('price', event.target.value)}
                                    className={inputClass}
                                    placeholder="0.00"
                                />
                            </Field>
                            <Field
                                label="Discount Price (optional)"
                                error={form.errors.discount_price}
                            >
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.data.discount_price}
                                    onChange={(event) =>
                                        form.setData('discount_price', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Leave empty for no discount"
                                />
                            </Field>
                            <Field
                                label="Preparation Time (minutes)"
                                error={form.errors.preparation_time}
                            >
                                <input
                                    type="number"
                                    min="0"
                                    value={form.data.preparation_time}
                                    onChange={(event) =>
                                        form.setData('preparation_time', event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="SKU (optional)" error={form.errors.sku}>
                                <input
                                    type="text"
                                    value={form.data.sku}
                                    onChange={(event) => form.setData('sku', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. MNC-01"
                                />
                            </Field>
                        </div>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="font-serif text-lg font-bold text-charcoal">Photo</h2>
                        <div className="mt-4 flex h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-charcoal/20 bg-cream/50">
                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="flex flex-col items-center gap-2 text-charcoal/30">
                                    <ImagePlus size={26} />
                                    <span className="text-xs">No image selected</span>
                                </span>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={onImageChange}
                            className="mt-3 block w-full text-sm text-charcoal/60 file:mr-3 file:rounded-full file:border-0 file:bg-charcoal file:px-4 file:py-2 file:text-xs file:font-semibold file:text-cream hover:file:bg-brand"
                        />
                        {form.errors.image && (
                            <p className="mt-1 text-xs font-medium text-brand">{form.errors.image}</p>
                        )}
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="font-serif text-lg font-bold text-charcoal">Visibility</h2>
                        <div className="mt-4 space-y-2.5">
                            <Toggle
                                label="Active"
                                description="Show this dish in the catalogue"
                                checked={form.data.is_active}
                                onChange={(value) => form.setData('is_active', value)}
                            />
                            <Toggle
                                label="Available"
                                description="Customers can order it right now"
                                checked={form.data.is_available}
                                onChange={(value) => form.setData('is_available', value)}
                            />
                            <Toggle
                                label="Featured"
                                description="Highlight on the homepage"
                                checked={form.data.is_featured}
                                onChange={(value) => form.setData('is_featured', value)}
                            />
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                        >
                            <Save size={16} />
                            {form.processing
                                ? 'Saving...'
                                : isEdit
                                  ? 'Save Changes'
                                  : 'Create Item'}
                        </button>

                        {isEdit && (
                            <button
                                type="button"
                                onClick={destroy}
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-5 py-3 text-sm font-semibold text-charcoal/60 transition hover:border-brand hover:text-brand"
                            >
                                <Trash2 size={15} /> Delete Item
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
