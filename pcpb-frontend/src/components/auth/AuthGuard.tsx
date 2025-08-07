'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
  fallbackUrl?: string;
}

export default function AuthGuard({ children, fallbackUrl = '/auth/login' }: AuthGuardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted (hydrated) before rendering
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Don't redirect during initial loading or before mounting
    if (!mounted || isLoading) return;

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      router.push(fallbackUrl);
      return;
    }
  }, [isAuthenticated, isLoading, router, fallbackUrl, mounted]);

  // Show loading during mounting or auth loading
  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pcpb-green"></div>
      </div>
    );
  }

  // Show loading if not authenticated (during redirect)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pcpb-green"></div>
      </div>
    );
  }

  // Render children if authenticated and mounted
  return <>{children}</>;
} 