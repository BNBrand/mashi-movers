<?php

namespace App\Support;

use App\Models\Setting;

class PdfAssets
{
    /** The site logo as an inline image, so the PDF never needs to look up a file path. */
    public static function logo(): ?string
    {
        $logo = Setting::site()['logo'] ?? null;
        if (! $logo) {
            return null;
        }
        $path = str_starts_with($logo, '/storage/') ? storage_path('app/public/'.substr($logo, 9)) : public_path(ltrim($logo, '/'));
        if (! is_file($path)) {
            return null;
        }
        $mime = str_ends_with($path, '.png') ? 'image/png' : (str_ends_with($path, '.webp') ? 'image/webp' : 'image/jpeg');

        return "data:{$mime};base64,".base64_encode((string) file_get_contents($path));
    }
}
