<?php
namespace App\Models\setup;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductMilestone extends Model
{
    use HasFactory;
    protected $fillable = ['product_id', 'milestone_code_id', 'description', 'duration_days'];

    public function product()
    {
        return $this->belongsTo(\App\Models\setup\Product::class);
    }

    public function milestoneCode()
    {
        return $this->belongsTo(\App\Models\setup\MilestoneCode::class);
    }
}
