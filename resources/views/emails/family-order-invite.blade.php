<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>You're invited to order together</title>
</head>
<body style="margin:0;padding:0;background:#faf7f0;font-family:Arial,Helvetica,sans-serif;color:#202020;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7f0;padding:28px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #ece5d8;border-radius:16px;overflow:hidden;">
                    <tr>
                        <td style="background:#202020;padding:26px 30px;">
                            <p style="margin:0 0 6px;color:#c9a45c;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Family &amp; friends order</p>
                            <h1 style="margin:0;color:#faf7f0;font-family:Georgia,serif;font-size:26px;">{{ $restaurantName }}</h1>
                            <p style="margin:10px 0 0;color:#faf7f0;opacity:.7;font-size:14px;">{{ $groupOrder->host_name }} invited you to order together.</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:28px 30px;">
                            @if ($personalMessage)
                                <div style="margin-bottom:22px;padding:16px 18px;background:#faf7f0;border-left:4px solid #b83a32;border-radius:8px;font-size:14px;line-height:1.6;">
                                    {{ $personalMessage }}
                                </div>
                            @endif

                            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#444;">
                                {{ $groupOrder->host_name }} is putting together a shared order. Open the link below to add your favourite dishes.
                                You can add items as many times as you like, and the host will place the final order.
                            </p>

                            <p style="margin:0 0 22px;font-size:14px;color:#6b6b6b;">
                                {{ $groupOrder->items->count() }} item{{ $groupOrder->items->count() === 1 ? '' : 's' }} added so far.
                            </p>

                            <p style="margin:0;">
                                <a href="{{ $inviteUrl }}" style="display:inline-block;background:#b83a32;color:#faf7f0;text-decoration:none;font-size:14px;font-weight:bold;padding:13px 24px;border-radius:999px;">Join the Family Order</a>
                            </p>

                            <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#9a9a9a;">
                                If the button does not work, copy this link into your browser:<br>
                                <span style="color:#b83a32;word-break:break-all;">{{ $inviteUrl }}</span>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:18px 30px;background:#faf7f0;color:#8a8a8a;font-size:12px;text-align:center;">
                            {{ $restaurantName }} · Shared online ordering
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
