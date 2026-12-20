<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\Review;
use App\Models\ServiceItem;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('public/home', [
            'services' => ServiceItem::where('active', true)->orderBy('sort_order')->get()->map(fn ($s) => [
                'id' => $s->id,
                'slug' => $s->slug,
                'name' => $s->name,
                'short' => $s->short,
                'body' => $s->description,
                'includes' => $s->includes ?? [],
                'image' => $s->image_path,
                'icon' => $s->icon,
                'move_type' => $s->move_type,
            ]),
            'gallery' => GalleryItem::where('visible', true)->orderBy('sort_order')->get(['id', 'path', 'alt', 'category']),
            'reviews' => Review::where('visible', true)->orderBy('sort_order')->get(['id', 'author', 'place', 'rating', 'body']),
            'faqs' => Faq::where('visible', true)->orderBy('sort_order')->get(['id', 'question', 'answer']),
        ]);
    }
}
