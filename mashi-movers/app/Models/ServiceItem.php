<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceItem extends Model
{
    protected $table = 'service_items';

    protected $fillable = ['name', 'slug', 'short', 'description', 'includes', 'image_path', 'icon', 'move_type', 'unit_price', 'active', 'sort_order'];

    protected function casts(): array
    {
        return ['includes' => 'array', 'active' => 'boolean'];
    }
}
