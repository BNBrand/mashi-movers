<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/** Saves uploaded photos resized (and as WebP) plus a small thumbnail, on the public disk. */
class ImageStore
{
    public static function store(UploadedFile $file, string $dir, int $max = 1600, bool $png = false, string $field = 'photo'): string
    {
        $img = @imagecreatefromstring((string) file_get_contents($file->getRealPath()));
        if (! $img) {
            throw ValidationException::withMessages([$field => 'That file could not be read as a photo. Try a JPG, PNG or WebP.']);
        }
        $img = self::orient($img, $file);

        if ($png) {
            [$ext, $save] = ['png', fn ($i, $p) => imagepng($i, $p, 6)];
        } elseif (function_exists('imagewebp')) {
            [$ext, $save] = ['webp', fn ($i, $p) => imagewebp($i, $p, 82)];
        } else {
            [$ext, $save] = ['jpg', fn ($i, $p) => imagejpeg($i, $p, 85)];
        }

        $disk = Storage::disk('public');
        $disk->makeDirectory($dir);
        $name = Str::lower(Str::random(20));

        $save(self::fit($img, $max), $disk->path("{$dir}/{$name}.{$ext}"));
        $save(self::fit($img, 480), $disk->path("{$dir}/{$name}-thumb.{$ext}"));

        return "/storage/{$dir}/{$name}.{$ext}";
    }

    /** Remove a stored file and its thumbnail. Built-in site photos (/images/...) are never touched. */
    public static function delete(?string $path): void
    {
        if (! $path || ! str_starts_with($path, '/storage/')) {
            return;
        }
        $rel = substr($path, strlen('/storage/'));
        $disk = Storage::disk('public');
        $disk->delete($rel);
        $disk->delete(preg_replace('/(\.[a-z]+)$/', '-thumb$1', $rel));
    }

    private static function fit($img, int $max)
    {
        $w = imagesx($img);
        $h = imagesy($img);
        $long = max($w, $h);
        $out = $long > $max ? imagescale($img, (int) round($w * $max / $long), (int) round($h * $max / $long), IMG_BICUBIC) : $img;
        imagealphablending($out, false);
        imagesavealpha($out, true);

        return $out;
    }

    private static function orient($img, UploadedFile $file)
    {
        if (function_exists('exif_read_data') && in_array($file->getMimeType(), ['image/jpeg', 'image/jpg'], true)) {
            $exif = @exif_read_data($file->getRealPath());
            $o = $exif['Orientation'] ?? 1;
            $angle = [3 => 180, 6 => -90, 8 => 90][$o] ?? 0;
            if ($angle) {
                $img = imagerotate($img, $angle, 0);
            }
        }

        return $img;
    }
}
