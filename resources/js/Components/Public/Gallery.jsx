import { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowRight, X } from 'lucide-react';
import SectionHeading from './SectionHeading';
import { asset } from '../../lib/utils';

export default function Gallery({ images = [] }) {
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        const onKey = (event) => {
            if (event.key === 'Escape') setSelected(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    if (!images.length) {
        return null;
    }

    return (
        <section id="gallery" className="scroll-mt-24 bg-cream py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <SectionHeading
                    eyebrow="Gallery"
                    title="Moments at Saffron House"
                    description="A glimpse into our dining rooms, our kitchen, and the plates we serve."
                />

                <div className="mt-12 grid auto-rows-[160px] grid-cols-2 gap-3 sm:auto-rows-[200px] md:grid-cols-4 md:gap-4">
                    {images.map((image, index) => {
                        const featured = index === 0 || index === 5;
                        return (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => setSelected(image)}
                                className={`group relative overflow-hidden rounded-2xl ${
                                    featured ? 'col-span-2 row-span-2' : ''
                                }`}
                            >
                                <img
                                    src={asset(image.image_path)}
                                    alt={image.title || 'Restaurant gallery image'}
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    loading="lazy"
                                />
                                <div className="absolute inset-0 bg-charcoal/0 transition group-hover:bg-charcoal/30" />
                                <span className="absolute bottom-3 left-3 rounded-full bg-charcoal/70 px-3 py-1 text-xs font-medium text-cream opacity-0 backdrop-blur transition group-hover:opacity-100">
                                    {image.title}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-10 flex justify-center">
                    <Link
                        href={route('gallery.index')}
                        className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 bg-white px-6 py-3 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand"
                    >
                        View Full Gallery <ArrowRight size={16} />
                    </Link>
                </div>
            </div>

            {selected && (
                <div
                    className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal/90 p-4 backdrop-blur"
                    onClick={() => setSelected(null)}
                >
                    <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="absolute right-5 top-5 rounded-full bg-cream/10 p-2.5 text-cream transition hover:bg-cream/20"
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>
                    <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
                        <img
                            src={asset(selected.image_path)}
                            alt={selected.title || 'Restaurant gallery image'}
                            className="max-h-[85vh] w-auto rounded-2xl object-contain"
                        />
                        <figcaption className="mt-4 text-center text-sm text-cream/70">
                            {selected.title}
                        </figcaption>
                    </figure>
                </div>
            )}
        </section>
    );
}
