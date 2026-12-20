<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingRule extends Model
{
    protected $fillable = ['key', 'label', 'value', 'unit'];

    protected function casts(): array
    {
        return ['value' => 'float'];
    }
}
