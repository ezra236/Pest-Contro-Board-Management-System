<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class ProductClass extends Model
{
    protected $fillable = [
        'name', 'description', 'status',
    ];

    public function products()
    {
        return $this->hasMany(\App\Models\Product::class);
    }
}
