<?php

namespace App\Http\Controllers;

use App\Mail\OrderReceiptMail;
use App\Models\Order;
use App\Models\OrderEmailShare;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class OrderShareController extends Controller
{
    public function storePublic(Request $request, Order $order): RedirectResponse
    {
        return $this->share($request, $order, null);
    }

    public function storeAdmin(Request $request, Order $order): RedirectResponse
    {
        return $this->share($request, $order, $request->user()?->id);
    }

    private function share(Request $request, Order $order, ?int $sentBy): RedirectResponse
    {
        $data = $request->validate([
            'recipients' => ['required', 'array', 'min:1', 'max:20'],
            'recipients.*' => ['required', 'email', 'max:255'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        $recipients = collect($data['recipients'])
            ->map(fn (string $email) => strtolower(trim($email)))
            ->unique()
            ->values();

        $order->loadMissing(['items', 'customer']);

        foreach ($recipients as $email) {
            Mail::to($email)->send(new OrderReceiptMail($order, $data['message'] ?? null));
        }

        OrderEmailShare::query()->create([
            'order_id' => $order->id,
            'sent_by' => $sentBy,
            'recipients' => $recipients->all(),
            'message' => $data['message'] ?? null,
        ]);

        return back()->with(
            'success',
            'Order receipt sent to '.$recipients->count().' recipient'.($recipients->count() === 1 ? '' : 's').'.',
        );
    }
}
