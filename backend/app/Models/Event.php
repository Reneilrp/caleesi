<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = ['name', 'date', 'recurring'];

    protected $casts = ['date' => 'date:Y-m-d'];
}
