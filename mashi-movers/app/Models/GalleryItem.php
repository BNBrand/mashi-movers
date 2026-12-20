<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GalleryItem extends Model
{
    protected $table = 'gallery_items';

    protected $fillable = ['path', 'alt', 'category', 'visible', 'sort_order'];

    protected function casts(): array
    {
        return ['visible' => 'boolean'];
    }
}
