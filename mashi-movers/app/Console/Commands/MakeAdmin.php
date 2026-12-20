<?php

namespace App\Console\Commands;

use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

use function Laravel\Prompts\password;
use function Laravel\Prompts\text;

class MakeAdmin extends Command
{
    protected $signature = 'mashi:make-admin';

    protected $description = 'Create (or promote) an owner account that can use the whole dashboard';

    public function handle(): int
    {
        (new RolesAndPermissionsSeeder)->run();

        $name = text('Full name', required: true);
        $email = text('Email', required: true, validate: fn ($v) => filter_var($v, FILTER_VALIDATE_EMAIL) ? null : 'Enter a valid email address.');
        $pass = password('Password (at least 8 characters)', required: true, validate: fn ($v) => strlen($v) >= 8 ? null : 'Use at least 8 characters.');

        $user = User::where('email', $email)->first() ?? new User;
        $user->forceFill([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($pass),
            'active' => true,
            'email_verified_at' => now(),
        ])->save();
        $user->syncRoles(['admin']);

        $this->info("Done. {$email} can now sign in at /login and will land on /admin.");

        return self::SUCCESS;
    }
}
