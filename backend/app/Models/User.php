<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable, HasRoles;

    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'status',
        'parent_id',
        'is_locked',
        'locked_at',
        'locked_reason',
        'failed_login_attempts',
        'last_login_at',
        'last_login_ip',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'last_login_at' => 'datetime',
        'locked_at' => 'datetime',
        'is_locked' => 'boolean',
    ];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(User::class, 'parent_id');
    }

    public function allChildren(): HasMany
    {
        return $this->children()->with('allChildren');
    }

    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class);
    }

    public function registrationLinks(): HasMany
    {
        return $this->hasMany(RegistrationLink::class, 'created_by');
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function isSuperAdmin(): bool
    {
        return $this->hasRole('Super Administrator');
    }

    public function getAssignableRoles(): array
    {
        if ($this->isSuperAdmin()) {
            return ['Super Administrator', 'HR Administrator', 'Recruiter'];
        }
        if ($this->hasRole('HR Administrator')) {
            return ['HR Administrator', 'Recruiter'];
        }
        return ['Recruiter'];
    }

    public function canManage(User $target): bool
    {
        if ($this->isSuperAdmin()) return true;
        if ($target->isSuperAdmin()) return false;
        // Can only manage users they created or users below them
        return $this->id === $target->parent_id;
    }
}