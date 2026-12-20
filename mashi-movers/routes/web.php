<?php

use Illuminate\Support\Facades\Route;

require __DIR__.'/public.php';
require __DIR__.'/admin.php';

// Keep the starter kit's route name so its built-in links keep working,
// and send everyone to the new dashboard.
Route::middleware('auth')->get('dashboard', fn () => redirect()->route('admin.home'))->name('dashboard');

foreach (['settings', 'auth'] as $file) {
    if (file_exists(__DIR__."/{$file}.php")) {
        require __DIR__."/{$file}.php";
    }
}
