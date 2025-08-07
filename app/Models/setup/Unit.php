<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Unit extends Model
{
    protected $fillable = ['name', 'symbol', 'description', 'status'];
}
