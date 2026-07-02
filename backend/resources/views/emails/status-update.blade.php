<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Status Update</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #4f46e5; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Application Status Update</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <p>Dear {{ $candidate->full_name }},</p>
            <p>Your application status has been updated:</p>
            <p><strong>From:</strong> {{ ucwords(str_replace('_', ' ', $oldStatus)) }}<br>
            <strong>To:</strong> {{ ucwords(str_replace('_', ' ', $newStatus)) }}</p>
            @if (!empty($extra['remarks']))
            <p><strong>Remarks:</strong> {{ $extra['remarks'] }}</p>
            @endif
            <p>Please log into your candidate portal for more details.</p>
            <p>Best regards,<br>Recruitment Team</p>
        </div>
    </div>
</body>
</html>
