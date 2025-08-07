<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PCPB - Password Reset Request</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }
        .container {
            max-width: 500px;
            margin: 0 auto;
            background-color: #ffffff;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #dc3545, #c82333);
            color: white;
            padding: 20px;
            text-align: center;
        }
        .logo {
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .content {
            padding: 30px;
        }
        .title {
            color: #dc3545;
            font-size: 24px;
            margin-bottom: 20px;
            text-align: center;
        }
        .otp-section {
            background-color: #f8f9fa;
            border: 3px solid #dc3545;
            border-radius: 10px;
            padding: 30px;
            margin: 25px 0;
            text-align: center;
        }
        .otp-code {
            font-size: 42px;
            font-weight: bold;
            color: #dc3545;
            letter-spacing: 6px;
            margin: 20px 0;
            font-family: 'Courier New', monospace;
            background-color: white;
            padding: 15px;
            border-radius: 8px;
            border: 2px dashed #dc3545;
        }
        .security-alert {
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            color: #721c24;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            font-size: 14px;
        }
        .instructions {
            background-color: #d1ecf1;
            border: 1px solid #bee5eb;
            color: #0c5460;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        }
        .footer {
            background-color: #2c5f2d;
            color: white;
            padding: 15px;
            text-align: center;
            font-size: 12px;
        }
        .expiry {
            color: #dc3545;
            font-weight: bold;
            font-size: 16px;
        }
        .warning-icon {
            font-size: 24px;
            margin-bottom: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🛡️ PCPB</div>
            <h2>Pest Control Products Board</h2>
        </div>
        
        <div class="content">
            <div class="warning-icon">🔐</div>
            <h2 class="title">Password Reset Request</h2>
            
            <p>Hello <strong>{{ $user->name }}</strong>,</p>
            
            <p>We received a request to reset the password for your PCPB Management System account. If you made this request, please use the verification code below to proceed with resetting your password.</p>
            
            <div class="otp-section">
                <h3>Password Reset Code</h3>
                <div class="otp-code">{{ $otp }}</div>
                <p class="expiry">⏰ Expires in 15 minutes</p>
            </div>
            
            <div class="instructions">
                <strong>📋 How to Reset Your Password:</strong>
                <ol style="margin: 10px 0; padding-left: 20px;">
                    <li>Go to the PCPB password reset page</li>
                    <li>Enter the 6-digit code shown above</li>
                    <li>Create a new strong password</li>
                    <li>Confirm your new password</li>
                    <li>Click "Reset Password" to complete the process</li>
                </ol>
            </div>
            
            <div class="security-alert">
                <strong>🚨 Security Information:</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>This request was made for account: <strong>{{ $user->email }}</strong></li>
                    <li>If you did NOT request this password reset, please ignore this email</li>
                    <li>Your current password remains unchanged until you complete the reset process</li>
                    <li>Never share this reset code with anyone</li>
                    <li>PCPB staff will never ask for this code over phone or email</li>
                </ul>
            </div>
            
            <p><strong>Account Security Tips:</strong></p>
            <ul>
                <li>Use a strong password with at least 8 characters</li>
                <li>Include uppercase, lowercase, numbers, and special characters</li>
                <li>Don't reuse passwords from other accounts</li>
                <li>Consider using a password manager</li>
            </ul>
            
            <p>If you're having trouble with the password reset process or believe this is suspicious activity, please contact our technical support team immediately.</p>
            
            <p>Best regards,<br>
            <strong>PCPB Security Team</strong></p>
        </div>
        
        <div class="footer">
            <p>&copy; {{ date('Y') }} Pest Control Products Board. All rights reserved.</p>
            <p>This is an automated security message. Please do not reply.</p>
        </div>
    </div>
</body>
</html> 