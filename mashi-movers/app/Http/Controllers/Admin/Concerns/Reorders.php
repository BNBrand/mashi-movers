<?php

namespace App\Http\Controllers\Admin\Concerns;

use Illuminate\Database\Eloquent\Model;

trait Reorders
{
    protected function nextOrder(string $class): int
    {
        return (int) $class::max('sort_order') + 1;
    }

    protected function swap(Model $item, string $direction): void
    {
        $q = $item::query();
        $neighbor = $direction === 'up'
            ? $q->where('sort_order', '<', $item->sort_order)->orderByDesc('sort_order')->first()
            : $q->where('sort_order', '>', $item->sort_order)->orderBy('sort_order')->first();

        if (! $neighbor) {
            return;
        }
        [$a, $b] = [$item->sort_order, $neighbor->sort_order];
        $item->update(['sort_order' => $b]);
        $neighbor->update(['sort_order' => $a]);
    }
}
