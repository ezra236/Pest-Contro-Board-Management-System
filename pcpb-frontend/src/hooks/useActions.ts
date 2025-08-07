import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Action {
  id: number;
  name: string;
  description?: string;
  status: 'Active' | 'Inactive';
  category?: string;
  pest_id?: number;
  pest?: {
    id: number;
    name: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface ActionFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface ActionPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface ActionsResponse {
  actions: Action[];
  pagination: ActionPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export const ACTION_CATEGORIES = ['Spraying', 'Fumigation', 'Trapping', 'Other'];

export function useActions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ActionFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getActions = async (filters: ActionFilters = {}): Promise<ActionsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/actions?${queryString}`, { method: 'GET' });
      if (response.success && response.data) {
        // ActionController returns pagination object directly in data
        const paginationData = response.data as unknown as {
          data: Action[];
          current_page: number;
          per_page: number;
          total: number;
          last_page: number;
          from: number;
          to: number;
          has_more_pages: boolean;
        };
        return {
          actions: paginationData.data || [],
          pagination: {
            current_page: paginationData.current_page || 1,
            per_page: paginationData.per_page || 15,
            total: paginationData.total || 0,
            last_page: paginationData.last_page || 1,
            from: paginationData.from || 0,
            to: paginationData.to || 0,
            has_more_pages: paginationData.has_more_pages || false,
          },
        };
      } else {
        throw new Error(response.message || 'Failed to fetch actions');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch actions';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createAction = async (data: { name: string; description?: string; status: 'Active' | 'Inactive'; category?: string; pest_id?: number }): Promise<Action> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/actions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Action;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create action');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create action';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateAction = async (id: number, data: { name: string; description?: string; status: 'Active' | 'Inactive'; category?: string; pest_id?: number }): Promise<Action> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/actions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Action;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update action');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update action';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteAction = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/actions/${id}`, { method: 'DELETE' });
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete action');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete action';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getActions,
    createAction,
    updateAction,
    deleteAction,
  };
} 