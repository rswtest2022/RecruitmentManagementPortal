<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Interview Scheduled</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #059669; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Interview Scheduled</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <p>Dear {{ $candidate->full_name }},</p>
            <p>Your interview has been scheduled. Here are the details:</p>
            <table style="width: 100%; margin: 20px 0;">
                <tr><td style="font-weight: bold; padding: 8px 0;">Date & Time:</td><td style="padding: 8px 0;">{{ \Carbon\Carbon::parse($details['interview_scheduled_at'])->format('d M Y, h:i A') }}</td></tr>
                <tr><td style="font-weight: bold; padding: 8px 0;">Type:</td><td style="padding: 8px 0;">{{ ucfirst($details['interview_type']) }}</td></tr>
                <tr><td style="font-weight: bold; padding: 8px 0;">Location:</td><td style="padding: 8px 0;">{{ $details['interview_location'] }}</td></tr>
                @if (!empty($details['interview_notes']))
                <tr><td style="font-weight: bold; padding: 8px 0;">Notes:</td><td style="padding: 8px 0;">{{ $details['interview_notes'] }}</td></tr>
                @endif
            </table>
            <p>Please be on time. If you have any questions, please contact us.</p>
            <p>Best regards,<br>Recruitment Team</p>
        </div>
    </div>
</body>
</html>
