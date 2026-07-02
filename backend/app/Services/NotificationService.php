<?php

namespace App\Services;

use App\Models\Candidate;
use App\Models\User;
use App\Notifications\DatabaseNotification;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    /**
     * Notify admins about new candidate registration
     */
    public function notifyNewRegistration(Candidate $candidate): void
    {
        $admins = User::active()->get();

        foreach ($admins as $admin) {
            $admin->notify(new DatabaseNotification(
                'New Candidate Registration',
                "{$candidate->full_name} has registered and submitted an application.",
                'registration',
                [
                    'candidate_id' => $candidate->id,
                    'candidate_name' => $candidate->full_name,
                    'email' => $candidate->email,
                    'mobile' => $candidate->mobile,
                    'link' => "/admin/candidates/{$candidate->id}",
                ]
            ));
        }

        // Send email to admins
        try {
            $adminEmail = config('mail.admin_email', env('ADMIN_EMAIL'));
            if ($adminEmail) {
                Mail::send('emails.new-registration', ['candidate' => $candidate], function ($message) use ($candidate, $adminEmail) {
                    $message->to($adminEmail)
                        ->subject('New Candidate Registration - ' . $candidate->full_name);

                    // Attach resume if exists
                    if ($candidate->resume_path) {
                        $path = storage_path('app/private/' . $candidate->resume_path);
                        if (file_exists($path)) {
                            $message->attach($path, [
                                'as' => $candidate->resume_original_name ?? 'resume.pdf',
                                'mime' => 'application/pdf',
                            ]);
                        }
                    }
                });
            }
        } catch (\Exception $e) {
            Log::error('Failed to send registration email: ' . $e->getMessage());
        }

        // Notify candidate
        try {
            Mail::send('emails.welcome-candidate', ['candidate' => $candidate], function ($message) use ($candidate) {
                $message->to($candidate->email)
                    ->subject('Welcome to Recruitment Management - Registration Successful');
            });
        } catch (\Exception $e) {
            Log::error('Failed to send welcome email: ' . $e->getMessage());
        }
    }

    /**
     * Notify candidate about status change
     */
    public function notifyStatusChange(Candidate $candidate, string $oldStatus, string $newStatus, array $extra = []): void
    {
        $candidate->notify(new DatabaseNotification(
            'Application Status Updated',
            "Your application status has been updated to: " . ucwords(str_replace('_', ' ', $newStatus)),
            'status_update',
            array_merge([
                'old_status' => $oldStatus,
                'new_status' => $newStatus,
            ], $extra)
        ));

        try {
            Mail::send('emails.status-update', [
                'candidate' => $candidate,
                'oldStatus' => $oldStatus,
                'newStatus' => $newStatus,
                'extra' => $extra,
            ], function ($message) use ($candidate, $newStatus) {
                $message->to($candidate->email)
                    ->subject('Application Status Update - ' . ucwords(str_replace('_', ' ', $newStatus)));
            });
        } catch (\Exception $e) {
            Log::error('Failed to send status update email: ' . $e->getMessage());
        }
    }

    /**
     * Notify about interview scheduled
     */
    public function notifyInterviewScheduled(Candidate $candidate, array $interviewDetails): void
    {
        $candidate->notify(new DatabaseNotification(
            'Interview Scheduled',
            "Your interview has been scheduled for " . \Carbon\Carbon::parse($interviewDetails['interview_scheduled_at'] ?? now())->format('d M Y, h:i A'),
            'interview',
            $interviewDetails
        ));

        try {
            Mail::send('emails.interview-scheduled', [
                'candidate' => $candidate,
                'details' => $interviewDetails,
            ], function ($message) use ($candidate) {
                $message->to($candidate->email)
                    ->subject('Interview Scheduled - Recruitment Management');
            });
        } catch (\Exception $e) {
            Log::error('Failed to send interview email: ' . $e->getMessage());
        }
    }

    /**
     * Notify about resume upload
     */
    public function notifyResumeUpload(Candidate $candidate): void
    {
        $candidate->notify(new DatabaseNotification(
            'Resume Uploaded',
            'A new resume has been uploaded to your profile.',
            'resume_upload',
            ['candidate_id' => $candidate->id]
        ));
    }
}
