<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PricingRule;
use App\Models\Setting;
use App\Support\Messages;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PricingController extends Controller
{
    public function index(): Response
    {
        $s = Setting::site();

        return Inertia::render('admin/pricing', [
            'rules' => PricingRule::orderBy('label')->get(['id', 'label', 'value', 'unit']),
            'templates' => collect(Messages::KEYS)->mapWithKeys(fn ($k) => [$k => $s[$k]]),
        ]);
    }

    public function storeRule(Request $request): RedirectResponse
    {
        $data = $this->validated($request);
        $base = Str::slug($data['label']) ?: 'item';
        $key = $base;
        for ($i = 2; PricingRule::where('key', $key)->exists(); $i++) {
            $key = "{$base}-{$i}";
        }
        PricingRule::create($data + ['key' => $key]);

        return back()->with('success', 'Price added.');
    }

    public function updateRule(Request $request, PricingRule $rule): RedirectResponse
    {
        $rule->update($this->validated($request));

        return back()->with('success', 'Price saved.');
    }

    public function destroyRule(PricingRule $rule): RedirectResponse
    {
        $rule->delete();

        return back()->with('success', 'Price deleted.');
    }

    public function updateTemplates(Request $request): RedirectResponse
    {
        $rules = collect(Messages::KEYS)->mapWithKeys(fn ($k) => [$k => ['required', 'string', 'max:1000']])->all();
        Setting::put($request->validate($rules));

        return back()->with('success', 'Message templates saved.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'label' => ['required', 'string', 'max:100'],
            'value' => ['required', 'numeric', 'between:-100000,100000'],
            'unit' => ['nullable', 'string', 'max:30'],
        ]);
    }
}
