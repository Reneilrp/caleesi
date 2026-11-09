<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Gift extends Model
{
    protected $fillable = [
        'event_id',
        'gifter_id',
        'item_name',
        'registry_url',
        'price',
        'status',
    ];

    protected $casts = ['price' => 'float'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function gifter()
    {
        return $this->belongsTo(User::class, 'gifter_id');
    }
}
