import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    EyeOff,
    FolderTree,
    Images,
    Pencil,
    Plus,
    RefreshCw,
    Save,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';
import { asset } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const visitOptions = {
    preserveState: true,
    preserveScroll: true,
    replace: true,
    only: ['images', 'filters', 'stats', 'categories'],
};

function StatCard({ icon: Icon, label, value, tone = 'default' }) {
    const tones = {
        default: 'bg-charcoal/5 text-charcoal',
        green: 'bg-green-100 text-green-700',
        amber: 'bg-amber-100 text-amber-700',
        brand: 'bg-brand/10 text-brand',
    };

    return (
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                        {label}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-charcoal">{value}</p>
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${tones[tone]}`}>
                    <Icon size={20} />
                </span>
            </div>
        </div>
    );
}

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

export default function GalleryIndex({ images, filters = {}, categories = [], stats = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [preview, setPreview] = useState(null);

    const form = useForm({
        title: '',
        image: null,
        category: '',
        sort_order: 0,
        is_active: true,
    });

    useEffect(() => {
        if (search === (filters.search || '')) return undefined;
        const timer = setTimeout(() => {
            router.get(
                route('admin.gallery.index'),
                { search, category: filters.category || '', status: filters.status || '' },
                visitOptions,
            );
        }, 350);
        return () => clearTimeout(timer);
    }, [search, filters.search, filters.category, filters.status]);

    const applyFilter = (key, value) => {
        router.get(
            route('admin.gallery.index'),
            {
                search,
                category: filters.category,
                status: filters.status,
                [key]: value,
            },
            visitOptions,
        );
    };

    const resetFilters = () => {
        setSearch('');
        router.get(route('admin.gallery.index'), {}, visitOptions);
    };

    const goToPage = (url) => {
        if (!url) return;
        const target = new URL(url, window.location.origin);
        router.get(target.pathname + target.search, {}, visitOptions);
    };

    const openCreate = () => {
        setEditing(null);
        setPreview(null);
        form.reset();
        form.clearErrors();
        setOpen(true);
    };

    const openEdit = (image) => {
        setEditing(image);
        setPreview(asset(image.image_path));
        form.clearErrors();
        form.setData({
            title: image.title ?? '',
            image: null,
            category: image.category ?? '',
            sort_order: image.sort_order ?? 0,
            is_active: image.is_active,
        });
        setOpen(true);
    };

    const closeModal = () => {
        setOpen(false);
        setEditing(null);
        setPreview(null);
        form.reset();
        form.clearErrors();
    };

    const chooseImage = (event) => {
        const file = event.target.files?.[0] ?? null;
        form.setData('image', file);
        setPreview(file ? URL.createObjectURL(file) : editing?.image_path ? asset(editing.image_path) : null);
    };

    const submit = (event) => {
        event.preventDefault();
        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editing) {
            form.post(route('admin.gallery.update', editing.id), options);
        } else {
            form.post(route('admin.gallery.store'), options);
        }
    };

    const toggleStatus = (image) => {
        router.patch(
            route('admin.gallery.status', image.id),
            { is_active: !image.is_active },
            { preserveScroll: true },
        );
    };

    const destroy = (image) => {
        if (!confirm(`Delete "${image.title || 'this gallery image'}"?`)) return;
        router.delete(route('admin.gallery.destroy', image.id), { preserveScroll: true });
    };

    const data = images?.data ?? [];
    const pageLinks = (images?.links ?? []).filter(
        (link) => !/previous|next|«|»/i.test(link.label),
    );
    const prevLink = images?.links?.[0];
    const nextLink = images?.links?.[images.links.length - 1];
    const hasFilters = filters.search || filters.category || filters.status;
    const hidden = Math.max(0, (stats.total ?? 0) - (stats.active ?? 0));

    return (
        <AuthenticatedLayout title="Gallery">
            <Head title="Gallery" />

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Images} label="Total Images" value={stats.total ?? 0} />
                <StatCard
                    icon={CheckCircle2}
                    label="Visible"
                    value={stats.active ?? 0}
                    tone="green"
                />
                <StatCard
                    icon={FolderTree}
                    label="Categories"
                    value={stats.categories ?? 0}
                    tone="brand"
                />
                <StatCard icon={EyeOff} label="Hidden" value={hidden} tone="amber" />
            </div>

            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            size={17}
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40"
                        />
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search title or category..."
                            className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm text-charcoal outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/20"
                        />
                    </div>

                    <select
                        value={filters.category || ''}
                        onChange={(event) => applyFilter('category', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All categories</option>
                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filters.status || ''}
                        onChange={(event) => applyFilter('status', event.target.value)}
                        className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand"
                    >
                        <option value="">All statuses</option>
                        <option value="active">Visible</option>
                        <option value="inactive">Hidden</option>
                    </select>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-medium text-charcoal/60 transition hover:border-brand hover:text-brand"
                        >
                            <RefreshCw size={14} /> Reset
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <a
                        href={route('gallery.index')}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                    >
                        <ExternalLink size={16} /> View Public
                    </a>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        <Plus size={16} /> Add Image
                    </button>
                </div>
            </div>

            {data.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-charcoal/10 bg-white px-5 py-16 text-center shadow-sm">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand/10 text-brand">
                        <Images size={24} />
                    </span>
                    <p className="mt-4 font-semibold text-charcoal">No gallery images found</p>
                    <p className="mt-1 text-sm text-charcoal/50">
                        Adjust your filters or upload a new image.
                    </p>
                </div>
            ) : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {data.map((image) => (
                        <article
                            key={image.id}
                            className="group overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm"
                        >
                            <div className="relative aspect-video overflow-hidden bg-cream">
                                <img
                                    src={asset(image.image_path)}
                                    alt={image.title || 'Gallery image'}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/70 to-transparent p-3">
                                    <p className="truncate text-sm font-semibold text-cream">
                                        {image.title || 'Untitled image'}
                                    </p>
                                    {image.category && (
                                        <p className="text-xs capitalize text-cream/70">
                                            {image.category}
                                        </p>
                                    )}
                                </div>
                                <span className="absolute right-3 top-3">
                                    <StatusBadge
                                        status={image.is_active ? 'active' : 'inactive'}
                                        type="offer"
                                    />
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-3 px-4 py-3">
                                <p className="text-xs text-charcoal/45">
                                    Sort order: {image.sort_order}
                                </p>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => toggleStatus(image)}
                                        className="rounded-lg p-2 text-charcoal/50 transition hover:bg-cream hover:text-brand"
                                        title={image.is_active ? 'Hide image' : 'Show image'}
                                    >
                                        {image.is_active ? (
                                            <EyeOff size={15} />
                                        ) : (
                                            <CheckCircle2 size={15} />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openEdit(image)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                    >
                                        <Pencil size={13} /> Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => destroy(image)}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:bg-brand hover:text-cream"
                                        aria-label="Delete"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {images?.last_page > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                    <button
                        type="button"
                        onClick={() => goToPage(prevLink?.url)}
                        disabled={!prevLink?.url}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-40"
                        aria-label="Previous page"
                    >
                        <ChevronLeft size={16} />
                    </button>
                    {pageLinks.map((link) => (
                        <button
                            key={link.label}
                            type="button"
                            onClick={() => goToPage(link.url)}
                            disabled={!link.url}
                            className={`h-9 min-w-9 rounded-full px-3 text-sm font-semibold transition ${
                                link.active
                                    ? 'bg-brand text-cream'
                                    : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-brand hover:text-brand'
                            } disabled:opacity-40`}
                        >
                            {link.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => goToPage(nextLink?.url)}
                        disabled={!nextLink?.url}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-charcoal/15 bg-white text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-40"
                        aria-label="Next page"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            )}

            {open && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-charcoal/60 p-4 backdrop-blur-sm sm:items-center">
                    <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-4">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                {editing ? 'Edit Gallery Image' : 'Add Gallery Image'}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-2 text-charcoal/50 transition hover:bg-charcoal/5 hover:text-charcoal"
                                aria-label="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-4 px-6 py-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Image
                                </label>
                                {preview ? (
                                    <div className="relative overflow-hidden rounded-xl">
                                        <img
                                            src={preview}
                                            alt="Gallery preview"
                                            className="h-48 w-full object-cover"
                                        />
                                        <label className="absolute bottom-2 right-2 cursor-pointer rounded-full bg-charcoal/80 px-3 py-1.5 text-xs font-semibold text-cream backdrop-blur transition hover:bg-brand">
                                            Change image
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={chooseImage}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                ) : (
                                    <label className="flex h-40 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-charcoal/20 bg-cream/40 text-charcoal/50 transition hover:border-brand hover:text-brand">
                                        <Images size={24} />
                                        <span className="mt-1 text-xs font-medium">
                                            Upload a gallery image
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={chooseImage}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                                <p className="mt-1 text-[11px] text-charcoal/40">
                                    JPG, PNG or WebP up to 6 MB
                                </p>
                                <FieldError message={form.errors.image} />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                    Title
                                </label>
                                <input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. The Dining Room"
                                />
                                <FieldError message={form.errors.title} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal/70">
                                        Category
                                    </label>
                                    <input
                                        type="text"
                                        list="gallery-category-options"
                                        value={form.data.category}
                                        onChange={(event) =>
                                            form.setData('category', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="e.g. restaurant"
                                    />
                                    <datalist id="gallery-category-options">
                                        {categories.map((category) => (
                                            <option key={category} value={category} />
                                        ))}
                                    </datalist>
                                    <FieldError message={form.errors.category} />
                                </div>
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
                            </div>

                            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-charcoal/15 px-3.5 py-2.5 text-sm text-charcoal">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(event) =>
                                        form.setData('is_active', event.target.checked)
                                    }
                                    className="h-4 w-4 accent-brand"
                                />
                                Show this image on the public gallery
                            </label>

                            <div className="flex items-center justify-end gap-3 border-t border-charcoal/10 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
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
                                    {editing ? 'Save Changes' : 'Upload Image'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
