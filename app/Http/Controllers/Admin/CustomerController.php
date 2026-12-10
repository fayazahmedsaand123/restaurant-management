<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'search' => $request->string('search')->toString(),
            'status' => $request->string('status')->toString(),
            'sort' => $request->string('sort')->toString(),
        ];

        $customers = Customer::query()
            ->withCount(['orders', 'reservations', 'reviews'])
            ->withSum(['orders as total_spent' => fn ($query) => $query->where('status', '!=', Order::STATUS_CANCELLED)], 'grand_total')
            ->withMax('orders as last_order_at', 'order_date')
            ->when($filters['search'], fn ($query, $search) => $query
                ->where(fn ($q) => $q
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")))
            ->when($filters['status'] === 'active', fn ($query) => $query->where('is_active', true))
            ->when($filters['status'] === 'inactive', fn ($query) => $query->where('is_active', false))
            ->when($filters['sort'] === 'spend', fn ($query) => $query->orderByDesc('total_spent'))
            ->when($filters['sort'] === 'orders', fn ($query) => $query->orderByDesc('orders_count'))
            ->when(! in_array($filters['sort'], ['spend', 'orders'], true), fn ($query) => $query->latest())
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Customer $customer) => [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'address' => $customer->address,
                'is_active' => (bool) $customer->is_active,
                'orders_count' => $customer->orders_count,
                'reservations_count' => $customer->reservations_count,
                'reviews_count' => $customer->reviews_count,
                'total_spent' => (float) ($customer->total_spent ?? 0),
                'last_order_at' => $customer->last_order_at,
                'created_at' => $customer->created_at?->toDateString(),
            ]);

        return Inertia::render('Admin/Customers/Index', [
            'customers' => $customers,
            'filters' => $filters,
            'stats' => [
                'total' => Customer::query()->count(),
                'active' => Customer::query()->where('is_active', true)->count(),
                'new_this_month' => Customer::query()->where('created_at', '>=', now()->startOfMonth())->count(),
                'lifetime_value' => (float) Order::query()
                    ->where('status', '!=', Order::STATUS_CANCELLED)
                    ->whereNotNull('customer_id')
                    ->sum('grand_total'),
            ],
        ]);
    }

    public function show(Customer $customer): Response
    {
        $customer->loadCount(['orders', 'reservations', 'reviews']);

        $totalSpent = (float) $customer->orders()
            ->where('status', '!=', Order::STATUS_CANCELLED)
            ->sum('grand_total');

        $orders = $customer->orders()
            ->withCount('items')
            ->latest('order_date')
            ->take(20)
            ->get(['id', 'order_number', 'order_type', 'status', 'grand_total', 'payment_status', 'order_date']);

        $reservations = $customer->reservations()
            ->latest('reservation_date')
            ->take(10)
            ->get(['id', 'reservation_date', 'reservation_time', 'guests', 'status', 'table_id']);

        $reviews = $customer->reviews()
            ->latest()
            ->take(10)
            ->get(['id', 'rating', 'review', 'status', 'created_at']);

        return Inertia::render('Admin/Customers/Show', [
            'customer' => [
                'id' => $customer->id,
                'name' => $customer->name,
                'email' => $customer->email,
                'phone' => $customer->phone,
                'address' => $customer->address,
                'is_active' => (bool) $customer->is_active,
                'created_at' => $customer->created_at?->toDateString(),
            ],
            'stats' => [
                'orders' => $customer->orders_count,
                'total_spent' => $totalSpent,
                'avg_order' => $customer->orders_count > 0 ? round($totalSpent / $customer->orders_count, 2) : 0,
                'reservations' => $customer->reservations_count,
                'reviews' => $customer->reviews_count,
            ],
            'orders' => $orders->map(fn (Order $order) => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'order_type' => $order->order_type,
                'status' => $order->status,
                'grand_total' => (float) $order->grand_total,
                'payment_status' => $order->payment_status,
                'items_count' => $order->items_count,
                'order_date' => $order->order_date?->toDateTimeString(),
            ]),
            'reservations' => $reservations->map(fn ($reservation) => [
                'id' => $reservation->id,
                'reservation_date' => $reservation->reservation_date?->toDateString(),
                'reservation_time' => $reservation->reservation_time,
                'guests' => $reservation->guests,
                'status' => $reservation->status,
            ]),
            'reviews' => $reviews->map(fn ($review) => [
                'id' => $review->id,
                'rating' => $review->rating,
                'review' => $review->review,
                'status' => $review->status,
                'created_at' => $review->created_at?->toDateString(),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);

        Customer::query()->create($data);

        return back()->with('success', 'Customer created successfully.');
    }

    public function update(Request $request, Customer $customer): RedirectResponse
    {
        $data = $this->validated($request, $customer);
        $data['is_active'] = filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN);

        $customer->update($data);

        return back()->with('success', 'Customer updated successfully.');
    }

    public function destroy(Customer $customer): RedirectResponse
    {
        $customer->delete();

        return redirect()->route('admin.customers.index')
            ->with('success', 'Customer deleted successfully.');
    }

    private function validated(Request $request, ?Customer $customer = null): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255', Rule::unique('customers', 'email')->ignore($customer?->id)],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ]);
    }
}
