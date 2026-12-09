import { useEffect, useMemo, useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import { asset } from '../../lib/utils';

export default function Gallery({ images = [], categories = [] }) {
    const { settings = {} } = usePage().props;
    const [activeCategory, setActiveCategory] = useState('All');
    const [selectedIndex, setSelectedIndex] = useState(null);

    const filtered = useMemo(() => {
        if (activeCategory === 'All') return images;
        return images.filter((image) => image.category === activeCategory);
    }, [images, activeCategory]);

    useEffect(() => {
        if (selectedIndex === null) return undefined;

        const onKey = (event) => {
            if (event.key === 'Escape') setSelectedIndex(null);
            if (event.key === 'ArrowRight') {
                setSelectedIndex((index) => (index + 1) % filtered.length);
            }
            if (event.key === 'ArrowLeft') {
                setSelectedIndex((index) => (index - 1 + filtered.length) % filtered.length);
            }
        };

        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [selectedIndex, filtered.length]);

    const selected = selectedIndex === null ? null : filtered[selectedIndex];
    const changeCategory = (category) => {
        setActiveCategory(category);
        setSelectedIndex(null);
    };

    return (
        <PublicLayout settings={settings}>
            <Head title="Gallery" />

            <PageHeader
                eyebrow="Gallery"
                title="A Look Inside Saffron House"
                description="Tour our dining rooms, peek into the kitchen, and browse the plates that keep our guests coming back."
                breadcrumbs={[{ label: 'Gallery' }]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    {categories.length > 0 && (
                        <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => changeCategory('All')}
                                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                                    activeCategory === 'All'
                                        ? 'bg-brand text-cream'
                                        : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-brand hover:text-brand'
                                }`}
                            >
                                All
                            </button>
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    onClick={() => changeCategory(category)}
                                    className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                                        activeCategory === category
                                            ? 'bg-brand text-cream'
                                            : 'border border-charcoal/15 bg-white text-charcoal/70 hover:border-brand hover:text-brand'
                                    }`}
                                >
                                    {category}
                                </button>
                            ))}
                        </div>
                    )}

                    {filtered.length ? (
                        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
                            {filtered.map((image, index) => (
                                <button
                                    key={image.id}
                                    type="button"
                                    onClick={() => setSelectedIndex(index)}
                                    className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl"
                                >
                                    <img
                                        src={asset(image.image_path)}
                                        alt={image.title || 'Restaurant gallery image'}
                                        className="w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                    <div className="absolute inset-0 bg-charcoal/0 transition group-hover:bg-charcoal/40" />
                                    <span className="absolute bottom-4 left-4 right-4 translate-y-2 text-left text-sm font-medium text-cream opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
                                        {image.title}
                                        {image.category && (
                                            <span className="mt-1 block text-xs capitalize text-cream/70">
                                                {image.category}
                                            </span>
                                        )}
                                    </span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-charcoal/15 bg-white/60 py-20 text-center">
                            <Images size={32} className="text-charcoal/30" />
                            <p className="mt-4 text-sm text-charcoal/60">
                                No images in this category yet.
                            </p>
                        </div>
                    )}
                </div>
            </section>

            <section className="border-t border-charcoal/10 bg-white py-14">
                <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-6 text-center">
                    <h2 className="font-serif text-2xl font-bold text-charcoal sm:text-3xl">
                        See it for yourself
                    </h2>
                    <p className="max-w-xl text-sm text-charcoal/60">
                        Join us for an evening you won't forget. Reserve your table today.
                    </p>
                    <a
                        href="/#reservations"
                        className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark"
                    >
                        Book a Table
                    </a>
                </div>
            </section>

            {selected && (
                <div
                    className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/90 p-4 backdrop-blur"
                    onClick={() => setSelectedIndex(null)}
                >
                    <button
                        type="button"
                        onClick={() => setSelectedIndex(null)}
                        className="absolute right-5 top-5 rounded-full bg-cream/10 p-2.5 text-cream transition hover:bg-cream/20"
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>

                    {filtered.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedIndex(
                                        (index) => (index - 1 + filtered.length) % filtered.length,
                                    );
                                }}
                                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-cream/10 p-3 text-cream transition hover:bg-cream/20 sm:left-6"
                                aria-label="Previous image"
                            >
                                <ChevronLeft size={24} />
                            </button>
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setSelectedIndex((index) => (index + 1) % filtered.length);
                                }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-cream/10 p-3 text-cream transition hover:bg-cream/20 sm:right-6"
                                aria-label="Next image"
                            >
                                <ChevronRight size={24} />
                            </button>
                        </>
                    )}

                    <figure
                        className="max-h-full max-w-5xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <img
                            src={asset(selected.image_path)}
                            alt={selected.title || 'Restaurant gallery image'}
                            className="max-h-[85vh] w-auto rounded-2xl object-contain"
                        />
                        <figcaption className="mt-4 text-center text-sm text-cream/70">
                            {selected.title}
                            <span className="ml-2 text-cream/40">
                                {selectedIndex + 1} / {filtered.length}
                            </span>
                        </figcaption>
                    </figure>
                </div>
            )}
        </PublicLayout>
    );
}
