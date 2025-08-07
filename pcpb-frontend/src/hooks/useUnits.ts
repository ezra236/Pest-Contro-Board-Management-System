import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Unit {
  id: number;
  name: string;
  symbol: string;
  status: 'Active' | 'Inactive';
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UnitFilters {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface UnitPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface UnitsResponse {
  units: Unit[];
  pagination: UnitPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useUnits() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: UnitFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getUnits = async (filters: UnitFilters = {}): Promise<UnitsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/units?${queryString}`, { method: 'GET' });
      
      // UnitController returns data in format: { units: [], pagination: {} }
      if (response.success && response.data) {
        const responseData = response.data as {
          units: Unit[];
          pagination: UnitPagination;
        };
        return {
          units: responseData.units || [],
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
        throw new Error(response.message || 'Failed to fetch units');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch units';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createUnit = async (data: { name: string; symbol: string; status: 'Active' | 'Inactive'; description?: string }): Promise<Unit> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Unit;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create unit');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create unit';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateUnit = async (id: number, data: { name: string; symbol: string; status: 'Active' | 'Inactive'; description?: string }): Promise<Unit> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/units/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Unit;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update unit');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update unit';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteUnit = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/units/${id}`, { method: 'DELETE' });
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete unit');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete unit';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getUnits,
    createUnit,
    updateUnit,
    deleteUnit,
  };
} 