<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Lead extends Model
{
    protected $fillable = [
        'reference', 'customer_id', 'source', 'move_type', 'is_urgent', 'pickup_address',
        'dropoff_address', 'move_date', 'home_size', 'special_items', 'notes', 'internal_notes', 'status', 'read_at',
    ];

    protected function casts(): array
    {
        return [
            'is_urgent' => 'boolean',
            'move_date' => 'date',
            'special_items' => 'array',
            'read_at' => 'datetime',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function quotes(): HasMany
    {
        return $this->hasMany(Quote::class);
    }

    public function media(): HasMany
    {
        return $this->hasMany(MediaFile::class);
    }
}
