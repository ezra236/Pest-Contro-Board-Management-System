PEST CONTROL PRODUCTS BOARD (PCPB)
Government of [Country] - Ministry of Agriculture

WELCOME TO PCPB MANAGEMENT SYSTEM
==================================

Dear {{ $user->name }},

Thank you for registering with the Pest Control Products Board Management System. Your account has been successfully created and is currently pending administrative approval.

YOUR ACCOUNT INFORMATION:
-------------------------
Name: {{ $user->name }}
Email: {{ $user->email }}
Department: {{ $user->department }}
@if($user->position)
Position: {{ $user->position }}
@endif
Phone: {{ $user->phone_number }}

YOUR VERIFICATION CODE
======================
{{ $otp }}

This code will expire in 15 minutes.

ACCOUNT STATUS: Your account is currently PENDING approval. Once an administrator approves your account, you will be able to access all system features.

WHAT'S NEXT?
1. Verify your email address using the OTP code above
2. Wait for administrator approval (you'll receive an email notification)
3. Once approved, you can login and access the PCPB Management System

SYSTEM FEATURES YOU'LL HAVE ACCESS TO:
- Product Registration Management
- Registration Renewal Tracking
- Product Analysis Reports
- Milestone Tracking
- Invoicing and Billing
- Registration Expiry Monitoring

If you have any questions or need assistance, please contact our support team.

Best regards,
PCPB Technical Team
Pest Control Products Board

---
© {{ date('Y') }} Pest Control Products Board. All rights reserved.
This is an automated message. Please do not reply to this email. 