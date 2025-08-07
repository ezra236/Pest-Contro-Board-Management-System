'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';
import GuestGuard from '@/components/auth/GuestGuard';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const router = useRouter();
  
  const { forgotPassword, isSubmitting } = useAuth();

  const validateEmail = (email: string) => {
    if (!email.trim()) {
      return 'Email address is required';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return 'Please enter a valid email address';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    setError('');
    
    const response = await forgotPassword(email);
    
    if (response.success) {
      Notification.success(
        'Reset Code Sent!',
        'Please check your email for the password reset verification code.',
        { timer: 4000 }
      );
      
      setIsSubmitted(true);
      
      // Redirect to reset password page after showing success
      setTimeout(() => {
        router.push('/auth/reset-password');
      }, 2000);
    } else {
      if (response.message && response.message.toLowerCase().includes('not found')) {
        setError('No account found with this email address.');
      } else {
        setError(response.message || 'Failed to send reset code. Please try again.');
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    // Clear error when user starts typing
    if (error) {
      setError('');
    }
  };

  const handleTryAgain = () => {
    setIsSubmitted(false);
    setEmail('');
    setError('');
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
            {/* Logo and Title Section - Horizontal Flex Layout */}
            <div className="flex items-center justify-center space-x-6 mb-8 w-full max-w-2xl">
              <div className="w-20 h-20 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-xl">
                <i className="fas fa-leaf text-white text-2xl"></i>
              </div>
              <div className="text-left">
                <h1 className="text-3xl font-bold mb-2">
                  Password &nbsp;
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-pcpb-green to-emerald-400">
                    Recovery
                  </span>
                </h1>
                <p className="text-slate-300 text-base">
                  Secure password reset for your PCPB account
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
                    <i className="fas fa-envelope text-white text-xs"></i>
                  </div>
                  
                  <div className="absolute top-1/2 -right-4 w-6 h-6 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0.5s' }}>
                    <i className="fas fa-shield-alt text-white text-xs"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Features - Horizontal Flex Layout */}
            <div className="flex items-center justify-center space-x-8 mb-6 w-full max-w-3xl">
              <div className="flex items-center text-slate-300">
                <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-shield-alt text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Encrypted Delivery</span>
              </div>
              <div className="flex items-center text-slate-300">
                <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-clock text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Time-limited Links</span>
              </div>
              <div className="flex items-center text-slate-300">
                <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-check text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Security Verified</span>
              </div>
            </div>

            {/* Welcome message */}
            <div className="text-center">
              <div className="inline-block bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
                <p className="text-emerald-300 font-medium">Secure Recovery</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Forgot Password Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
                <i className="fas fa-leaf text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">PCPB MS</h1>
            </div>

            {!isSubmitted ? (
              <>
                {/* Form Header */}
                <div className="text-center lg:text-left mb-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Forgot password</h2>
                  <p className="text-gray-600">
                    Enter your email address and we&apos;ll send you a link to reset your password
                  </p>
                </div>

                {/* Reset Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email address*
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                        error ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                      }`}
                      placeholder="Enter your email address"
                    />
                    {error && (
                      <p className="text-sm text-red-600 mt-1 flex items-center">
                        <i className="fas fa-exclamation-circle mr-1"></i>
                        {error}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-pcpb-green to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-emerald-600 hover:to-pcpb-green transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Sending reset code...
                      </div>
                    ) : (
                      <>
                        Send reset code
                        <i className="fas fa-paper-plane ml-2"></i>
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                {/* Success Message */}
                <div className="text-center lg:text-left mb-8">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg mx-auto lg:mx-0 mb-4">
                    <i className="fas fa-check text-white text-xl"></i>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Check your email</h2>
                  <p className="text-gray-600">
                    We&apos;ve sent a password reset verification code to <strong>{email}</strong>. 
                    You will be redirected to the reset page shortly.
                  </p>
                </div>

                {/* Instructions */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <i className="fas fa-info-circle text-blue-500 text-lg"></i>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-blue-800">Next steps:</h3>
                      <div className="mt-2 text-sm text-blue-700">
                        <ul className="list-disc list-inside space-y-1">
                          <li>Check your email inbox for the verification code</li>
                          <li>Enter the 6-digit code in the reset form</li>
                          <li>Create a new secure password</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resend Option */}
                <div className="text-center mb-6">
                  <p className="text-sm text-gray-600 mb-2">Didn&apos;t receive the email?</p>
                  <button
                    onClick={handleTryAgain}
                    className="text-pcpb-green hover:text-emerald-600 font-medium text-sm transition-colors duration-200"
                  >
                    Try again
                  </button>
                </div>
              </>
            )}

            {/* Divider */}
            <div className="my-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-gray-50 text-gray-500">Remember your password?</span>
                </div>
              </div>
            </div>

            {/* Back to Login */}
            <div className="text-center">
              <Link
                href="/auth/login"
                className="inline-flex items-center px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-pcpb-green hover:text-pcpb-green transition-all duration-200 transform hover:scale-[1.02] bg-white"
              >
                <i className="fas fa-arrow-left mr-2"></i>
                Back to sign in
              </Link>
            </div>

            {/* Back to Home */}
            <div className="mt-6 text-center">
              <Link
                href="/"
                className="text-sm text-gray-500 hover:text-pcpb-green transition-colors duration-200"
              >
                <i className="fas fa-home mr-2"></i>
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </GuestGuard>
  );
} 