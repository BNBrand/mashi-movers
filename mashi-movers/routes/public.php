<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\PublicInvoiceController;
use App\Http\Controllers\PublicQuoteController;
use App\Http\Controllers\QuoteController;
use App\Http\Middleware\ShareSiteData;
use Illuminate\Support\Facades\Route;

Route::middleware(ShareSiteData::class)->group(function () {
    Route::get('/', HomeController::class)->name('home');

    Route::get('/quote', [QuoteController::class, 'create'])->name('quote');
    Route::post('/quote', [QuoteController::class, 'store'])->middleware('throttle:5,10')->name('quote.store');
    Route::get('/quote/sent', [QuoteController::class, 'sent'])->name('quote.sent');

    // The customer's own quote page, reached by the private link we send them.
    Route::get('/q/{token}', [PublicQuoteController::class, 'show'])->name('quote.view');
    Route::post('/q/{token}/accept', [PublicQuoteController::class, 'accept'])->middleware('throttle:10,10');
});

Route::get('/q/{token}/pdf', [PublicQuoteController::class, 'pdf']);
Route::get('/i/{token}', [PublicInvoiceController::class, 'pdf']);

Route::get('/sitemap.xml', function () {
    $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        .'<url><loc>'.e(url('/')).'</loc></url><url><loc>'.e(url('/quote')).'</loc></url></urlset>';

    return response($xml, 200, ['Content-Type' => 'application/xml']);
});
