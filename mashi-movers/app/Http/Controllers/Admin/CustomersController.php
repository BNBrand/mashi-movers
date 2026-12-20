<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CustomersController extends Controller
{
    public function index(Request $request): Response
    {
        $q = trim((string) $request->query('q'));
        $digits = preg_replace('/\D/', '', $q);

        $customers = Customer::withCount('leads')
            ->when($q !== '', fn ($x) => $x->where(function ($w) use ($q, $digits) {
                $w->where('name', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%");
                if ($digits !== '') {
                    $w->orWhere('phone', 'like', "%{$digits}%");
                }
            }))
            ->orderBy('name')->paginate(20)->withQueryString()
            ->through(fn ($c) => ['id' => $c->id, 'name' => $c->name, 'phone' => $c->phone, 'email' => $c->email, 'requests' => $c->leads_count]);

        return Inertia::render('admin/customers', ['customers' => $customers, 'q' => $q]);
    }

    public function show(Customer $customer): Response
    {
        $leads = $customer->leads()->with('quotes.job.invoices.payments')->latest()->get();
        $billed = 0.0;
        $paid = 0.0;

        $history = $leads->map(function ($l) use (&$billed, &$paid) {
            return [
                'id' => $l->id, 'reference' => $l->reference, 'move_type' => $l->move_type, 'status' => $l->status, 'created' => $l->created_at->format('M j, Y'),
                'quotes' => $l->quotes->map(function ($z) use (&$billed, &$paid) {
                    $inv = $z->job?->invoices->first();
                    if ($inv) {
                        $billed += $inv->amount;
                        $paid += $inv->payments->sum('amount');
                    }

                    return [
                        'id' => $z->id, 'number' => $z->number, 'total' => $z->total, 'status' => $z->status,
                        'job' => $z->job ? ['id' => $z->job->id, 'status' => $z->job->status, 'start' => $z->job->scheduled_start->format('M j, Y')] : null,
                        'invoice' => $inv ? ['id' => $inv->id, 'number' => $inv->number, 'status' => $inv->status] : null,
                    ];
                })->all(),
            ];
        });

        return Inertia::render('admin/customer', [
            'customer' => ['id' => $customer->id, 'name' => $customer->name, 'phone' => $customer->phone, 'email' => $customer->email, 'notes' => $customer->notes],
            'history' => $history,
            'money' => ['billed' => round($billed, 2), 'paid' => round($paid, 2), 'balance' => round($billed - $paid, 2)],
        ]);
    }

    public function update(Request $request, Customer $customer): RedirectResponse
    {
        $request->merge(['phone' => preg_replace('/\D/', '', (string) $request->input('phone'))]);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'digits_between:10,11', Rule::unique('customers', 'phone')->ignore($customer->id)],
            'email' => ['nullable', 'email', 'max:150'],
            'notes' => ['nullable', 'string', 'max:3000'],
        ], ['phone.unique' => 'Another customer already has this phone number.']);
        if (strlen($data['phone']) === 11 && $data['phone'][0] === '1') {
            $data['phone'] = substr($data['phone'], 1);
        }
        $customer->update($data);

        return back()->with('success', 'Customer saved.');
    }
}
