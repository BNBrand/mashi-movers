<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    private const ROLES = ['admin', 'staff', 'crew'];

    public function index(): Response
    {
        return Inertia::render('admin/users', [
            'users' => User::orderBy('name')->get()->map(fn ($u) => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->getRoleNames()->first(),
                'phone' => $u->phone,
                'active' => (bool) $u->active,
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['required', Password::min(8)],
            'role' => ['required', Rule::in(self::ROLES)],
        ]);

        $user = new User;
        $user->forceFill([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make($data['password']),
            'active' => true,
            'email_verified_at' => now(),
        ])->save();
        $user->syncRoles([$data['role']]);

        return back()->with('success', "{$user->name} was added.");
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['required', Rule::in(self::ROLES)],
            'active' => ['required', 'boolean'],
        ]);

        // Never lock the business out: keep at least one active owner.
        if ($user->hasRole('admin') && ($data['role'] !== 'admin' || ! $data['active'])) {
            $others = User::role('admin')->where('active', true)->where('id', '!=', $user->id)->count();
            if ($others === 0) {
                return back()->withErrors(['role' => 'There must be at least one active owner account.']);
            }
        }

        $user->forceFill(['name' => $data['name'], 'email' => $data['email'], 'phone' => $data['phone'] ?? null, 'active' => $data['active']])->save();
        $user->syncRoles([$data['role']]);

        return back()->with('success', "{$user->name} was updated.");
    }

    public function password(Request $request, User $user): RedirectResponse
    {
        $data = $request->validate(['password' => ['required', 'confirmed', Password::min(8)]]);

        $user->forceFill(['password' => Hash::make($data['password'])])->save();

        // Sign the person out everywhere so the old password stops working at once.
        if (Schema::hasTable('sessions')) {
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        return back()->with('success', "New password set for {$user->name}. Give it to them in person or by message.");
    }
}
