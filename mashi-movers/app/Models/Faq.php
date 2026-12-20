<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Faq extends Model
{
    protected $table = 'faqs';

    protected $fillable = ['question', 'answer', 'visible', 'sort_order'];

    protected function casts(): array
    {
        return ['visible' => 'boolean'];
    }
}
