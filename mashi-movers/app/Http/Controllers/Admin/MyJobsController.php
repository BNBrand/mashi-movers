<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MovingJob;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MyJobsController extends Controller
{
    public function index(Request $request): Response
    {
        $jobs = MovingJob::with('quote.lead.customer', 'truck', 'crew')
            ->whereHas('crew', fn ($c) => $c->where('users.id', $request->user()->id))
            ->whereIn('status', ['scheduled', 'in_progress'])->where('scheduled_start', '>=', today()->subDay())
            ->orderBy('scheduled_start')->get()
            ->map(function ($j) {
                $l = $j->quote->lead;

                return [
                    'id' => $j->id, 'when' => $j->scheduled_start->format('l, F j · g:i A'), 'status' => $j->status, 'customer' => $l->customer->name, 'phone' => $l->customer->phone,
                    'move_type' => $l->move_type, 'pickup' => $l->pickup_address, 'dropoff' => $l->dropoff_address, 'extras' => $l->special_items ?? [],
                    'notes' => $j->notes, 'truck' => $j->truck?->name, 'team' => $j->crew->pluck('name')->all(),
                ];
            });

        return Inertia::render('admin/my-jobs', ['jobs' => $jobs]);
    }

    public function status(Request $request, MovingJob $job): RedirectResponse
    {
        abort_unless($job->crew()->where('users.id', $request->user()->id)->exists(), 403);
        $job->update(['status' => $request->validate(['status' => ['required', Rule::in(['in_progress', 'completed'])]])['status']]);

        return back()->with('success', 'Job updated.');
    }
}
