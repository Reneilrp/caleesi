<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Contribution extends Model
{
    protected $fillable = ['fund_id', 'contributor_id', 'amount', 'notes', 'contributed_at'];

    protected $casts = ['amount' => 'float', 'contributed_at' => 'date:Y-m-d'];

    public function fund()
    {
        return $this->belongsTo(Fund::class);
    }

    public function contributor()
    {
        return $this->belongsTo(User::class, 'contributor_id');
    }
}
