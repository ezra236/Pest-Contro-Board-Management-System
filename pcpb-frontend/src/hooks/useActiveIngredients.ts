import { useState } from 'react';
import { apiCall } from './useAuth';

export interface ActiveIngredient {
  id: number;
  name: string;
  description?: string;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface ActiveIngredientFilters {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface ActiveIngredientPagination {
  data: ActiveIngredient[];
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useActiveIngredients() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ActiveIngredientFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getIngredients = async (filters: ActiveIngredientFilters = {}): Promise<ActiveIngredientPagination> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/active-ingredients?${queryString}`, { method: 'GET' });
      if (response && response.data && response.data.active_ingredients && response.data.pagination) {
        return {
          data: response.data.active_ingredients,
          ...response.data.pagination,
        };
      } else {
        throw new Error(response.message || 'Failed to fetch active ingredients');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch active ingredients';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createIngredient = async (data: { name: string; description?: string; status: 'Active' | 'Inactive' }): Promise<ActiveIngredient> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/active-ingredients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.data) {
        return response.data as unknown as ActiveIngredient;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create active ingredient');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create active ingredient';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateIngredient = async (id: number, data: { name: string; description?: string; status: 'Active' | 'Inactive' }): Promise<ActiveIngredient> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/active-ingredients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.data) {
        return response.data as unknown as ActiveIngredient;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update active ingredient');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update active ingredient';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteIngredient = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/active-ingredients/${id}`, { method: 'DELETE' });
      if (!response.message) {
        throw new Error(response.message || 'Failed to delete active ingredient');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete active ingredient';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getIngredients,
    createIngredient,
    updateIngredient,
    deleteIngredient,
  };
} 