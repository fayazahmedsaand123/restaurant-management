<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Ingredient;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $today = now()->toDateString();

        $stats = [
            'today_orders' => Order::query()->whereDate('order_date', $today)->count(),
            'today_revenue' => (float) Order::query()
                ->whereDate('order_date', $today)
                ->where('status', '!=', Order::STATUS_CANCELLED)
                ->sum('grand_total'),
            'pending_orders' => Order::query()
                ->whereIn('status', ['pending', 'confirmed', 'preparing', 'ready'])
                ->count(),
            'total_customers' => Customer::query()->count(),
            'menu_items' => MenuItem::query()->count(),
            'low_stock' => Ingredient::query()->lowStock()->count(),
            'total_revenue' => (float) Order::query()
                ->where('status', '!=', Order::STATUS_CANCELLED)
                ->sum('grand_total'),
            'completed_orders' => Order::query()->where('status', Order::STATUS_COMPLETED)->count(),
        ];

        $recentOrders = Order::query()
            ->with('customer:id,name')
            ->withCount('items')
            ->latest('order_date')
            ->take(6)
            ->get(['id', 'order_number', 'customer_id', 'order_type', 'status', 'grand_total', 'order_date']);

        $topItems = OrderItem::query()
            ->selectRaw('item_name, SUM(quantity) as total_qty, SUM(subtotal) as total_revenue')
            ->groupBy('item_name')
            ->orderByDesc('total_qty')
            ->take(5)
            ->get();

        $statusBreakdown = Order::query()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $salesRows = Order::query()
            ->where('order_date', '>=', now()->subDays(6)->startOfDay())
            ->where('status', '!=', Order::STATUS_CANCELLED)
            ->selectRaw('DATE(order_date) as day, COUNT(*) as orders, SUM(grand_total) as revenue')
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        $salesChart = collect(range(6, 0))->map(function (int $offset) use ($salesRows) {
            $date = now()->subDays($offset);
            $row = $salesRows->get($date->toDateString());

            return [
                'date' => $date->format('D'),
                'orders' => (int) ($row->orders ?? 0),
                'revenue' => (float) ($row->revenue ?? 0),
            ];
        })->values();

        return Inertia::render('Dashboard/Index', [
            'user' => $request->user()->load('roles'),
            'stats' => $stats,
            'recentOrders' => $recentOrders,
            'topItems' => $topItems,
            'statusBreakdown' => $statusBreakdown,
            'salesChart' => $salesChart,
        ]);
    }
}
