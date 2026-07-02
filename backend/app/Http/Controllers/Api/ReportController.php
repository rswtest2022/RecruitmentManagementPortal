<?php

namespace App\Http\Controllers\Api;

use App\Exports\CandidatesExport;
use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\Candidate;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    public function candidates(Request $request)
    {
        $query = Candidate::with(['registrationLink', 'latestApplication']);

        $this->applyFilters($request, $query);
        $candidates = $query->latest('registration_date')->get();

        return response()->json([
            'success' => true,
            'data' => $candidates,
        ]);
    }

    public function exportExcel(Request $request)
    {
        $query = Candidate::with(['latestApplication']);
        $this->applyFilters($request, $query);

        return Excel::download(new CandidatesExport($query), 'candidates-report-' . now()->format('Y-m-d') . '.xlsx');
    }

    public function exportPdf(Request $request)
    {
        $query = Candidate::with(['latestApplication', 'registrationLink']);
        $this->applyFilters($request, $query);
        $candidates = $query->latest('registration_date')->limit(100)->get();

        $pdf = Pdf::loadView('reports.candidates', [
            'candidates' => $candidates,
            'title' => 'Candidate Registration Report',
            'date' => now()->format('d M Y'),
        ]);

        return $pdf->download('candidates-report-' . now()->format('Y-m-d') . '.pdf');
    }

    public function statusSummary(Request $request)
    {
        $query = Application::with('candidate');

        if ($request->filled('start_date')) {
            $query->whereDate('created_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('created_at', '<=', $request->end_date);
        }

        $summary = [];
        foreach (Application::statusOptions() as $status) {
            $count = (clone $query)->where('status', $status)->count();
            $summary[] = [
                'status' => $status,
                'label' => ucwords(str_replace('_', ' ', $status)),
                'count' => $count,
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $summary,
        ]);
    }

    public function monthlySummary(Request $request)
    {
        $year = $request->get('year', now()->year);
        $summary = [];

        for ($m = 1; $m <= 12; $m++) {
            $date = now()->setYear($year)->setMonth($m);
            $summary[] = [
                'month' => $date->format('F'),
                'registrations' => Candidate::whereYear('registration_date', $year)->whereMonth('registration_date', $m)->count(),
                'applications' => Application::whereYear('created_at', $year)->whereMonth('created_at', $m)->count(),
                'approved' => Application::where('status', 'approved')->whereYear('created_at', $year)->whereMonth('created_at', $m)->count(),
                'rejected' => Application::where('status', 'rejected')->whereYear('created_at', $year)->whereMonth('created_at', $m)->count(),
                'selected' => Application::where('status', 'selected')->whereYear('created_at', $year)->whereMonth('created_at', $m)->count(),
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $summary,
        ]);
    }

    private function applyFilters(Request $request, $query): void
    {
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('mobile', 'like', "%{$search}%");
            });
        }
        if ($request->filled('status')) {
            $query->whereHas('latestApplication', function ($q) use ($request) {
                $q->where('status', $request->status);
            });
        }
        if ($request->filled('start_date')) {
            $query->whereDate('registration_date', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('registration_date', '<=', $request->end_date);
        }
        if ($request->filled('qualification')) {
            $query->where('highest_qualification', 'like', "%{$request->qualification}%");
        }
    }
}
