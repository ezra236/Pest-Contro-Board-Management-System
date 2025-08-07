<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class License extends Model
{
    protected $fillable = [
        'company_id',
        'premises_id',
        'license_type_id',
        'license_number',
        'issue_date',
        'expiry_date',
        'status',
        'notes',
    ];

    public function company()
    {
        return $this->belongsTo(\App\Models\setup\Company::class);
    }
    public function premises()
    {
        return $this->belongsTo(\App\Models\setup\Premise::class);
    }
    public function licenseType()
    {
        return $this->belongsTo(\App\Models\setup\LicenseType::class);
    }
}
