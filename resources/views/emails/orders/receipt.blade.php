<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Order {{ $order->order_number }}</title>
</head>
<body style="margin:0;padding:0;background:#faf7f0;font-family:Arial,Helvetica,sans-serif;color:#202020;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7f0;padding:28px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #ece5d8;border-radius:16px;overflow:hidden;">
                    <tr>
                        <td style="background:#202020;padding:26px 30px;">
                            <p style="margin:0 0 6px;color:#c9a45c;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Order receipt</p>
                            <h1 style="margin:0;color:#faf7f0;font-family:Georgia,serif;font-size:26px;">{{ $restaurantName }}</h1>
                            <p style="margin:10px 0 0;color:#faf7f0;opacity:.7;font-size:14px;">Order {{ $order->order_number }}</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px 30px;">
                            @if ($personalMessage)
                                <div style="margin-bottom:22px;padding:16px 18px;background:#faf7f0;border-left:4px solid #b83a32;border-radius:8px;font-size:14px;line-height:1.6;">
                                    {{ $personalMessage }}
                                </div>
                            @endif

                            <p style="margin:0 0 4px;font-size:14px;color:#6b6b6b;">Hello {{ $order->customer?->name ?: 'there' }},</p>
                            <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#444;">
                                Here is a copy of the order placed with {{ $restaurantName }}. We look forward to serving you.
                            </p>

                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                                <tr>
                                    <td style="padding:10px 0;border-bottom:1px solid #f0ebe1;color:#6b6b6b;">Placed</td>
                                    <td align="right" style="padding:10px 0;border-bottom:1px solid #f0ebe1;font-weight:bold;">{{ $order->order_date->format('M j, Y g:i A') }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px 0;border-bottom:1px solid #f0ebe1;color:#6b6b6b;">Order type</td>
                                    <td align="right" style="padding:10px 0;border-bottom:1px solid #f0ebe1;font-weight:bold;text-transform:capitalize;">{{ str_replace('_', ' ', $order->order_type) }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px 0;border-bottom:1px solid #f0ebe1;color:#6b6b6b;">Status</td>
                                    <td align="right" style="padding:10px 0;border-bottom:1px solid #f0ebe1;font-weight:bold;text-transform:capitalize;">{{ $order->status }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px 0;color:#6b6b6b;">Payment</td>
                                    <td align="right" style="padding:10px 0;font-weight:bold;text-transform:capitalize;">{{ $order->payment_status }}</td>
                                </tr>
                            </table>

                            <h2 style="margin:24px 0 10px;font-family:Georgia,serif;font-size:18px;">Items</h2>
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
                                @foreach ($order->items as $item)
                                    <tr>
                                        <td style="padding:9px 0;border-bottom:1px solid #f0ebe1;">
                                            <span style="font-weight:bold;">{{ $item->item_name }}</span>
                                            <span style="color:#8a8a8a;"> × {{ $item->quantity }}</span>
                                        </td>
                                        <td align="right" style="padding:9px 0;border-bottom:1px solid #f0ebe1;white-space:nowrap;">
                                            {{ $currencySymbol }} {{ number_format((float) $item->subtotal, 2) }}
                                        </td>
                                    </tr>
                                @endforeach
                            </table>

                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;font-size:14px;">
                                <tr>
                                    <td style="padding:4px 0;color:#6b6b6b;">Subtotal</td>
                                    <td align="right" style="padding:4px 0;">{{ $currencySymbol }} {{ number_format((float) $order->subtotal, 2) }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:4px 0;color:#6b6b6b;">Tax</td>
                                    <td align="right" style="padding:4px 0;">{{ $currencySymbol }} {{ number_format((float) $order->tax, 2) }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:4px 0;color:#6b6b6b;">Delivery</td>
                                    <td align="right" style="padding:4px 0;">{{ $currencySymbol }} {{ number_format((float) $order->delivery_charge, 2) }}</td>
                                </tr>
                                <tr>
                                    <td style="padding:12px 0 0;border-top:1px solid #e6dfd2;font-size:16px;font-weight:bold;">Total</td>
                                    <td align="right" style="padding:12px 0 0;border-top:1px solid #e6dfd2;font-size:18px;font-weight:bold;color:#b83a32;">{{ $currencySymbol }} {{ number_format((float) $order->grand_total, 2) }}</td>
                                </tr>
                            </table>

                            <p style="margin:26px 0 0;">
                                <a href="{{ route('order.show', $order->order_number) }}" style="display:inline-block;background:#b83a32;color:#faf7f0;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 22px;border-radius:999px;">View Order Online</a>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 30px;background:#faf7f0;color:#8a8a8a;font-size:12px;text-align:center;">
                            {{ $restaurantName }} · This receipt was shared from our online ordering system.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
