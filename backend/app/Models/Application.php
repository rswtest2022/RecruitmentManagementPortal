<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Application extends Model
{
    protected $fillable = [
        'candidate_id',
        'application_id',
        'status',
        'remarks',
        'internal_notes',
        'interview_scheduled_at',
        'interview_location',
        'interview_type',
        'interview_notes',
        'processed_by',
    ];

    protected $casts = [
        'interview_scheduled_at' => 'datetime',
    ];

    public function candidate(): BelongsTo
    {
        return $this->belongsTo(Candidate::class);
    }

    public function processedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'processed_by');
    }

    public function timelines(): HasMany
    {
        return $this->hasMany(ApplicationTimeline::class);
    }

    public static function statusOptions(): array
    {
        return [
            'submitted',
            'under_review',
            'pending',
            'approved',
            'rejected',
            'cancelled',
            'interview_scheduled',
            'interview_completed',
            'selected',
        ];
    }
}
