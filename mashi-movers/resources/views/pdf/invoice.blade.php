<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{{ $i->number }}</title>@include('pdf._style')</head>
<body>
@php($c = $i->job->quote->lead->customer)
@php($paid = $i->payments->sum('amount'))
<table class="head"><tr>
    <td>@if($logo)<img class="logo" src="{{ $logo }}" alt="">@else<strong style="font-size:18px">{{ $s['business_name'] }}</strong>@endif
        <div class="muted" style="margin-top:6px">{{ $s['address'] }}<br>{{ $s['phone'] }} · {{ $s['email'] }}</div></td>
    <td class="right"><h1>INVOICE</h1><div><strong>{{ $i->number }}</strong></div>
        <div class="muted">Issued: {{ ($i->issued_on ?? $i->created_at)->format('F j, Y') }}</div></td>
</tr></table>
<div class="stripe"></div>

<table><tr>
    <td style="width:50%;vertical-align:top"><strong>Billed to</strong><br>{{ $c->name }}<br>{{ $c->phone }}@if($c->email)<br>{{ $c->email }}@endif</td>
    <td style="width:50%;vertical-align:top"><strong>Job</strong><br>{{ $i->job->quote->lead->move_type }} · {{ $i->job->scheduled_start->format('D, M j, Y') }}<br>Quote {{ $i->job->quote->number }}</td>
</tr></table>

<table class="items" style="margin-top:16px">
    <thead><tr><th>Description</th><th class="right">Amount</th></tr></thead>
    <tbody>
    @foreach($i->job->quote->line_items as $l)
        <tr><td>{{ $l['description'] }}@if($l['quantity'] != 1) <span class="muted">({{ rtrim(rtrim(number_format($l['quantity'], 2), '0'), '.') }} × ${{ number_format($l['unit_price'], 2) }})</span>@endif</td><td class="right">${{ number_format($l['total'], 2) }}</td></tr>
    @endforeach
    </tbody>
    <tfoot>
        <tr class="total"><td class="right">Invoice total</td><td class="right">${{ number_format($i->amount, 2) }}</td></tr>
    </tfoot>
</table>

@if($i->payments->count())
<table class="items" style="margin-top:14px">
    <thead><tr><th>Payment received</th><th>Method</th><th class="right">Amount</th></tr></thead>
    <tbody>@foreach($i->payments as $p)<tr><td>{{ $p->paid_at->format('M j, Y') }}</td><td>{{ ucfirst($p->method) }}</td><td class="right">${{ number_format($p->amount, 2) }}</td></tr>@endforeach</tbody>
</table>
@endif

<table style="margin-top:12px"><tr><td class="right" style="font-size:14px"><strong>Balance due: ${{ number_format(max(0, $i->amount - $paid), 2) }}</strong>
    @if($i->status === 'paid') &nbsp;<span class="badge">PAID IN FULL</span>@endif</td></tr></table>

@if($i->notes)<div class="box"><strong>Notes</strong><br>{!! nl2br(e($i->notes)) !!}</div>@endif
<p class="muted" style="margin-top:18px">Thank you for choosing {{ $s['business_name'] }}.</p>
</body></html>
