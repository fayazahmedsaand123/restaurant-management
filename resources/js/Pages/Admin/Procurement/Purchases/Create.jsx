import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { formatPrice } from '../../../../lib/utils';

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

export default function PurchaseCreate({ suppliers = [], ingredients = [], today }) {
    const form = useForm({
        supplier_id: '',
        purchase_date: today,
        tax: 0,
        discount: 0,
        notes: '',
        items: [{ ingredient_id: '', quantity: 1, unit_cost: 0 }],
    });

    const setItem = (index, key, value) => {
        const items = form.data.items.map((item, i) =>
            i === index ? { ...item, [key]: value } : item,
        );
        form.setData('items', items);
    };

    const onIngredientChange = (index, ingredientId) => {
        const ingredient = ingredients.find((item) => String(item.id) === String(ingredientId));
        const items = form.data.items.map((item, i) =>
            i === index
                ? {
                      ...item,
                      ingredient_id: ingredientId,
                      unit_cost:
                          item.unit_cost && Number(item.unit_cost) > 0
                              ? item.unit_cost
                              : (ingredient?.purchase_price ?? 0),
                  }
                : item,
        );
        form.setData('items', items);
    };

    const addRow = () => {
        form.setData('items', [
            ...form.data.items,
            { ingredient_id: '', quantity: 1, unit_cost: 0 },
        ]);
    };

    const removeRow = (index) => {
        if (form.data.items.length === 1) return;
        form.setData(
            'items',
            form.data.items.filter((_, i) => i !== index),
        );
    };

    const subtotal = form.data.items.reduce(
        (sum, item) => sum + Number(item.quantity || 0) * Number(item.unit_cost || 0),
        0,
    );
    const tax = Number(form.data.tax || 0);
    const discount = Number(form.data.discount || 0);
    const total = Math.max(0, subtotal + tax - discount);

    const submit = (event) => {
        event.preventDefault();
        form.post(route('admin.purchases.store'), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout title="New Purchase Order">
            <Head title="New Purchase Order" />

            <Link
                href={route('admin.purchases.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to purchase orders
            </Link>

            <form onSubmit={submit} className="mt-4 grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="font-serif text-lg font-bold text-charcoal">Order Details</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <Field label="Supplier" error={form.errors.supplier_id}>
                                <select
                                    value={form.data.supplier_id}
                                    onChange={(event) =>
                                        form.setData('supplier_id', event.target.value)
                                    }
                                    className={inputClass}
                                >
                                    <option value="">Select supplier</option>
                                    {suppliers.map((supplier) => (
                                        <option key={supplier.id} value={supplier.id}>
                                            {supplier.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                            <Field label="Purchase Date" error={form.errors.purchase_date}>
                                <input
                                    type="date"
                                    value={form.data.purchase_date}
                                    onChange={(event) =>
                                        form.setData('purchase_date', event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <h2 className="font-serif text-lg font-bold text-charcoal">
                                Line Items
                            </h2>
                            <button
                                type="button"
                                onClick={addRow}
                                className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal/70 transition hover:border-brand hover:text-brand"
                            >
                                <Plus size={13} /> Add Item
                            </button>
                        </div>

                        {form.errors.items && (
                            <p className="mt-2 text-xs font-medium text-brand">
                                {form.errors.items}
                            </p>
                        )}

                        <div className="mt-4 space-y-3">
                            {form.data.items.map((item, index) => {
                                const selected = ingredients.find(
                                    (ingredient) =>
                                        String(ingredient.id) === String(item.ingredient_id),
                                );
                                return (
                                    <div
                                        key={index}
                                        className="rounded-xl border border-charcoal/10 bg-cream/30 p-3"
                                    >
                                        <div className="grid gap-2 sm:grid-cols-12">
                                            <div className="sm:col-span-5">
                                                <select
                                                    value={item.ingredient_id}
                                                    onChange={(event) =>
                                                        onIngredientChange(
                                                            index,
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="">Select ingredient</option>
                                                    {ingredients.map((ingredient) => (
                                                        <option
                                                            key={ingredient.id}
                                                            value={ingredient.id}
                                                        >
                                                            {ingredient.name} ({ingredient.sku})
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="sm:col-span-3">
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        step="0.001"
                                                        min="0"
                                                        value={item.quantity}
                                                        onChange={(event) =>
                                                            setItem(
                                                                index,
                                                                'quantity',
                                                                event.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        placeholder="Qty"
                                                    />
                                                    {selected?.unit && (
                                                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-charcoal/40">
                                                            {selected.unit}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="sm:col-span-3">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={item.unit_cost}
                                                    onChange={(event) =>
                                                        setItem(
                                                            index,
                                                            'unit_cost',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Unit cost"
                                                />
                                            </div>
                                            <div className="flex items-center justify-end sm:col-span-1">
                                                <button
                                                    type="button"
                                                    onClick={() => removeRow(index)}
                                                    disabled={form.data.items.length === 1}
                                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-charcoal/15 text-charcoal/50 transition hover:border-brand hover:text-brand disabled:opacity-30"
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-center justify-between text-xs text-charcoal/50">
                                            <span>
                                                {form.errors[`items.${index}.ingredient_id`] || ''}
                                                {form.errors[`items.${index}.quantity`] || ''}
                                                {form.errors[`items.${index}.unit_cost`] || ''}
                                            </span>
                                            <span className="font-semibold text-charcoal/70">
                                                Line:{' '}
                                                {formatPrice(
                                                    Number(item.quantity || 0) *
                                                        Number(item.unit_cost || 0),
                                                    'Rs',
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <Field label="Notes" error={form.errors.notes}>
                            <textarea
                                rows={3}
                                value={form.data.notes}
                                onChange={(event) => form.setData('notes', event.target.value)}
                                className={inputClass}
                                placeholder="Delivery instructions, reference numbers..."
                            />
                        </Field>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="font-serif text-lg font-bold text-charcoal">Summary</h2>
                        <div className="mt-4 space-y-3">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                                <Field label="Tax" error={form.errors.tax}>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={form.data.tax}
                                        onChange={(event) =>
                                            form.setData('tax', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </Field>
                                <Field label="Discount" error={form.errors.discount}>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={form.data.discount}
                                        onChange={(event) =>
                                            form.setData('discount', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="space-y-1.5 border-t border-charcoal/10 pt-3 text-sm">
                                <div className="flex justify-between text-charcoal/60">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(subtotal, 'Rs')}</span>
                                </div>
                                <div className="flex justify-between text-charcoal/60">
                                    <span>Tax</span>
                                    <span>{formatPrice(tax, 'Rs')}</span>
                                </div>
                                <div className="flex justify-between text-charcoal/60">
                                    <span>Discount</span>
                                    <span>- {formatPrice(discount, 'Rs')}</span>
                                </div>
                                <div className="flex justify-between border-t border-charcoal/10 pt-2 text-base font-bold text-charcoal">
                                    <span>Total</span>
                                    <span>{formatPrice(total, 'Rs')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                        >
                            <Save size={16} />
                            {form.processing ? 'Creating...' : 'Create Purchase Order'}
                        </button>
                        <p className="mt-3 text-center text-xs text-charcoal/40">
                            Stock is only updated when the order is received.
                        </p>
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
