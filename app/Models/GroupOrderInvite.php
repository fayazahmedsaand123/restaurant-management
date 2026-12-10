<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GroupOrderInvite extends Model
{
    use HasFactory;

    protected $fillable = ['group_order_id', 'email', 'sent_at'];

    protected $casts = [
        'sent_at' => 'datetime',
    ];

    public function groupOrder(): BelongsTo
    {
        return $this->belongsTo(GroupOrder::class);
    }
}
