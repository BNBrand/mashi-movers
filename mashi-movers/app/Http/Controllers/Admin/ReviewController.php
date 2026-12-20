<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ReviewController extends Controller
{
    use Reorders;

    private const SOURCES = ['manual', 'yelp', 'facebook', 'google', 'bbb'];

    public function index(): Response
    {
        return Inertia::render('admin/reviews', [
            'reviews' => Review::orderBy('sort_order')->get(['id', 'author', 'place', 'rating', 'body', 'source', 'visible']),
            'sources' => self::SOURCES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $r = Review::create($this->validated($request) + ['featured' => true, 'sort_order' => $this->nextOrder(Review::class)]);

        return back()->with('success', "Review from {$r->author} added.");
    }

    public function update(Request $request, Review $review): RedirectResponse
    {
        $review->update($this->validated($request));

        return back()->with('success', 'Review saved.');
    }

    public function destroy(Review $review): RedirectResponse
    {
        $review->delete();

        return back()->with('success', 'Review deleted.');
    }

    public function move(Request $request, Review $review): RedirectResponse
    {
        $this->swap($review, $request->input('direction') === 'up' ? 'up' : 'down');

        return back();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'author' => ['required', 'string', 'max:80'],
            'place' => ['nullable', 'string', 'max:80'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'body' => ['required', 'string', 'max:1000'],
            'source' => ['required', Rule::in(self::SOURCES)],
            'visible' => ['required', 'boolean'],
        ]);
    }
}
