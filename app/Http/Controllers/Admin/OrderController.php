<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BusinessSetting;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public const STATUS_OPTIONS = [
        ['value' => 'pending', 'label' => 'Pending'],
        ['value' => 'confirmed', 'label' => 'Confirmed'],
        ['value' => 'preparing', 'label' => 'Preparing'],
        ['value' => 'ready', 'label' => 'Ready'],
        ['value' => 'served', 'label' => 'Served'],
        ['value' => 'completed', 'label' => 'Completed'],
        ['value' => 'cancelled', 'label' => 'Cancelled'],
    ];

    public const TYPE_OPTIONS = [
        ['value' => 'dine_in', 'label' => 'Dine In'],
        ['value' => 'takeaway', 'label' => 'Takeaway'],
        ['value' => 'delivery', 'label' => 'Delivery'],
    ];

    public const PAYMENT_OPTIONS = [
        ['value' => 'unpaid', 'label' => 'Unpaid'],
        ['value' => 'partial', 'label' => 'Partial'],
        ['value' => 'paid', 'label' => 'Paid'],
        ['value' => 'refunded', 'label' => 'Refunded'],
    ];

    public function index(Request $request): Response
    {
        $filters = [
            'status' => (string) $request->query('status', ''),
            'type' => (string) $request->query('type', ''),
            'search' => trim((string) $request->query('search', '')),
        ];

        $orders = Order::query()
            ->with('customer:id,name,phone')
            ->withCount('items')
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->when($filters['type'] !== '', fn ($query) => $query->where('order_type', $filters['type']))
            ->when($filters['search'] !== '', function ($query) use ($filters) {
                $search = $filters['search'];
                $query->where(function ($query) use ($search) {
                    $query->where('order_number', 'like', "%{$search}%")
                        ->orWhereHas('customer', function ($customer) use ($search) {
                            $customer->where('name', 'like', "%{$search}%")
                                ->orWhere('phone', 'like', "%{$search}%");
                        });
                });
            })
            ->latest('order_date')
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Admin/Orders/Index', [
            'orders' => $orders,
            'filters' => $filters,
            'statuses' => self::STATUS_OPTIONS,
            'types' => self::TYPE_OPTIONS,
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }

    public function show(Order $order): Response
    {
        $order->load([
            'items.menuItem:id,name,slug',
            'customer',
            'payments',
        ]);

        return Inertia::render('Admin/Orders/Show', [
            'order' => $order,
            'statuses' => self::STATUS_OPTIONS,
            'paymentStatuses' => self::PAYMENT_OPTIONS,
            'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
        ]);
    }

    public function updateStatus(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(array_column(self::STATUS_OPTIONS, 'value'))],
        ]);

        $order->update(['status' => $data['status']]);

        return back()->with('success', "Order {$order->order_number} marked as {$data['status']}.");
    }

    public function updatePayment(Request $request, Order $order): RedirectResponse
    {
        $data = $request->validate([
            'payment_status' => ['required', Rule::in(array_column(self::PAYMENT_OPTIONS, 'value'))],
        ]);

        DB::transaction(function () use ($order, $data) {
            $order->update(['payment_status' => $data['payment_status']]);

            if ($data['payment_status'] === Order::PAYMENT_PAID) {
                $order->payments()->where('status', 'pending')->update(['status' => 'completed']);
            }
        });

        return back()->with('success', "Payment for {$order->order_number} updated.");
    }
}
