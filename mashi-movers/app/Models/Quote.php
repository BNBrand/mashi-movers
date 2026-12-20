<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Quote extends Model
{
    protected $fillable = [
        'lead_id', 'line_items', 'subtotal', 'total', 'type', 'status', 'notes', 'valid_until', 'secure_token',
        'sent_at', 'accepted_at', 'accepted_name', 'accepted_ip',
    ];

    protected function casts(): array
    {
        return [
            'line_items' => 'array',
            'subtotal' => 'float',
            'total' => 'float',
            'valid_until' => 'date',
            'sent_at' => 'datetime',
            'accepted_at' => 'datetime',
        ];
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function job(): HasOne
    {
        return $this->hasOne(MovingJob::class, 'quote_id');
    }

    public function getNumberAttribute(): string
    {
        return 'Q-'.str_pad((string) $this->id, 5, '0', STR_PAD_LEFT);
    }

    public function publicUrl(): string
    {
        return url('/q/'.$this->secure_token);
    }
}
