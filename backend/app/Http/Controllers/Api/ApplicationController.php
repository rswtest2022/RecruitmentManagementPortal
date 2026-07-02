<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Application;
use App\Models\ApplicationTimeline;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ApplicationController extends Controller
{
    public function __construct(private NotificationService $notificationService)
    {
    }

    public function index(Request $request)
    {
        $query = Application::with(['candidate.registrationLink', 'processedBy', 'timelines']);

        // Search by candidate info
        if ($request->filled('search')) {
            $search = $request->search;
            $query->whereHas('candidate', function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('mobile', 'like', "%{$search}%")
                  ->orWhere('candidate_id', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $statuses = is_array($request->status) ? $request->status : [$request->status];
            $query->whereIn('status', $statuses);
        }

        if ($request->filled('start_date')) {
            $query->whereHas('candidate', function ($q) use ($request) {
                $q->whereDate('registration_date', '>=', $request->start_date);
            });
        }
        if ($request->filled('end_date')) {
            $query->whereHas('candidate', function ($q) use ($request) {
                $q->whereDate('registration_date', '<=', $request->end_date);
            });
        }
        if ($request->filled('min_experience')) {
            $query->whereHas('candidate', function ($q) use ($request) {
                $q->where('total_experience', '>=', $request->min_experience);
            });
        }
        if ($request->filled('qualification')) {
            $query->whereHas('candidate', function ($q) use ($request) {
                $q->where('highest_qualification', 'like', "%{$request->qualification}%");
            });
        }

        $perPage = $request->get('per_page', 15);
        $applications = $query->latest()->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $applications,
        ]);
    }

    public function show(Application $application)
    {
        $application->load(['candidate.registrationLink', 'processedBy', 'timelines.changedBy']);

        return response()->json([
            'success' => true,
            'data' => $application,
        ]);
    }

    public function updateStatus(Request $request, Application $application)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Application::statusOptions())],
            'remarks' => 'nullable|string',
            'internal_notes' => 'nullable|string',
        ]);

        $oldStatus = $application->status;
        $newStatus = $validated['status'];

        $application->update([
            'status' => $newStatus,
            'remarks' => $validated['remarks'] ?? $application->remarks,
            'internal_notes' => $validated['internal_notes'] ?? $application->internal_notes,
            'processed_by' => $request->user()->id,
        ]);

        // Create timeline entry
        ApplicationTimeline::create([
            'application_id' => $application->id,
            'candidate_id' => $application->candidate_id,
            'previous_status' => $oldStatus,
            'new_status' => $newStatus,
            'notes' => $validated['remarks'] ?? null,
            'changed_by' => $request->user()->id,
        ]);

        // Notify candidate
        $this->notificationService->notifyStatusChange(
            $application->candidate,
            $oldStatus,
            $newStatus,
            ['remarks' => $validated['remarks'] ?? '']
        );

        ActivityLog::log('update_status', 'applications', "Application status changed from {$oldStatus} to {$newStatus}", [
            'application_id' => $application->id,
            'old_status' => $oldStatus,
            'new_status' => $newStatus,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Application status updated successfully',
            'data' => $application->fresh(['candidate', 'timelines']),
        ]);
    }

    public function scheduleInterview(Request $request, Application $application)
    {
        $validated = $request->validate([
            'interview_scheduled_at' => 'required|date|after:now',
            'interview_location' => 'required|string|max:255',
            'interview_type' => 'required|in:online,phone,in-person',
            'interview_notes' => 'nullable|string',
        ]);

        $oldStatus = $application->status;

        $application->update([
            'status' => 'interview_scheduled',
            'interview_scheduled_at' => $validated['interview_scheduled_at'],
            'interview_location' => $validated['interview_location'],
            'interview_type' => $validated['interview_type'],
            'interview_notes' => $validated['interview_notes'] ?? null,
            'processed_by' => $request->user()->id,
        ]);

        ApplicationTimeline::create([
            'application_id' => $application->id,
            'candidate_id' => $application->candidate_id,
            'previous_status' => $oldStatus,
            'new_status' => 'interview_scheduled',
            'notes' => 'Interview scheduled for ' . $validated['interview_scheduled_at'],
            'changed_by' => $request->user()->id,
        ]);

        $this->notificationService->notifyInterviewScheduled($application->candidate, $validated);

        ActivityLog::log('schedule_interview', 'applications', "Interview scheduled for application {$application->application_id}");

        return response()->json([
            'success' => true,
            'message' => 'Interview scheduled successfully',
            'data' => $application->fresh(['candidate', 'timelines']),
        ]);
    }

    public function addRemarks(Request $request, Application $application)
    {
        $validated = $request->validate([
            'remarks' => 'nullable|string',
            'internal_notes' => 'nullable|string',
        ]);

        $application->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Remarks added successfully',
            'data' => $application->fresh(),
        ]);
    }

    public function timeline(Application $application)
    {
        $timeline = $application->timelines()->with(['changedBy'])->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $timeline,
        ]);
    }
}
