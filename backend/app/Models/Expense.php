<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Expense extends Model
{
    protected $fillable = ['fund_id', 'logged_by', 'amount', 'description', 'receipt_path', 'expended_at'];

    protected $casts = ['amount' => 'float', 'expended_at' => 'date:Y-m-d'];

    public function fund()
    {
        return $this->belongsTo(Fund::class);
    }

    public function logger()
    {
        return $this->belongsTo(User::class, 'logged_by');
    }
}
