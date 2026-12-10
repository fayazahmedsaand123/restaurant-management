import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    PackageCheck,
    Save,
    Trash2,
    Truck,
    XCircle,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import StatusBadge from '../../../../Components/Admin/StatusBadge';
import { formatPrice } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

export default function PurchaseShow({ purchase }) {
    const [confirming, setConfirming] = useState(false);

    const paymentForm = useForm({ paid_amount: purchase.paid_amount });

    const receive = () => {
        if (!confirm('Receive this purchase order and add items to stock?')) return;
        router.post(route('admin.purchases.receive', purchase.id), {}, { preserveScroll: true });
    };

    const cancel = () => {
        if (!confirm('Cancel this purchase order?')) return;
        router.post(route('admin.purchases.cancel', purchase.id), {}, { preserveScroll: true });
    };

    const destroy = () => {
        if (!confirm(`Delete ${purchase.purchase_number}?`)) return;
        router.delete(route('admin.purchases.destroy', purchase.id));
    };

    const savePayment = (event) => {
        event.preventDefault();
        paymentForm.post(route('admin.purchases.payment', purchase.id), {
            preserveScroll: true,
            onSuccess: () => setConfirming(false),
        });
    };

    const isPending = purchase.status === 'pending';
    const isReceived = purchase.status === 'received';
    const statusTone =
        purchase.status === 'received'
            ? 'border-green-200 bg-green-50'
            : purchase.status === 'cancelled'
              ? 'border-red-200 bg-red-50'
              : 'border-amber-200 bg-amber-50';

    return (
        <AuthenticatedLayout title={purchase.purchase_number}>
            <Head title={purchase.purchase_number} />

            <Link
                href={route('admin.purchases.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to purchase orders
            </Link>

            <div className="mt-4 rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="font-serif text-2xl font-bold text-charcoal">
                                {purchase.purchase_number}
                            </h1>
                            <StatusBadge status={purchase.status} />
                            <StatusBadge status={purchase.payment_status} type="payment" />
                        </div>
                        <p className="mt-1 text-sm text-charcoal/50">
                            Ordered on {purchase.purchase_date}
                            {purchase.received_at && ` · Received ${purchase.received_at}`}
                        </p>
                        {purchase.created_by && (
                            <p className="text-xs text-charcoal/40">
                                Created by {purchase.created_by}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isPending && (
                            <>
                                <button
                                    type="button"
                                    onClick={receive}
                                    className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                                >
                                    <PackageCheck size={16} /> Receive Order
                                </button>
                                <button
                                    type="button"
                                    onClick={cancel}
                                    className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                                >
                                    <XCircle size={16} /> Cancel
                                </button>
                            </>
                        )}
                        {isReceived && (
                            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2.5 text-sm font-semibold text-green-700">
                                <CheckCircle2 size={16} /> Stock updated
                            </span>
                        )}
                        {!isReceived && (
                            <button
                                type="button"
                                onClick={destroy}
                                className="inline-flex items-center gap-2 rounded-full border border-charcoal/15 px-4 py-2.5 text-sm font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                            >
                                <Trash2 size={16} /> Delete
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                    <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-charcoal/10 bg-cream/60 text-xs uppercase tracking-wide text-charcoal/45">
                                <tr>
                                    <th className="px-5 py-3.5 font-semibold">Ingredient</th>
                                    <th className="px-5 py-3.5 font-semibold">Quantity</th>
                                    <th className="px-5 py-3.5 font-semibold">Unit Cost</th>
                                    <th className="px-5 py-3.5 text-right font-semibold">Subtotal</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-charcoal/5">
                                {purchase.items.map((item) => (
                                    <tr key={item.id}>
                                        <td className="px-5 py-3.5">
                                            <p className="font-semibold text-charcoal">
                                                {item.ingredient}
                                            </p>
                                            <p className="text-xs text-charcoal/40">{item.sku}</p>
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {Number(item.quantity).toLocaleString()}
                                            {item.unit ? ` ${item.unit}` : ''}
                                        </td>
                                        <td className="px-5 py-3.5 text-charcoal/60">
                                            {formatPrice(item.unit_cost, 'Rs')}
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-semibold text-charcoal">
                                            {formatPrice(item.subtotal, 'Rs')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {purchase.notes && (
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                            <h3 className="text-sm font-semibold text-charcoal">Notes</h3>
                            <p className="mt-1 text-sm text-charcoal/60">{purchase.notes}</p>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <div className={`rounded-2xl border p-5 shadow-sm ${statusTone}`}>
                        <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Truck size={18} /> Supplier
                        </h3>
                        {purchase.supplier ? (
                            <div className="mt-2 text-sm text-charcoal/70">
                                <p className="font-semibold text-charcoal">
                                    {purchase.supplier.name}
                                </p>
                                {purchase.supplier.contact_person && (
                                    <p>{purchase.supplier.contact_person}</p>
                                )}
                                {purchase.supplier.phone && <p>{purchase.supplier.phone}</p>}
                                {purchase.supplier.email && <p>{purchase.supplier.email}</p>}
                                {purchase.supplier.address && (
                                    <p className="mt-1 text-xs text-charcoal/50">
                                        {purchase.supplier.address}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <p className="mt-2 text-sm text-charcoal/50">No supplier assigned</p>
                        )}
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h3 className="font-serif text-lg font-bold text-charcoal">Totals</h3>
                        <div className="mt-3 space-y-1.5 text-sm">
                            <div className="flex justify-between text-charcoal/60">
                                <span>Subtotal</span>
                                <span>{formatPrice(purchase.subtotal, 'Rs')}</span>
                            </div>
                            <div className="flex justify-between text-charcoal/60">
                                <span>Tax</span>
                                <span>{formatPrice(purchase.tax, 'Rs')}</span>
                            </div>
                            <div className="flex justify-between text-charcoal/60">
                                <span>Discount</span>
                                <span>- {formatPrice(purchase.discount, 'Rs')}</span>
                            </div>
                            <div className="flex justify-between border-t border-charcoal/10 pt-2 text-base font-bold text-charcoal">
                                <span>Total</span>
                                <span>{formatPrice(purchase.total, 'Rs')}</span>
                            </div>
                            <div className="flex justify-between text-charcoal/60">
                                <span>Paid</span>
                                <span>{formatPrice(purchase.paid_amount, 'Rs')}</span>
                            </div>
                            <div className="flex justify-between font-semibold text-charcoal">
                                <span>Balance</span>
                                <span>
                                    {formatPrice(
                                        Math.max(0, purchase.total - purchase.paid_amount),
                                        'Rs',
                                    )}
                                </span>
                            </div>
                        </div>
                    </div>

                    {purchase.status !== 'cancelled' && (
                        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                            <h3 className="font-serif text-lg font-bold text-charcoal">
                                Record Payment
                            </h3>
                            <form onSubmit={savePayment} className="mt-3 space-y-3">
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max={purchase.total}
                                    value={paymentForm.data.paid_amount}
                                    onChange={(event) =>
                                        paymentForm.setData('paid_amount', event.target.value)
                                    }
                                    className={inputClass}
                                />
                                {paymentForm.errors.paid_amount && (
                                    <p className="text-xs font-medium text-brand">
                                        {paymentForm.errors.paid_amount}
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={paymentForm.processing}
                                    className="flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-brand disabled:opacity-60"
                                >
                                    <Save size={15} /> Update Payment
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
