<?php

namespace App\Models\setup;

use Illuminate\Database\Eloquent\Model;

class Action extends Model
{
    protected $fillable = [
        'name',
        'description',
        'status',
        'category',
        'pest_id',
    ];

    public function pest()
    {
        return $this->belongsTo(Pest::class);
    }
}
