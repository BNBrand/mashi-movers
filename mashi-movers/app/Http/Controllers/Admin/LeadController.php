<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Lead;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class LeadController extends Controller
{
    public const STATUSES = ['new', 'contacted', 'quoted', 'booked', 'lost'];

    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), self::STATUSES, true) ? $request->query('status') : null;
        $q = trim((string) $request->query('q'));

        $leads = Lead::with('customer')
            ->when($status, fn ($query) => $query->where('status', $status))
            ->when($q !== '', fn ($query) => $query->where(function ($w) use ($q) {
                $digits = preg_replace('/\D/', '', $q);
                $w->where('reference', 'like', "%{$q}%")
                    ->orWhereHas('customer', function ($c) use ($q, $digits) {
                        $c->where('name', 'like', "%{$q}%");
                        if ($digits !== '') {
                            $c->orWhere('phone', 'like', "%{$digits}%");
                        }
                    });
            }))
            ->orderByDesc('is_urgent')->latest()
            ->paginate(15)->withQueryString()
            ->through(fn ($l) => [
                'id' => $l->id, 'reference' => $l->reference, 'name' => $l->customer->name, 'phone' => $l->customer->phone,
                'move_type' => $l->move_type, 'move_date' => $l->move_date?->format('D, M j'), 'is_urgent' => $l->is_urgent,
                'status' => $l->status, 'unread' => $l->read_at === null, 'created' => $l->created_at->diffForHumans(),
            ]);

        $counts = Lead::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status');

        return Inertia::render('admin/leads', [
            'leads' => $leads,
            'counts' => $counts,
            'filters' => ['status' => $status, 'q' => $q],
            'statuses' => self::STATUSES,
        ]);
    }

    public function show(Lead $lead): Response
    {
        if ($lead->read_at === null) {
            $lead->forceFill(['read_at' => now()])->save();
        }
        $lead->load('customer', 'media');

        return Inertia::render('admin/lead', [
            'lead' => [
                'id' => $lead->id, 'reference' => $lead->reference, 'status' => $lead->status, 'is_urgent' => $lead->is_urgent,
                'move_type' => $lead->move_type, 'move_date' => $lead->move_date?->format('l, F j, Y'),
                'pickup_address' => $lead->pickup_address, 'dropoff_address' => $lead->dropoff_address,
                'home_size' => $lead->home_size, 'special_items' => $lead->special_items ?? [], 'notes' => $lead->notes,
                'internal_notes' => $lead->internal_notes, 'created' => $lead->created_at->format('M j, Y g:i A'),
                'photos' => $lead->media->map(fn ($m) => Storage::url($m->path))->all(),
                'quotes' => $lead->quotes()->latest()->get()->map(fn ($z) => ['id' => $z->id, 'number' => $z->number, 'total' => $z->total, 'status' => $z->status])->all(),
                'customer' => [
                    'name' => $lead->customer->name, 'phone' => $lead->customer->phone, 'email' => $lead->customer->email,
                    'other_requests' => $lead->customer->leads()->where('id', '!=', $lead->id)->count(),
                ],
            ],
            'statuses' => self::STATUSES,
        ]);
    }

    public function update(Request $request, Lead $lead): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(self::STATUSES)],
            'internal_notes' => ['nullable', 'string', 'max:3000'],
        ]);
        $lead->update($data);

        return back()->with('success', 'Lead updated.');
    }
}
