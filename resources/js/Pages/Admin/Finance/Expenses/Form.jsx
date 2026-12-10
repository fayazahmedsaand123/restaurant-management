import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    FileText,
    ImagePlus,
    Paperclip,
    Save,
    Trash2,
    Wallet,
} from 'lucide-react';
import AuthenticatedLayout from '../../../../Layouts/AuthenticatedLayout';
import { asset } from '../../../../lib/utils';

const inputClass =
    'w-full rounded-xl border border-charcoal/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20';

const methodLabels = {
    cash: 'Cash',
    card: 'Card / Credit',
    bank_transfer: 'Bank Transfer',
    online: 'Online Payment',
    cheque: 'Cheque',
};

function Field({ label, error, children }) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-charcoal/70">{label}</label>
            {children}
            {error && <p className="mt-1 text-xs font-medium text-brand">{error}</p>}
        </div>
    );
}

export default function ExpenseForm({ expense, categories = [], paymentMethods = [], today }) {
    const isEdit = Boolean(expense);
    const existing = expense?.attachment;

    const [preview, setPreview] = useState(existing ? asset(existing) : null);
    const [previewIsImage, setPreviewIsImage] = useState(
        existing ? /\.(jpe?g|png|webp)$/i.test(existing) : false,
    );

    const form = useForm({
        expense_category_id: expense?.expense_category_id ?? '',
        title: expense?.title ?? '',
        amount: expense?.amount ?? '',
        payment_method: expense?.payment_method ?? 'cash',
        expense_date: expense?.expense_date ?? today,
        description: expense?.description ?? '',
        attachment: null,
    });

    const onFileChange = (event) => {
        const file = event.target.files?.[0] ?? null;
        form.setData('attachment', file);

        if (file) {
            const isImage = file.type.startsWith('image/');
            setPreviewIsImage(isImage);
            setPreview(isImage ? URL.createObjectURL(file) : null);
        } else {
            setPreview(existing ? asset(existing) : null);
            setPreviewIsImage(existing ? /\.(jpe?g|png|webp)$/i.test(existing) : false);
        }
    };

    const submit = (event) => {
        event.preventDefault();
        const options = { forceFormData: true, preserveScroll: true };

        if (isEdit) {
            form.post(route('admin.expenses.update', expense.id), options);
        } else {
            form.post(route('admin.expenses.store'), options);
        }
    };

    const destroy = () => {
        if (!isEdit || !confirm(`Delete "${expense.title}"?`)) return;
        router.delete(route('admin.expenses.destroy', expense.id));
    };

    return (
        <AuthenticatedLayout title={isEdit ? 'Edit Expense' : 'Record Expense'}>
            <Head title={isEdit ? 'Edit Expense' : 'Record Expense'} />

            <Link
                href={route('admin.expenses.index')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal/60 transition hover:text-brand"
            >
                <ArrowLeft size={15} /> Back to expenses
            </Link>

            <form onSubmit={submit} className="mt-4 grid gap-5 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Wallet size={18} className="text-brand" /> Expense Details
                        </h2>
                        <div className="mt-4 space-y-4">
                            <Field label="Title" error={form.errors.title}>
                                <input
                                    type="text"
                                    value={form.data.title}
                                    onChange={(event) => form.setData('title', event.target.value)}
                                    className={inputClass}
                                    placeholder="e.g. Electricity bill"
                                />
                            </Field>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Category" error={form.errors.expense_category_id}>
                                    <select
                                        value={form.data.expense_category_id}
                                        onChange={(event) =>
                                            form.setData('expense_category_id', event.target.value)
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
                                <Field label="Amount" error={form.errors.amount}>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={form.data.amount}
                                        onChange={(event) =>
                                            form.setData('amount', event.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="0.00"
                                    />
                                </Field>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Payment Method" error={form.errors.payment_method}>
                                    <select
                                        value={form.data.payment_method}
                                        onChange={(event) =>
                                            form.setData('payment_method', event.target.value)
                                        }
                                        className={inputClass}
                                    >
                                        {paymentMethods.map((method) => (
                                            <option key={method} value={method}>
                                                {methodLabels[method] || method}
                                            </option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Date" error={form.errors.expense_date}>
                                    <input
                                        type="date"
                                        value={form.data.expense_date}
                                        onChange={(event) =>
                                            form.setData('expense_date', event.target.value)
                                        }
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <Field label="Description" error={form.errors.description}>
                                <textarea
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData('description', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Notes about this expense..."
                                />
                            </Field>
                        </div>
                    </div>
                </div>

                <div className="space-y-5">
                    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
                        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
                            <Paperclip size={18} className="text-brand" /> Receipt
                        </h2>
                        <div className="mt-4 flex h-40 items-center justify-center overflow-hidden rounded-xl border border-dashed border-charcoal/20 bg-cream/50">
                            {preview && previewIsImage ? (
                                <img
                                    src={preview}
                                    alt="Receipt preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="flex flex-col items-center gap-2 px-4 text-center text-charcoal/40">
                                    {existing && !previewIsImage ? (
                                        <>
                                            <FileText size={26} />
                                            <a
                                                href={asset(existing)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs font-semibold text-brand hover:underline"
                                            >
                                                View current receipt
                                            </a>
                                        </>
                                    ) : (
                                        <>
                                            <ImagePlus size={26} />
                                            <span className="text-xs">
                                                JPG, PNG or PDF · max 5MB
                                            </span>
                                        </>
                                    )}
                                </span>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={onFileChange}
                            className="mt-3 block w-full text-sm text-charcoal/60 file:mr-3 file:rounded-full file:border-0 file:bg-charcoal file:px-4 file:py-2 file:text-xs file:font-semibold file:text-cream hover:file:bg-brand"
                        />
                        {form.errors.attachment && (
                            <p className="mt-1 text-xs font-medium text-brand">
                                {form.errors.attachment}
                            </p>
                        )}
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
                                  : 'Record Expense'}
                        </button>

                        {isEdit && (
                            <button
                                type="button"
                                onClick={destroy}
                                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-charcoal/15 px-5 py-3 text-sm font-semibold text-charcoal/60 transition hover:border-brand hover:text-brand"
                            >
                                <Trash2 size={15} /> Delete Expense
                            </button>
                        )}
                    </div>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
