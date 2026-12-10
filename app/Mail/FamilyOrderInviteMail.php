<?php

namespace App\Mail;

use App\Models\BusinessSetting;
use App\Models\GroupOrder;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class FamilyOrderInviteMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public GroupOrder $groupOrder,
        public string $inviteUrl,
        public ?string $personalMessage = null,
    ) {
        $this->groupOrder->loadMissing('items');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->groupOrder->host_name.' invited you to order together at '.BusinessSetting::get('restaurant_name', config('app.name')),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.family-order-invite',
            text: 'emails.family-order-invite-text',
            with: [
                'groupOrder' => $this->groupOrder,
                'inviteUrl' => $this->inviteUrl,
                'personalMessage' => $this->personalMessage,
                'restaurantName' => BusinessSetting::get('restaurant_name', config('app.name')),
            ],
        );
    }
}
