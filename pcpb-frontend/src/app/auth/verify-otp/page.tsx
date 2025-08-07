'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';
import GuestGuard from '@/components/auth/GuestGuard';

export default function VerifyOTPPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState('');
  const router = useRouter();
  
  const { verifyOTP, resendOTP, isSubmitting } = useAuth();

  // Countdown timer for resend button
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newOtp = [...otp];
    
    for (let i = 0; i < pastedData.length && i < 6; i++) {
      newOtp[i] = pastedData[i];
    }
    
    setOtp(newOtp);
    
    // Focus the next empty input or the last one
    const nextEmptyIndex = newOtp.findIndex(digit => !digit);
    const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : 5;
    document.getElementById(`otp-${focusIndex}`)?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpValue = otp.join('');
    
    if (otpValue.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setError('');
    
    const response = await verifyOTP(otpValue);
    
    if (response.success) {
      Notification.success(
        'Verification Successful!',
        'Your account has been verified. Welcome to PCPB!',
        { timer: 3000 }
      );
      
      // Navigate to dashboard
      router.push('/dashboard/products/details');
    } else {
      // Check if it's a pending verification case
      if (response.message && response.message.toLowerCase().includes('pending')) {
        Notification.info(
          'Account Pending Approval',
          'Your account verification is complete, but it requires admin approval before you can access the system. You will be notified via email once approved.',
          { 
            timer: 8000,
            confirmButtonText: 'Understood'
          }
        );
        
        // Redirect to login after a short delay
        setTimeout(() => {
          router.push('/auth/login?message=pending-approval');
        }, 2000);
        
        return;
      }
      
      // Handle other error cases
      setError(response.message || 'Invalid OTP. Please try again.');
      // Clear OTP fields on error
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0')?.focus();
    }
  };

  const handleResendOTP = async () => {
    setError('');
    
    const response = await resendOTP();
    
    if (response.success) {
      Notification.success(
        'OTP Resent!',
        'A new verification code has been sent to your email.',
        { timer: 3000 }
      );
      
      setCountdown(60); // 60 second countdown
      setOtp(['', '', '', '', '', '']); // Clear current OTP
      
      // Focus first input
      document.getElementById('otp-0')?.focus();
    } else {
      setError(response.message || 'Failed to resend OTP. Please try again.');
      Notification.error('Resend Failed', response.message || 'Unable to resend OTP code.');
    }
  };

  return (
    <GuestGuard>
      <div className="min-h-screen flex">
        {/* Left Side - Branding with Fox */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.1)_0%,transparent_50%)] bg-[radial-gradient(circle_at_70%_80%,rgba(34,197,94,0.1)_0%,transparent_50%)]"></div>
          <div className="absolute inset-0 opacity-20">
            <div className="w-full h-full bg-repeat" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
            }}></div>
          </div>
          
          <div className="relative z-10 flex flex-col justify-center items-center p-6 text-white w-full min-h-full">
            {/* Logo and Title Section */}
            <div className="flex items-center justify-center space-x-6 mb-8 w-full max-w-2xl">
              <div className="w-20 h-20 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-xl">
                <i className="fas fa-shield-alt text-white text-2xl"></i>
              </div>
              <div className="text-left">
                <h1 className="text-3xl font-bold mb-2">
                  Secure &nbsp;
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-pcpb-green to-emerald-400">
                    Verification
                  </span>
                </h1>
                <p className="text-slate-300 text-base">
                  Multi-factor authentication for enhanced security
                </p>
              </div>
            </div>

            {/* Fox Image Section */}
            <div className="relative w-full max-w-lg mb-6">
              <div className="flex items-center justify-center relative">
                {/* Decorative elements */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-r from-pcpb-green/20 to-emerald-500/20 rounded-full blur-2xl"></div>
                <div className="absolute -bottom-6 -left-6 w-28 h-28 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-2xl"></div>
                
                <div className="relative">
                  <Image
                    src="/fox.png"
                    alt="PCPB Fox Mascot"
                    width={300}
                    height={300}
                    className="w-full h-auto object-contain"
                    priority
                  />
                  
                  {/* Floating elements */}
                  <div className="absolute top-6 right-6 w-10 h-10 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                    <i className="fas fa-key text-white text-sm"></i>
                  </div>
                  
                  <div className="absolute bottom-8 left-6 w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    <i className="fas fa-lock text-white text-xs"></i>
                  </div>

                  <div className="absolute top-1/2 -right-4 w-6 h-6 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0.5s' }}>
                    <i className="fas fa-check text-white text-xs"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Features */}
            <div className="flex items-center justify-center space-x-12 mb-6 w-full max-w-2xl">
              <div className="flex items-center text-slate-300">
                <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-shield-alt text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Encrypted OTP</span>
              </div>
              <div className="flex items-center text-slate-300">
                <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-clock text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">15 Min Validity</span>
              </div>
            </div>

            {/* Security message */}
            <div className="text-center">
              <div className="inline-block bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
                <p className="text-emerald-300 font-medium">🔐 Two-Factor Authentication</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - OTP Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
                <i className="fas fa-shield-alt text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">PCPB MS</h1>
            </div>

            {/* Form Header */}
            <div className="text-center lg:text-left mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Verify your identity</h2>
              <p className="text-gray-600">
                We&apos;ve sent a 6-digit verification code to your email address. 
                Please enter it below to continue.
              </p>
            </div>

            {/* OTP Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* OTP Input Fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center lg:text-left">
                  Enter verification code
                </label>
                <div 
                  className="flex justify-center lg:justify-start space-x-3 mb-4"
                  onPaste={handlePaste}
                >
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className={`w-12 h-12 text-center text-xl font-bold border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pcpb-green transition-all duration-200 ${
                        error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-pcpb-green'
                      } ${digit ? 'bg-pcpb-green/5 border-pcpb-green' : 'bg-white'}`}
                    />
                  ))}
                </div>
                {error && (
                  <p className="text-sm text-red-600 text-center lg:text-left flex items-center justify-center lg:justify-start">
                    <i className="fas fa-exclamation-circle mr-2"></i>
                    {error}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || otp.join('').length !== 6}
                className="w-full bg-gradient-to-r from-pcpb-green to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-emerald-600 hover:to-pcpb-green transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  <>
                    Verify & Continue
                    <i className="fas fa-arrow-right ml-2"></i>
                  </>
                )}
              </button>
            </form>

            {/* Resend Section */}
            <div className="mt-6 text-center">
              <p className="text-gray-600 text-sm mb-3">
                Didn&apos;t receive the code?
              </p>
              {countdown > 0 ? (
                <p className="text-pcpb-green font-medium">
                  Resend code in {countdown}s
                </p>
              ) : (
                <button
                  onClick={handleResendOTP}
                  disabled={isSubmitting}
                  className="text-pcpb-green hover:text-emerald-600 font-semibold transition-colors duration-200 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-pcpb-green mr-2"></div>
                      Sending code...
                    </div>
                  ) : (
                    <>
                      <i className="fas fa-redo mr-2"></i>
                      Resend verification code
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Back to Login */}
            <div className="mt-8 text-center">
              <Link
                href="/auth/login"
                className="text-sm text-gray-500 hover:text-pcpb-green transition-colors duration-200"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Back to login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </GuestGuard>
  );
} 