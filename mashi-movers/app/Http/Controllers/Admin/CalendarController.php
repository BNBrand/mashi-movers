<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MovingJob;
use App\Support\Scheduling;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $view = in_array($request->query('view'), ['month', 'week', 'day'], true) ? $request->query('view') : 'month';
        try {
            $date = Carbon::parse((string) $request->query('date', today()->toDateString()))->startOfDay();
        } catch (\Throwable) {
            $date = today();
        }

        [$from, $to] = match ($view) {
            'day' => [$date->copy(), $date->copy()->endOfDay()],
            'week' => [$date->copy()->startOfWeek(), $date->copy()->endOfWeek()],
            default => [$date->copy()->startOfMonth()->startOfWeek(), $date->copy()->endOfMonth()->endOfWeek()],
        };

        $jobs = MovingJob::with('quote.lead.customer', 'truck', 'crew')
            ->whereBetween('scheduled_start', [$from, $to])->orderBy('scheduled_start')->get();

        $active = $jobs->whereIn('status', ['scheduled', 'in_progress']);
        $clash = [];
        foreach ($active as $a) {
            $ids = $a->crew->pluck('id')->all();
            $end = $a->scheduled_end ?? $a->scheduled_start->copy()->addHours(Scheduling::DEFAULT_HOURS);
            foreach ($active as $b) {
                if ($a->id >= $b->id) {
                    continue;
                }
                $bEnd = $b->scheduled_end ?? $b->scheduled_start->copy()->addHours(Scheduling::DEFAULT_HOURS);
                $overlap = $a->scheduled_start < $bEnd && $b->scheduled_start < $end;
                $shared = ($a->truck_id && $a->truck_id === $b->truck_id) || array_intersect($ids, $b->crew->pluck('id')->all());
                if ($overlap && $shared) {
                    $clash[$a->id] = $clash[$b->id] = true;
                }
            }
        }

        return Inertia::render('admin/calendar', [
            'view' => $view,
            'date' => $date->toDateString(),
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'today' => today()->toDateString(),
            'events' => $jobs->map(fn ($j) => [
                'id' => $j->id, 'date' => $j->scheduled_start->toDateString(), 'time' => $j->scheduled_start->format('g:i A'),
                'end_time' => $j->scheduled_end?->format('g:i A'), 'status' => $j->status, 'customer' => $j->quote->lead->customer->name,
                'move_type' => $j->quote->lead->move_type, 'truck' => $j->truck?->name, 'crew' => $j->crew->pluck('name')->all(),
                'conflict' => isset($clash[$j->id]),
            ])->values(),
        ]);
    }
}
