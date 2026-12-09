<?php

namespace App\Http\Controllers\Admin\Concerns;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

trait HandlesImages
{
    protected function storeImage(?UploadedFile $file, ?string $existing = null, string $folder = 'menu'): ?string
    {
        if (! $file) {
            return $existing;
        }

        $directory = public_path('assets/images/'.$folder);

        if (! is_dir($directory)) {
            mkdir($directory, 0755, true);
        }

        $base = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'image';
        $filename = $base.'-'.Str::lower(Str::random(6)).'.'.strtolower($file->getClientOriginalExtension());

        $file->move($directory, $filename);

        $this->deleteImage($existing, $folder);

        return 'assets/images/'.$folder.'/'.$filename;
    }

    protected function deleteImage(?string $path, string $folder = 'menu'): void
    {
        if (! $path) {
            return;
        }

        $prefix = 'assets/images/'.$folder.'/';

        if (! str_starts_with($path, $prefix)) {
            return;
        }

        $full = public_path($path);

        if (is_file($full)) {
            @unlink($full);
        }
    }
}
