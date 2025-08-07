'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';
import GuestGuard from '@/components/auth/GuestGuard';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    remember: false
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const { login, isSubmitting } = useAuth();

  // Check for URL parameters on component mount
  useEffect(() => {
    const message = searchParams.get('message');
    
    if (message === 'pending-approval') {
      Notification.info(
        'Account Awaiting Approval',
        'Your account has been created and verified, but requires admin approval. You will receive an email notification once your account is approved.',
        { 
          timer: 6000,
          confirmButtonText: 'OK'
        }
      );
    } else if (message === 'reset-success') {
      Notification.success(
        'Password Reset Successful',
        'Your password has been reset successfully. You can now log in with your new password.',
        { timer: 5000 }
      );
    }
  }, [searchParams]);

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const response = await login({
      email: formData.email,
      password: formData.password
    });
    
    if (response.success) {
      Notification.success(
        'Login Successful!',
        'Please check your email for the verification code to complete login.',
        { timer: 3000 }
      );
      
      // Navigate to OTP verification page
      router.push('/auth/verify-otp');
    } else {
      // Handle different error scenarios
      if (response.message && response.message.toLowerCase().includes('pending')) {
        Notification.warning(
          'Account Pending Approval',
          'Your account is awaiting admin approval. You will be notified via email once approved.',
          { 
            timer: 6000,
            confirmButtonText: 'Understood'
          }
        );
      } else if (response.message && response.message.toLowerCase().includes('inactive')) {
        Notification.error(
          'Account Inactive',
          'Your account has been deactivated. Please contact the administrator for assistance.',
          { confirmButtonText: 'OK' }
        );
      } else if (response.message && response.message.toLowerCase().includes('suspended')) {
        Notification.error(
          'Account Suspended',
          'Your account has been suspended. Please contact the administrator for more information.',
          { confirmButtonText: 'OK' }
        );
      } else if (response.errors) {
        // Handle validation errors from backend
        const backendErrors: {[key: string]: string} = {};
        Object.keys(response.errors).forEach(key => {
          backendErrors[key] = response.errors![key][0]; // Take first error message
        });
        setErrors(backendErrors);
      } else {
        // Generic error message
        setErrors({
          general: response.message || 'Invalid email or password. Please try again.'
        });
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear general error when user makes changes
    if (errors.general) {
      setErrors(prev => ({
        ...prev,
        general: ''
      }));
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
              <i className="fas fa-leaf text-white text-2xl"></i>
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold mb-2">
                PCPB Management &nbsp;
                <span className=" text-transparent bg-clip-text bg-gradient-to-r from-pcpb-green to-emerald-400">
                  System
                </span>
              </h1>
              <p className="text-slate-300 text-base">
                Advanced pest control product registration platform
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
                  <i className="fas fa-shield-alt text-white text-sm"></i>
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
              <span className="text-sm font-medium">Bank-level Security</span>
            </div>
            <div className="flex items-center text-slate-300">
              <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                <i className="fas fa-clock text-emerald-300 text-sm"></i>
              </div>
              <span className="text-sm font-medium">24/7 Access</span>
            </div>
          </div>

          {/* Welcome message */}
          <div className="text-center">
            <div className="inline-block bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
              <p className="text-emerald-300 font-medium">Secure Access Portal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
              <i className="fas fa-leaf text-white text-xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">PCPB MS</h1>
          </div>

          {/* Form Header */}
          <div className="text-center lg:text-left mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h2>
            <p className="text-gray-600">Sign in to your account to continue</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
              {/* General Error */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <div className="flex">
                    <i className="fas fa-exclamation-circle mt-0.5 mr-2"></i>
                    <span>{errors.general}</span>
                  </div>
                </div>
              )}

              {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email address*
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                    errors.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                  }`}
                placeholder="Enter your email address"
              />
                {errors.email && (
                  <p className="text-sm text-red-600 mt-1 flex items-center">
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    {errors.email}
                  </p>
                )}
            </div>

              {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password*
              </label>
                <div className="relative">
              <input
                id="password"
                name="password"
                    type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                    className={`w-full px-4 py-3 pr-12 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                      errors.password ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                    }`}
                placeholder="Enter your password"
              />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-600 mt-1 flex items-center">
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    {errors.password}
                  </p>
                )}
            </div>

              {/* Remember Me and Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  checked={formData.remember}
                  onChange={handleChange}
                  className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300 rounded"
                />
                <label htmlFor="remember" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
              <Link
                href="/auth/forgot-password"
                className="text-sm text-pcpb-green hover:text-emerald-600 font-medium transition-colors duration-200"
              >
                Forgot password?
              </Link>
            </div>

              {/* Submit Button */}
            <button
              type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-pcpb-green to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-emerald-600 hover:to-pcpb-green transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
            >
                {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Signing in...
                </div>
              ) : (
                <>
                  Sign in
                  <i className="fas fa-arrow-right ml-2"></i>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-50 text-gray-500">Don&apos;t have an account?</span>
              </div>
            </div>
          </div>

          {/* Sign Up Link */}
          <div className="text-center">
            <Link
              href="/auth/register"
              className="inline-flex items-center px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-pcpb-green hover:text-pcpb-green transition-all duration-200 transform hover:scale-[1.02] bg-white"
            >
              Create account
              <i className="fas fa-user-plus ml-2"></i>
            </Link>
          </div>

          {/* Back to Home */}
          <div className="mt-8 text-center">
            <Link
              href="/"
              className="text-sm text-gray-500 hover:text-pcpb-green transition-colors duration-200"
            >
              <i className="fas fa-arrow-left mr-2"></i>
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
    </GuestGuard>
  );
} 