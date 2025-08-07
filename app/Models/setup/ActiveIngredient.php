<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class ActiveIngredient extends Model
{
    protected $fillable = [
        'name', 'description', 'status',
    ];
}
