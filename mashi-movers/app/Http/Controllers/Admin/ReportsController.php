<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\MovingJob;
use App\Models\Payment;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportsController extends Controller
{
    public function index(): Response
    {
        $weeks = collect(range(7, 0))->map(function ($i) {
            $from = now()->startOfWeek()->subWeeks($i);

            return ['label' => $from->format('M j'), 'value' => Lead::whereBetween('created_at', [$from, $from->copy()->endOfWeek()])->count()];
        });
        $months = collect(range(5, 0))->map(function ($i) {
            $from = now()->startOfMonth()->subMonths($i);

            return ['label' => $from->format('M Y'), 'value' => round((float) Payment::whereBetween('paid_at', [$from, $from->copy()->endOfMonth()])->sum('amount'), 2)];
        });

        $total = Lead::count();
        $recent = Lead::where('created_at', '>=', now()->subDays(90));
        $billed = (float) Invoice::sum('amount');

        return Inertia::render('admin/reports', [
            'leadsPerWeek' => $weeks,
            'revenuePerMonth' => $months,
            'conversion' => [
                'all' => $total ? round(Lead::where('status', 'booked')->count() / $total * 100) : 0,
                'recent' => $recent->count() ? round((clone $recent)->where('status', 'booked')->count() / $recent->count() * 100) : 0,
                'total' => $total,
            ],
            'popular' => Lead::selectRaw('move_type as label, count(*) as value')->groupBy('move_type')->orderByDesc('value')->get(),
            'sources' => Lead::selectRaw('source as label, count(*) as value')->groupBy('source')->orderByDesc('value')->get(),
            'money' => ['billed' => round($billed, 2), 'collected' => round((float) Payment::sum('amount'), 2), 'outstanding' => round($billed - (float) Payment::sum('amount'), 2)],
        ]);
    }

    public function export(string $type): StreamedResponse
    {
        abort_unless(in_array($type, ['leads', 'jobs', 'invoices'], true), 404);

        return response()->streamDownload(function () use ($type) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // so Excel reads accents correctly
            $put = fn (array $row) => fputcsv($out, $row, ',', '"', '\\');

            if ($type === 'leads') {
                $put(['Reference', 'Received', 'Name', 'Phone', 'Email', 'Job type', 'Urgent', 'Status', 'Move date', 'From', 'To']);
                Lead::with('customer')->orderBy('id')->chunk(200, function ($rows) use ($put) {
                    foreach ($rows as $l) {
                        $put([$l->reference, $l->created_at->format('Y-m-d H:i'), $l->customer->name, $l->customer->phone, $l->customer->email, $l->move_type,
                            $l->is_urgent ? 'yes' : 'no', $l->status, $l->move_date?->format('Y-m-d'), $l->pickup_address, $l->dropoff_address]);
                    }
                });
            } elseif ($type === 'jobs') {
                $put(['Job', 'Start', 'End', 'Customer', 'Job type', 'Status', 'Truck', 'Crew', 'Quote total']);
                MovingJob::with('quote.lead.customer', 'truck', 'crew')->orderBy('id')->chunk(200, function ($rows) use ($put) {
                    foreach ($rows as $j) {
                        $put([$j->id, $j->scheduled_start->format('Y-m-d H:i'), $j->scheduled_end?->format('Y-m-d H:i'), $j->quote->lead->customer->name,
                            $j->quote->lead->move_type, $j->status, $j->truck?->name, $j->crew->pluck('name')->implode(', '), $j->quote->total]);
                    }
                });
            } else {
                $put(['Invoice', 'Issued', 'Customer', 'Amount', 'Paid', 'Balance', 'Status']);
                Invoice::with('job.quote.lead.customer')->withSum('payments', 'amount')->orderBy('id')->chunk(200, function ($rows) use ($put) {
                    foreach ($rows as $i) {
                        $paid = (float) $i->payments_sum_amount;
                        $put([$i->number, $i->issued_on?->format('Y-m-d'), $i->job->quote->lead->customer->name, $i->amount, $paid, round($i->amount - $paid, 2), $i->status]);
                    }
                });
            }
            fclose($out);
        }, "{$type}-".now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
