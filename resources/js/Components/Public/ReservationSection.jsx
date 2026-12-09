import { useForm, usePage } from '@inertiajs/react';
import { CalendarCheck, CheckCircle2, Clock, Users } from 'lucide-react';

const guestsOptions = Array.from({ length: 10 }, (_, index) => index + 1);

export default function ReservationSection() {
    const { flash } = usePage().props;
    const { data, setData, post, processing, errors, reset } = useForm({
        guest_name: '',
        email: '',
        phone: '',
        reservation_date: '',
        reservation_time: '19:00',
        guests: 2,
        special_requests: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('reservations.store'), {
            preserveScroll: true,
            onSuccess: () => reset('special_requests'),
        });
    };

    const fieldClass =
        'w-full rounded-lg border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';
    const today = new Date().toISOString().split('T')[0];

    return (
        <section id="reservations" className="scroll-mt-24 bg-charcoal py-20 lg:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                        Reservations
                    </span>
                    <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-cream sm:text-4xl">
                        Reserve Your Table
                    </h2>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-cream/60">
                        Planning a special evening? Let us know when you would like to join us and
                        we will confirm your table.
                    </p>

                    <div className="mt-8 space-y-4">
                        <div className="flex items-center gap-3 text-cream/70">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-gold">
                                <CalendarCheck size={18} />
                            </span>
                            <span className="text-sm">Submit any day, confirmed by our team.</span>
                        </div>
                        <div className="flex items-center gap-3 text-cream/70">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-gold">
                                <Clock size={18} />
                            </span>
                            <span className="text-sm">Open daily, 12:00 PM - 01:00 AM.</span>
                        </div>
                        <div className="flex items-center gap-3 text-cream/70">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-gold">
                                <Users size={18} />
                            </span>
                            <span className="text-sm">Tables for couples, families, and groups.</span>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="rounded-3xl bg-cream p-6 shadow-2xl sm:p-8"
                >
                    {flash?.success && (
                        <div className="mb-5 flex items-start gap-2 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
                            <CheckCircle2 size={16} className="mt-0.5" /> {flash.success}
                        </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Full name</label>
                            <input
                                value={data.guest_name}
                                onChange={(e) => setData('guest_name', e.target.value)}
                                className={fieldClass}
                                placeholder="Your name"
                            />
                            {errors.guest_name && <p className="mt-1 text-sm text-brand">{errors.guest_name}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Email</label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className={fieldClass}
                                placeholder="you@example.com"
                            />
                            {errors.email && <p className="mt-1 text-sm text-brand">{errors.email}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Phone</label>
                            <input
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                className={fieldClass}
                                placeholder="+92 300 0000000"
                            />
                            {errors.phone && <p className="mt-1 text-sm text-brand">{errors.phone}</p>}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Date</label>
                            <input
                                type="date"
                                min={today}
                                value={data.reservation_date}
                                onChange={(e) => setData('reservation_date', e.target.value)}
                                className={fieldClass}
                            />
                            {errors.reservation_date && (
                                <p className="mt-1 text-sm text-brand">{errors.reservation_date}</p>
                            )}
                        </div>
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Time</label>
                            <input
                                type="time"
                                value={data.reservation_time}
                                onChange={(e) => setData('reservation_time', e.target.value)}
                                className={fieldClass}
                            />
                            {errors.reservation_time && (
                                <p className="mt-1 text-sm text-brand">{errors.reservation_time}</p>
                            )}
                        </div>
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">Guests</label>
                            <select
                                value={data.guests}
                                onChange={(e) => setData('guests', Number(e.target.value))}
                                className={fieldClass}
                            >
                                {guestsOptions.map((count) => (
                                    <option key={count} value={count}>
                                        {count} {count === 1 ? 'guest' : 'guests'}
                                    </option>
                                ))}
                            </select>
                            {errors.guests && <p className="mt-1 text-sm text-brand">{errors.guests}</p>}
                        </div>
                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-charcoal">
                                Special requests
                            </label>
                            <textarea
                                rows={3}
                                value={data.special_requests}
                                onChange={(e) => setData('special_requests', e.target.value)}
                                className={fieldClass}
                                placeholder="Allergies, celebrations, seating preferences..."
                            />
                            {errors.special_requests && (
                                <p className="mt-1 text-sm text-brand">{errors.special_requests}</p>
                            )}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="mt-6 w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {processing ? 'Submitting...' : 'Request Reservation'}
                    </button>
                </form>
            </div>
        </section>
    );
}
