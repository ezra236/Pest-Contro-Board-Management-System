<?php
namespace App\Models\setup;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MilestoneCode extends Model
{
    use HasFactory;
    protected $fillable = ['code', 'name'];

    public function productMilestones()
    {
        return $this->hasMany(\App\Models\setup\ProductMilestone::class);
    }
}
