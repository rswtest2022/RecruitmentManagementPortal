<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Candidate extends Authenticatable
{
    use HasFactory, HasApiTokens, Notifiable;

    protected $fillable = [
        'candidate_id',
        'full_name',
        'email',
        'mobile',
        'whatsapp_number',
        'password',
        'dob',
        'gender',
        'address',
        'highest_qualification',
        'specialization',
        'passing_year',
        'total_experience',
        'current_company',
        'current_designation',
        'current_salary',
        'expected_salary',
        'preferred_location',
        'technical_skills',
        'resume_path',
        'resume_original_name',
        'photo_path',
        'photo_original_name',
        'registration_link_id',
        'status',
        'email_verified_at',
        'email_verification_token',
        'password_reset_token',
        'password_reset_expires_at',
        'registration_date',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'email_verification_token',
        'password_reset_token',
    ];

    protected $casts = [
        'dob' => 'date',
        'current_salary' => 'decimal:2',
        'expected_salary' => 'decimal:2',
        'total_experience' => 'decimal:2',
        'registration_date' => 'datetime',
        'email_verified_at' => 'datetime',
        'password_reset_expires_at' => 'datetime',
        'password' => 'hashed',
    ];

    public function registrationLink(): BelongsTo
    {
        return $this->belongsTo(RegistrationLink::class);
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function latestApplication(): HasOne
    {
        return $this->hasOne(Application::class)->latestOfMany();
    }

    public function timelines(): HasMany
    {
        return $this->hasMany(ApplicationTimeline::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }
}
