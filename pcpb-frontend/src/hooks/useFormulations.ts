import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Formulation {
  id: number;
  name: string;
  description?: string;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface FormulationFilters {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface FormulationPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface FormulationsResponse {
  formulations: Formulation[];
  pagination: FormulationPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useFormulations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: FormulationFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getFormulations = async (filters: FormulationFilters = {}): Promise<FormulationsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/formulations?${queryString}`, { method: 'GET' });
      if (response.success && response.data) {
        // FormulationController returns data in format: { formulations: [], pagination: {} }
        const responseData = response.data as {
          formulations: Formulation[];
          pagination: FormulationPagination;
        };
        return {
          formulations: responseData.formulations || [],
          pagination: responseData.pagination || {
            current_page: 1,
            per_page: 10,
            total: 0,
            last_page: 1,
            from: 0,
            to: 0,
            has_more_pages: false,
          },
        };
      } else {
        throw new Error(response.message || 'Failed to fetch formulations');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch formulations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createFormulation = async (data: { name: string; description?: string; status: 'Active' | 'Inactive' }): Promise<Formulation> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/formulations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Formulation;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create formulation');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create formulation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateFormulation = async (id: number, data: { name: string; description?: string; status: 'Active' | 'Inactive' }): Promise<Formulation> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/formulations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Formulation;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update formulation');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update formulation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteFormulation = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/formulations/${id}`, { method: 'DELETE' });
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete formulation');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete formulation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getFormulations,
    createFormulation,
    updateFormulation,
    deleteFormulation,
  };
} 