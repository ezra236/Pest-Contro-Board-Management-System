'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface GuestGuardProps {
  children: React.ReactNode;
  redirectUrl?: string;
}

export default function GuestGuard({ children, redirectUrl = '/dashboard/products/details' }: GuestGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect during initial loading
    if (isLoading) return;

    // If authenticated, redirect to dashboard
    if (isAuthenticated) {
      router.push(redirectUrl);
      return;
    }
  }, [isAuthenticated, isLoading, router, redirectUrl]);

  // Show loading during auth check
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pcpb-green"></div>
      </div>
    );
  }

  // If authenticated, show loading while redirecting
  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pcpb-green mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  // Render children if not authenticated (guest)
  return <>{children}</>;
} 