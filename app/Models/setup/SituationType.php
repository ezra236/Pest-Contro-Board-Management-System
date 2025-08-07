<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class SituationType extends Model
{
    protected $fillable = [
        'code',
        'description',
        'usage_category',
        'primary_usage',
    ];
}
