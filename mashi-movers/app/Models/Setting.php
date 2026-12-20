<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

/**
 * Site settings edited from the dashboard. Anything not saved yet falls back to DEFAULTS,
 * so the public site always has something to show.
 */
class Setting extends Model
{
    protected $fillable = ['key', 'value'];

    public const DEFAULTS = [
        'business_name' => 'MASHI Movers',
        'site_title' => 'Movers in Baltimore and Windsor Mill, MD',
        'meta_description' => 'Local and long-distance movers in Baltimore, Windsor Mill and Columbia, MD. Packing, furniture assembly, hot tubs, TV mounting and junk removal. Flat-rate pricing, free quote.',
        'slogan_1' => 'U say it…',
        'slogan_2' => 'We move it!',
        'hero_text' => 'Local and long-distance movers in Baltimore and Windsor Mill. Flat-rate pricing and a free written quote.',
        'logo' => '/images/logo.png',
        'phone' => '443-522-8937',
        'wa_number' => '14435228937',
        'email' => 'mashimovers@gmail.com',
        'address_street' => '8229 Liberty Rd',
        'address_city' => 'Windsor Mill',
        'address_state' => 'MD',
        'address_zip' => '21244',
        'lat' => 39.35561,
        'lng' => -76.76479,
        'hours' => [
            ['days' => 'Monday to Saturday', 'time' => 'Call or text any time'],
            ['days' => 'Sunday', 'time' => '9 AM to 5 PM'],
        ],
        'links' => [
            ['label' => 'Facebook', 'url' => 'https://www.facebook.com/p/MASHI-Movers-100050373223895/', 'icon' => 'facebook'],
            ['label' => 'Yelp', 'url' => 'https://m.yelp.com/biz/mashi-movers-windsor-mill-2', 'icon' => 'yelp'],
            ['label' => 'BBB', 'url' => 'https://www.bbb.org/us/md/baltimore/profile/moving-companies/mashi-movers-0011-90284383', 'icon' => 'bbb'],
        ],
        'about_heading' => 'A Maryland mover you can call any time',
        'about_body' => "MASHI Movers LLC is a moving, hauling and handyman company based in Windsor Mill, Maryland. We were incorporated in August 2017 and are run by Fred Klainda Gama.\n\nWe move homes and offices around Baltimore, Columbia and Annapolis, and make interstate runs to Washington D.C., Philadelphia and New York. Our BBB file has an A+ rating.",
        'owner_name' => 'Fred Klainda Gama',
        'owner_label' => 'Fred, owner',
        'since' => 2017,
        'about_photo' => '/images/photos/branded-pickup-with-load.webp',
        'owner_photo' => '/images/photos/owner-photo-in-vehicle.webp',
        'areas_local' => ['Windsor Mill', 'Milford Mill', 'Baltimore', 'Columbia', 'Annapolis'],
        'areas_interstate' => ['Washington, D.C.', 'Philadelphia', 'New York'],
        'tpl_quote_ready' => "Hi {name}, your quote {number} from {business} is ready: {link}\nTotal: {total}. You can read it and accept it online. Questions? Just reply here.",
        'tpl_booking_confirmed' => 'Hi {name}, you are booked with {business} for {date} at {time}. Address: {address}. See you then!',
        'tpl_reminder' => 'Hi {name}, a reminder that {business} is coming on {date} at {time} to {address}. Reply here if anything changes.',
        'tpl_review_request' => 'Hi {name}, thank you for choosing {business}! If you were happy with our work, a quick review helps a lot: {review_link}',
    ];

    /** Everything the public site needs, defaults filled in. */
    public static function site(): array
    {
        return Cache::rememberForever('site.settings', function () {
            $saved = static::query()->pluck('value', 'key')
                ->map(fn ($v) => json_decode($v, true))
                ->reject(fn ($v) => $v === null)
                ->all();

            $s = array_replace(self::DEFAULTS, $saved);
            $s['address'] = "{$s['address_street']}, {$s['address_city']}, {$s['address_state']} {$s['address_zip']}";

            return $s;
        });
    }

    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            static::updateOrCreate(['key' => $key], ['value' => json_encode($value, JSON_UNESCAPED_UNICODE)]);
        }
        Cache::forget('site.settings');
    }

    public static function forget(string ...$keys): void
    {
        static::whereIn('key', $keys)->delete();
        Cache::forget('site.settings');
    }
}
