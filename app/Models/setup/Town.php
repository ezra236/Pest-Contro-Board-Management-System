<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Town extends Model
{
    protected $fillable = ['name', 'sub_location_id'];

    public function subLocation()
    {
        return $this->belongsTo(\App\Models\setup\SubLocation::class);
    }

    public function streets()
    {
        return $this->hasMany(\App\Models\setup\Street::class);
    }
}
