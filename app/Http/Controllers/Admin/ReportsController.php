<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReportsController extends Controller
{
    private const ORDER_TYPES = [
        'dine_in' => 'Dine In',
        'takeaway' => 'Takeaway',
        'delivery' => 'Delivery',
    ];

    private const PAYMENT_METHODS = [
        'cash' => 'Cash',
        'card' => 'Card',
        'bank_transfer' => 'Bank Transfer',
        'jazzcash' => 'JazzCash',
        'easypaisa' => 'Easypaisa',
    ];

    public function index(Request $request): Response
    {
        $to = $this->parseDate($request->input('to'), now());
        $from = $this->parseDate($request->input('from'), $to->copy()->subDays(29));

        if ($from->greaterThan($to)) {
            [$from, $to] = [$to, $from];
        }

        if ($from->diffInDays($to) > 366) {
            $from = $to->copy()->subDays(366);
        }

        $fromDate = $from->toDateString();
        $toDate = $to->toDateString();

        $ordersQuery = Order::query()
            ->whereDate('order_date', '>=', $fromDate)
            ->whereDate('order_date', '<=', $toDate)
            ->where('status', '!=', Order::STATUS_CANCELLED);

        $revenue = (float) (clone $ordersQuery)->sum('grand_total');
        $ordersCount = (clone $ordersQuery)->count();
        $paidRevenue = (float) (clone $ordersQuery)
            ->where('payment_status', Order::PAYMENT_PAID)
            ->sum('grand_total');

        $expenses = (float) Expense::query()
            ->whereDate('expense_date', '>=', $fromDate)
            ->whereDate('expense_date', '<=', $toDate)
            ->sum('amount');

        $dailySales = (clone $ordersQuery)
            ->selectRaw('DATE(order_date) as day, COUNT(*) as orders, SUM(grand_total) as revenue')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        $dailyExpenses = Expense::query()
            ->whereDate('expense_date', '>=', $fromDate)
            ->whereDate('expense_date', '<=', $toDate)
            ->selectRaw('DATE(expense_date) as day, SUM(amount) as amount')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        $salesChart = collect();
        $cursor = $from->copy();
        while ($cursor->lessThanOrEqualTo($to)) {
            $key = $cursor->toDateString();
            $sales = $dailySales->get($key);
            $expense = $dailyExpenses->get($key);
            $salesChart->push([
                'date' => $cursor->format('M j'),
                'revenue' => (float) ($sales->revenue ?? 0),
                'expenses' => (float) ($expense->amount ?? 0),
            ]);
            $cursor->addDay();
        }

        $bestDay = $salesChart->sortByDesc('revenue')->first();

        $topItems = OrderItem::query()
            ->whereHas('order', fn ($query) => $query
                ->whereDate('order_date', '>=', $fromDate)
                ->whereDate('order_date', '<=', $toDate)
                ->where('status', '!=', Order::STATUS_CANCELLED))
            ->selectRaw('item_name, SUM(quantity) as quantity, SUM(subtotal) as revenue')
            ->groupBy('item_name')
            ->orderByDesc('quantity')
            ->take(8)
            ->get()
            ->map(fn ($row) => [
                'name' => $row->item_name,
                'quantity' => (int) $row->quantity,
                'revenue' => (float) $row->revenue,
            ]);

        $orderTypes = (clone $ordersQuery)
            ->selectRaw('order_type, COUNT(*) as total, SUM(grand_total) as revenue')
            ->groupBy('order_type')
            ->get()
            ->map(fn ($row) => [
                'type' => $row->order_type,
                'label' => self::ORDER_TYPES[$row->order_type] ?? ucfirst($row->order_type),
                'count' => (int) $row->total,
                'revenue' => (float) $row->revenue,
                'percentage' => $ordersCount > 0 ? round(($row->total / $ordersCount) * 100, 1) : 0,
            ])
            ->sortByDesc('count')
            ->values();

        $paymentStatuses = (clone $ordersQuery)
            ->selectRaw('payment_status, COUNT(*) as total, SUM(grand_total) as revenue')
            ->groupBy('payment_status')
            ->get()
            ->map(fn ($row) => [
                'status' => $row->payment_status,
                'count' => (int) $row->total,
                'revenue' => (float) $row->revenue,
            ]);

        $categoryPerformance = OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->leftJoin('menu_items', 'menu_items.id', '=', 'order_items.menu_item_id')
            ->leftJoin('categories', 'categories.id', '=', 'menu_items.category_id')
            ->whereNull('orders.deleted_at')
            ->whereDate('orders.order_date', '>=', $fromDate)
            ->whereDate('orders.order_date', '<=', $toDate)
            ->where('orders.status', '!=', Order::STATUS_CANCELLED)
            ->selectRaw('COALESCE(categories.name, "Uncategorised") as name, SUM(order_items.quantity) as quantity, SUM(order_items.subtotal) as revenue')
            ->groupBy('name')
            ->orderByDesc('revenue')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->name,
                'quantity' => (int) $row->quantity,
                'revenue' => (float) $row->revenue,
            ]);

        $expenseBreakdown = Expense::query()
            ->leftJoin('expense_categories', 'expense_categories.id', '=', 'expenses.expense_category_id')
            ->whereDate('expense_date', '>=', $fromDate)
            ->whereDate('expense_date', '<=', $toDate)
            ->selectRaw('COALESCE(expense_categories.name, "Uncategorised") as name, COUNT(*) as count, SUM(expenses.amount) as amount')
            ->groupBy('name')
            ->orderByDesc('amount')
            ->get()
            ->map(fn ($row) => [
                'name' => $row->name,
                'count' => (int) $row->count,
                'amount' => (float) $row->amount,
            ]);

        $paymentMethods = Payment::query()
            ->whereDate('payment_date', '>=', $fromDate)
            ->whereDate('payment_date', '<=', $toDate)
            ->where('status', Payment::STATUS_COMPLETED)
            ->selectRaw('payment_method, COUNT(*) as count, SUM(amount) as amount')
            ->groupBy('payment_method')
            ->orderByDesc('amount')
            ->get()
            ->map(fn ($row) => [
                'method' => $row->payment_method,
                'label' => self::PAYMENT_METHODS[$row->payment_method] ?? ucfirst($row->payment_method),
                'count' => (int) $row->count,
                'amount' => (float) $row->amount,
            ]);

        return Inertia::render('Admin/Reports/Index', [
            'filters' => ['from' => $fromDate, 'to' => $toDate],
            'stats' => [
                'revenue' => $revenue,
                'expenses' => $expenses,
                'profit' => $revenue - $expenses,
                'margin' => $revenue > 0 ? round((($revenue - $expenses) / $revenue) * 100, 1) : 0,
                'orders' => $ordersCount,
                'avg_order' => $ordersCount > 0 ? round($revenue / $ordersCount, 2) : 0,
                'paid_revenue' => $paidRevenue,
                'outstanding' => max(0, $revenue - $paidRevenue),
                'best_day' => $bestDay['date'] ?? null,
                'best_day_revenue' => $bestDay['revenue'] ?? 0,
            ],
            'salesChart' => $salesChart->values(),
            'topItems' => $topItems,
            'orderTypes' => $orderTypes,
            'paymentStatuses' => $paymentStatuses,
            'categoryPerformance' => $categoryPerformance,
            'expenseBreakdown' => $expenseBreakdown,
            'paymentMethods' => $paymentMethods,
        ]);
    }

    private function parseDate(mixed $value, Carbon $fallback): Carbon
    {
        if (is_string($value) && $value !== '') {
            try {
                return Carbon::parse($value)->startOfDay();
            } catch (\Exception) {
                // fall through to fallback
            }
        }

        return $fallback->copy()->startOfDay();
    }
}
