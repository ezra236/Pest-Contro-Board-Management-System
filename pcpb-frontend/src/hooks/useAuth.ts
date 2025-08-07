import { useState } from 'react';

// API Base URL - update this to match your Laravel backend
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// Types
export interface User {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  department: string;
  position?: string;
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  role: 'user' | 'admin' | 'super_admin';
  access_privileges?: {
    can_view: boolean;
    can_edit: boolean;
    can_delete: boolean;
    can_import: boolean;
    can_export: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone_number: string;
  department: string;
  position?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  name: string;
  email: string;
  phone_number: string;
  department: string;
  position?: string;
}

export interface ChangePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

export interface UserListParams {
  search?: string;
  role?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface PaginationInfo {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface UsersResponse {
  users: User[];
  pagination: PaginationInfo;
}

export interface UpdateUserData {
  role?: 'user' | 'admin' | 'super_admin';
  status?: 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  access_privileges?: {
    can_view: boolean;
    can_edit: boolean;
    can_delete: boolean;
    can_import: boolean;
    can_export: boolean;
  };
}

export interface ApiResponse<T = Record<string, unknown>> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string[]>;
  user?: User;
  token?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// API utility function
export async function apiCall(
  endpoint: string, 
  options: RequestInit = {}
): Promise<ApiResponse> {
  const token = localStorage.getItem('pcpb_token');
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    // Laravel returns proper JSON responses even for errors
    // So we return the data and let the calling function handle success/error
    return data;
  } catch (error) {
    console.error('API call failed:', error);
    // Return a properly formatted error response
    return {
      success: false,
      message: 'Network error. Please check your connection and try again.',
      errors: {}
    };
  }
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>(() => {
    // Initialize from localStorage if available
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('pcpb_token');
      const userStr = localStorage.getItem('pcpb_user');
      const user = userStr ? JSON.parse(userStr) : null;
      
      return {
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading: false,
      };
    }
    
    return {
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    };
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Store auth data
  const setAuthData = (user: User, token: string) => {
    localStorage.setItem('pcpb_token', token);
    localStorage.setItem('pcpb_user', JSON.stringify(user));
    setAuthState({
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
    });
  };

  // Clear auth data
  const clearAuthData = () => {
    localStorage.removeItem('pcpb_token');
    localStorage.removeItem('pcpb_user');
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  };

  // Register user
  const register = async (data: RegisterData): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Login user
  const login = async (data: LoginData): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Verify OTP
  const verifyOTP = async (otp: string): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ otp }),
      });

      // If verification successful, store auth data
      if (response.success && response.user && response.token) {
        setAuthData(response.user, response.token);
      }

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend OTP
  const resendOTP = async (): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/auth/resend-otp', {
        method: 'POST',
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Forgot password
  const forgotPassword = async (email: string): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset password
  const resetPassword = async (otp: string, password: string, passwordConfirmation: string): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          otp,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get current user
  const getCurrentUser = async (): Promise<ApiResponse> => {
    setAuthState(prev => ({ ...prev, isLoading: true }));
    try {
      const response = await apiCall('/user', {
        method: 'GET',
      });

      if (response.success && response.user) {
        setAuthState(prev => ({
          ...prev,
          user: response.user!,
          isLoading: false,
        }));
      }

      return response;
    } catch (error) {
      // If token is invalid, clear auth data
      clearAuthData();
      throw error;
    } finally {
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Logout
  const logout = async (): Promise<void> => {
    setIsSubmitting(true);
    try {
      // Call logout endpoint if token exists
      if (authState.token) {
        await apiCall('/logout', {
          method: 'POST',
        });
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with local logout even if API call fails
    } finally {
      clearAuthData();
      setIsSubmitting(false);
    }
  };

  // Check if user is admin
  const isAdmin = (): boolean => {
    return authState.user?.role === 'admin' || authState.user?.role === 'super_admin';
  };

  // Check if user is active
  const isActiveUser = (): boolean => {
    return authState.user?.status === 'ACTIVE';
  };

  // Check if user is pending
  const isPendingUser = (): boolean => {
    return authState.user?.status === 'PENDING';
  };

  // Update user profile
  const updateProfile = async (data: UpdateProfileData): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/user/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      });

      // If update successful, update local user data
      if (response.success && response.user) {
        setAuthState(prev => ({
          ...prev,
          user: response.user!,
        }));
        // Also update localStorage
        localStorage.setItem('pcpb_user', JSON.stringify(response.user));
      }

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Change password
  const changePassword = async (data: ChangePasswordData): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall('/user/change-password', {
        method: 'POST',
        body: JSON.stringify(data),
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get all users (admin only)
  const getAllUsers = async (params: UserListParams = {}): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const queryParams = new URLSearchParams();
      
      if (params.search) queryParams.append('search', params.search);
      if (params.role) queryParams.append('role', params.role);
      if (params.status) queryParams.append('status', params.status);
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.per_page) queryParams.append('per_page', params.per_page.toString());

      const endpoint = `/admin/users${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const response = await apiCall(endpoint, {
        method: 'GET',
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update user (admin only)
  const updateUser = async (userId: number, data: UpdateUserData): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall(`/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete user (admin only)
  const deleteUser = async (userId: number): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall(`/admin/users/${userId}`, {
        method: 'DELETE',
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get user by ID (admin only)
  const getUserById = async (userId: number): Promise<ApiResponse> => {
    setIsSubmitting(true);
    try {
      const response = await apiCall(`/admin/users/${userId}`, {
        method: 'GET',
      });

      return response;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    // State
    ...authState,
    isSubmitting,

    // Actions
    register,
    login,
    verifyOTP,
    resendOTP,
    forgotPassword,
    resetPassword,
    getCurrentUser,
    logout,

    // Utilities
    isAdmin,
    isActiveUser,
    isPendingUser,
    clearAuthData,
    updateProfile,
    changePassword,
    getAllUsers,
    updateUser,
    deleteUser,
    getUserById,
  };
}; 