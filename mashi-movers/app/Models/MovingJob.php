<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MovingJob extends Model
{
    protected $table = 'moving_jobs';

    protected $fillable = ['quote_id', 'truck_id', 'scheduled_start', 'scheduled_end', 'status', 'notes'];

    protected function casts(): array
    {
        return ['scheduled_start' => 'datetime', 'scheduled_end' => 'datetime'];
    }

    public function quote(): BelongsTo
    {
        return $this->belongsTo(Quote::class);
    }

    public function truck(): BelongsTo
    {
        return $this->belongsTo(Truck::class);
    }

    public function crew(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'job_crew', 'moving_job_id', 'user_id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class, 'moving_job_id');
    }

    public function customer(): Customer
    {
        return $this->quote->lead->customer;
    }
}
