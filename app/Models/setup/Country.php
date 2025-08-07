<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Country extends Model
{
    protected $fillable = [
        'name', 'code', 'iso3', 'phone_code', 'currency', 'region', 'status'
    ];

    //
}
