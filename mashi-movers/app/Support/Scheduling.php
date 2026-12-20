<?php

namespace App\Support;

use App\Models\MovingJob;
use Carbon\Carbon;
use Carbon\CarbonInterface;

class Scheduling
{
    public const DEFAULT_HOURS = 4;

    /** Plain-English warnings when a truck or crew member is already booked at that time. */
    public static function conflicts(CarbonInterface $start, ?CarbonInterface $end, ?int $truckId, array $crewIds, ?int $ignoreJobId = null): array
    {
        $end = $end ?? Carbon::instance($start)->addHours(self::DEFAULT_HOURS);

        $others = MovingJob::with('truck', 'crew', 'quote.lead.customer')
            ->whereIn('status', ['scheduled', 'in_progress'])
            ->when($ignoreJobId, fn ($q) => $q->where('id', '!=', $ignoreJobId))
            ->where('scheduled_start', '<', $end)
            ->get()
            ->filter(fn ($j) => ($j->scheduled_end ?? $j->scheduled_start->copy()->addHours(self::DEFAULT_HOURS))->gt($start));

        $warnings = [];
        foreach ($others as $j) {
            $when = $j->scheduled_start->format('D M j, g:i A');
            $who = $j->quote->lead->customer->name;
            if ($truckId && $j->truck_id === $truckId) {
                $warnings[] = "{$j->truck->name} is already on the job for {$who} ({$when}).";
            }
            foreach ($j->crew->whereIn('id', $crewIds) as $u) {
                $warnings[] = "{$u->name} is already on the job for {$who} ({$when}).";
            }
        }

        return array_values(array_unique($warnings));
    }
}
