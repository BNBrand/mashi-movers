<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use App\Models\MovingJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $stats = [];
        $latest = [];
        $urgent = [];
        $todayJobs = [];
        $mine = null;

        if ($user->can('leads.manage')) {
            $stats['newLeads'] = Lead::where('status', 'new')->count();
            $stats['urgentLeads'] = Lead::where('is_urgent', true)->whereIn('status', ['new', 'contacted'])->count();
            $latest = Lead::with('customer')->latest()->limit(8)->get()->map(fn ($l) => $this->row($l))->all();
            $urgent = Lead::with('customer')->where('is_urgent', true)->whereIn('status', ['new', 'contacted'])
                ->latest()->limit(5)->get()->map(fn ($l) => $this->row($l))->all();
        }
        if ($user->can('quotes.manage')) {
            $stats['pendingQuotes'] = DB::table('quotes')->where('status', 'sent')->count();
        }
        if ($user->can('jobs.manage')) {
            $stats['todaysJobs'] = DB::table('moving_jobs')->whereDate('scheduled_start', today())->where('status', '!=', 'cancelled')->count();
            $todayJobs = MovingJob::with('quote.lead.customer', 'truck', 'crew')->whereDate('scheduled_start', today())->where('status', '!=', 'cancelled')
                ->orderBy('scheduled_start')->get()->map(fn ($j) => [
                    'id' => $j->id, 'time' => $j->scheduled_start->format('g:i A'), 'customer' => $j->quote->lead->customer->name, 'move_type' => $j->quote->lead->move_type,
                    'status' => $j->status, 'truck' => $j->truck?->name, 'crew' => $j->crew->pluck('name')->all(),
                ])->all();
        }
        if ($user->can('invoices.manage')) {
            $stats['revenueMonth'] = (float) DB::table('payments')
                ->whereBetween('paid_at', [now()->startOfMonth(), now()->endOfMonth()])->sum('amount');
        }

        if ($user->can('jobs.own')) {
            $mine = MovingJob::whereHas('crew', fn ($c) => $c->where('users.id', $user->id))->whereIn('status', ['scheduled', 'in_progress'])
                ->where('scheduled_start', '>=', today())->count();
        }

        return Inertia::render('admin/home', compact('stats', 'latest', 'urgent', 'todayJobs', 'mine'));
    }

    private function row(Lead $l): array
    {
        return [
            'id' => $l->id,
            'reference' => $l->reference,
            'name' => $l->customer->name,
            'phone' => $l->customer->phone,
            'move_type' => $l->move_type,
            'move_date' => $l->move_date?->format('D, M j'),
            'is_urgent' => $l->is_urgent,
            'status' => $l->status,
            'unread' => $l->read_at === null,
            'created' => $l->created_at->diffForHumans(),
        ];
    }
}
