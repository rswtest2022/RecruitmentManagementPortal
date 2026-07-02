<?php

namespace App\Exports;

use App\Models\Candidate;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class CandidatesExport implements FromQuery, WithHeadings, WithMapping, WithStyles
{
    protected $query;

    public function __construct($query = null)
    {
        $this->query = $query ?? Candidate::query();
    }

    public function query()
    {
        return $this->query->with('latestApplication');
    }

    public function headings(): array
    {
        return [
            'Candidate ID',
            'Full Name',
            'Email',
            'Mobile',
            'WhatsApp',
            'Qualification',
            'Specialization',
            'Experience (Years)',
            'Current Company',
            'Current Designation',
            'Current Salary',
            'Expected Salary',
            'Preferred Location',
            'Technical Skills',
            'Status',
            'Application Status',
            'Registration Date',
        ];
    }

    public function map($candidate): array
    {
        return [
            $candidate->candidate_id,
            $candidate->full_name,
            $candidate->email,
            $candidate->mobile,
            $candidate->whatsapp_number,
            $candidate->highest_qualification,
            $candidate->specialization,
            $candidate->total_experience,
            $candidate->current_company,
            $candidate->current_designation,
            $candidate->current_salary,
            $candidate->expected_salary,
            $candidate->preferred_location,
            $candidate->technical_skills,
            $candidate->status,
            $candidate->latestApplication?->status ?? 'N/A',
            $candidate->registration_date?->format('d M Y'),
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }
}
