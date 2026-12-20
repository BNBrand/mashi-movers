<?php

use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\CalendarController;
use App\Http\Controllers\Admin\CustomersController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\FleetController;
use App\Http\Controllers\Admin\GalleryController;
use App\Http\Controllers\Admin\HomeController;
use App\Http\Controllers\Admin\InvoicesController;
use App\Http\Controllers\Admin\JobsController;
use App\Http\Controllers\Admin\LeadController;
use App\Http\Controllers\Admin\MyJobsController;
use App\Http\Controllers\Admin\PricingController;
use App\Http\Controllers\Admin\QuotesController;
use App\Http\Controllers\Admin\ReportsController;
use App\Http\Controllers\Admin\ReviewController;
use App\Http\Controllers\Admin\ServiceController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Middleware\ShareAdminData;
use App\Http\Middleware\ShareSiteData;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Middleware\PermissionMiddleware as Can;

// No public sign-up, no email-based password reset, no email verification:
// the owner creates staff accounts and resets their passwords in the dashboard.
// These routes are registered before the starter kit's auth routes, so they win.
Route::any('{path}', fn () => abort(404))
    ->where('path', 'register|forgot-password|reset-password(/.*)?|verify-email(/.*)?|email/verification-notification');

Route::middleware(['auth', EnsureUserIsActive::class, ShareSiteData::class, ShareAdminData::class])
    ->prefix('admin')->name('admin.')->group(function () {
        Route::get('/', HomeController::class)->name('home');
        Route::get('account', [AccountController::class, 'edit'])->name('account');
        Route::put('account/password', [AccountController::class, 'password'])->name('account.password');

        Route::middleware(Can::using('leads.manage'))->group(function () {
            Route::get('leads', [LeadController::class, 'index'])->name('leads');
            Route::get('leads/{lead}', [LeadController::class, 'show'])->name('leads.show');
            Route::put('leads/{lead}', [LeadController::class, 'update'])->name('leads.update');
        });

        Route::middleware(Can::using('quotes.manage'))->group(function () {
            Route::get('quotes', [QuotesController::class, 'index'])->name('quotes');
            Route::get('quotes/create', [QuotesController::class, 'create'])->name('quotes.create');
            Route::post('quotes', [QuotesController::class, 'store'])->name('quotes.store');
            Route::get('quotes/{quote}', [QuotesController::class, 'show'])->name('quotes.show');
            Route::put('quotes/{quote}', [QuotesController::class, 'update']);
            Route::post('quotes/{quote}/status', [QuotesController::class, 'status']);
            Route::delete('quotes/{quote}', [QuotesController::class, 'destroy']);
            Route::get('quotes/{quote}/pdf', [QuotesController::class, 'pdf'])->name('quotes.pdf');
        });

        Route::middleware(Can::using('jobs.manage'))->group(function () {
            Route::get('jobs', [JobsController::class, 'index'])->name('jobs');
            Route::get('jobs/create', [JobsController::class, 'create'])->name('jobs.create');
            Route::post('jobs', [JobsController::class, 'store'])->name('jobs.store');
            Route::get('jobs/{job}', [JobsController::class, 'show'])->name('jobs.show');
            Route::put('jobs/{job}', [JobsController::class, 'update']);
            Route::delete('jobs/{job}', [JobsController::class, 'destroy']);
            Route::get('today', [JobsController::class, 'today'])->name('today');

            Route::get('fleet', [FleetController::class, 'index'])->name('fleet');
            Route::post('trucks', [FleetController::class, 'store']);
            Route::put('trucks/{truck}', [FleetController::class, 'update']);
            Route::delete('trucks/{truck}', [FleetController::class, 'destroy']);
        });

        Route::get('calendar', CalendarController::class)->name('calendar')->middleware(Can::using('calendar.view'));

        Route::middleware(Can::using('jobs.own'))->group(function () {
            Route::get('my-jobs', [MyJobsController::class, 'index'])->name('my-jobs');
            Route::post('my-jobs/{job}/status', [MyJobsController::class, 'status']);
        });

        Route::middleware(Can::using('customers.manage'))->group(function () {
            Route::get('customers', [CustomersController::class, 'index'])->name('customers');
            Route::get('customers/{customer}', [CustomersController::class, 'show'])->name('customers.show');
            Route::put('customers/{customer}', [CustomersController::class, 'update']);
        });

        Route::middleware(Can::using('invoices.manage'))->group(function () {
            Route::get('invoices', [InvoicesController::class, 'index'])->name('invoices');
            Route::get('invoices/create', [InvoicesController::class, 'create'])->name('invoices.create');
            Route::post('invoices', [InvoicesController::class, 'store'])->name('invoices.store');
            Route::get('invoices/{invoice}', [InvoicesController::class, 'show'])->name('invoices.show');
            Route::put('invoices/{invoice}', [InvoicesController::class, 'update']);
            Route::delete('invoices/{invoice}', [InvoicesController::class, 'destroy']);
            Route::get('invoices/{invoice}/pdf', [InvoicesController::class, 'pdf'])->name('invoices.pdf');
            Route::post('invoices/{invoice}/payments', [InvoicesController::class, 'addPayment']);
            Route::delete('invoices/{invoice}/payments/{payment}', [InvoicesController::class, 'deletePayment']);
        });

        Route::middleware(Can::using('reports.view'))->group(function () {
            Route::get('reports', [ReportsController::class, 'index'])->name('reports');
            Route::get('export/{type}', [ReportsController::class, 'export']);
        });

        Route::middleware(Can::using('pricing.manage'))->group(function () {
            Route::get('pricing', [PricingController::class, 'index'])->name('pricing');
            Route::post('pricing/rules', [PricingController::class, 'storeRule']);
            Route::put('pricing/rules/{rule}', [PricingController::class, 'updateRule']);
            Route::delete('pricing/rules/{rule}', [PricingController::class, 'destroyRule']);
            Route::post('pricing/templates', [PricingController::class, 'updateTemplates']);
        });

        Route::middleware(Can::using('settings.manage'))->group(function () {
            Route::get('settings', [SettingsController::class, 'edit'])->name('settings');
            Route::post('settings', [SettingsController::class, 'update'])->name('settings.update');
        });

        Route::middleware(Can::using('content.manage'))->group(function () {
            Route::get('services', [ServiceController::class, 'index'])->name('services');
            Route::post('services', [ServiceController::class, 'store']);
            Route::post('services/{service}', [ServiceController::class, 'update']);
            Route::delete('services/{service}', [ServiceController::class, 'destroy']);
            Route::post('services/{service}/move', [ServiceController::class, 'move']);

            Route::get('gallery', [GalleryController::class, 'index'])->name('gallery');
            Route::post('gallery', [GalleryController::class, 'store']);
            Route::put('gallery/{item}', [GalleryController::class, 'update']);
            Route::delete('gallery/{item}', [GalleryController::class, 'destroy']);
            Route::post('gallery/{item}/move', [GalleryController::class, 'move']);

            Route::get('faqs', [FaqController::class, 'index'])->name('faqs');
            Route::post('faqs', [FaqController::class, 'store']);
            Route::put('faqs/{faq}', [FaqController::class, 'update']);
            Route::delete('faqs/{faq}', [FaqController::class, 'destroy']);
            Route::post('faqs/{faq}/move', [FaqController::class, 'move']);
        });

        Route::middleware(Can::using('reviews.manage'))->group(function () {
            Route::get('reviews', [ReviewController::class, 'index'])->name('reviews');
            Route::post('reviews', [ReviewController::class, 'store']);
            Route::put('reviews/{review}', [ReviewController::class, 'update']);
            Route::delete('reviews/{review}', [ReviewController::class, 'destroy']);
            Route::post('reviews/{review}/move', [ReviewController::class, 'move']);
        });

        Route::middleware(Can::using('users.manage'))->group(function () {
            Route::get('users', [UserController::class, 'index'])->name('users');
            Route::post('users', [UserController::class, 'store'])->name('users.store');
            Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
            Route::put('users/{user}/password', [UserController::class, 'password'])->name('users.password');
        });
    });
