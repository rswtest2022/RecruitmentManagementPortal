<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Welcome</title></head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: #4f46e5; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0;">Welcome to Recruitment Management!</h1>
        </div>
        <div style="background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <p>Dear {{ $candidate->full_name }},</p>
            <p>Thank you for registering with us! Your application has been submitted successfully.</p>
            <p><strong>Your Candidate ID:</strong> {{ $candidate->candidate_id }}</p>
            <p>You can track your application status by logging into your candidate portal.</p>
            <p>We will review your application and get back to you soon.</p>
            <p>Best regards,<br>Recruitment Team</p>
        </div>
    </div>
</body>
</html>
