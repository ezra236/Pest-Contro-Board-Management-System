<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Premises extends Model
{
    protected $fillable = ['name', 'address', 'street_id', 'license_type_id', 'premises_type_id'];

    public function licenseType()
    {
        return $this->belongsTo(\App\Models\setup\LicenseType::class);
    }

    public function premisesType()
    {
        return $this->belongsTo(\App\Models\setup\PremisesType::class);
    }

    public function street()
    {
        return $this->belongsTo(\App\Models\setup\Street::class);
    }
}
