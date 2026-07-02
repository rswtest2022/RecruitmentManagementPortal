<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\RegistrationLink;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        // Summary counts
        $totalLinks = RegistrationLink::count();
        $totalRegistrations = Candidate::count();
        $totalApplications = Application::count();

        $statusCounts = [];
        foreach (Application::statusOptions() as $status) {
            $statusCounts[$status] = Application::where('status', $status)->count();
        }

        // Recent registrations
        $recentCandidates = Candidate::with('latestApplication')
            ->latest('registration_date')
            ->limit(8)
            ->get();

        // Recent notifications
        $notifications = $request->user()
            ->notifications()
            ->limit(10)
            ->get()
            ->map(function ($n) {
                return [
                    'id' => $n->id,
                    'title' => $n->data['title'] ?? 'Notification',
                    'message' => $n->data['message'] ?? '',
                    'category' => $n->data['category'] ?? 'general',
                    'read_at' => $n->read_at,
                    'created_at' => $n->created_at,
                ];
            });

        // Monthly trend (last 6 months)
        $monthlyTrend = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $monthlyTrend[] = [
                'month' => $date->format('M Y'),
                'registrations' => Candidate::whereYear('registration_date', $date->year)
                    ->whereMonth('registration_date', $date->month)
                    ->count(),
                'applications' => Application::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count(),
            ];
        }

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => [
                    'total_links' => $totalLinks,
                    'total_registrations' => $totalRegistrations,
                    'total_applications' => $totalApplications,
                    'status_counts' => $statusCounts,
                ],
                'recent_candidates' => $recentCandidates,
                'notifications' => $notifications,
                'monthly_trend' => $monthlyTrend,
            ],
        ]);
    }
}
