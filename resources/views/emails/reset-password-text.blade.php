PEST CONTROL PRODUCTS BOARD (PCPB)
===================================

PASSWORD RESET REQUEST
======================

Hello {{ $user->name }},

We received a request to reset the password for your PCPB Management System account. If you made this request, please use the verification code below to proceed with resetting your password.

PASSWORD RESET CODE: {{ $otp }}

⏰ EXPIRES IN 15 MINUTES

HOW TO RESET YOUR PASSWORD:
1. Go to the PCPB password reset page
2. Enter the 6-digit code shown above
3. Create a new strong password
4. Confirm your new password
5. Click "Reset Password" to complete the process

SECURITY INFORMATION:
- This request was made for account: {{ $user->email }}
- If you did NOT request this password reset, please ignore this email
- Your current password remains unchanged until you complete the reset process
- Never share this reset code with anyone
- PCPB staff will never ask for this code over phone or email

ACCOUNT SECURITY TIPS:
- Use a strong password with at least 8 characters
- Include uppercase, lowercase, numbers, and special characters
- Don't reuse passwords from other accounts
- Consider using a password manager

If you're having trouble with the password reset process or believe this is suspicious activity, please contact our technical support team immediately.

Best regards,
PCPB Security Team

---
© {{ date('Y') }} Pest Control Products Board. All rights reserved.
This is an automated security message. Please do not reply. 