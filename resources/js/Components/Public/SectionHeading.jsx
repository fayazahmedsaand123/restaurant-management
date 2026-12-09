export default function SectionHeading({ eyebrow, title, description, align = 'center' }) {
    const alignment = align === 'left' ? 'text-left items-start' : 'text-center items-center';
    const margin = align === 'left' ? '' : 'mx-auto';

    return (
        <div className={`flex flex-col ${alignment} ${margin} max-w-2xl`}>
            {eyebrow && (
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">
                    {eyebrow}
                </span>
            )}
            <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-charcoal sm:text-4xl">
                {title}
            </h2>
            {description && (
                <p className="mt-4 text-base leading-relaxed text-charcoal/60">{description}</p>
            )}
            <span className="mt-5 h-0.5 w-16 bg-gold" />
        </div>
    );
}
