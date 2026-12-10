{{ $restaurantName }} - Family & Friends Order

{{ $groupOrder->host_name }} invited you to order together.

@if ($personalMessage)
{{ $personalMessage }}

@endif
{{ $groupOrder->host_name }} is putting together a shared order. Open the link below to add your favourite dishes.
You can add items as many times as you like, and the host will place the final order.

{{ $groupOrder->items->count() }} item{{ $groupOrder->items->count() === 1 ? '' : 's' }} added so far.

Join the family order:
{{ $inviteUrl }}

{{ $restaurantName }} - Shared online ordering
