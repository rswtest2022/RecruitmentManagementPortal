<?php

use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CandidateAuthController;
use App\Http\Controllers\Api\CandidateController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\PublicRegistrationController;
use App\Http\Controllers\Api\RegistrationLinkController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes (No Authentication Required)
|--------------------------------------------------------------------------
*/
Route::prefix('public')->group(function () {
    Route::get('registration/validate/{token}', [PublicRegistrationController::class, 'validateLink']);
    Route::post('registration/submit', [PublicRegistrationController::class, 'register']);
});

/*
|--------------------------------------------------------------------------
| Admin Auth Routes
|--------------------------------------------------------------------------
*/
Route::prefix('admin/auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
});

/*
|--------------------------------------------------------------------------
| Candidate Auth Routes
|--------------------------------------------------------------------------
*/
Route::prefix('candidate/auth')->group(function () {
    Route::post('login', [CandidateAuthController::class, 'login']);
    Route::post('forgot-password', [CandidateAuthController::class, 'forgotPassword']);
    Route::post('reset-password', [CandidateAuthController::class, 'resetPassword']);
});

/*
|--------------------------------------------------------------------------
| Protected Admin Routes (Require Sanctum Token)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    // Admin Auth
    Route::prefix('admin/auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::put('change-password', [AuthController::class, 'changePassword']);
    });

    // Dashboard
    Route::get('dashboard', DashboardController::class);

    // Candidates (Candidate Management)
    Route::apiResource('candidates', CandidateController::class)->except(['store']);
    Route::post('candidates/{candidate}/toggle-status', [CandidateController::class, 'toggleStatus']);
    Route::get('candidates/{candidate}/download-resume', [CandidateController::class, 'downloadResume']);
    Route::post('candidates/{candidate}/upload-resume', [CandidateController::class, 'uploadResume']);
    Route::get('candidates/{candidate}/download-photo', [CandidateController::class, 'downloadPhoto']);

    // Registration Links
    Route::apiResource('registration-links', RegistrationLinkController::class);
    Route::post('registration-links/{registrationLink}/regenerate', [RegistrationLinkController::class, 'regenerate']);
    Route::post('registration-links/{registrationLink}/toggle-status', [RegistrationLinkController::class, 'toggleStatus']);

    // Applications
    Route::apiResource('applications', ApplicationController::class)->except(['store', 'update', 'destroy']);
    Route::post('applications/{application}/update-status', [ApplicationController::class, 'updateStatus']);
    Route::post('applications/{application}/schedule-interview', [ApplicationController::class, 'scheduleInterview']);
    Route::post('applications/{application}/remarks', [ApplicationController::class, 'addRemarks']);
    Route::get('applications/{application}/timeline', [ApplicationController::class, 'timeline']);

    // User & Role Management
    Route::apiResource('users', UserController::class);
        // User lock/unlock/reset
    Route::post('users/{user}/lock', [UserController::class, 'lock']);
    Route::post('users/{user}/unlock', [UserController::class, 'unlock']);
    Route::post('users/{user}/reset-password', [UserController::class, 'resetPassword']);
    // Role CRUD
    Route::post('roles', [UserController::class, 'storeRole']);
    Route::put('roles/{id}', [UserController::class, 'updateRole']);
    Route::delete('roles/{id}', [UserController::class, 'destroyRole']);
    Route::put('roles/{id}/permissions', [UserController::class, 'updateRolePermissions']);
    Route::get('roles-permissions', [UserController::class, 'roles']);

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index']);
    Route::get('notifications/unread', [NotificationController::class, 'unread']);
    Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    Route::delete('notifications/{id}', [NotificationController::class, 'destroy']);

    // Reports
    Route::get('reports/candidates', [ReportController::class, 'candidates']);
    Route::get('reports/export/excel', [ReportController::class, 'exportExcel']);
    Route::get('reports/export/pdf', [ReportController::class, 'exportPdf']);
    Route::get('reports/status-summary', [ReportController::class, 'statusSummary']);
    Route::get('reports/monthly-summary', [ReportController::class, 'monthlySummary']);

    // Activity Logs (read-only)
    Route::get('activity-logs', function (\Illuminate\Http\Request $request) {
        $logs = \App\Models\ActivityLog::with('user')->latest()->paginate($request->get('per_page', 20));
        return response()->json(['success' => true, 'data' => $logs]);
    });
});

/*
|--------------------------------------------------------------------------
| Protected Candidate Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {
    Route::prefix('candidate')->group(function () {
        Route::post('auth/logout', [CandidateAuthController::class, 'logout']);
        Route::get('auth/me', [CandidateAuthController::class, 'me']);
        Route::put('profile', [CandidateAuthController::class, 'updateProfile']);
        Route::put('change-password', [CandidateAuthController::class, 'changePassword']);

        // Candidate notifications
        Route::get('notifications', [NotificationController::class, 'index']);
        Route::get('notifications/unread', [NotificationController::class, 'unread']);
        Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
    });
});
