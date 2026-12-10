const orderStyles = {
    pending: 'bg-amber-100 text-amber-700',
    confirmed: 'bg-blue-100 text-blue-700',
    preparing: 'bg-indigo-100 text-indigo-700',
    ready: 'bg-cyan-100 text-cyan-700',
    served: 'bg-teal-100 text-teal-700',
    completed: 'bg-green-100 text-green-700',
    approved: 'bg-green-100 text-green-700',
    received: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    cancelled: 'bg-red-100 text-red-700',
};

const paymentStyles = {
    unpaid: 'bg-red-100 text-red-700',
    partial: 'bg-amber-100 text-amber-700',
    paid: 'bg-green-100 text-green-700',
    refunded: 'bg-slate-100 text-slate-600',
};

const stockStyles = {
    in: 'bg-green-100 text-green-700',
    out: 'bg-orange-100 text-orange-700',
    adjustment: 'bg-blue-100 text-blue-700',
    waste: 'bg-red-100 text-red-700',
};

const attendanceStyles = {
    present: 'bg-green-100 text-green-700',
    absent: 'bg-red-100 text-red-700',
    late: 'bg-amber-100 text-amber-700',
    half_day: 'bg-blue-100 text-blue-700',
    leave: 'bg-purple-100 text-purple-700',
};

const salaryStyles = {
    pending: 'bg-amber-100 text-amber-700',
    paid: 'bg-green-100 text-green-700',
};

const offerStyles = {
    active: 'bg-green-100 text-green-700',
    upcoming: 'bg-blue-100 text-blue-700',
    expired: 'bg-red-100 text-red-700',
    inactive: 'bg-charcoal/10 text-charcoal/60',
};

const stylesByType = {
    order: orderStyles,
    payment: paymentStyles,
    stock: stockStyles,
    attendance: attendanceStyles,
    salary: salaryStyles,
    offer: offerStyles,
};

export default function StatusBadge({ status, type = 'order' }) {
    const styles = stylesByType[type] || orderStyles;
    const label = (status || '').replace(/_/g, ' ');

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                styles[status] || 'bg-charcoal/10 text-charcoal/70'
            }`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {label}
        </span>
    );
}
