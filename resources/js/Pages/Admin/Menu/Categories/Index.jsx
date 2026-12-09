import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    FolderTree,
    ImagePlus,
    Pencil,
    Plus,
    Save,
    Trash2,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { asset } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

export default function CategoriesIndex({ categories = [] }) {
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [preview, setPreview] = useState(null);

    const form = useForm({
        name: '',
        slug: '',
        description: '',
        image: null,
        sort_order: 0,
        is_active: true,
    });

    const openCreate = () => {
        setEditing(null);
        setPreview(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (category) => {
        setEditing(category);
        setPreview(category.image ? asset(category.image) : null);
        form.clearErrors();
        form.setData({
            name: category.name,
            slug: category.slug,
            description: category.description ?? '',
            image: null,
            sort_order: category.sort_order ?? 0,
            is_active: category.is_active,
        });
        setOpen(true);
    };

    const onImageChange = (event) => {
        const file = event.target.files?.[0] ?? null;
        form.setData('image', file);
        setPreview(file ? URL.createObjectURL(file) : editing?.image ? asset(editing.image) : null);
    };

    const submit = (event) => {
        event.preventDefault();
        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setOpen(false);
                form.reset();
                setPreview(null);
            },
        };

        if (editing) {
            form.post(route('admin.categories.update', editing.id), options);
        } else {
            form.post(route('admin.categories.store'), options);
        }
    };

    const destroy = (category) => {
        if (!confirm(`Delete "${category.name}"?`)) return;
        router.delete(route('admin.categories.destroy', category.id), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout title="Categories">
            <Head title="Categories" />

            <div className="flex items-center justify-between">
                <p className="text-sm text-charcoal/50">
                    {categories.length} categor{categories.length === 1 ? 'y' : 'ies'}
                </p>
                <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                >
                    <Plus size={16} /> Add Category
                </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                            <tr>
                                <th className="px-5 py-3.5 font-semibold">Category</th>
                                <th className="px-5 py-3.5 font-semibold">Slug</th>
                                <th className="px-5 py-3.5 font-semibold">Dishes</th>
                                <th className="px-5 py-3.5 font-semibold">Order</th>
                                <th className="px-5 py-3.5 font-semibold">Status</th>
                                <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-charcoal/5">
                            {categories.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-5 py-16 text-center">
                                        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <FolderTree size={24} />
                                        </span>
                                        <p className="mt-4 font-semibold text-charcoal">
                                            No categories yet
                                        </p>
                                        <p className="mt-1 text-sm text-charcoal/50">
                                            Add your first category to organise the menu.
                                        </p>
                                    </td>
                                </tr>
                            )}
                            {categories.map((category) => (
                                <tr key={category.id} className="transition hover:bg-cream/40">
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-charcoal/5">
                                                {category.image && (
                                                    <img
                                                        src={asset(category.image)}
                                                        alt={category.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                )}
                                            </div>
                                            <span className="font-semibold text-charcoal">
                                                {category.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/50">{category.slug}</td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {category.menu_items_count}
                                        <span className="ml-1 text-xs text-charcoal/35">
                                            ({category.available_count} live)
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-charcoal/60">
                                        {category.sort_order}
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                category.is_active
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-charcoal/10 text-charcoal/60'
                                            }`}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                            {category.is_active ? 'Active' : 'Hidden'}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(category)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                            >
                                                <Pencil size={13} /> Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => destroy(category)}
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:bg-brand hover:text-cream"
                                            >
                                                <Trash2 size={13} /> Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {open && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4 backdrop-blur-sm sm:items-center">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                {editing ? 'Edit Category' : 'Add Category'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-4 px-6 py-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. Desserts"
                                />
                                <FieldError message={form.errors.name} />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Slug (optional)
                                </label>
                                <input
                                    type="text"
                                    value={form.data.slug}
                                    onChange={(event) => form.setData('slug', event.target.value)}
                                    className={inputClass}
                                    placeholder="auto-generated from name"
                                />
                                <FieldError message={form.errors.slug} />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Description (optional)
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData('description', event.target.value)
                                    }
                                    className={inputClass}
                                />
                                <FieldError message={form.errors.description} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Sort Order
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.data.sort_order}
                                        onChange={(event) =>
                                            form.setData('sort_order', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                    <FieldError message={form.errors.sort_order} />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Status
                                    </label>
                                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-charcoal/15 px-3.5 py-2.5 text-sm text-charcoal">
                                        <input
                                            type="checkbox"
                                            checked={form.data.is_active}
                                            onChange={(event) =>
                                                form.setData('is_active', event.target.checked)
                                            }
                                            className="h-4 w-4 accent-brand"
                                        />
                                        Active
                                    </label>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Image (optional)
                                </label>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-charcoal/20 bg-cream/50">
                                        {preview ? (
                                            <img
                                                src={preview}
                                                alt="Preview"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <ImagePlus size={22} className="text-charcoal/30" />
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={onImageChange}
                                        className="block w-full text-sm text-charcoal/60 file:mr-3 file:rounded-full file:border-0 file:bg-charcoal file:px-4 file:py-2 file:text-xs file:font-semibold file:text-cream hover:file:bg-brand"
                                    />
                                </div>
                                <FieldError message={form.errors.image} />
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="rounded-full border border-charcoal/15 px-5 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-charcoal/30"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                                >
                                    <Save size={15} />
                                    {editing ? 'Save Changes' : 'Create Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
