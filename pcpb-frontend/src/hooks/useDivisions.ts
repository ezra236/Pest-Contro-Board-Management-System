import { useState } from 'react';
import { apiCall } from './useAuth';

export interface District {
  id: number;
  name: string;
  province_id: number;
  created_at?: string;
  updated_at?: string;
  province?: {
    id: number;
    name: string;
  };
}

export interface Division {
  id: number;
  name: string;
  district_id: number;
  created_at?: string;
  updated_at?: string;
  district?: District;
}

export interface DivisionsFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface DivisionsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface DivisionsResponse {
  divisions: Division[];
  pagination: DivisionsPagination;
}

export interface CreateDivisionData {
  name: string;
  district_id: number;
}

export interface UpdateDivisionData extends CreateDivisionData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useDivisions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: DivisionsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getDivisions = async (filters: DivisionsFilters = {}): Promise<DivisionsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/divisions?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as DivisionsResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch divisions');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch divisions';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getDivision = async (id: number): Promise<Division> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/divisions/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Division;
      } else {
        throw new Error(response.message || 'Failed to fetch division');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch division';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createDivision = async (divisionData: CreateDivisionData): Promise<Division> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/divisions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(divisionData),
      });

      if (response.success) {
        return response.data as unknown as Division;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create division');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create division';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateDivision = async (id: number, divisionData: Partial<CreateDivisionData>): Promise<Division> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/divisions/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(divisionData),
      });

      if (response.success) {
        return response.data as unknown as Division;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update division');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update division';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteDivision = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/divisions/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete division');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete division';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getDivisions,
    getDivision,
    createDivision,
    updateDivision,
    deleteDivision,
  };
} 