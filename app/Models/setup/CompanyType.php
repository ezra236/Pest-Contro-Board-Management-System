<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class CompanyType extends Model
{
    protected $fillable = ['name'];

    public function companies()
    {
        return $this->hasMany(\App\Models\setup\Company::class);
    }
}
