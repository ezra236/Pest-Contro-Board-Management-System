'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';
import GuestGuard from '@/components/auth/GuestGuard';

export default function ResetPasswordPage() {
  const [formData, setFormData] = useState({
    otp: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  
  const { resetPassword, isSubmitting } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.otp) {
      newErrors.otp = 'Verification code is required';
    } else if (formData.otp.length !== 6) {
      newErrors.otp = 'Verification code must be 6 digits';
    } else if (!/^\d+$/.test(formData.otp)) {
      newErrors.otp = 'Verification code must contain only numbers';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const response = await resetPassword(formData.otp, formData.password, formData.confirmPassword);
    
    if (response.success) {
      Notification.success(
        'Password Reset Successful!',
        'Your password has been reset successfully. You can now log in with your new password.',
        { timer: 4000 }
      );
      
      // Redirect to login with success message
      setTimeout(() => {
        router.push('/auth/login?message=reset-success');
      }, 1500);
    } else {
      // Handle different error scenarios
      if (response.errors) {
        // Handle validation errors from backend
        const backendErrors: {[key: string]: string} = {};
        Object.keys(response.errors).forEach(key => {
          backendErrors[key] = response.errors![key][0]; // Take first error message
        });
        setErrors(backendErrors);
      } else if (response.message && response.message.toLowerCase().includes('invalid')) {
        setErrors({
          otp: 'Invalid or expired verification code. Please request a new reset code.'
        });
      } else {
        setErrors({
          general: response.message || 'Failed to reset password. Please try again.'
        });
      }
    }
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    return strength;
  };

  const passwordStrength = getPasswordStrength(formData.password);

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
              <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-xl">
                <i className="fas fa-key text-white text-2xl"></i>
              </div>
              <div className="text-left">
                <h1 className="text-3xl font-bold mb-2">
                  Reset &nbsp;
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-300">
                    Password
                  </span>
                </h1>
                <p className="text-slate-300 text-base">
                  Secure password recovery for your PCPB account
                </p>
              </div>
            </div>

            {/* Fox Image Section */}
            <div className="relative w-full max-w-lg mb-6">
              <div className="flex items-center justify-center relative">
                {/* Decorative elements */}
                <div className="absolute -top-6 -right-6 w-24 h-24 bg-gradient-to-r from-red-500/20 to-red-400/20 rounded-full blur-2xl"></div>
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
                  <div className="absolute top-6 right-6 w-10 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                    <i className="fas fa-lock text-white text-sm"></i>
                  </div>
                  
                  <div className="absolute bottom-8 left-6 w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    <i className="fas fa-shield-alt text-white text-xs"></i>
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
                <div className="w-6 h-6 bg-red-500/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-shield-alt text-red-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Secure Process</span>
              </div>
              <div className="flex items-center text-slate-300">
                <div className="w-6 h-6 bg-red-500/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-clock text-red-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Quick Recovery</span>
              </div>
            </div>

            {/* Security message */}
            <div className="text-center">
              <div className="inline-block bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
                <p className="text-red-300 font-medium">🔐 Password Recovery</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Reset Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
                <i className="fas fa-key text-white text-xl"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">PCPB MS</h1>
            </div>

            {/* Form Header */}
            <div className="text-center lg:text-left mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Reset your password</h2>
              <p className="text-gray-600">
                Enter the verification code sent to your email and create a new password.
              </p>
            </div>

            {/* Reset Form */}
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

              {/* OTP Field */}
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Code*
                </label>
                <input
                  id="otp"
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={formData.otp}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                    errors.otp ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                  }`}
                  placeholder="Enter 6-digit code"
                />
                {errors.otp && (
                  <p className="text-sm text-red-600 mt-1 flex items-center">
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    {errors.otp}
                  </p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  New Password*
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
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {formData.password && (
                  <div className="mt-2">
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded ${
                            level <= passwordStrength
                              ? passwordStrength <= 2
                                ? 'bg-red-500'
                                : passwordStrength <= 3
                                ? 'bg-yellow-500'
                                : 'bg-green-500'
                              : 'bg-gray-200'
                          }`}
                        ></div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {passwordStrength <= 2 && 'Weak password'}
                      {passwordStrength === 3 && 'Fair password'}
                      {passwordStrength === 4 && 'Good password'}
                      {passwordStrength === 5 && 'Strong password'}
                    </p>
                  </div>
                )}

                {errors.password && (
                  <p className="text-sm text-red-600 mt-1 flex items-center">
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm New Password*
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pr-12 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                      errors.confirmPassword ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                    }`}
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-sm text-red-600 mt-1 flex items-center">
                    <i className="fas fa-exclamation-circle mr-1"></i>
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              {/* Password Requirements */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="text-sm font-medium text-blue-900 mb-2">Password Requirements:</h4>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li className="flex items-center">
                    <i className={`fas fa-check mr-2 ${formData.password.length >= 8 ? 'text-green-600' : 'text-gray-400'}`}></i>
                    At least 8 characters
                  </li>
                  <li className="flex items-center">
                    <i className={`fas fa-check mr-2 ${/[A-Z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}></i>
                    One uppercase letter
                  </li>
                  <li className="flex items-center">
                    <i className={`fas fa-check mr-2 ${/[a-z]/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}></i>
                    One lowercase letter
                  </li>
                  <li className="flex items-center">
                    <i className={`fas fa-check mr-2 ${/\d/.test(formData.password) ? 'text-green-600' : 'text-gray-400'}`}></i>
                    One number
                  </li>
                </ul>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Resetting password...
                  </div>
                ) : (
                  <>
                    Reset Password
                    <i className="fas fa-arrow-right ml-2"></i>
                  </>
                )}
              </button>
            </form>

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