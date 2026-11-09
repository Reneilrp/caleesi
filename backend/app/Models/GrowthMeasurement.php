<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GrowthMeasurement extends Model
{
    protected $fillable = ['recorded_by', 'measured_at', 'height_cm', 'weight_kg', 'notes'];

    protected function casts(): array
    {
        return ['measured_at' => 'date', 'height_cm' => 'float', 'weight_kg' => 'float'];
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
