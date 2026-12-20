<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\PricingRule;
use App\Models\Quote;
use App\Models\Setting;
use App\Support\Messages;
use App\Support\PdfAssets;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class QuotesController extends Controller
{
    public const STATUSES = ['draft', 'sent', 'accepted', 'declined'];

    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), self::STATUSES, true) ? $request->query('status') : null;
        $q = trim((string) $request->query('q'));

        $quotes = Quote::with('lead.customer', 'job')
            ->when($status, fn ($x) => $x->where('status', $status))
            ->when($q !== '', fn ($x) => $x->where(function ($w) use ($q) {
                $w->whereHas('lead.customer', fn ($c) => $c->where('name', 'like', "%{$q}%"));
                $digits = preg_replace('/\D/', '', $q);
                if ($digits !== '') {
                    $w->orWhere('id', (int) $digits);
                }
            }))
            ->latest()->paginate(15)->withQueryString()
            ->through(fn ($z) => [
                'id' => $z->id, 'number' => $z->number, 'customer' => $z->lead->customer->name, 'move_type' => $z->lead->move_type,
                'total' => $z->total, 'status' => $z->status, 'created' => $z->created_at->diffForHumans(),
                'job_id' => $z->job?->id, 'lead_id' => $z->lead_id,
            ]);

        return Inertia::render('admin/quotes', [
            'quotes' => $quotes,
            'counts' => Quote::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
            'filters' => ['status' => $status, 'q' => $q],
            'statuses' => self::STATUSES,
        ]);
    }

    public function create(Request $request): Response
    {
        $lead = Lead::with('customer')->findOrFail($request->query('lead'));

        return Inertia::render('admin/quote', ['quote' => null, 'lead' => $this->leadData($lead), 'presets' => $this->presets()]);
    }

    public function store(Request $request): RedirectResponse
    {
        $lead = Lead::findOrFail($request->input('lead_id'));
        $quote = Quote::create($this->payload($request) + ['lead_id' => $lead->id, 'status' => 'draft', 'secure_token' => Str::random(40)]);

        return redirect()->route('admin.quotes.show', $quote)->with('success', "Quote {$quote->number} saved as a draft.");
    }

    public function show(Quote $quote): Response
    {
        $quote->load('lead.customer', 'job');
        $c = $quote->lead->customer;
        $vars = ['name' => explode(' ', $c->name)[0], 'number' => $quote->number, 'link' => $quote->publicUrl(), 'total' => '$'.number_format($quote->total, 2)];

        return Inertia::render('admin/quote', [
            'quote' => [
                'id' => $quote->id, 'number' => $quote->number, 'status' => $quote->status, 'type' => $quote->type,
                'items' => $quote->line_items, 'total' => $quote->total, 'notes' => $quote->notes,
                'valid_until' => $quote->valid_until?->format('Y-m-d'), 'public_url' => $quote->publicUrl(),
                'sent_at' => $quote->sent_at?->format('M j, Y g:i A'), 'accepted_at' => $quote->accepted_at?->format('M j, Y g:i A'),
                'accepted_name' => $quote->accepted_name, 'job_id' => $quote->job?->id,
            ],
            'lead' => $this->leadData($quote->lead),
            'presets' => $this->presets(),
            'message' => Messages::render('tpl_quote_ready', $vars),
            'subject' => "Your quote {$quote->number}",
        ]);
    }

    public function update(Request $request, Quote $quote): RedirectResponse
    {
        if ($quote->status === 'accepted') {
            return back()->withErrors(['items' => 'An accepted quote cannot be changed. Create a new quote instead.']);
        }
        $quote->update($this->payload($request));

        return back()->with('success', 'Quote saved.');
    }

    public function status(Request $request, Quote $quote): RedirectResponse
    {
        $action = $request->validate(['action' => ['required', Rule::in(self::STATUSES)]])['action'];
        $lead = $quote->lead;

        if ($quote->status === 'accepted' && $action !== 'accepted') {
            return back()->withErrors(['items' => 'An accepted quote cannot be changed.']);
        }

        match ($action) {
            'sent' => $quote->forceFill(['status' => 'sent', 'sent_at' => now()])->save(),
            'accepted' => $quote->forceFill(['status' => 'accepted', 'accepted_at' => now(), 'accepted_name' => 'Recorded by '.$request->user()->name])->save(),
            default => $quote->forceFill(['status' => $action])->save(),
        };

        if ($action === 'sent' && in_array($lead->status, ['new', 'contacted'], true)) {
            $lead->update(['status' => 'quoted']);
        }
        if ($action === 'accepted') {
            $lead->update(['status' => 'booked']);
        }

        return back()->with('success', 'Quote marked as '.$action.'.');
    }

    public function destroy(Quote $quote): RedirectResponse
    {
        if ($quote->status !== 'draft') {
            return back()->withErrors(['items' => 'Only draft quotes can be deleted.']);
        }
        $leadId = $quote->lead_id;
        $quote->delete();

        return redirect()->route('admin.leads.show', $leadId)->with('success', 'Draft quote deleted.');
    }

    public function pdf(Quote $quote)
    {
        return self::pdfResponse($quote);
    }

    public static function pdfResponse(Quote $quote)
    {
        $quote->load('lead.customer');

        return Pdf::loadView('pdf.quote', ['q' => $quote, 's' => Setting::site(), 'logo' => PdfAssets::logo()])
            ->setOption('defaultFont', 'DejaVu Sans')
            ->stream($quote->number.'.pdf');
    }

    private function payload(Request $request): array
    {
        $data = $request->validate([
            'type' => ['required', Rule::in(['flat', 'hourly'])],
            'items' => ['required', 'array', 'min:1', 'max:40'],
            'items.*.description' => ['required', 'string', 'max:200'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.01', 'max:9999'],
            'items.*.unit_price' => ['required', 'numeric', 'between:-100000,100000'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'valid_until' => ['nullable', 'date', 'after_or_equal:today'],
        ], ['items.required' => 'Add at least one line.', 'items.*.description.required' => 'Every line needs a description.']);

        $items = collect($data['items'])->map(fn ($i) => [
            'description' => trim($i['description']),
            'quantity' => round((float) $i['quantity'], 2),
            'unit_price' => round((float) $i['unit_price'], 2),
            'total' => round((float) $i['quantity'] * (float) $i['unit_price'], 2),
        ])->all();
        $subtotal = round(array_sum(array_column($items, 'total')), 2);

        return ['line_items' => $items, 'subtotal' => $subtotal, 'total' => $subtotal, 'type' => $data['type'], 'notes' => $data['notes'] ?? null, 'valid_until' => $data['valid_until'] ?? null];
    }

    private function presets()
    {
        return PricingRule::orderBy('label')->get(['id', 'label', 'value', 'unit']);
    }

    private function leadData(Lead $lead): array
    {
        $c = $lead->customer;

        return [
            'id' => $lead->id, 'reference' => $lead->reference, 'move_type' => $lead->move_type, 'is_urgent' => $lead->is_urgent,
            'move_date' => $lead->move_date?->format('D, M j, Y'), 'pickup' => $lead->pickup_address, 'dropoff' => $lead->dropoff_address,
            'home_size' => $lead->home_size, 'extras' => $lead->special_items ?? [],
            'customer' => ['id' => $c->id, 'name' => $c->name, 'phone' => $c->phone, 'email' => $c->email],
        ];
    }
}
