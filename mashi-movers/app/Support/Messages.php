<?php

namespace App\Support;

use App\Models\Setting;

/** Fills the message templates (edited in the dashboard) with real details. */
class Messages
{
    public const KEYS = ['tpl_quote_ready', 'tpl_booking_confirmed', 'tpl_reminder', 'tpl_review_request'];

    public static function render(string $key, array $vars = []): string
    {
        $s = Setting::site();
        $vars += ['business' => $s['business_name'], 'review_link' => self::reviewLink($s)];
        $text = (string) $s[$key];
        foreach ($vars as $k => $v) {
            $text = str_replace('{'.$k.'}', (string) $v, $text);
        }

        return $text;
    }

    private static function reviewLink(array $s): string
    {
        foreach ($s['links'] as $l) {
            if (($l['icon'] ?? '') === 'yelp') {
                return $l['url'];
            }
        }

        return $s['links'][0]['url'] ?? url('/');
    }
}
