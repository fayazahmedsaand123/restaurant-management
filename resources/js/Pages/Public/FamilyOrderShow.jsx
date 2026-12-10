import { useEffect, useMemo, useState } from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    Banknote,
    Check,
    Copy,
    CreditCard,
    Mail,
    MapPin,
    Phone,
    Plus,
    Search,
    Send,
    ShoppingBag,
    Trash2,
    UserPlus,
    Users,
} from 'lucide-react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageHeader from '../../Components/Public/PageHeader';
import { asset, formatPrice } from '../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const PARTICIPANT_KEY = 'saffron-family-order-participant';

const orderTypeLabels = {
    dine_in: 'Dine In',
    takeaway: 'Takeaway',
    delivery: 'Delivery',
};

function FieldError({ message }) {
    if (!message) return null;
    return <p className="mt-1 text-xs font-medium text-brand">{message}</p>;
}

function initialParticipant() {
    try {
        return JSON.parse(localStorage.getItem(PARTICIPANT_KEY) || '{}');
    } catch {
        return {};
    }
}

export default function FamilyOrderShow({
    groupOrder,
    menuItems = [],
    categories = [],
    currencySymbol = 'Rs',
    taxRate = 0,
    totals = {},
}) {
    const { settings = {}, flash = {} } = usePage().props;
    const storedParticipant = useMemo(initialParticipant, []);
    const [participantName, setParticipantName] = useState(storedParticipant.name || '');
    const [participantEmail, setParticipantEmail] = useState(storedParticipant.email || '');
    const [identityError, setIdentityError] = useState('');
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [addingId, setAddingId] = useState(null);
    const [copied, setCopied] = useState(false);

    const inviteForm = useForm({ emails: '', message: '' });
    const checkoutForm = useForm({
        phone: groupOrder.host_phone || '',
        address: '',
        payment_method: 'cash',
        notes: '',
    });

    useEffect(() => {
        localStorage.setItem(
            PARTICIPANT_KEY,
            JSON.stringify({ name: participantName, email: participantEmail }),
        );
    }, [participantName, participantEmail]);

    const shareUrl = `${window.location.origin}/family-orders/${groupOrder.token}`;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const filteredItems = menuItems.filter((item) => {
        const matchesSearch =
            !search ||
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            (item.description || '').toLowerCase().includes(search.toLowerCase());
        const matchesCategory =
            !category || item.category?.slug === category;
        return matchesSearch && matchesCategory;
    });

    const addItem = (dish) => {
        if (!participantName.trim()) {
            setIdentityError('Please add your name before choosing dishes.');
            return;
        }

        setIdentityError('');
        router.post(
            route('family-orders.items.store', groupOrder.token),
            {
                menu_item_id: dish.id,
                quantity: 1,
                participant_name: participantName.trim(),
                participant_email: participantEmail.trim(),
                notes: '',
            },
            {
                preserveScroll: true,
                preserveState: true,
                onStart: () => setAddingId(dish.id),
                onFinish: () => setAddingId(null),
            },
        );
    };

    const removeItem = (item) => {
        router.delete(route('family-orders.items.destroy', [groupOrder.token, item.id]), {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const sendInvites = (event) => {
        event.preventDefault();
        const emails = inviteForm.data.emails
            .split(/[,\n;]+/)
            .map((email) => email.trim())
            .filter(Boolean)
            .slice(0, 10);

        inviteForm
            .transform((data) => ({ emails, message: data.message }))
            .post(route('family-orders.invite', groupOrder.token), {
                preserveScroll: true,
                onSuccess: () => inviteForm.reset('emails'),
            });
    };

    const placeOrder = (event) => {
        event.preventDefault();
        checkoutForm.post(route('family-orders.checkout', groupOrder.token), {
            preserveScroll: true,
        });
    };

    const addressRequired = groupOrder.order_type === 'delivery';
    const itemCount = groupOrder.items.reduce((sum, item) => sum + Number(item.quantity), 0);

    return (
        <PublicLayout settings={settings}>
            <Head title={`${groupOrder.host_name}'s Family Order`} />

            <PageHeader
                eyebrow="Order Together"
                title={`${groupOrder.host_name}'s Family Order`}
                description="Everyone can add their favourite dishes from this private link. The host places the final order."
                breadcrumbs={[{ label: 'Family Order' }]}
            />

            <section className="bg-cream py-14 lg:py-20">
                <div className="mx-auto max-w-7xl px-6">
                    {flash.success && (
                        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
                            {flash.success}
                        </div>
                    )}
                    {flash.error && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
                            {flash.error}
                        </div>
                    )}

                    <div className="mb-6 rounded-2xl border border-charcoal/10 bg-white p-4 shadow-sm">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/10 text-brand">
                                    <Users size={19} />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-charcoal">
                                        {itemCount} item{itemCount === 1 ? '' : 's'} added by the group
                                    </p>
                                    <p className="text-xs text-charcoal/45">
                                        {orderTypeLabels[groupOrder.order_type]} · {groupOrder.invites.length} invite{groupOrder.invites.length === 1 ? '' : 's'} sent
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <span className="max-w-full truncate rounded-lg bg-cream px-3 py-2 text-xs text-charcoal/55 sm:max-w-sm">
                                    {shareUrl}
                                </span>
                                <button
                                    type="button"
                                    onClick={copyLink}
                                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-charcoal px-4 py-2 text-xs font-semibold text-cream transition hover:bg-charcoal/90"
                                >
                                    {copied ? <Check size={14} /> : <Copy size={14} />}
                                    {copied ? 'Copied' : 'Copy Link'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {groupOrder.submitted_order_number && (
                        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-green-200 bg-green-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-serif text-lg font-bold text-green-800">
                                    This family order has been placed.
                                </p>
                                <p className="text-sm text-green-700/80">
                                    Order {groupOrder.submitted_order_number} is confirmed and a receipt was emailed to the group.
                                </p>
                            </div>
                            <Link
                                href={route('order.show', groupOrder.submitted_order_number)}
                                className="rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-charcoal/90"
                            >
                                View Order
                            </Link>
                        </div>
                    )}

                    {!groupOrder.is_open && !groupOrder.submitted_order_number && (
                        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm font-medium text-amber-800">
                            This family order is closed and no longer accepts new dishes.
                        </div>
                    )}

                    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
                        <div className="space-y-6">
                            {groupOrder.is_open && (
                                <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                                    <h2 className="font-serif text-xl font-bold text-charcoal">
                                        Add Dishes Together
                                    </h2>
                                    <p className="mt-1 text-sm text-charcoal/55">
                                        Add your name so everyone knows who chose what. It is saved on this device.
                                    </p>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                                                Your Name
                                            </label>
                                            <input
                                                value={participantName}
                                                onChange={(event) => {
                                                    setParticipantName(event.target.value);
                                                    setIdentityError('');
                                                }}
                                                className={inputClass}
                                                placeholder="e.g. Hamza"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                                                Email (optional)
                                            </label>
                                            <input
                                                type="email"
                                                value={participantEmail}
                                                onChange={(event) => setParticipantEmail(event.target.value)}
                                                className={inputClass}
                                                placeholder="you@example.com"
                                            />
                                        </div>
                                    </div>
                                    <FieldError message={identityError} />

                                    <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                                        <div className="relative w-full sm:max-w-sm">
                                            <Search
                                                size={16}
                                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/35"
                                            />
                                            <input
                                                type="search"
                                                value={search}
                                                onChange={(event) => setSearch(event.target.value)}
                                                placeholder="Search dishes..."
                                                className="w-full rounded-full border border-charcoal/15 bg-cream/40 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand focus:bg-white"
                                            />
                                        </div>
                                        <select
                                            value={category}
                                            onChange={(event) => setCategory(event.target.value)}
                                            className="rounded-full border border-charcoal/15 bg-white px-4 py-2.5 text-sm text-charcoal outline-none focus:border-brand"
                                        >
                                            <option value="">All categories</option>
                                            {categories.map((item) => (
                                                <option key={item.id} value={item.slug}>
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                        {filteredItems.map((dish) => (
                                            <div
                                                key={dish.id}
                                                className="flex gap-3 rounded-xl border border-charcoal/10 p-3 transition hover:border-brand/30"
                                            >
                                                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg">
                                                    <img
                                                        src={asset(dish.image)}
                                                        alt={dish.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <div className="flex min-w-0 flex-1 flex-col">
                                                    <p className="truncate text-sm font-semibold text-charcoal">
                                                        {dish.name}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-charcoal/40">
                                                        {dish.category?.name}
                                                    </p>
                                                    <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                                                        <span className="text-sm font-bold text-brand">
                                                            {formatPrice(
                                                                dish.discount_price ?? dish.price,
                                                                currencySymbol,
                                                            )}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => addItem(dish)}
                                                            disabled={addingId === dish.id}
                                                            className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-cream disabled:opacity-50"
                                                        >
                                                            <Plus size={13} />
                                                            {addingId === dish.id ? 'Adding' : 'Add'}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {filteredItems.length === 0 && (
                                            <div className="sm:col-span-2 rounded-xl border border-dashed border-charcoal/15 p-8 text-center text-sm text-charcoal/45">
                                                No dishes match your search.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b border-charcoal/10 px-5 py-4">
                                    <h2 className="font-serif text-xl font-bold text-charcoal">
                                        Group Selection
                                    </h2>
                                    <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-charcoal/55">
                                        {groupOrder.items.length} dish{groupOrder.items.length === 1 ? '' : 'es'}
                                    </span>
                                </div>

                                {groupOrder.items.length === 0 ? (
                                    <div className="px-5 py-12 text-center">
                                        <ShoppingBag size={28} className="mx-auto text-charcoal/25" />
                                        <p className="mt-3 text-sm text-charcoal/50">
                                            No dishes yet. Be the first to add something delicious.
                                        </p>
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-charcoal/5">
                                        {groupOrder.items.map((item) => (
                                            <li key={item.id} className="flex items-center gap-3 px-5 py-3.5">
                                                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                                                    {item.image ? (
                                                        <img
                                                            src={asset(item.image)}
                                                            alt={item.item_name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="flex h-full w-full items-center justify-center text-charcoal/25">
                                                            <ShoppingBag size={16} />
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium text-charcoal">
                                                        {item.item_name}
                                                    </p>
                                                    <p className="text-xs text-charcoal/45">
                                                        Added by {item.participant_name} · {item.quantity} ×{' '}
                                                        {formatPrice(item.unit_price, currencySymbol)}
                                                    </p>
                                                </div>
                                                <span className="text-sm font-semibold text-charcoal">
                                                    {formatPrice(item.subtotal, currencySymbol)}
                                                </span>
                                                {groupOrder.is_open && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(item)}
                                                        className="rounded-lg p-2 text-charcoal/35 transition hover:bg-red-50 hover:text-red-600"
                                                        title="Remove item"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>

                        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
                            {groupOrder.is_open && (
                                <form
                                    onSubmit={sendInvites}
                                    className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm"
                                >
                                    <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                                        <UserPlus size={18} className="text-brand" /> Invite Family & Friends
                                    </h3>
                                    <p className="mt-1 text-xs text-charcoal/50">
                                        Send the private link by email so everyone can add dishes.
                                    </p>

                                    <div className="mt-4 space-y-3">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                                                Email Addresses
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={inviteForm.data.emails}
                                                onChange={(event) =>
                                                    inviteForm.setData('emails', event.target.value)
                                                }
                                                className={inputClass}
                                                placeholder="amina@example.com, bilal@example.com"
                                            />
                                            <FieldError message={inviteForm.errors.emails} />
                                            <FieldError message={inviteForm.errors['emails.0']} />
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal/45">
                                                Message (optional)
                                            </label>
                                            <input
                                                value={inviteForm.data.message}
                                                onChange={(event) =>
                                                    inviteForm.setData('message', event.target.value)
                                                }
                                                className={inputClass}
                                                placeholder="Add your favourites!"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={inviteForm.processing}
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal transition hover:border-brand hover:text-brand disabled:opacity-60"
                                    >
                                        <Send size={15} /> Send Invitations
                                    </button>

                                    {groupOrder.invites.length > 0 && (
                                        <div className="mt-4 border-t border-charcoal/10 pt-3">
                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-charcoal/40">
                                                Invited
                                            </p>
                                            <ul className="mt-2 space-y-1 text-xs text-charcoal/55">
                                                {groupOrder.invites.map((invite) => (
                                                    <li key={invite.id} className="flex items-center gap-1.5">
                                                        <Mail size={12} className="text-charcoal/30" />
                                                        {invite.email}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </form>
                            )}

                            <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                                <h3 className="font-serif text-lg font-bold text-charcoal">Order Summary</h3>
                                <dl className="mt-4 space-y-2.5 text-sm">
                                    <div className="flex items-center justify-between">
                                        <dt className="text-charcoal/60">Subtotal</dt>
                                        <dd className="font-medium">{formatPrice(totals.subtotal ?? 0, currencySymbol)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <dt className="text-charcoal/60">Tax ({taxRate}%)</dt>
                                        <dd className="font-medium">{formatPrice(totals.tax ?? 0, currencySymbol)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <dt className="text-charcoal/60">Delivery</dt>
                                        <dd className="font-medium">{formatPrice(totals.delivery ?? 0, currencySymbol)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-charcoal/10 pt-3">
                                        <dt className="font-semibold text-charcoal">Total</dt>
                                        <dd className="font-serif text-2xl font-bold text-brand">
                                            {formatPrice(totals.grand_total ?? 0, currencySymbol)}
                                        </dd>
                                    </div>
                                </dl>

                                {groupOrder.is_open && (
                                    <form onSubmit={placeOrder} className="mt-5 space-y-3 border-t border-charcoal/10 pt-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-charcoal/40">
                                            Host Checkout
                                        </p>
                                        <div>
                                            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-charcoal/60">
                                                <Phone size={13} /> Phone
                                            </label>
                                            <input
                                                value={checkoutForm.data.phone}
                                                onChange={(event) =>
                                                    checkoutForm.setData('phone', event.target.value)
                                                }
                                                className={inputClass}
                                                placeholder="+92 300 0000000"
                                            />
                                            <FieldError message={checkoutForm.errors.phone} />
                                        </div>
                                        {addressRequired && (
                                            <div>
                                                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-charcoal/60">
                                                    <MapPin size={13} /> Delivery Address
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    value={checkoutForm.data.address}
                                                    onChange={(event) =>
                                                        checkoutForm.setData('address', event.target.value)
                                                    }
                                                    className={inputClass}
                                                    placeholder="House, street, area, city"
                                                />
                                                <FieldError message={checkoutForm.errors.address} />
                                            </div>
                                        )}
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-charcoal/60">
                                                Payment
                                            </label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {[
                                                    { value: 'cash', label: 'Cash', icon: Banknote },
                                                    { value: 'card', label: 'Card', icon: CreditCard },
                                                ].map(({ value, label, icon: Icon }) => (
                                                    <button
                                                        key={value}
                                                        type="button"
                                                        onClick={() => checkoutForm.setData('payment_method', value)}
                                                        className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                                                            checkoutForm.data.payment_method === value
                                                                ? 'border-brand bg-brand/5 text-brand'
                                                                : 'border-charcoal/15 text-charcoal/55'
                                                        }`}
                                                    >
                                                        <Icon size={14} /> {label}
                                                    </button>
                                                ))}
                                            </div>
                                            <FieldError message={checkoutForm.errors.payment_method} />
                                        </div>
                                        <div>
                                            <label className="mb-1.5 block text-xs font-medium text-charcoal/60">
                                                Notes (optional)
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={checkoutForm.data.notes}
                                                onChange={(event) =>
                                                    checkoutForm.setData('notes', event.target.value)
                                                }
                                                className={inputClass}
                                                placeholder="Anything the restaurant should know?"
                                            />
                                        </div>
                                        <FieldError message={checkoutForm.errors.items} />

                                        <button
                                            type="submit"
                                            disabled={checkoutForm.processing || groupOrder.items.length === 0}
                                            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-50"
                                        >
                                            Place Family Order
                                        </button>
                                    </form>
                                )}
                            </div>
                        </aside>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
