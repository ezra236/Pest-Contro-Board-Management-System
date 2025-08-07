<?php
namespace App\Models\setup;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductRegistrationType extends Model
{
    use HasFactory;
    protected $fillable = ['name', 'description'];

    public function products()
    {
        return $this->hasMany(\App\Models\setup\Product::class);
    }
}
