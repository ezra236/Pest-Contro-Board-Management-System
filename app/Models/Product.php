<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'trade_name',
        'registration_no',
        'active_ingredients',
        'company',
        'status',
        'registration_date',
        'registration_expiry_date',
        'common_name',
        'chemical_name',
        'product_classification',
        'formulation',
        'concentration',
        'main_pest',
        'manufacturer',
        'country_of_origin',
        'registrant',
        'agent',
        'situation_of_use',
        'uses',
        'application_method',
        'precautions',
        'registration_type'
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'registration_date' => 'date',
        'registration_expiry_date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * The attributes that should be appended to arrays.
     *
     * @var array<int, string>
     */
    protected $appends = [
        'is_expired',
        'days_until_expiry'
    ];

    /**
     * Check if product registration is expired
     *
     * @return bool
     */
    public function getIsExpiredAttribute(): bool
    {
        if (!$this->registration_expiry_date) {
            return false;
        }
        
        return $this->registration_expiry_date->isPast();
    }

    /**
     * Get days until expiry
     *
     * @return int|null
     */
    public function getDaysUntilExpiryAttribute(): ?int
    {
        if (!$this->registration_expiry_date) {
            return null;
        }
        
        return now()->diffInDays($this->registration_expiry_date, false);
    }

    /**
     * Scope for searching products
     *
     * @param Builder $query
     * @param string $search
     * @return Builder
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where(function ($q) use ($search) {
            $q->where('trade_name', 'LIKE', "%{$search}%")
              ->orWhere('registration_no', 'LIKE', "%{$search}%")
              ->orWhere('active_ingredients', 'LIKE', "%{$search}%")
              ->orWhere('company', 'LIKE', "%{$search}%")
              ->orWhere('common_name', 'LIKE', "%{$search}%")
              ->orWhere('manufacturer', 'LIKE', "%{$search}%");
        });
    }

    /**
     * Scope for filtering by status
     *
     * @param Builder $query
     * @param string $status
     * @return Builder
     */
    public function scopeByStatus(Builder $query, string $status): Builder
    {
        return $query->where('status', $status);
    }

    /**
     * Scope for filtering by company
     *
     * @param Builder $query
     * @param string $company
     * @return Builder
     */
    public function scopeByCompany(Builder $query, string $company): Builder
    {
        return $query->where('company', $company);
    }

    /**
     * Scope for filtering by classification
     *
     * @param Builder $query
     * @param string $classification
     * @return Builder
     */
    public function scopeByClassification(Builder $query, string $classification): Builder
    {
        return $query->where('product_classification', $classification);
    }

    /**
     * Scope for active products
     *
     * @param Builder $query
     * @return Builder
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'Active');
    }

    /**
     * Scope for products expiring soon (within 90 days)
     *
     * @param Builder $query
     * @param int $days
     * @return Builder
     */
    public function scopeExpiringSoon(Builder $query, int $days = 90): Builder
    {
        return $query->where('registration_expiry_date', '<=', now()->addDays($days))
                    ->where('registration_expiry_date', '>', now());
    }

    /**
     * Scope for expired products
     *
     * @param Builder $query
     * @return Builder
     */
    public function scopeExpired(Builder $query): Builder
    {
        return $query->where('registration_expiry_date', '<', now());
    }

    /**
     * Get all unique companies
     *
     * @return \Illuminate\Support\Collection
     */
    public static function getUniqueCompanies()
    {
        return static::select('company')
                    ->distinct()
                    ->whereNotNull('company')
                    ->orderBy('company')
                    ->pluck('company');
    }

    /**
     * Get products statistics
     *
     * @return array
     */
    public static function getStatistics(): array
    {
        return [
            'total' => static::count(),
            'active' => static::where('status', 'Active')->count(),
            'pending' => static::where('status', 'Pending')->count(),
            'inactive' => static::where('status', 'Inactive')->count(),
            'expired' => static::where('status', 'Expired')->count(),
            'expiring_soon' => static::expiringSoon()->count(),
            'companies' => static::getUniqueCompanies()->count(),
        ];
    }
}
