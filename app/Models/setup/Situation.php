<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Situation extends Model
{
    protected $fillable = ['name', 'description', 'status', 'situation_type_id'];

    public function type()
    {
        return $this->belongsTo(\App\Models\setup\SituationType::class, 'situation_type_id');
    }

    public function category()
    {
        return $this->belongsTo(\App\Models\setup\SituationCategory::class, 'situation_category_id');
    }
}
