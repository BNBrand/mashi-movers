<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MovingJob;
use App\Models\Quote;
use App\Models\Truck;
use App\Models\User;
use App\Support\Messages;
use App\Support\Scheduling;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class JobsController extends Controller
{
    public const STATUSES = ['scheduled', 'in_progress', 'completed', 'cancelled'];

    public function index(Request $request): Response
    {
        $tab = in_array($request->query('tab'), ['upcoming', 'completed', 'cancelled', 'all'], true) ? $request->query('tab') : 'upcoming';

        $jobs = MovingJob::with('quote.lead.customer', 'truck', 'crew')
            ->when($tab === 'upcoming', fn ($q) => $q->whereIn('status', ['scheduled', 'in_progress'])->orderBy('scheduled_start'))
            ->when($tab === 'completed', fn ($q) => $q->where('status', 'completed')->orderByDesc('scheduled_start'))
            ->when($tab === 'cancelled', fn ($q) => $q->where('status', 'cancelled')->orderByDesc('scheduled_start'))
            ->when($tab === 'all', fn ($q) => $q->orderByDesc('scheduled_start'))
            ->paginate(15)->withQueryString()
            ->through(fn ($j) => $this->row($j));

        $ready = Quote::with('lead.customer')->where('status', 'accepted')->doesntHave('job')->latest()->get()
            ->map(fn ($z) => ['id' => $z->id, 'number' => $z->number, 'customer' => $z->lead->customer->name, 'total' => $z->total, 'move_date' => $z->lead->move_date?->format('D, M j')]);

        return Inertia::render('admin/jobs', ['jobs' => $jobs, 'tab' => $tab, 'ready' => $ready]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $quote = Quote::with('lead.customer', 'job')->findOrFail($request->query('quote'));
        if ($quote->job) {
            return redirect()->route('admin.jobs.show', $quote->job);
        }
        $l = $quote->lead;
        $start = ($l->move_date ?? today()->addDay())->copy()->setTime(8, 0);

        return Inertia::render('admin/job', [
            'job' => null,
            'quote' => $this->quoteData($quote),
            'defaults' => ['start' => $start->format('Y-m-d\TH:i')],
            'trucks' => $this->trucks(),
            'people' => $this->people(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validated($request, true);
        $job = MovingJob::create(['quote_id' => $data['quote_id'], 'scheduled_start' => $data['scheduled_start'], 'scheduled_end' => $data['scheduled_end'] ?? null,
            'truck_id' => $data['truck_id'] ?? null, 'notes' => $data['notes'] ?? null, 'status' => 'scheduled']);
        $job->crew()->sync($data['crew'] ?? []);
        $job->quote->lead->update(['status' => 'booked']);

        return redirect()->route('admin.jobs.show', $job)->with('success', 'Job scheduled.')->with('warning', $this->warning($job));
    }

    public function show(MovingJob $job): Response
    {
        $job->load('quote.lead.customer', 'truck', 'crew', 'invoices');
        $q = $job->quote;
        $c = $q->lead->customer;
        $vars = $this->vars($job);
        $inv = $job->invoices->first();

        return Inertia::render('admin/job', [
            'job' => [
                'id' => $job->id, 'status' => $job->status, 'start' => $job->scheduled_start->format('Y-m-d\TH:i'),
                'end' => $job->scheduled_end?->format('Y-m-d\TH:i'), 'notes' => $job->notes, 'truck_id' => $job->truck_id,
                'crew' => $job->crew->pluck('id')->all(), 'pretty_start' => $job->scheduled_start->format('l, F j · g:i A'),
                'invoice' => $inv ? ['id' => $inv->id, 'number' => $inv->number, 'status' => $inv->status] : null,
                'conflicts' => Scheduling::conflicts($job->scheduled_start, $job->scheduled_end, $job->truck_id, $job->crew->pluck('id')->all(), $job->id),
                'messages' => [
                    'confirmed' => Messages::render('tpl_booking_confirmed', $vars),
                    'reminder' => Messages::render('tpl_reminder', $vars),
                    'review' => Messages::render('tpl_review_request', $vars),
                ],
            ],
            'quote' => $this->quoteData($q),
            'trucks' => $this->trucks(),
            'people' => $this->people(),
        ]);
    }

    public function update(Request $request, MovingJob $job): RedirectResponse
    {
        $data = $this->validated($request, false);
        $job->update(['scheduled_start' => $data['scheduled_start'], 'scheduled_end' => $data['scheduled_end'] ?? null, 'truck_id' => $data['truck_id'] ?? null,
            'notes' => $data['notes'] ?? null, 'status' => $data['status']]);
        $job->crew()->sync($data['crew'] ?? []);

        return back()->with('success', 'Job saved.')->with('warning', $this->warning($job->fresh()));
    }

    public function destroy(MovingJob $job): RedirectResponse
    {
        if ($job->invoices()->exists()) {
            return back()->withErrors(['status' => 'This job has an invoice, so it cannot be deleted. Mark it cancelled instead.']);
        }
        $job->delete();

        return redirect()->route('admin.jobs')->with('success', 'Job deleted.');
    }

    public function today(): Response
    {
        $day = fn (Carbon $d) => MovingJob::with('quote.lead.customer', 'truck', 'crew')
            ->whereDate('scheduled_start', $d->toDateString())->where('status', '!=', 'cancelled')->orderBy('scheduled_start')->get()
            ->map(fn ($j) => $this->row($j) + $this->contact($j));

        return Inertia::render('admin/today', [
            'today' => $day(today()), 'tomorrow' => $day(today()->addDay()),
            'dates' => ['today' => today()->format('l, F j'), 'tomorrow' => today()->addDay()->format('l, F j')],
        ]);
    }

    private function contact(MovingJob $j): array
    {
        $c = $j->quote->lead->customer;
        $vars = $this->vars($j);

        return [
            'phone' => $c->phone, 'email' => $c->email, 'address' => $j->quote->lead->pickup_address,
            'reminder' => Messages::render('tpl_reminder', $vars), 'confirmed' => Messages::render('tpl_booking_confirmed', $vars),
        ];
    }

    private function vars(MovingJob $j): array
    {
        $l = $j->quote->lead;

        return [
            'name' => explode(' ', $l->customer->name)[0], 'date' => $j->scheduled_start->format('l, F j'), 'time' => $j->scheduled_start->format('g:i A'),
            'address' => $l->pickup_address ?? '', 'number' => $j->quote->number, 'total' => '$'.number_format($j->quote->total, 2),
        ];
    }

    private function warning(MovingJob $j): ?string
    {
        $w = Scheduling::conflicts($j->scheduled_start, $j->scheduled_end, $j->truck_id, $j->crew()->pluck('users.id')->all(), $j->id);

        return $w ? 'Heads up: '.implode(' ', $w) : null;
    }

    private function validated(Request $request, bool $creating): array
    {
        return $request->validate([
            'quote_id' => $creating ? ['required', 'exists:quotes,id', 'unique:moving_jobs,quote_id'] : ['sometimes'],
            'scheduled_start' => ['required', 'date'],
            'scheduled_end' => ['nullable', 'date', 'after:scheduled_start'],
            'truck_id' => ['nullable', 'exists:trucks,id'],
            'crew' => ['nullable', 'array'],
            'crew.*' => ['exists:users,id'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'status' => $creating ? ['sometimes'] : ['required', Rule::in(self::STATUSES)],
        ], ['quote_id.unique' => 'This quote already has a job.', 'scheduled_end.after' => 'The end time must be after the start.']);
    }

    private function row(MovingJob $j): array
    {
        $l = $j->quote->lead;

        return [
            'id' => $j->id, 'start' => $j->scheduled_start->format('D, M j · g:i A'), 'time' => $j->scheduled_start->format('g:i A'),
            'customer' => $l->customer->name, 'move_type' => $l->move_type, 'status' => $j->status, 'truck' => $j->truck?->name,
            'crew' => $j->crew->pluck('name')->all(), 'total' => $j->quote->total,
        ];
    }

    private function quoteData(Quote $q): array
    {
        $l = $q->lead;

        return [
            'id' => $q->id, 'number' => $q->number, 'total' => $q->total, 'items' => $q->line_items, 'move_type' => $l->move_type,
            'pickup' => $l->pickup_address, 'dropoff' => $l->dropoff_address, 'extras' => $l->special_items ?? [],
            'customer' => ['id' => $l->customer->id, 'name' => $l->customer->name, 'phone' => $l->customer->phone, 'email' => $l->customer->email],
        ];
    }

    private function trucks()
    {
        return Truck::where('active', true)->orderBy('name')->get(['id', 'name', 'plate']);
    }

    private function people()
    {
        return User::where('active', true)->orderBy('name')->get()->map(fn ($u) => ['id' => $u->id, 'name' => $u->name, 'role' => $u->getRoleNames()->first()]);
    }
}
