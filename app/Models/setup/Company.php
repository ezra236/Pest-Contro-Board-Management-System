<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    protected $fillable = [
        'name',
        'address',
        'street',
        'company_type_id',
    ];

    public function companyType()
    {
        return $this->belongsTo(\App\Models\setup\CompanyType::class);
    }

    public function street()
    {
        return $this->belongsTo(Street::class);
    }

    public function town()
    {
        return $this->belongsTo(\App\Models\setup\Town::class);
    }

    public function district()
    {
        return $this->belongsTo(\App\Models\setup\District::class);
    }

    public function country()
    {
        return $this->belongsTo(\App\Models\setup\Country::class);
    }
}
