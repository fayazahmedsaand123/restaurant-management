import { useForm, usePage } from '@inertiajs/react';
import {
    Camera,
    CheckCircle2,
    Clock,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    PlayCircle,
    ThumbsUp,
} from 'lucide-react';

const socials = [
    { key: 'facebook', icon: ThumbsUp },
    { key: 'instagram', icon: Camera },
    { key: 'twitter', icon: MessageCircle },
    { key: 'youtube', icon: PlayCircle },
];

export default function ContactSection({ settings = {} }) {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('contact.store'), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    const fieldClass =
        'w-full rounded-lg border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

    return (
        <section id="contact" className="scroll-mt-24 bg-cream py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
                <div className="grid gap-10 lg:grid-cols-2">
                    <div>
                        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">
                            Contact
                        </span>
                        <h2 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
                            Get in Touch
                        </h2>
                        <p className="mt-4 max-w-md text-base leading-relaxed text-charcoal/60">
                            Questions about a booking, a private event, or our menu? Reach out and
                            our team will be glad to help.
                        </p>

                        <div className="mt-8 space-y-4">
                            <div className="flex items-start gap-4 rounded-2xl border border-charcoal/10 bg-white p-4">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <MapPin size={18} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-charcoal">Address</p>
                                    <p className="text-sm text-charcoal/60">
                                        {settings.address || '12 Gourmet Avenue, Lahore'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 rounded-2xl border border-charcoal/10 bg-white p-4">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <Phone size={18} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-charcoal">Phone</p>
                                    <p className="text-sm text-charcoal/60">
                                        {settings.phone || '+92 300 0000000'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 rounded-2xl border border-charcoal/10 bg-white p-4">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <Mail size={18} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-charcoal">Email</p>
                                    <p className="text-sm text-charcoal/60">
                                        {settings.email || 'hello@saffronhouse.test'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 rounded-2xl border border-charcoal/10 bg-white p-4">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <Clock size={18} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-charcoal">Opening Hours</p>
                                    <p className="text-sm text-charcoal/60">
                                        {settings.opening_hours || 'Mon - Sun, 12:00 PM - 01:00 AM'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center gap-3">
                            {socials.map(({ key, icon: Icon }) => (
                                <a
                                    key={key}
                                    href={settings[key] || '#'}
                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal/15 text-charcoal/60 transition hover:border-brand hover:text-brand"
                                    aria-label={key}
                                >
                                    <Icon size={16} />
                                </a>
                            ))}
                        </div>
                    </div>

                    <form
                        onSubmit={submit}
                        className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm sm:p-8"
                    >
                        <h3 className="font-serif text-xl font-bold text-charcoal">Send a message</h3>

                        {flash?.success && (
                            <div className="mt-4 flex items-start gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                                <CheckCircle2 size={16} className="mt-0.5" /> {flash.success}
                            </div>
                        )}

                        <div className="mt-5 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal">Name</label>
                                    <input
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={fieldClass}
                                    />
                                    {errors.name && <p className="mt-1 text-sm text-brand">{errors.name}</p>}
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-charcoal">Email</label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={fieldClass}
                                    />
                                    {errors.email && <p className="mt-1 text-sm text-brand">{errors.email}</p>}
                                </div>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal">Subject</label>
                                <input
                                    value={data.subject}
                                    onChange={(e) => setData('subject', e.target.value)}
                                    className={fieldClass}
                                />
                                {errors.subject && <p className="mt-1 text-sm text-brand">{errors.subject}</p>}
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-charcoal">Message</label>
                                <textarea
                                    rows={5}
                                    value={data.message}
                                    onChange={(e) => setData('message', e.target.value)}
                                    className={fieldClass}
                                />
                                {errors.message && <p className="mt-1 text-sm text-brand">{errors.message}</p>}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="mt-6 w-full rounded-lg bg-charcoal px-4 py-3 text-sm font-semibold text-cream transition hover:bg-brand disabled:opacity-60"
                        >
                            {processing ? 'Sending...' : 'Send Message'}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}
