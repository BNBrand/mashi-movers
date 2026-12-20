<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\Reorders;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreQuoteRequest;
use App\Models\ServiceItem;
use App\Services\ImageStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    use Reorders;

    private const ICONS = ['truck', 'route', 'zap', 'package', 'hammer', 'bath', 'tv', 'trash'];

    public function index(): Response
    {
        return Inertia::render('admin/services', [
            'services' => ServiceItem::orderBy('sort_order')->get()->map(fn ($s) => [
                'id' => $s->id, 'name' => $s->name, 'short' => $s->short, 'description' => $s->description,
                'includes' => implode("\n", $s->includes ?? []), 'image' => $s->image_path, 'icon' => $s->icon,
                'move_type' => $s->move_type, 'active' => (bool) $s->active,
            ]),
            'moveTypes' => StoreQuoteRequest::TYPES,
            'icons' => self::ICONS,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $s = new ServiceItem;
        $this->fill($s, $data, $request);
        $s->slug = $this->uniqueSlug($data['name']);
        $s->sort_order = $this->nextOrder(ServiceItem::class);
        $s->save();

        return back()->with('success', "{$s->name} was added.");
    }

    public function update(Request $request, ServiceItem $service): RedirectResponse
    {
        $this->fill($service, $this->validated($request), $request);
        $service->save();

        return back()->with('success', "{$service->name} was saved.");
    }

    public function destroy(ServiceItem $service): RedirectResponse
    {
        ImageStore::delete($service->image_path);
        $service->delete();

        return back()->with('success', 'Service deleted.');
    }

    public function move(Request $request, ServiceItem $service): RedirectResponse
    {
        $this->swap($service, $request->input('direction') === 'up' ? 'up' : 'down');

        return back();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'short' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:1500'],
            'includes' => ['nullable', 'string', 'max:1000'],
            'icon' => ['required', Rule::in(self::ICONS)],
            'move_type' => ['required', Rule::in(StoreQuoteRequest::TYPES)],
            'active' => ['required', 'boolean'],
            'image' => ['nullable', 'image', 'max:8192'],
        ]);
    }

    private function fill(ServiceItem $s, array $d, Request $request): void
    {
        $s->name = $d['name'];
        $s->short = $d['short'];
        $s->description = $d['description'] ?? '';
        $s->includes = array_values(array_filter(array_map('trim', preg_split('/\R/', (string) ($d['includes'] ?? '')))));
        $s->icon = $d['icon'];
        $s->move_type = $d['move_type'];
        $s->active = (bool) $d['active'];
        if ($request->hasFile('image')) {
            ImageStore::delete($s->image_path);
            $s->image_path = ImageStore::store($request->file('image'), 'services', 1400, false, 'image');
        }
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'service';
        $slug = $base;
        for ($i = 2; ServiceItem::where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}
