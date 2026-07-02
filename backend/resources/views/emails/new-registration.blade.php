<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>New Candidate Registration</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #4f46e5; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">New Candidate Registration</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <p style="font-size: 16px;">A new candidate has registered and submitted an application.</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                <tr>
                    <td style="padding: 8px 0; font-weight: bold; width: 150px;">Name:</td>
                    <td style="padding: 8px 0;">{{ $candidate->full_name }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; font-weight: bold;">Email:</td>
                    <td style="padding: 8px 0;">{{ $candidate->email }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; font-weight: bold;">Mobile:</td>
                    <td style="padding: 8px 0;">{{ $candidate->mobile }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; font-weight: bold;">Qualification:</td>
                    <td style="padding: 8px 0;">{{ $candidate->highest_qualification ?? 'N/A' }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; font-weight: bold;">Experience:</td>
                    <td style="padding: 8px 0;">{{ $candidate->total_experience }} years</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; font-weight: bold;">Current Company:</td>
                    <td style="padding: 8px 0;">{{ $candidate->current_company ?? 'N/A' }}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; font-weight: bold;">Designation:</td>
                    <td style="padding: 8px 0;">{{ $candidate->current_designation ?? 'N/A' }}</td>
                </tr>
            </table>
            @if ($candidate->resume_path)
            <p style="background: #dbeafe; padding: 10px; border-radius: 4px; font-size: 14px;">
                Resume is attached to this email. Please find it below.
            </p>
            @endif
        </div>
    </div>
</body>
</html>
