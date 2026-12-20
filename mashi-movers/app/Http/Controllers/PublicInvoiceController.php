<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\InvoicesController;
use App\Models\Invoice;

class PublicInvoiceController extends Controller
{
    public function pdf(string $token)
    {
        return InvoicesController::pdfResponse(Invoice::where('secure_token', $token)->firstOrFail());
    }
}
