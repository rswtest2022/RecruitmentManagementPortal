<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationTimeline;
use App\Models\Candidate;
use App\Models\RegistrationLink;
use App\Services\NotificationService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PublicRegistrationController extends Controller
{
    public function __construct(private NotificationService $notificationService)
    {
    }

    public function validateLink(Request $request, $token)
    {
        $link = RegistrationLink::where('token', $token)->first();

        if (!$link) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid registration link.',
            ], 404);
        }

        if (!$link->isValid()) {
            return response()->json([
                'success' => false,
                'message' => $link->expires_at && $link->expires_at->isPast()
                    ? 'This registration link has expired.'
                    : 'This registration link is no longer active.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'message' => 'Link is valid',
            'data' => [
                'name' => $link->name,
                'source' => $link->source,
            ],
        ]);
    }

    public function register(Request $request)
    {
        $request->validate([
            'token' => 'required|string|exists:registration_links,token',
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:candidates,email',
            'mobile' => 'required|string|max:20',
            'whatsapp_number' => 'nullable|string|max:20',
            'password' => 'required|string|min:8',
            'dob' => 'nullable|date',
            'gender' => 'nullable|in:male,female,other',
            'address' => 'nullable|string',
            'highest_qualification' => 'nullable|string|max:255',
            'specialization' => 'nullable|string|max:255',
            'passing_year' => 'nullable|string|max:10',
            'total_experience' => 'nullable|numeric|min:0',
            'current_company' => 'nullable|string|max:255',
            'current_designation' => 'nullable|string|max:255',
            'current_salary' => 'nullable|numeric|min:0',
            'expected_salary' => 'nullable|numeric|min:0',
            'preferred_location' => 'nullable|string|max:255',
            'technical_skills' => 'nullable|string',
            'resume' => 'nullable|file|mimes:pdf|max:2048',
            'photo' => 'nullable|file|mimes:jpeg,jpg,png|max:2048',
            'declaration' => 'required|accepted',
        ]);

        $link = RegistrationLink::where('token', $request->token)->first();

        if (!$link || !$link->isValid()) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired registration link.',
            ], 403);
        }

        $resumePath = null;
        $resumeOriginalName = null;
        $photoPath = null;
        $photoOriginalName = null;

        if ($request->hasFile('resume')) {
            $file = $request->file('resume');
            $resumeOriginalName = $file->getClientOriginalName();
            $fileName = time() . '_' . Str::slug(pathinfo($resumeOriginalName, PATHINFO_FILENAME)) . '.pdf';
            $resumePath = $file->storeAs('resumes', $fileName, 'private');
        }

        if ($request->hasFile('photo')) {
            $photoFile = $request->file('photo');
            $photoOriginalName = $photoFile->getClientOriginalName();
            $photoFileName = 'photo_' . time() . '_' . Str::slug(pathinfo($photoOriginalName, PATHINFO_FILENAME)) . '.' . $photoFile->getClientOriginalExtension();
            $photoPath = $photoFile->storeAs('photos', $photoFileName, 'private');
        }

        $candidateId = $this->generateCandidateId();

        $candidate = Candidate::create([
            'candidate_id' => $candidateId,
            'full_name' => $request->full_name,
            'email' => $request->email,
            'mobile' => $request->mobile,
            'whatsapp_number' => $request->whatsapp_number,
            'password' => $request->password,
            'dob' => $request->dob,
            'gender' => $request->gender,
            'address' => $request->address,
            'highest_qualification' => $request->highest_qualification,
            'specialization' => $request->specialization,
            'passing_year' => $request->passing_year,
            'total_experience' => $request->total_experience ?? 0,
            'current_company' => $request->current_company,
            'current_designation' => $request->current_designation,
            'current_salary' => $request->current_salary,
            'expected_salary' => $request->expected_salary,
            'preferred_location' => $request->preferred_location,
            'technical_skills' => $request->technical_skills,
            'resume_path' => $resumePath,
            'resume_original_name' => $resumeOriginalName,
            'photo_path' => $photoPath,
            'photo_original_name' => $photoOriginalName,
            'registration_link_id' => $link->id,
            'registration_date' => now(),
        ]);

        // Create application
        $application = Application::create([
            'candidate_id' => $candidate->id,
            'application_id' => $this->generateApplicationId(),
            'status' => 'submitted',
        ]);

        // Create initial timeline entry
        ApplicationTimeline::create([
            'application_id' => $application->id,
            'candidate_id' => $candidate->id,
            'previous_status' => null,
            'new_status' => 'submitted',
            'notes' => 'Application submitted via registration link.',
        ]);

        // Increment link registration count
        $link->increment('registrations_count');

        // Send notifications to admins
        $this->notificationService->notifyNewRegistration($candidate);

        return response()->json([
            'success' => true,
            'message' => 'Registration successful! Your application has been submitted.',
            'data' => [
                'candidate_id' => $candidate->candidate_id,
                'application_id' => $application->application_id,
            ],
        ], 201);
    }

    private function generateCandidateId(): string
    {
        $year = date('Y');
        $prefix = 'CAND';
        do {
            $number = str_pad(random_int(1, 999999), 6, '0', STR_PAD_LEFT);
            $candidateId = "{$prefix}{$year}{$number}";
        } while (Candidate::where('candidate_id', $candidateId)->exists());

        return $candidateId;
    }

    private function generateApplicationId(): string
    {
        $year = date('Y');
        $prefix = 'APP';
        do {
            $number = str_pad(random_int(1, 999999), 6, '0', STR_PAD_LEFT);
            $applicationId = "{$prefix}{$year}{$number}";
        } while (Application::where('application_id', $applicationId)->exists());

        return $applicationId;
    }
}