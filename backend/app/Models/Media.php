<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Media extends Model
{
    protected $fillable = [
        'uploader_id',
        'file_path',
        'file_type',
        'caption',
        'file_size',
        'taken_at',
    ];

    protected function casts(): array
    {
        return ['taken_at' => 'date'];
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploader_id');
    }
}
