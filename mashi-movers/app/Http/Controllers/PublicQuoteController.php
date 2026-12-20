<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\QuotesController;
use App\Models\Quote;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PublicQuoteController extends Controller
{
    private function find(string $token): Quote
    {
        $quote = Quote::with('lead.customer')->where('secure_token', $token)->firstOrFail();
        abort_if($quote->status === 'draft', 404);

        return $quote;
    }

    public function show(string $token): Response
    {
        $q = $this->find($token);
        $l = $q->lead;

        return Inertia::render('public/quote-view', [
            'quote' => [
                'number' => $q->number, 'status' => $q->status, 'items' => $q->line_items, 'total' => $q->total, 'notes' => $q->notes,
                'valid_until' => $q->valid_until?->format('F j, Y'), 'expired' => $q->status === 'sent' && $q->valid_until && $q->valid_until->isPast() && ! $q->valid_until->isToday(),
                'accepted_name' => $q->accepted_name, 'accepted_at' => $q->accepted_at?->format('F j, Y g:i A'),
                'customer' => $l->customer->name, 'move_type' => $l->move_type, 'move_date' => $l->move_date?->format('l, F j, Y'),
                'pickup' => $l->pickup_address, 'dropoff' => $l->dropoff_address, 'created' => $q->created_at->format('F j, Y'),
            ],
            'token' => $token,
        ]);
    }

    public function accept(Request $request, string $token): RedirectResponse
    {
        $q = $this->find($token);
        $data = $request->validate(['name' => ['required', 'string', 'min:2', 'max:100'], 'agree' => ['accepted']], ['agree.accepted' => 'Tick the box to accept this quote.']);

        if ($q->status !== 'sent') {
            return back();
        }
        if ($q->valid_until && $q->valid_until->isPast() && ! $q->valid_until->isToday()) {
            return back()->withErrors(['name' => 'This quote has expired. Please contact us for a new one.']);
        }

        $q->forceFill(['status' => 'accepted', 'accepted_at' => now(), 'accepted_name' => $data['name'], 'accepted_ip' => $request->ip()])->save();
        $q->lead->update(['status' => 'booked']);

        return back();
    }

    public function pdf(string $token)
    {
        return QuotesController::pdfResponse($this->find($token));
    }
}
