<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class LicenseType extends Model
{
    protected $fillable = ['name', 'description', 'status'];
}
