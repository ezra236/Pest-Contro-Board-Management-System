<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Location extends Model
{
    protected $fillable = ['name', 'district_id'];

    public function district()
    {
        return $this->belongsTo(\App\Models\setup\District::class);
    }

    public function subLocations()
    {
        return $this->hasMany(\App\Models\setup\SubLocation::class);
    }
}
