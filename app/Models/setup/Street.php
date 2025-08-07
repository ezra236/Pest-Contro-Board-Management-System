<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Street extends Model
{
    protected $fillable = ['name', 'town_id', 'status'];

    public function town()
    {
        return $this->belongsTo(\App\Models\setup\Town::class);
    }
}
