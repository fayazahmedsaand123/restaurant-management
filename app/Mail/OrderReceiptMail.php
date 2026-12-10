<?php

namespace App\Mail;

use App\Models\BusinessSetting;
use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderReceiptMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public ?string $personalMessage = null,
    ) {
        $this->order->loadMissing(['items', 'customer']);
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Order '.$this->order->order_number.' from '.BusinessSetting::get('restaurant_name', config('app.name')),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.orders.receipt',
            text: 'emails.orders.receipt-text',
            with: [
                'order' => $this->order,
                'personalMessage' => $this->personalMessage,
                'restaurantName' => BusinessSetting::get('restaurant_name', config('app.name')),
                'currencySymbol' => BusinessSetting::get('currency_symbol', 'Rs'),
            ],
        );
    }
}
