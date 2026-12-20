<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\MovingJob;
use App\Models\Payment;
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

class InvoicesController extends Controller
{
    public const METHODS = ['cash', 'card', 'zelle', 'cash app', 'check', 'other'];

    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), ['unpaid', 'partial', 'paid'], true) ? $request->query('status') : null;

        $invoices = Invoice::with('job.quote.lead.customer')->withSum('payments', 'amount')
            ->when($status, fn ($q) => $q->where('status', $status))
            ->latest()->paginate(15)->withQueryString()
            ->through(fn ($i) => [
                'id' => $i->id, 'number' => $i->number, 'customer' => $i->job->quote->lead->customer->name, 'amount' => $i->amount,
                'paid' => (float) $i->payments_sum_amount, 'status' => $i->status, 'issued' => $i->issued_on?->format('M j, Y'),
            ]);

        $ready = MovingJob::with('quote.lead.customer')->where('status', 'completed')->doesntHave('invoices')->latest('scheduled_start')->get()
            ->map(fn ($j) => ['id' => $j->id, 'customer' => $j->quote->lead->customer->name, 'date' => $j->scheduled_start->format('M j, Y'), 'total' => $j->quote->total]);

        return Inertia::render('admin/invoices', [
            'invoices' => $invoices, 'status' => $status, 'ready' => $ready,
            'counts' => Invoice::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $job = MovingJob::with('quote.lead.customer', 'invoices')->findOrFail($request->query('job'));
        if ($job->invoices->isNotEmpty()) {
            return redirect()->route('admin.invoices.show', $job->invoices->first());
        }

        return Inertia::render('admin/invoice-new', [
            'job' => ['id' => $job->id, 'customer' => $job->quote->lead->customer->name, 'date' => $job->scheduled_start->format('l, F j, Y'), 'quote' => $job->quote->number],
            'amount' => $job->quote->total,
            'today' => today()->toDateString(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'moving_job_id' => ['required', 'exists:moving_jobs,id'],
            'amount' => ['required', 'numeric', 'min:0.01', 'max:1000000'],
            'issued_on' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $invoice = Invoice::create($data + ['number' => 'INV-'.Str::upper(Str::random(10)), 'status' => 'unpaid', 'secure_token' => Str::random(40)]);
        $invoice->update(['number' => 'INV-'.str_pad((string) $invoice->id, 5, '0', STR_PAD_LEFT)]);

        return redirect()->route('admin.invoices.show', $invoice)->with('success', "Invoice {$invoice->number} created.");
    }

    public function show(Invoice $invoice): Response
    {
        $invoice->load('job.quote.lead.customer', 'payments');
        $c = $invoice->job->quote->lead->customer;
        $first = explode(' ', $c->name)[0];
        $s = Setting::site();
        $link = $invoice->publicUrl();
        $amount = '$'.number_format($invoice->amount, 2);

        return Inertia::render('admin/invoice', [
            'invoice' => [
                'id' => $invoice->id, 'number' => $invoice->number, 'amount' => $invoice->amount, 'status' => $invoice->status,
                'issued_on' => $invoice->issued_on?->format('Y-m-d'), 'notes' => $invoice->notes, 'paid' => $invoice->paid(), 'balance' => $invoice->balance(),
                'public_url' => $link, 'job_id' => $invoice->moving_job_id, 'quote_number' => $invoice->job->quote->number,
                'customer' => ['id' => $c->id, 'name' => $c->name, 'phone' => $c->phone, 'email' => $c->email],
            ],
            'payments' => $invoice->payments()->orderByDesc('paid_at')->get()->map(fn ($p) => [
                'id' => $p->id, 'amount' => $p->amount, 'method' => $p->method, 'paid_at' => $p->paid_at->format('M j, Y'), 'note' => $p->note,
            ]),
            'methods' => self::METHODS,
            'today' => today()->toDateString(),
            'messages' => [
                'invoice' => "Hi {$first}, here is your invoice {$invoice->number} from {$s['business_name']} for {$amount}: {$link}",
                'review' => Messages::render('tpl_review_request', ['name' => $first]),
            ],
        ]);
    }

    public function update(Request $request, Invoice $invoice): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01', 'max:1000000'],
            'issued_on' => ['required', 'date'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);
        $invoice->update($data);
        $invoice->refreshStatus();

        return back()->with('success', 'Invoice saved.');
    }

    public function addPayment(Request $request, Invoice $invoice): RedirectResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01', 'max:1000000'],
            'method' => ['required', Rule::in(self::METHODS)],
            'paid_at' => ['required', 'date'],
            'note' => ['nullable', 'string', 'max:200'],
        ]);
        $invoice->payments()->create($data);
        $invoice->refreshStatus();

        return back()->with('success', 'Payment recorded.');
    }

    public function deletePayment(Invoice $invoice, Payment $payment): RedirectResponse
    {
        abort_unless($payment->invoice_id === $invoice->id, 404);
        $payment->delete();
        $invoice->refreshStatus();

        return back()->with('success', 'Payment removed.');
    }

    public function destroy(Invoice $invoice): RedirectResponse
    {
        if ($invoice->payments()->exists()) {
            return back()->withErrors(['amount' => 'Remove its payments first, then delete the invoice.']);
        }
        $invoice->delete();

        return redirect()->route('admin.invoices')->with('success', 'Invoice deleted.');
    }

    public function pdf(Invoice $invoice)
    {
        return self::pdfResponse($invoice);
    }

    public static function pdfResponse(Invoice $invoice)
    {
        $invoice->load('job.quote.lead.customer', 'payments');

        return Pdf::loadView('pdf.invoice', ['i' => $invoice, 's' => Setting::site(), 'logo' => PdfAssets::logo()])
            ->setOption('defaultFont', 'DejaVu Sans')
            ->stream($invoice->number.'.pdf');
    }
}
