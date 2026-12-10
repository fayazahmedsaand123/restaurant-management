<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class GroupOrder extends Model
{
    use HasFactory;

    public const STATUS_OPEN = 'open';

    public const STATUS_SUBMITTED = 'submitted';

    public const STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'token', 'host_name', 'host_email', 'host_phone', 'order_type',
        'status', 'message', 'submitted_order_id', 'expires_at',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(GroupOrderItem::class);
    }

    public function invites(): HasMany
    {
        return $this->hasMany(GroupOrderInvite::class);
    }

    public function submittedOrder(): BelongsTo
    {
        return $this->belongsTo(Order::class, 'submitted_order_id');
    }

    public function isOpen(): bool
    {
        return $this->status === self::STATUS_OPEN
            && (! $this->expires_at || $this->expires_at->isFuture());
    }
}
