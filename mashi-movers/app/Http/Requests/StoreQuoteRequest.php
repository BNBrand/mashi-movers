<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreQuoteRequest extends FormRequest
{
    public const TYPES = [
        'Local move', 'Long-distance move', 'Packing only', 'Furniture assembly',
        'Hot tub or heavy item', 'TV mounting', 'Junk removal', 'Something else',
    ];

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $needsTo = in_array($this->input('move_type'), ['Local move', 'Long-distance move'], true);
        $to = $needsTo ? 'required' : 'nullable';

        return [
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30', function ($attr, $value, $fail) {
                $d = preg_replace('/\D/', '', (string) $value);
                if (strlen($d) < 10 || strlen($d) > 11) {
                    $fail('Enter a valid phone number, for example 443-522-8937.');
                }
            }],
            'email' => ['nullable', 'email', 'max:150'],
            'move_type' => ['required', Rule::in(self::TYPES)],
            'is_urgent' => ['nullable', 'boolean'],
            'move_date' => ['nullable', 'date', 'after_or_equal:today'],
            'home_size' => ['nullable', 'string', 'max:100'],
            'special_items' => ['nullable', 'array', 'max:12'],
            'special_items.*' => ['string', 'max:60'],
            'from_street' => ['required', 'string', 'max:150'],
            'from_city' => ['required', 'string', 'max:80'],
            'from_state' => ['required', 'string', 'size:2'],
            'from_zip' => ['required', 'regex:/^\d{5}$/'],
            'to_street' => [$to, 'string', 'max:150'],
            'to_city' => [$to, 'string', 'max:80'],
            'to_state' => [$to, 'string', 'size:2'],
            'to_zip' => [$to, 'regex:/^\d{5}$/'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'photos' => ['nullable', 'array', 'max:5'],
            'photos.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'website' => ['nullable', 'string'], // honeypot
        ];
    }

    public function messages(): array
    {
        return [
            'move_date.after_or_equal' => 'Pick today or a later date.',
            'from_zip.regex' => 'Enter a 5-digit ZIP code.',
            'to_zip.regex' => 'Enter a 5-digit ZIP code.',
            'photos.max' => 'You can add up to 5 photos.',
            'photos.*.image' => 'Each file must be a photo.',
            'photos.*.mimes' => 'Photos must be JPG, PNG or WebP.',
            'photos.*.max' => 'Each photo must be under 5 MB.',
        ];
    }
}
