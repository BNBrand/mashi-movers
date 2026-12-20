<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Closure;
use App\Support\Messages;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class ShareSiteData
{
    public function handle(Request $request, Closure $next): Response
    {
        // Message templates are private to the team, so they are not sent to the public site.
        Inertia::share('site', fn () => Arr::except(Setting::site(), Messages::KEYS));

        return $next($request);
    }
}
