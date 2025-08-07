'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';
import GuestGuard from '@/components/auth/GuestGuard';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone_number: '',
    department: '',
    position: '',
    password: '',
    password_confirmation: '',
    terms: false
  });
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const { register, isSubmitting } = useAuth();
  const router = useRouter();

  const departmentOptions = [
    { value: '', label: 'Select Department' },
    { value: 'product-registration', label: 'Product Registration Department' },
    { value: 'pest-control', label: 'Pest Control Department' },
    { value: 'efficacy-evaluation', label: 'Efficacy Evaluation Department' },
    { value: 'environmental-assessment', label: 'Environmental Assessment Department' },
    { value: 'compliance-enforcement', label: 'Compliance & Enforcement Department' },
    { value: 'technical-services', label: 'Technical Services Department' },
    { value: 'regulatory-affairs', label: 'Regulatory Affairs Department' },
    { value: 'administration', label: 'Administration Department' },
    { value: 'finance', label: 'Finance Department' },
    { value: 'human-resources', label: 'Human Resources Department' },
    { value: 'information-technology', label: 'Information Technology Department' },
    { value: 'legal-affairs', label: 'Legal Affairs Department' }
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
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
  };

  const validateStep1 = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Phone number is required';
    } else if (!/^[+]?[\d\s\-()]{10,}$/.test(formData.phone_number)) {
      newErrors.phone_number = 'Please enter a valid phone number';
    }

    if (!formData.department) {
      newErrors.department = 'Department is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: {[key: string]: string} = {};

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }

    if (!formData.password_confirmation) {
      newErrors.password_confirmation = 'Please confirm your password';
    } else if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = 'Passwords do not match';
    }

    if (!formData.terms) {
      newErrors.terms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep2()) {
      return;
    }

    try {
      // Combine firstName and lastName into name for API submission
      const submitData = {
        ...formData,
        name: `${formData.firstName.trim()} ${formData.lastName.trim()}`.trim()
      };

      const response = await register(submitData);
      
      if (response.success) {
        Notification.success(
          'Registration Successful!',
          'Your account has been created. Please check your email for the OTP verification code.',
          { timer: 5000 }
        );
        
        // Navigate to OTP verification page
        router.push('/auth/verify-otp');
      } else {
        if (response.errors) {
          // Handle validation errors from backend
          const backendErrors: {[key: string]: string} = {};
          Object.keys(response.errors).forEach(key => {
            backendErrors[key] = response.errors![key][0]; // Take first error message
          });
          setErrors(backendErrors);
        } else {
          Notification.error('Registration Failed', response.message || 'Please try again.');
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      Notification.error(
        'Registration Failed',
        'An unexpected error occurred. Please try again later.'
      );
    }
  };

  const nextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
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
            <div className="w-20 h-20 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-xl">
              <i className="fas fa-leaf text-white text-2xl"></i>
            </div>
            <div className="text-left">
              <h1 className="text-3xl font-bold mb-2">
                Join PCPB &nbsp;
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pcpb-green to-emerald-400">
                    Management System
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
                  <i className="fas fa-user-plus text-white text-sm"></i>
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

            {/* Features */}
          <div className="flex items-center justify-center space-x-8 mb-6 w-full max-w-3xl">
            <div className="flex items-center text-slate-300">
              <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-shield-alt text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Secure Access</span>
            </div>
            <div className="flex items-center text-slate-300">
              <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-clock text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">Quick Setup</span>
            </div>
            <div className="flex items-center text-slate-300">
              <div className="w-6 h-6 bg-pcpb-green/30 rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-users text-emerald-300 text-sm"></i>
                </div>
                <span className="text-sm font-medium">PCPB MS</span>
            </div>
          </div>

          {/* Welcome message */}
          <div className="text-center">
            <div className="inline-block bg-white/10 backdrop-blur-sm rounded-xl px-6 py-3 border border-white/20">
                <p className="text-emerald-300 font-medium">🏛️ Secure Access Portal</p>
              </div>
          </div>
        </div>
      </div>

      {/* Right Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-lg py-8">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
                <i className="fas fa-user-plus text-white text-xl"></i>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">PCPB MS</h1>
          </div>

          {/* Form Header */}
          <div className="text-center lg:text-left mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Create PCPB MS Account</h2>
              <p className="text-gray-600">Join the official PCPB management system</p>
          </div>

          {/* Progress Indicator */}
          <div className="mb-6">
            <div className="flex items-center justify-center lg:justify-start space-x-4">
              <div className={`flex items-center ${currentStep >= 1 ? 'text-pcpb-green' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? 'bg-pcpb-green text-white' : 'bg-gray-200'}`}>
                  1
                </div>
                  <span className="ml-2 text-sm font-medium">Personal Info</span>
              </div>
              <div className={`w-8 h-px ${currentStep >= 2 ? 'bg-pcpb-green' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center ${currentStep >= 2 ? 'text-pcpb-green' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? 'bg-pcpb-green text-white' : 'bg-gray-200'}`}>
                  2
                </div>
                  <span className="ml-2 text-sm font-medium">Security</span>
                </div>
            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {currentStep === 1 && (
              <div className="space-y-4">
                  {/* First Name and Last Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                      First Name*
                    </label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      value={formData.firstName}
                      onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                          errors.firstName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                        }`}
                        placeholder="Enter your first name"
                      />
                      {errors.firstName && (
                        <p className="text-sm text-red-600 mt-1 flex items-center">
                          <i className="fas fa-exclamation-circle mr-1"></i>
                          {errors.firstName}
                        </p>
                      )}
                  </div>
                  <div>
                      <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name*
                    </label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      value={formData.lastName}
                      onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                          errors.lastName ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                        }`}
                        placeholder="Enter your last name"
                      />
                      {errors.lastName && (
                        <p className="text-sm text-red-600 mt-1 flex items-center">
                          <i className="fas fa-exclamation-circle mr-1"></i>
                          {errors.lastName}
                        </p>
                      )}
                    </div>
                </div>

                  {/* Email Address */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address*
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

                  {/* Phone Number */}
                  <div>
                    <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number*
                    </label>
                    <input
                      id="phone_number"
                      name="phone_number"
                      type="tel"
                      value={formData.phone_number}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                        errors.phone_number ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                      }`}
                      placeholder="Enter your phone number"
                      />
                    {errors.phone_number && (
                      <p className="text-sm text-red-600 mt-1 flex items-center">
                        <i className="fas fa-exclamation-circle mr-1"></i>
                        {errors.phone_number}
                      </p>
                    )}
                </div>

                  {/* Department and Position */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-2">
                        Department*
                      </label>
                      <select
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                          errors.department ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                        }`}
                      >
                        {departmentOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {errors.department && (
                        <p className="text-sm text-red-600 mt-1 flex items-center">
                          <i className="fas fa-exclamation-circle mr-1"></i>
                          {errors.department}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="position" className="block text-sm font-medium text-gray-700 mb-2">
                        Position <span className="text-gray-500 text-sm">(Optional)</span>
                    </label>
                    <input
                        id="position"
                        name="position"
                      type="text"
                        value={formData.position}
                      onChange={handleChange}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                          errors.position ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                        }`}
                        placeholder="Enter your position/title"
                      />
                      {errors.position && (
                        <p className="text-sm text-red-600 mt-1 flex items-center">
                          <i className="fas fa-exclamation-circle mr-1"></i>
                          {errors.position}
                        </p>
                      )}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={nextStep}
                    className="px-8 py-3 bg-gradient-to-r from-pcpb-green to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-pcpb-green transition-all duration-200 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
                  >
                    Next Step
                    <i className="fas fa-arrow-right ml-2"></i>
                  </button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                  {/* Password */}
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

                  {/* Confirm Password */}
                  <div>
                    <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password*
                    </label>
                    <div className="relative">
                    <input
                        id="password_confirmation"
                        name="password_confirmation"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={formData.password_confirmation}
                      onChange={handleChange}
                        className={`w-full px-4 py-3 pr-12 border rounded-xl focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                          errors.password_confirmation ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-pcpb-green'
                        }`}
                        placeholder="Confirm your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                      >
                        <i className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                      </button>
                    </div>
                    {errors.password_confirmation && (
                      <p className="text-sm text-red-600 mt-1 flex items-center">
                        <i className="fas fa-exclamation-circle mr-1"></i>
                        {errors.password_confirmation}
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

                  {/* Terms and Conditions */}
                <div className="space-y-3">
                    <div>
                  <div className="flex items-start">
                    <input
                      id="terms"
                      name="terms"
                      type="checkbox"
                      checked={formData.terms}
                      onChange={handleChange}
                          className={`h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300 rounded mt-1 ${
                            errors.terms ? 'border-red-300' : ''
                          }`}
                    />
                    <label htmlFor="terms" className="ml-3 block text-sm text-gray-700">
                      I agree to the{' '}
                      <Link href="/terms" className="text-pcpb-green hover:text-emerald-600 font-medium">
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link href="/privacy" className="text-pcpb-green hover:text-emerald-600 font-medium">
                        Privacy Policy
                      </Link>
                      *
                    </label>
                  </div>
                      {errors.terms && (
                        <p className="text-sm text-red-600 mt-1 flex items-center ml-7">
                          <i className="fas fa-exclamation-circle mr-1"></i>
                          {errors.terms}
                        </p>
                      )}
                    </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-pcpb-green hover:text-pcpb-green transition-all duration-200 transform hover:scale-[1.02] bg-white"
                  >
                    <i className="fas fa-arrow-left mr-2"></i>
                    Previous
                  </button>
                  <button
                    type="submit"
                      disabled={isSubmitting}
                      className="px-8 py-3 bg-gradient-to-r from-pcpb-green to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-pcpb-green transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg hover:shadow-xl"
                  >
                      {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Creating Account...
                      </div>
                    ) : (
                      <>
                        Create Account
                        <i className="fas fa-user-plus ml-2"></i>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Sign In Link */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-50 text-gray-500">Already have an account?</span>
              </div>
            </div>
          </div>

          <div className="mt-4 text-center">
            <Link
              href="/auth/login"
              className="inline-flex items-center px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-pcpb-green hover:text-pcpb-green transition-all duration-200 transform hover:scale-[1.02] bg-white"
            >
              Sign in instead
              <i className="fas fa-sign-in-alt ml-2"></i>
            </Link>
          </div>

          {/* Back to Home */}
          <div className="mt-4 text-center">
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