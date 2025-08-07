<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to PCPB Management System</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 0;
            background-color: #f4f4f4;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #2c5f2d, #4a7c59);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .content {
            padding: 40px 30px;
        }
        .welcome-title {
            color: #2c5f2d;
            font-size: 28px;
            margin-bottom: 20px;
            text-align: center;
        }
        .otp-section {
            background-color: #f8f9fa;
            border: 2px solid #2c5f2d;
            border-radius: 8px;
            padding: 20px;
            margin: 25px 0;
            text-align: center;
        }
        .otp-code {
            font-size: 32px;
            font-weight: bold;
            color: #2c5f2d;
            letter-spacing: 4px;
            margin: 15px 0;
        }
        .user-info {
            background-color: #e8f5e8;
            padding: 20px;
            border-radius: 6px;
            margin: 20px 0;
        }
        .footer {
            background-color: #2c5f2d;
            color: white;
            padding: 20px;
            text-align: center;
            font-size: 14px;
        }
        .btn {
            display: inline-block;
            padding: 12px 24px;
            background-color: #2c5f2d;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 15px 0;
        }
        .warning {
            background-color: #fff3cd;
            border: 1px solid #ffeaa7;
            color: #856404;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🛡️ PCPB</div>
            <h1>Pest Control Products Board</h1>
            <p>Government of [Country] - Ministry of Agriculture</p>
        </div>
        
        <div class="content">
            <h2 class="welcome-title">Welcome to PCPB Management System!</h2>
            
            <p>Dear <strong>{{ $user->name }}</strong>,</p>
            
            <p>Thank you for registering with the Pest Control Products Board Management System. Your account has been successfully created and is currently pending administrative approval.</p>
            
            <div class="user-info">
                <h3>Your Account Information:</h3>
                <ul style="list-style: none; padding: 0;">
                    <li><strong>Name:</strong> {{ $user->name }}</li>
                    <li><strong>Email:</strong> {{ $user->email }}</li>
                    <li><strong>Department:</strong> {{ $user->department }}</li>
                    @if($user->position)
                    <li><strong>Position:</strong> {{ $user->position }}</li>
                    @endif
                    <li><strong>Phone:</strong> {{ $user->phone_number }}</li>
                </ul>
            </div>
            
            <div class="otp-section">
                <h3>Your Verification Code</h3>
                <p>Use this code to verify your email address:</p>
                <div class="otp-code">{{ $otp }}</div>
                <p><small>This code will expire in 15 minutes</small></p>
            </div>
            
            <div class="warning">
                <strong>⚠️ Account Status:</strong> Your account is currently <strong>PENDING</strong> approval. 
                Once an administrator approves your account, you will be able to access all system features.
            </div>
            
            <h3>What's Next?</h3>
            <ol>
                <li>Verify your email address using the OTP code above</li>
                <li>Wait for administrator approval (you'll receive an email notification)</li>
                <li>Once approved, you can login and access the PCPB Management System</li>
            </ol>
            
            <h3>System Features You'll Have Access To:</h3>
            <ul>
                <li>Product Registration Management</li>
                <li>Registration Renewal Tracking</li>
                <li>Product Analysis Reports</li>
                <li>Milestone Tracking</li>
                <li>Invoicing and Billing</li>
                <li>Registration Expiry Monitoring</li>
            </ul>
            
            <p>If you have any questions or need assistance, please contact our support team.</p>
            
            <p>Best regards,<br>
            <strong>PCPB Technical Team</strong><br>
            Pest Control Products Board</p>
        </div>
        
        <div class="footer">
            <p>&copy; {{ date('Y') }} Pest Control Products Board. All rights reserved.</p>
            <p>This is an automated message. Please do not reply to this email.</p>
        </div>
    </div>
</body>
</html> 