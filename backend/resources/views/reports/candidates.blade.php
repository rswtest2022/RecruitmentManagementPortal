<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $title }}</title>
    <style>
        body { font-family: Arial, sans-serif; font-size: 11px; }
        .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; }
        .header h1 { color: #4f46e5; margin: 0; }
        .header p { color: #666; margin: 5px 0 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th { background: #4f46e5; color: white; padding: 6px; text-align: left; font-size: 10px; }
        td { padding: 5px; border-bottom: 1px solid #ddd; font-size: 10px; }
        tr:nth-child(even) { background: #f9fafb; }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $title }}</h1>
        <p>Generated on: {{ $date }}</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>Candidate ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Qualification</th>
                <th>Experience</th>
                <th>Designation</th>
                <th>Status</th>
                <th>Registered</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($candidates as $candidate)
            <tr>
                <td>{{ $candidate->candidate_id }}</td>
                <td>{{ $candidate->full_name }}</td>
                <td>{{ $candidate->email }}</td>
                <td>{{ $candidate->mobile }}</td>
                <td>{{ $candidate->highest_qualification ?? 'N/A' }}</td>
                <td>{{ $candidate->total_experience }} yrs</td>
                <td>{{ $candidate->current_designation ?? 'N/A' }}</td>
                <td>{{ ucwords(str_replace('_', ' ', $candidate->latestApplication?->status ?? 'N/A')) }}</td>
                <td>{{ $candidate->registration_date?->format('d M Y') }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    <p style="margin-top: 20px; text-align: center; color: #999; font-size: 9px;">Total Candidates: {{ $candidates->count() }}</p>
</body>
</html>
