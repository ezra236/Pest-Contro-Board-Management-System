<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\Carbon;

class Renewal extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'registration_no',
        'licence_no',
        'expiry',
        'licence_fees_paid',
        'receipt_no',
        'dated',
        'status',
        'trade_name',
        'company',
        'formulation',
        'product_id',
        'is_expired',
        'is_expiring'
    ];

    protected $casts = [
        'expiry' => 'date',
        'dated' => 'date',
        'licence_fees_paid' => 'decimal:2',
        'is_expired' => 'boolean',
        'is_expiring' => 'boolean'
    ];

    // Relationships
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'Active');
    }

    public function scopeExpired($query)
    {
        return $query->where('status', 'Expired');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'Pending');
    }

    public function scopeExpiringWithin($query, $days = 30)
    {
        $futureDate = Carbon::now()->addDays($days);
        return $query->where('expiry', '<=', $futureDate)
                    ->where('expiry', '>', Carbon::now())
                    ->where('status', 'Active');
    }

    // Accessors & Mutators
    protected function setExpiryAttribute($value)
    {
        $this->attributes['expiry'] = Carbon::parse($value)->format('Y-m-d');
        $this->updateExpiryStatus();
    }

    // Helper Methods
    public function updateExpiryStatus()
    {
        $now = Carbon::now();
        $expiry = Carbon::parse($this->attributes['expiry']);
        
        $this->attributes['is_expired'] = $expiry->isPast();
        $this->attributes['is_expiring'] = !$expiry->isPast() && $expiry->diffInDays($now) <= 30;
        
        if ($this->attributes['is_expired']) {
            $this->attributes['status'] = 'Expired';
        }
    }

    public function renew($data)
    {
        $this->fill($data);
        $this->status = 'Active';
        $this->updateExpiryStatus();
        $this->save();

        return $this;
    }

    public static function boot()
    {
        parent::boot();

        static::saving(function ($model) {
            $model->updateExpiryStatus();
        });
    }
} 