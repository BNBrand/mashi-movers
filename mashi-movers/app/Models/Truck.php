<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Truck extends Model
{
    protected $fillable = ['name', 'plate', 'capacity', 'active'];

    protected function casts(): array
    {
        return ['active' => 'boolean'];
    }
}
