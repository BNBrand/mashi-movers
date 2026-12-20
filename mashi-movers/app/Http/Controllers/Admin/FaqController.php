<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\Faq;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FaqController extends Controller
{
    use Reorders;

    public function index(): Response
    {
        return Inertia::render('admin/faqs', ['faqs' => Faq::orderBy('sort_order')->get(['id', 'question', 'answer', 'visible'])]);
    }

    public function store(Request $request): RedirectResponse
    {
        Faq::create($this->validated($request) + ['sort_order' => $this->nextOrder(Faq::class)]);

        return back()->with('success', 'Question added.');
    }

    public function update(Request $request, Faq $faq): RedirectResponse
    {
        $faq->update($this->validated($request));

        return back()->with('success', 'Question saved.');
    }

    public function destroy(Faq $faq): RedirectResponse
    {
        $faq->delete();

        return back()->with('success', 'Question deleted.');
    }

    public function move(Request $request, Faq $faq): RedirectResponse
    {
        $this->swap($faq, $request->input('direction') === 'up' ? 'up' : 'down');

        return back();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'question' => ['required', 'string', 'max:200'],
            'answer' => ['required', 'string', 'max:2000'],
            'visible' => ['required', 'boolean'],
        ]);
    }
}
