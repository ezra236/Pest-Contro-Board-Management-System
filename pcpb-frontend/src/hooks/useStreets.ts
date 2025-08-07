import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Street {
  id: number;
  name: string;
  town_id: number;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
  town?: {
    id: number;
    name: string;
  };
}

export interface StreetFilters {
  search?: string;
  town_id?: number;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface StreetPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface StreetsResponse {
  streets: Street[];
  pagination: StreetPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useStreets() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: StreetFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getStreets = async (filters: StreetFilters = {}): Promise<StreetsResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/streets?${queryString}`, { method: 'GET' });
      
      // StreetController returns data in format: { streets: [], pagination: {} }
      if (response.success && response.data) {
        const responseData = response.data as {
          streets: Street[];
          pagination: StreetPagination;
        };
        return {
          streets: responseData.streets || [],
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
        throw new Error(response.message || 'Failed to fetch streets');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch streets';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createStreet = async (data: { name: string; town_id: number; status: 'Active' | 'Inactive' }): Promise<Street> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/streets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Street;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create street');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create street';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateStreet = async (id: number, data: { name: string; town_id: number; status: 'Active' | 'Inactive' }): Promise<Street> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/streets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Street;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update street');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update street';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteStreet = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/streets/${id}`, { method: 'DELETE' });
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete street');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete street';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getStreets,
    createStreet,
    updateStreet,
    deleteStreet,
  };
} 