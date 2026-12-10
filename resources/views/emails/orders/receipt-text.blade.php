{{ $restaurantName }} - Order Receipt

@if ($personalMessage)
{{ $personalMessage }}

@endif
Hello {{ $order->customer?->name ?: 'there' }},

Here is a copy of the order placed with {{ $restaurantName }}.

Order: {{ $order->order_number }}
Placed: {{ $order->order_date->format('M j, Y g:i A') }}
Order type: {{ ucfirst(str_replace('_', ' ', $order->order_type)) }}
Status: {{ ucfirst($order->status) }}
Payment: {{ ucfirst($order->payment_status) }}

Items:
@foreach ($order->items as $item)
- {{ $item->item_name }} x {{ $item->quantity }} - {{ $currencySymbol }} {{ number_format((float) $item->subtotal, 2) }}
@endforeach

Subtotal: {{ $currencySymbol }} {{ number_format((float) $order->subtotal, 2) }}
Tax: {{ $currencySymbol }} {{ number_format((float) $order->tax, 2) }}
Delivery: {{ $currencySymbol }} {{ number_format((float) $order->delivery_charge, 2) }}
Total: {{ $currencySymbol }} {{ number_format((float) $order->grand_total, 2) }}

View your order online:
{{ route('order.show', $order->order_number) }}

{{ $restaurantName }} - This receipt was shared from our online ordering system.
