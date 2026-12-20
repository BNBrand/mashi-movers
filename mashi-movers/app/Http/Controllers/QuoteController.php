<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuoteRequest;
use App\Models\Customer;
use App\Models\Lead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class QuoteController extends Controller
{
    public function create(Request $request): Response
    {
        $type = $request->query('type');

        return Inertia::render('public/quote', [
            'selectedType' => in_array($type, StoreQuoteRequest::TYPES, true) ? $type : null,
            'urgent' => $request->boolean('urgent'),
        ]);
    }

    public function store(StoreQuoteRequest $request): RedirectResponse
    {
        $data = $request->validated();

        // Honeypot: real people never fill this hidden field. Pretend success, save nothing.
        if (! empty($data['website'])) {
            $this->remember('MM-'.Str::upper(Str::random(6)), $data['name'], 'Thanks. We received your request.', 'Quote request');

            return redirect()->route('quote.sent');
        }

        $lead = DB::transaction(function () use ($data, $request) {
            $customer = Customer::updateOrCreate(
                ['phone' => $this->digits($data['phone'])],
                array_filter(['name' => $data['name'], 'email' => $data['email'] ?? null]),
            );

            $urgent = (bool) ($data['is_urgent'] ?? false);

            $lead = Lead::create([
                'reference' => $this->newReference(),
                'customer_id' => $customer->id,
                'source' => 'website',
                'move_type' => $data['move_type'],
                'is_urgent' => $urgent,
                'pickup_address' => $this->address($data, 'from'),
                'dropoff_address' => $this->address($data, 'to'),
                'move_date' => $data['move_date'] ?? ($urgent ? now()->toDateString() : null),
                'home_size' => $data['home_size'] ?? null,
                'special_items' => $data['special_items'] ?? [],
                'notes' => $data['notes'] ?? null,
                'status' => 'new',
            ]);

            foreach ($request->file('photos', []) as $file) {
                $lead->media()->create(['path' => $file->store('lead-photos', 'public'), 'type' => 'image']);
            }

            return $lead->load('customer');
        });

        $this->remember(
            $lead->reference,
            $lead->customer->name,
            $this->summary($lead),
            ($lead->is_urgent ? 'URGENT: ' : '').'Quote request '.$lead->reference,
        );

        return redirect()->route('quote.sent');
    }

    public function sent(Request $request): Response|RedirectResponse
    {
        $quote = $request->session()->get('quote');

        if (! $quote) {
            return redirect()->route('quote');
        }

        return Inertia::render('public/quote-sent', $quote);
    }

    private function remember(string $reference, string $name, string $message, string $subject): void
    {
        session()->put('quote', compact('reference', 'name', 'message', 'subject'));
    }

    private function digits(string $phone): string
    {
        $d = preg_replace('/\D/', '', $phone);

        return strlen($d) === 11 && $d[0] === '1' ? substr($d, 1) : $d;
    }

    private function newReference(): string
    {
        do {
            $ref = 'MM-'.Str::upper(Str::random(6));
        } while (Lead::where('reference', $ref)->exists());

        return $ref;
    }

    private function address(array $d, string $p): ?string
    {
        if (empty($d["{$p}_street"])) {
            return null;
        }

        return "{$d["{$p}_street"]}, {$d["{$p}_city"]}, ".strtoupper($d["{$p}_state"])." {$d["{$p}_zip"]}";
    }

    private function summary(Lead $lead): string
    {
        $c = $lead->customer;
        $p = $c->phone;
        $phone = strlen($p) === 10 ? substr($p, 0, 3).'-'.substr($p, 3, 3).'-'.substr($p, 6) : $p;

        return implode("\n", array_filter([
            $lead->is_urgent ? 'URGENT, SAME-DAY REQUEST' : null,
            "Quote request {$lead->reference}",
            "Name: {$c->name}",
            "Phone: {$phone}",
            $c->email ? "Email: {$c->email}" : null,
            "Job: {$lead->move_type}",
            'Date: '.($lead->move_date?->format('D, M j, Y') ?? 'flexible'),
            "From: {$lead->pickup_address}",
            $lead->dropoff_address ? "To: {$lead->dropoff_address}" : null,
            $lead->home_size ? "Size: {$lead->home_size}" : null,
            $lead->special_items ? 'Items and extras: '.implode(', ', $lead->special_items) : null,
            $lead->notes ? "Notes: {$lead->notes}" : null,
            $lead->media()->count() ? 'Photos: '.$lead->media()->count().' attached on the website' : null,
        ]));
    }
}
