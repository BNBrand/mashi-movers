<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MovingJob;
use App\Models\Truck;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FleetController extends Controller
{
    public function index(): Response
    {
        $upcoming = fn ($q) => $q->whereIn('status', ['scheduled', 'in_progress'])->where('scheduled_start', '>=', today());

        return Inertia::render('admin/fleet', [
            'trucks' => Truck::orderBy('name')->get()->map(fn ($t) => [
                'id' => $t->id, 'name' => $t->name, 'plate' => $t->plate, 'capacity' => $t->capacity, 'active' => (bool) $t->active,
                'upcoming' => MovingJob::where('truck_id', $t->id)->where($upcoming)->count(),
            ]),
            'crew' => User::role('crew')->orderBy('name')->get()->map(fn ($u) => [
                'id' => $u->id, 'name' => $u->name, 'phone' => $u->phone, 'email' => $u->email, 'active' => (bool) $u->active,
                'upcoming' => MovingJob::whereHas('crew', fn ($c) => $c->where('users.id', $u->id))->where($upcoming)->count(),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        Truck::create($this->validated($request));

        return back()->with('success', 'Truck added.');
    }

    public function update(Request $request, Truck $truck): RedirectResponse
    {
        $truck->update($this->validated($request));

        return back()->with('success', 'Truck saved.');
    }

    public function destroy(Truck $truck): RedirectResponse
    {
        $truck->delete();

        return back()->with('success', 'Truck deleted. Jobs that used it stay, without a truck.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'plate' => ['nullable', 'string', 'max:20'],
            'capacity' => ['nullable', 'string', 'max:60'],
            'active' => ['required', 'boolean'],
        ]);
    }
}
