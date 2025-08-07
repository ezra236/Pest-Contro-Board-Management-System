'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import AOS from 'aos';
import 'aos/dist/aos.css';

export default function HomePage() {
  useEffect(() => {
    AOS.init({
      duration: 800,
      delay: 100,
      once: true,
      easing: 'ease-out-cubic'
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(16,185,129,0.04)_0%,transparent_50%)] bg-[radial-gradient(circle_at_80%_20%,rgba(34,197,94,0.04)_0%,transparent_50%)]"></div>
      
      {/* Navigation */}
      <nav className="max-w-7xl mx-auto relative z-10 flex items-center justify-between p-6 lg:px-8" data-aos="fade-down">
        <div className="flex items-center gap-3">
          <Image src="/pcpb-coa.png" alt="PCPB Logo" height={46} width={70} />
          <div className="w-10 h-10 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
            <i className="fas fa-leaf text-white text-lg"></i>
          </div>
          <span className="text-xl font-bold text-gray-900">PCPB MS</span>
        </div>
        
        <div className="flex items-center gap-4">
          <Link 
            href="/auth/login"
            className="px-4 py-2 text-gray-700 hover:text-pcpb-green transition-colors duration-200 font-medium"
          >
            Sign In
          </Link>
          <Link 
            href="/auth/register"
            className="px-6 py-2 bg-gradient-to-r from-pcpb-green to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-pcpb-green transition-all duration-200 font-medium shadow-md hover:shadow-lg"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left">
              {/* Logo for mobile */}
              <div 
                className="lg:hidden mx-auto w-20 h-20 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-3xl flex items-center justify-center shadow-2xl mb-8"
                data-aos="zoom-in"
                data-aos-delay="200"
              >
                <i className="fas fa-leaf text-white text-2xl"></i>
              </div>

              {/* Main Heading */}
              <h1 
                className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6"
                data-aos="fade-up"
                data-aos-delay="300"
              >
                PCPB Management
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-pcpb-green to-emerald-600">
                  System
                </span>
              </h1>

              {/* Subtitle */}
              <p 
                className="text-lg lg:text-xl text-gray-600 mb-8 leading-relaxed"
                data-aos="fade-up"
                data-aos-delay="400"
              >
                Comprehensive pest control product registration and management platform. 
                Streamline operations with multi-factor authentication, role-based access control, and advanced product tracking.
              </p>

              {/* CTA Buttons */}
              <div 
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center"
                data-aos="fade-up"
                data-aos-delay="500"
              >
                <Link 
                  href="/auth/register"
                  className="px-8 py-4 bg-gradient-to-r from-pcpb-green to-emerald-600 text-white rounded-xl font-semibold text-lg hover:from-emerald-600 hover:to-pcpb-green transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
                >
                  Register Account
                  <i className="fas fa-arrow-right ml-2"></i>
                </Link>
                <Link 
                  href="/auth/login"
                  className="px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-lg hover:border-pcpb-green hover:text-pcpb-green transition-all duration-300 transform hover:scale-105 bg-white/70 backdrop-blur-sm"
                >
                  Access System
                  <i className="fas fa-sign-in-alt ml-2"></i>
                </Link>
              </div>

              {/* Stats */}
              <div 
                className="mt-12 grid grid-cols-3 gap-6 text-center lg:text-left"
                data-aos="fade-up"
                data-aos-delay="600"
              >
                <div>
                  <div className="text-2xl font-bold text-pcpb-green">Multi-Factor</div>
                  <div className="text-sm text-gray-600">Authentication</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-pcpb-green">Role-Based</div>
                  <div className="text-sm text-gray-600">Access Control</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-pcpb-green">Import/Export</div>
                  <div className="text-sm text-gray-600">Data Management</div>
                </div>
              </div>
            </div>

            {/* Right Content - Fox Image */}
            <div className="relative">
              {/* Background decorative elements */}
              <div className="absolute -top-4 -right-4 w-32 h-32 bg-gradient-to-r from-pcpb-green/20 to-emerald-500/20 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
              
              {/* Main fox image container */}
              <div 
                className="relative p-6"
                data-aos="fade-left"
                data-aos-delay="400"
              >
                <div className="relative max-w-xs mx-auto">
            <Image
                    src="/fox.png"
                    alt="PCPB Fox Mascot"
                    width={1000}
                    height={1000}
                    className="w-full h-auto object-contain"
                    priority
                  />
                  
                  {/* Floating elements around the fox */}
                  <div 
                    className="absolute top-4 right-4 w-12 h-12 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center shadow-lg animate-bounce"
                    data-aos="zoom-in"
                    data-aos-delay="800"
                  >
                    <i className="fas fa-leaf text-white text-lg"></i>
                  </div>
                  
                  <div 
                    className="absolute bottom-8 left-4 w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg animate-pulse"
                    data-aos="zoom-in"
                    data-aos-delay="1000"
                  >
                    <i className="fas fa-shield-alt text-white text-sm"></i>
                  </div>
                  
                  <div 
                    className="absolute top-1/2 -right-2 w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce"
                    style={{ animationDelay: '0.5s' }}
                    data-aos="zoom-in"
                    data-aos-delay="1200"
                  >
                    <i className="fas fa-cog text-white text-xs"></i>
                  </div>
                </div>

                {/* Speech bubble */}
                <div 
                  className="absolute -top-2 left-8 bg-gradient-to-r from-pcpb-green to-emerald-600 text-white px-4 py-2 rounded-2xl rounded-bl-none shadow-lg"
                  data-aos="fade-down"
                  data-aos-delay="1400"
                >
                  <p className="text-sm font-medium">Secure & Efficient!</p>
                  <div className="absolute -bottom-2 left-2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-pcpb-green"></div>
                </div>
              </div>

              {/* Additional decorative badges */}
              <div 
                className="absolute -bottom-4 right-8 bg-white rounded-full p-3 shadow-lg border border-gray-100"
                data-aos="zoom-in"
                data-aos-delay="1600"
              >
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-gray-700">System Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 
              className="text-3xl font-bold text-gray-900 mb-4"
              data-aos="fade-up"
            >
              Comprehensive Management Platform
            </h2>
            <p 
              className="text-gray-600 text-lg max-w-2xl mx-auto"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              Advanced features for efficient pest control product registration and management
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div 
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <i className="fas fa-chart-line text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Product Analytics</h3>
              <p className="text-gray-600 leading-relaxed">
                Track product performance, registration trends, and generate comprehensive reports with detailed insights
              </p>
            </div>

            {/* Feature 2 */}
            <div 
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay="300"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <i className="fas fa-shield-alt text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Multi-Factor Security</h3>
              <p className="text-gray-600 leading-relaxed">
                OTP-based authentication with encrypted data storage and granular access privileges for enhanced security
              </p>
            </div>

            {/* Feature 3 */}
            <div 
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay="400"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <i className="fas fa-cogs text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">System Administration</h3>
              <p className="text-gray-600 leading-relaxed">
                Complete administrative controls with user management, role assignments, and system configuration
              </p>
            </div>

            {/* Feature 4 */}
            <div 
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay="500"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <i className="fas fa-file-alt text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Import/Export Tools</h3>
              <p className="text-gray-600 leading-relaxed">
                Bulk data management with CSV/Excel import capabilities and detailed error reporting for data validation
              </p>
            </div>

            {/* Feature 5 */}
            <div 
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay="600"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <i className="fas fa-clock text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Renewal Management</h3>
              <p className="text-gray-600 leading-relaxed">
                Automated expiry tracking with renewal notifications and compliance monitoring for product registrations
              </p>
            </div>

            {/* Feature 6 */}
            <div 
              className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              data-aos="fade-up"
              data-aos-delay="700"
            >
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                <i className="fas fa-users text-white text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Role-Based Access</h3>
              <p className="text-gray-600 leading-relaxed">
                Granular permission system with user, admin, and super admin roles with customizable access privileges
              </p>
            </div>
          </div>
        </div>

        {/* Final CTA Section */}
        <div className="max-w-4xl mx-auto px-6 lg:px-8 py-20 text-center">
          <div 
            className="bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-3xl p-12 shadow-2xl"
            data-aos="fade-up"
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Access the System?
            </h2>
            <p className="text-emerald-100 text-lg mb-8 max-w-2xl mx-auto">
              Experience professional pest control product management with advanced security and comprehensive oversight.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                href="/auth/register"
                className="px-8 py-4 bg-white text-pcpb-green rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Create Account
              </Link>
              <Link 
                href="/auth/login"
                className="px-8 py-4 border-2 border-white text-white rounded-xl font-semibold text-lg hover:bg-white/10 transition-all duration-200 transform hover:scale-105"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center gap-3 mb-4 md:mb-0">
              <Image src="/pcpb-coa.png" alt="PCPB Logo" height={42} width={70} />
              <div className="w-8 h-8 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-leaf text-white"></i>
              </div>
              <span className="font-semibold text-gray-900">PCPB Management System</span>
            </div>
            <p className="text-gray-600 text-sm">
              © {new Date().getFullYear()} PCPB Registration Network. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
