<?php

namespace App\Http\Middleware;

use App\Models\Lead;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ShareAdminData
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user) {
            Inertia::share('admin', fn () => [
                'role' => $user->getRoleNames()->first(),
                'can' => $user->getAllPermissions()->pluck('name')->values()->all(),
                'newLeads' => $user->can('leads.manage') ? Lead::whereNull('read_at')->count() : 0,
                'flash' => session('success'),
                'warning' => session('warning'),
            ]);
        }

        return $next($request);
    }
}
