<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    protected $fillable = ['moving_job_id', 'number', 'amount', 'status', 'issued_on', 'notes', 'secure_token'];

    protected function casts(): array
    {
        return ['amount' => 'float', 'issued_on' => 'date'];
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(MovingJob::class, 'moving_job_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function paid(): float
    {
        return (float) $this->payments()->sum('amount');
    }

    public function balance(): float
    {
        return round($this->amount - $this->paid(), 2);
    }

    /** Keep the status in step with the payments recorded by hand. */
    public function refreshStatus(): void
    {
        $paid = $this->paid();
        $this->status = $paid >= $this->amount - 0.004 ? 'paid' : ($paid > 0 ? 'partial' : 'unpaid');
        $this->save();
    }

    public function publicUrl(): string
    {
        return url('/i/'.$this->secure_token);
    }
}
