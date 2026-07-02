<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Candidate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CandidateAuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $candidate = Candidate::where('email', $request->email)->first();

        if (!$candidate || !Hash::check($request->password, $candidate->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if ($candidate->status !== 'active') {
            throw ValidationException::withMessages([
                'email' => ['Your account has been deactivated. Please contact support.'],
            ]);
        }

        $token = $candidate->createToken('candidate-token', ['role:candidate'])->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login successful',
            'data' => [
                'token' => $token,
                'candidate' => $this->formatCandidate($candidate),
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out successfully',
        ]);
    }

    public function me(Request $request)
    {
        $candidate = $request->user();
        $candidate->load(['latestApplication', 'applications.timelines']);

        return response()->json([
            'success' => true,
            'data' => $this->formatCandidate($candidate),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $candidate = $request->user();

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
            'current_company' => 'sometimes|nullable|string|max:255',
            'current_designation' => 'sometimes|nullable|string|max:255',
            'current_salary' => 'sometimes|nullable|numeric',
            'expected_salary' => 'sometimes|nullable|numeric',
            'preferred_location' => 'sometimes|nullable|string|max:255',
            'technical_skills' => 'sometimes|nullable|string',
        ]);

        $candidate->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Profile updated successfully',
            'data' => $this->formatCandidate($candidate->fresh()),
        ]);
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $candidate = $request->user();

        if (!Hash::check($request->current_password, $candidate->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['The current password is incorrect.'],
            ]);
        }

        $candidate->update(['password' => $request->password]);

        return response()->json([
            'success' => true,
            'message' => 'Password changed successfully',
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $candidate = Candidate::where('email', $request->email)->first();

        if ($candidate) {
            $token = Str::random(60);
            $candidate->update([
                'password_reset_token' => $token,
                'password_reset_expires_at' => now()->addHours(24),
            ]);
            // In production: send email with reset link
        }

        return response()->json([
            'success' => true,
            'message' => 'If the email exists, a password reset link has been sent.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'token' => 'required|string',
            'password' => 'required|string|min:8|confirmed',
        ]);

        $candidate = Candidate::where('email', $request->email)
            ->where('password_reset_token', $request->token)
            ->first();

        if (!$candidate || !$candidate->password_reset_expires_at || $candidate->password_reset_expires_at->isPast()) {
            throw ValidationException::withMessages([
                'token' => ['Invalid or expired reset token.'],
            ]);
        }

        $candidate->update([
            'password' => $request->password,
            'password_reset_token' => null,
            'password_reset_expires_at' => null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Password reset successfully.',
        ]);
    }

    private function formatCandidate(Candidate $candidate): array
    {
        return [
            'id' => $candidate->id,
            'candidate_id' => $candidate->candidate_id,
            'full_name' => $candidate->full_name,
            'email' => $candidate->email,
            'mobile' => $candidate->mobile,
            'whatsapp_number' => $candidate->whatsapp_number,
            'dob' => $candidate->dob,
            'gender' => $candidate->gender,
            'address' => $candidate->address,
            'highest_qualification' => $candidate->highest_qualification,
            'specialization' => $candidate->specialization,
            'passing_year' => $candidate->passing_year,
            'total_experience' => $candidate->total_experience,
            'current_company' => $candidate->current_company,
            'current_designation' => $candidate->current_designation,
            'current_salary' => $candidate->current_salary,
            'expected_salary' => $candidate->expected_salary,
            'preferred_location' => $candidate->preferred_location,
            'technical_skills' => $candidate->technical_skills,
            'resume_path' => $candidate->resume_path,
            'resume_original_name' => $candidate->resume_original_name,
            'status' => $candidate->status,
            'registration_date' => $candidate->registration_date,
            'latest_application' => $candidate->latestApplication,
            'applications' => $candidate->applications,
        ];
    }
}
