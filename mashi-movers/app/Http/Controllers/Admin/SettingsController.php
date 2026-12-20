<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Services\ImageStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    private const IMAGES = ['logo' => 'site', 'about_photo' => 'site', 'owner_photo' => 'site'];

    public function edit(): Response
    {
        $s = Setting::site();
        $s['areas_local'] = implode("\n", $s['areas_local']);
        $s['areas_interstate'] = implode("\n", $s['areas_interstate']);

        return Inertia::render('admin/settings', ['settings' => $s]);
    }

    public function update(Request $request): RedirectResponse
    {
        $wa = preg_replace('/\D/', '', (string) $request->input('wa_number'));
        $request->merge(['wa_number' => strlen($wa) === 10 ? "1{$wa}" : $wa]);

        $data = $request->validate([
            'business_name' => ['required', 'string', 'max:80'],
            'site_title' => ['required', 'string', 'max:100'],
            'meta_description' => ['required', 'string', 'max:300'],
            'slogan_1' => ['required', 'string', 'max:60'],
            'slogan_2' => ['required', 'string', 'max:60'],
            'hero_text' => ['required', 'string', 'max:300'],
            'phone' => ['required', 'string', 'max:30'],
            'wa_number' => ['required', 'regex:/^\d{10,15}$/'],
            'email' => ['required', 'email', 'max:150'],
            'address_street' => ['required', 'string', 'max:120'],
            'address_city' => ['required', 'string', 'max:80'],
            'address_state' => ['required', 'string', 'size:2'],
            'address_zip' => ['required', 'regex:/^\d{5}$/'],
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lng' => ['required', 'numeric', 'between:-180,180'],
            'hours' => ['nullable', 'array', 'max:10'],
            'hours.*.days' => ['required', 'string', 'max:60'],
            'hours.*.time' => ['required', 'string', 'max:60'],
            'links' => ['nullable', 'array', 'max:12'],
            'links.*.label' => ['required', 'string', 'max:40'],
            'links.*.url' => ['required', 'url', 'max:300'],
            'links.*.icon' => ['required', Rule::in(['facebook', 'yelp', 'bbb', 'link'])],
            'about_heading' => ['required', 'string', 'max:120'],
            'about_body' => ['required', 'string', 'max:3000'],
            'owner_name' => ['required', 'string', 'max:80'],
            'owner_label' => ['required', 'string', 'max:60'],
            'since' => ['required', 'integer', 'between:1900,2100'],
            'areas_local' => ['nullable', 'string', 'max:1000'],
            'areas_interstate' => ['nullable', 'string', 'max:1000'],
            'logo' => ['nullable', 'image', 'max:5120'],
            'about_photo' => ['nullable', 'image', 'max:8192'],
            'owner_photo' => ['nullable', 'image', 'max:8192'],
            'reset' => ['nullable', 'array'],
            'reset.*' => ['string', Rule::in(array_keys(self::IMAGES))],
        ]);

        $lines = fn (?string $t) => array_values(array_filter(array_map('trim', preg_split('/\R/', (string) $t))));
        $current = Setting::site();

        $values = collect($data)->except(array_merge(array_keys(self::IMAGES), ['reset', 'areas_local', 'areas_interstate']))->all();
        $values['hours'] = array_values($data['hours'] ?? []);
        $values['links'] = array_values($data['links'] ?? []);
        $values['areas_local'] = $lines($data['areas_local'] ?? '');
        $values['areas_interstate'] = $lines($data['areas_interstate'] ?? '');
        $values['lat'] = (float) $data['lat'];
        $values['lng'] = (float) $data['lng'];
        $values['since'] = (int) $data['since'];
        Setting::put($values);

        foreach (self::IMAGES as $key => $dir) {
            if ($request->hasFile($key)) {
                ImageStore::delete($current[$key]);
                $path = ImageStore::store($request->file($key), $dir, $key === 'logo' ? 900 : 1600, $key === 'logo', $key);
                Setting::put([$key => $path]);
            } elseif (in_array($key, $data['reset'] ?? [], true)) {
                ImageStore::delete($current[$key]);
                Setting::forget($key);
            }
        }

        return back()->with('success', 'Site settings saved. The public site is updated.');
    }
}
