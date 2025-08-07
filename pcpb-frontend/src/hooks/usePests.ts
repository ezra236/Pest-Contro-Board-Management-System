import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Pest {
  id: number;
  name: string;
  scientific_name?: string;
  description?: string;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface PestFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface PestPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface PestsResponse {
  pests: Pest[];
  pagination: PestPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function usePests() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: PestFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getPests = async (filters: PestFilters = {}): Promise<PestsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/pests?${queryString}`, { method: 'GET' });
      if (response.success && response.data && response.data.pests && response.data.pagination) {
        return response.data as unknown as PestsResponse;
      } else if (Array.isArray(response.data)) {
        // fallback for plain pagination
        return {
          pests: response.data as Pest[],
          pagination: {
            current_page: 1,
            per_page: response.data.length,
            total: response.data.length,
            last_page: 1,
            from: 1,
            to: response.data.length,
          },
        };
      } else {
        throw new Error(response.message || 'Failed to fetch pests');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch pests';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createPest = async (data: { name: string; scientific_name?: string; description?: string; status: 'Active' | 'Inactive' }): Promise<Pest> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/pests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.data) {
        return response.data as unknown as Pest;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create pest');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create pest';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updatePest = async (id: number, data: { name: string; scientific_name?: string; description?: string; status: 'Active' | 'Inactive' }): Promise<Pest> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/pests/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.data) {
        return response.data as unknown as Pest;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update pest');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update pest';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deletePest = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/pests/${id}`, { method: 'DELETE' });
      if (!response.message) {
        throw new Error(response.message || 'Failed to delete pest');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete pest';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getPests,
    createPest,
    updatePest,
    deletePest,
  };
} 