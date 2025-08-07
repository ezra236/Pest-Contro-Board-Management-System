<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $table = 'all_products';
    
    protected $fillable = [
        'name', 'type', 'registration_number', 'expiry_date', 'manufacturer', 'status', 'product_registration_type_id', 'product_class_id',
    ];

    public function milestones()
    {
        return $this->hasMany(\App\Models\setup\ProductMilestone::class);
    }

    public function registrationType()
    {
        return $this->belongsTo(\App\Models\setup\ProductRegistrationType::class, 'product_registration_type_id');
    }

    public function productClass()
    {
        return $this->belongsTo(\App\Models\setup\ProductClass::class);
    }
}
