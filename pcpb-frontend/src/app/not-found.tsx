'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(16,185,129,0.04)_0%,transparent_50%)] bg-[radial-gradient(circle_at_80%_20%,rgba(34,197,94,0.04)_0%,transparent_50%)]"></div>
      
      <div className="relative text-center max-w-2xl mx-auto">
        {/* 404 Image */}
        <div className="mb-8">
          <Image
            src="/404.png"
            alt="404 Not Found"
            width={400}
            height={300}
            className="mx-auto drop-shadow-2xl"
            priority
          />
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Oops! Page Not Found
          </h1>
          <p className="text-xl text-gray-600 mb-6 leading-relaxed">
            The page you&apos;re looking for seems to have wandered off into the digital wilderness. 
            Don&apos;t worry, even the best explorers sometimes take a wrong turn!
          </p>
          <p className="text-lg text-gray-500">
            Let&apos;s get you back on track with the PCPB Management System.
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link 
            href="/"
            className="px-8 py-4 bg-gradient-to-r from-pcpb-green to-emerald-600 text-white rounded-xl font-semibold text-lg hover:from-emerald-600 hover:to-pcpb-green transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
          >
            <i className="fas fa-home mr-2"></i>
            Back to Home
          </Link>
          
          <Link 
            href="/dashboard/products/details"
            className="px-8 py-4 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-lg hover:border-pcpb-green hover:text-pcpb-green transition-all duration-300 transform hover:scale-105 bg-white/70 backdrop-blur-sm"
          >
            <i className="fas fa-tachometer-alt mr-2"></i>
            Go to Dashboard
          </Link>
        </div>

        {/* Footer */}
        <div className="mt-8">
          <p className="text-sm text-gray-500">
            Error Code: 404 • PCPB Management System • {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
} 