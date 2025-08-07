<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Pest extends Model
{
    protected $fillable = [
        'name',
        'scientific_name',
        'description',
        'status',
    ];
}
