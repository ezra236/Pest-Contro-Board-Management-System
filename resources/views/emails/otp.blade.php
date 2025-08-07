<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PCPB - Your Verification Code</title>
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
            background: linear-gradient(135deg, #2c5f2d, #4a7c59);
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
            color: #2c5f2d;
            font-size: 24px;
            margin-bottom: 20px;
            text-align: center;
        }
        .otp-section {
            background-color: #f8f9fa;
            border: 3px solid #2c5f2d;
            border-radius: 10px;
            padding: 30px;
            margin: 25px 0;
            text-align: center;
        }
        .otp-code {
            font-size: 42px;
            font-weight: bold;
            color: #2c5f2d;
            letter-spacing: 6px;
            margin: 20px 0;
            font-family: 'Courier New', monospace;
            background-color: white;
            padding: 15px;
            border-radius: 8px;
            border: 2px dashed #2c5f2d;
        }
        .security-note {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            color: #856404;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
            font-size: 14px;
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
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🛡️ PCPB</div>
            <h2>Pest Control Products Board</h2>
        </div>
        
        <div class="content">
            <h2 class="title">🔐 Verification Code</h2>
            
            <p>Hello <strong>{{ $user->name }}</strong>,</p>
            
            <p>You have requested a verification code for your PCPB Management System account. Please use the code below to complete your authentication:</p>
            
            <div class="otp-section">
                <h3>Your Verification Code</h3>
                <div class="otp-code">{{ $otp }}</div>
                <p class="expiry">⏰ Expires in 15 minutes</p>
            </div>
            
            <div class="security-note">
                <strong>🔒 Security Notice:</strong>
                <ul style="margin: 10px 0; padding-left: 20px;">
                    <li>This code is for your account: <strong>{{ $user->email }}</strong></li>
                    <li>Never share this code with anyone</li>
                    <li>PCPB staff will never ask for this code</li>
                    <li>If you didn't request this code, please ignore this email</li>
                </ul>
            </div>
            
            <p><strong>How to use this code:</strong></p>
            <ol>
                <li>Return to the PCPB login page</li>
                <li>Enter the 6-digit code exactly as shown above</li>
                <li>Click "Verify" to complete your login</li>
            </ol>
            
            <p>If you're having trouble logging in or need assistance, please contact our technical support team.</p>
            
            <p>Best regards,<br>
            <strong>PCPB Technical Team</strong></p>
        </div>
        
        <div class="footer">
            <p>&copy; {{ date('Y') }} Pest Control Products Board. All rights reserved.</p>
            <p>This is an automated security message. Please do not reply.</p>
        </div>
    </div>
</body>
</html> 