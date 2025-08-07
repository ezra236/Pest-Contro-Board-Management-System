import { useState } from 'react';
import { apiCall } from './useAuth';

export interface SituationCategory {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface SituationCategoryFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface SituationCategoryPagination {
  data: SituationCategory[];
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

export function useSituationCategories() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: SituationCategoryFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getCategories = async (filters: SituationCategoryFilters = {}): Promise<SituationCategoryPagination> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/situation-categories?${queryString}`, { method: 'GET' });
      if (response && response.data) {
        return response as unknown as SituationCategoryPagination;
      } else {
        throw new Error(response.message || 'Failed to fetch categories');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch categories';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (data: { name: string }): Promise<SituationCategory> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/situation-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.data) {
        return response.data as unknown as SituationCategory;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create category');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create category';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (id: number, data: { name: string }): Promise<SituationCategory> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/situation-categories/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.data) {
        return response.data as unknown as SituationCategory;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update category');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update category';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/situation-categories/${id}`, { method: 'DELETE' });
      if (!response.message) {
        throw new Error(response.message || 'Failed to delete category');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete category';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
} 