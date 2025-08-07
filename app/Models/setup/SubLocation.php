<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class SubLocation extends Model
{
    protected $fillable = ['name', 'location_id'];

    public function location()
    {
        return $this->belongsTo(\App\Models\setup\Location::class);
    }

    public function towns()
    {
        return $this->hasMany(\App\Models\setup\Town::class);
    }
}
