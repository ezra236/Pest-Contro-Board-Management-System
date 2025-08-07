<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class District extends Model
{
    protected $fillable = ['name', 'province_id'];

    public function province()
    {
        return $this->belongsTo(\App\Models\setup\Province::class);
    }

    public function locations()
    {
        return $this->hasMany(\App\Models\setup\Location::class);
    }
}
