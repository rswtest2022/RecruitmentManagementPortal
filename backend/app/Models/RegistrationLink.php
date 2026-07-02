<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class RegistrationLink extends Model
{
    protected $fillable = [
        'token',
        'name',
        'source',
        'created_by',
        'is_active',
        'max_registrations',
        'registrations_count',
        'expires_at',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'expires_at' => 'datetime',
        'max_registrations' => 'integer',
        'registrations_count' => 'integer',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function candidates(): HasMany
    {
        return $this->hasMany(Candidate::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            });
    }

    public function isValid(): bool
    {
        if (!$this->is_active) {
            return false;
        }
        if ($this->expires_at && $this->expires_at->isPast()) {
            return false;
        }
        if ($this->max_registrations && $this->registrations_count >= $this->max_registrations) {
            return false;
        }
        return true;
    }

    public function getFullUrlAttribute(): string
    {
        return config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')) . '/register/' . $this->token;
    }
}
