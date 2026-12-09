import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Boxes,
    Package,
    Save,
    Trash2,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

function Field({ label, error, hint, children }) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal/70">{label}</label>
            {children}
            {hint && !error && <p className="mt-1 text-xs text-charcoal/40">{hint}</p>}
            {error && <p className="mt-1 text-xs font-medium text-brand">{error}</p>}
        </div>
    );
}

export default function IngredientForm({ ingredient, options = {} }) {
    const isEdit = Boolean(ingredient);
    const { categories = [], units = [], suppliers = [] } = options;

    const form = useForm({
        name: ingredient?.name ?? '',
        sku: ingredient?.sku ?? '',
        ingredient_category_id: ingredient?.ingredient_category_id ?? '',
        unit_id: ingredient?.unit_id ?? '',
        supplier_id: ingredient?.supplier_id ?? '',
        current_quantity: ingredient?.current_quantity ?? 0,
        minimum_stock: ingredient?.minimum_stock ?? 0,
        purchase_price: ingredient?.purchase_price ?? 0,
        expiry_date: ingredient?.expiry_date ?? '',
        is_active: ingredient?.is_active ?? true,
    });

    const submit = (event) => {
        event.preventDefault();
        const options = { preserveScroll: true };

        if (isEdit) {
            form.post(route('admin.inventory.ingredients.update', ingredient.id), options);
        } else {
            form.post(route('admin.inventory.ingredients.store'), options);
        }
    };

    const destroy = () => {
        if (!isEdit || !confirm(`Delete "${ingredient.name}"?`)) return;
        router.delete(route('admin.inventory.ingredients.destroy', ingredient.id));
    };

    return (
        <AuthenticatedLayout title={isEdit ? 'Edit Ingredient' : 'New Ingredient'}>
            <Head title={isEdit ? 'Edit Ingredient' : 'New Ingredient'} />

            <Link
                href={route('admin.inventory.ingredients.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to ingredients
            </Link>

            <form onSubmit={submit} className="mt-4 grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Package size={18} className="text-brand" /> Basic Information
                        </h2>
                        <div className="mt-4 space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Ingredient Name" error={form.errors.name}>
                                    <input
                                        type="text"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData('name', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="e.g. Roma Tomatoes"
                                    />
                                </Field>
                                <Field label="SKU" error={form.errors.sku}>
                                    <input
                                        type="text"
                                        value={form.data.sku}
                                        onChange={(event) => form.setData('sku', event.target.value)}
                                        className={inputClass}
                                        placeholder="e.g. ING-TOM-01"
                                    />
                                </Field>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <Field label="Category" error={form.errors.ingredient_category_id}>
                                    <select
                                        value={form.data.ingredient_category_id}
                                        onChange={(event) =>
                                            form.setData(
                                                'ingredient_category_id',
                                                event.target.value,
                                            )
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">Uncategorised</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Unit" error={form.errors.unit_id}>
                                    <select
                                        value={form.data.unit_id}
                                        onChange={(event) =>
                                            form.setData('unit_id', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">No unit</option>
                                        {units.map((unit) => (
                                            <option key={unit.id} value={unit.id}>
                                                {unit.name} ({unit.abbreviation})
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Supplier" error={form.errors.supplier_id}>
                                    <select
                                        value={form.data.supplier_id}
                                        onChange={(event) =>
                                            form.setData('supplier_id', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        <option value="">No supplier</option>
                                        {suppliers.map((supplier) => (
                                            <option key={supplier.id} value={supplier.id}>
                                                {supplier.name}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Boxes size={18} className="text-brand" /> Stock & Pricing
                        </h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            {isEdit ? (
                                <Field
                                    label="Current Quantity"
                                    hint="Use Record Stock Movement to change the quantity."
                                >
                                    <input
                                        type="text"
                                        value={`${Number(ingredient.current_quantity).toLocaleString()} ${
                                            units.find((u) => u.id === ingredient.unit_id)
                                                ?.abbreviation || ''
                                        }`}
                                        readOnly
                                        className={`${inputClass} bg-cream/60 text-charcoal/60`}
                                    />
                                </Field>
                            ) : (
                                <Field
                                    label="Opening Quantity"
                                    error={form.errors.current_quantity}
                                    hint="Recorded as the opening stock movement."
                                >
                                    <input
                                        type="number"
                                        step="0.001"
                                        min="0"
                                        value={form.data.current_quantity}
                                        onChange={(event) =>
                                            form.setData('current_quantity', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </Field>
                            )}
                            <Field
                                label="Minimum Stock"
                                error={form.errors.minimum_stock}
                                hint="Alerts when stock drops to this level."
                            >
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0"
                                    value={form.data.minimum_stock}
                                    onChange={(event) =>
                                        form.setData('minimum_stock', event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Purchase Price" error={form.errors.purchase_price}>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={form.data.purchase_price}
                                    onChange={(event) =>
                                        form.setData('purchase_price', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="0.00"
                                />
                            </Field>
                            <Field label="Expiry Date" error={form.errors.expiry_date}>
                                <input
                                    type="date"
                                    value={form.data.expiry_date}
                                    onChange={(event) =>
                                        form.setData('expiry_date', event.target.value)
                                    }
                                    className={inputClass}
                                />
                            </Field>
                        </div>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="font-serif text-lg font-bold text-charcoal">Status</h2>
                        <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-charcoal/15 px-3.5 py-3 transition hover:border-brand/40">
                            <input
                                type="checkbox"
                                checked={form.data.is_active}
                                onChange={(event) =>
                                    form.setData('is_active', event.target.checked)
                                }
                                className="mt-0.5 h-4 w-4 accent-brand"
                            />
                            <span>
                                <span className="block text-sm font-medium text-charcoal">
                                    Active
                                </span>
                                <span className="block text-xs text-charcoal/50">
                                    Available for recipes and stock tracking
                                </span>
                            </span>
                        </label>
                    </div>

                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-cream transition hover:bg-brand-dark disabled:opacity-60"
                        >
                            <Save size={16} />
                            {form.processing
                                ? 'Saving...'
                                : isEdit
                                  ? 'Save Changes'
                                  : 'Create Ingredient'}
                        </button>

                        {isEdit && (
                            <button
                                type="button"
                                onClick={destroy}
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-5 py-3 text-sm font-semibold text-charcoal/60 transition hover:border-brand hover:text-brand"
                            >
                                <Trash2 size={15} /> Delete Ingredient
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
