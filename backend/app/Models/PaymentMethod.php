<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentMethod extends Model
{
    protected $fillable = ['owner_id', 'type', 'name', 'identifier', 'detail'];
}
