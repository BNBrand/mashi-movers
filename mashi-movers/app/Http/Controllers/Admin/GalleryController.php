<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Models\GalleryItem;
use App\Services\ImageStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    use Reorders;

    public function index(): Response
    {
        return Inertia::render('admin/gallery', [
            'items' => GalleryItem::orderBy('sort_order')->get(['id', 'path', 'alt', 'category', 'visible']),
            'categories' => GalleryItem::distinct()->orderBy('category')->pluck('category'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'photos' => ['required', 'array', 'min:1', 'max:20'],
            'photos.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'category' => ['required', 'string', 'max:60'],
            'alt' => ['nullable', 'string', 'max:200'],
        ], [
            'photos.required' => 'Choose at least one photo.',
            'photos.*.image' => 'Each file must be a photo.',
            'photos.*.mimes' => 'Photos must be JPG, PNG or WebP.',
            'photos.*.max' => 'Each photo must be under 10 MB.',
        ]);

        $order = $this->nextOrder(GalleryItem::class);
        foreach ($request->file('photos') as $file) {
            GalleryItem::create([
                'path' => ImageStore::store($file, 'gallery', 1600, false, 'photos'),
                'alt' => $data['alt'] ?: 'MASHI Movers job photo',
                'category' => $data['category'],
                'visible' => true,
                'sort_order' => $order++,
            ]);
        }

        return back()->with('success', count($request->file('photos')).' photo(s) added.');
    }

    public function update(Request $request, GalleryItem $item): RedirectResponse
    {
        $data = $request->validate([
            'alt' => ['required', 'string', 'max:200'],
            'category' => ['required', 'string', 'max:60'],
            'visible' => ['required', 'boolean'],
        ]);
        $item->update($data);

        return back()->with('success', 'Photo saved.');
    }

    public function destroy(GalleryItem $item): RedirectResponse
    {
        ImageStore::delete($item->path);
        $item->delete();

        return back()->with('success', 'Photo deleted.');
    }

    public function move(Request $request, GalleryItem $item): RedirectResponse
    {
        $this->swap($item, $request->input('direction') === 'up' ? 'up' : 'down');

        return back();
    }
}
