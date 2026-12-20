<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $table = 'reviews';

    protected $fillable = ['author', 'place', 'rating', 'body', 'source', 'featured', 'visible', 'sort_order'];

    protected function casts(): array
    {
        return ['featured' => 'boolean', 'visible' => 'boolean'];
    }
}
