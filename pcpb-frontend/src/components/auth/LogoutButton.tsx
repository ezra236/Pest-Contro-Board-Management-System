'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';

interface LogoutButtonProps {
  className?: string;
  children?: React.ReactNode;
}

export default function LogoutButton({ className = '', children }: LogoutButtonProps) {
  const { logout, isSubmitting } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      
      Notification.success(
        'Logged Out Successfully',
        'You have been logged out. Thank you for using PCPB Management System.',
        { timer: 3000 }
      );
      
      // Redirect to login page
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      
      Notification.error(
        'Logout Failed',
        'There was an error logging out. Please try again.',
        { confirmButtonText: 'OK' }
      );
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isSubmitting}
      className={className}
    >
      {isSubmitting ? (
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
          <span>Signing out...</span>
        </div>
      ) : (
        children || (
          <div className="flex items-center gap-2">
            <i className="fas fa-sign-out-alt"></i>
            <span>Logout</span>
          </div>
        )
      )}
    </button>
  );
} 