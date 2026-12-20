<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>{{ $q->number }}</title>@include('pdf._style')</head>
<body>
<table class="head"><tr>
    <td>@if($logo)<img class="logo" src="{{ $logo }}" alt="">@else<strong style="font-size:18px">{{ $s['business_name'] }}</strong>@endif
        <div class="muted" style="margin-top:6px">{{ $s['address'] }}<br>{{ $s['phone'] }} · {{ $s['email'] }}</div></td>
    <td class="right"><h1>QUOTE</h1><div><strong>{{ $q->number }}</strong></div>
        <div class="muted">Date: {{ $q->created_at->format('F j, Y') }}</div>
        @if($q->valid_until)<div class="muted">Valid until: {{ $q->valid_until->format('F j, Y') }}</div>@endif</td>
</tr></table>
<div class="stripe"></div>

<table><tr>
    <td style="width:50%;vertical-align:top"><strong>Prepared for</strong><br>{{ $q->lead->customer->name }}<br>{{ $q->lead->customer->phone }}@if($q->lead->customer->email)<br>{{ $q->lead->customer->email }}@endif</td>
    <td style="width:50%;vertical-align:top"><strong>The job</strong><br>{{ $q->lead->move_type }}@if($q->lead->move_date) · {{ $q->lead->move_date->format('D, M j, Y') }}@endif
        @if($q->lead->pickup_address)<br>From: {{ $q->lead->pickup_address }}@endif
        @if($q->lead->dropoff_address)<br>To: {{ $q->lead->dropoff_address }}@endif</td>
</tr></table>

<table class="items" style="margin-top:16px">
    <thead><tr><th>Description</th><th class="right">{{ $q->type === 'hourly' ? 'Hours' : 'Qty' }}</th><th class="right">{{ $q->type === 'hourly' ? 'Rate' : 'Price' }}</th><th class="right">Amount</th></tr></thead>
    <tbody>
    @foreach($q->line_items as $i)
        <tr><td>{{ $i['description'] }}</td><td class="right">{{ rtrim(rtrim(number_format($i['quantity'], 2), '0'), '.') }}</td><td class="right">${{ number_format($i['unit_price'], 2) }}</td><td class="right">${{ number_format($i['total'], 2) }}</td></tr>
    @endforeach
    </tbody>
    <tfoot><tr class="total"><td colspan="3" class="right">Total{{ $q->type === 'flat' ? ' (flat rate)' : '' }}</td><td class="right">${{ number_format($q->total, 2) }}</td></tr></tfoot>
</table>

@if($q->notes)<div class="box"><strong>Notes and terms</strong><br>{!! nl2br(e($q->notes)) !!}</div>@endif

@if($q->status === 'accepted')
    <div class="box"><span class="badge">ACCEPTED</span> by {{ $q->accepted_name }} on {{ $q->accepted_at->format('F j, Y g:i A') }}</div>
@endif

<p class="muted" style="margin-top:18px">Any change to the load or the job is written on this quote and agreed with you before work starts. {{ $s['slogan_1'] }} {{ $s['slogan_2'] }}</p>
</body></html>
