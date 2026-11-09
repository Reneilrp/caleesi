<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fund extends Model
{
    protected $fillable = ['name', 'description', 'current_balance'];

    protected $casts = ['current_balance' => 'float'];
}
