<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Candidate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CandidateController extends Controller
{
    public function index(Request $request)
    {
        $query = Candidate::with(['registrationLink', 'latestApplication']);

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('mobile', 'like', "%{$search}%")
                  ->orWhere('candidate_id', 'like', "%{$search}%");
            });
        }

        // Filters
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('qualification')) {
            $query->where('highest_qualification', 'like', "%{$request->qualification}%");
        }
        if ($request->filled('min_experience')) {
            $query->where('total_experience', '>=', $request->min_experience);
        }
        if ($request->filled('max_experience')) {
            $query->where('total_experience', '<=', $request->max_experience);
        }
        if ($request->filled('start_date')) {
            $query->whereDate('registration_date', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('registration_date', '<=', $request->end_date);
        }

        $perPage = $request->get('per_page', 15);
        $candidates = $query->latest('registration_date')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $candidates,
        ]);
    }

    public function show(Candidate $candidate)
    {
        $candidate->load(['registrationLink', 'applications.timelines.changedBy', 'applications.processedBy']);

        return response()->json([
            'success' => true,
            'data' => $candidate,
        ]);
    }

    public function update(Request $request, Candidate $candidate)
    {
        $validated = $request->validate([
            'full_name' => 'sometimes|string|max:255',
            'mobile' => 'sometimes|string|max:20',
            'whatsapp_number' => 'sometimes|nullable|string|max:20',
            'dob' => 'sometimes|nullable|date',
            'gender' => 'sometimes|nullable|in:male,female,other',
            'address' => 'sometimes|nullable|string',
            'highest_qualification' => 'sometimes|nullable|string|max:255',
            'specialization' => 'sometimes|nullable|string|max:255',
            'passing_year' => 'sometimes|nullable|string|max:10',
            'total_experience' => 'sometimes|nullable|numeric|min:0',
            'current_company' => 'sometimes|nullable|string|max:255',
            'current_designation' => 'sometimes|nullable|string|max:255',
            'current_salary' => 'sometimes|nullable|numeric|min:0',
            'expected_salary' => 'sometimes|nullable|numeric|min:0',
            'preferred_location' => 'sometimes|nullable|string|max:255',
            'technical_skills' => 'sometimes|nullable|string',
            'remarks' => 'sometimes|nullable|string',
        ]);

        $candidate->update($validated);

        ActivityLog::log('update', 'candidates', "Updated candidate {$candidate->full_name}", ['candidate_id' => $candidate->id]);

        return response()->json([
            'success' => true,
            'message' => 'Candidate updated successfully',
            'data' => $candidate->fresh(),
        ]);
    }

    public function toggleStatus(Candidate $candidate)
    {
        $newStatus = $candidate->status === 'active' ? 'inactive' : 'active';
        $candidate->update(['status' => $newStatus]);

        ActivityLog::log($newStatus === 'active' ? 'activate' : 'deactivate', 'candidates', "Candidate {$candidate->full_name} {$newStatus}d", ['candidate_id' => $candidate->id]);

        return response()->json([
            'success' => true,
            'message' => "Candidate {$newStatus}d successfully",
            'data' => $candidate->fresh(),
        ]);
    }

    public function destroy(Candidate $candidate)
    {
        // Delete resume file
        if ($candidate->resume_path) {
            Storage::disk('private')->delete($candidate->resume_path);
        }

        $candidate->delete();

        ActivityLog::log('delete', 'candidates', "Deleted candidate {$candidate->full_name}");

        return response()->json([
            'success' => true,
            'message' => 'Candidate deleted successfully',
        ]);
    }

    public function downloadResume(Candidate $candidate)
    {
        if (!$candidate->resume_path) {
            return response()->json([
                'success' => false,
                'message' => 'No resume available for this candidate.',
            ], 404);
        }

        $path = storage_path('app/private/' . $candidate->resume_path);
        if (!file_exists($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Resume file not found.',
            ], 404);
        }

        ActivityLog::log('download_resume', 'candidates', "Downloaded resume for {$candidate->full_name}");

        return response()->download($path, $candidate->resume_original_name ?? 'resume.pdf', [
            'Content-Type' => 'application/pdf',
        ]);
    }

    public function downloadPhoto(Candidate $candidate)
    {
        if (!$candidate->photo_path) {
            return response()->json([
                'success' => false,
                'message' => 'No photo available for this candidate.',
            ], 404);
        }

        $path = storage_path('app/private/' . $candidate->photo_path);
        if (!file_exists($path)) {
            return response()->json([
                'success' => false,
                'message' => 'Photo file not found.',
            ], 404);
        }

        return response()->file($path);
    }
    public function uploadResume(Request $request, Candidate $candidate)
    {
        $request->validate([
            'resume' => 'required|file|mimes:pdf|max:2048',
        ]);

        // Delete old resume
        if ($candidate->resume_path) {
            Storage::disk('private')->delete($candidate->resume_path);
        }

        $file = $request->file('resume');
        $originalName = $file->getClientOriginalName();
        $fileName = time() . '_' . Str::slug(pathinfo($originalName, PATHINFO_FILENAME)) . '.pdf';
        $path = $file->storeAs('resumes', $fileName, 'private');

        $candidate->update([
            'resume_path' => $path,
            'resume_original_name' => $originalName,
        ]);

        ActivityLog::log('upload_resume', 'candidates', "Uploaded resume for {$candidate->full_name}");

        return response()->json([
            'success' => true,
            'message' => 'Resume uploaded successfully',
            'data' => $candidate->fresh(),
        ]);
    }
}
