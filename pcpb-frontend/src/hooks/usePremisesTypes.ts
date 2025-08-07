import { useState } from 'react';
import { apiCall } from './useAuth';

export interface PremisesType {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PremisesTypesFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface PremisesTypesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface PremisesTypesResponse {
  premises_types: PremisesType[];
  pagination: PremisesTypesPagination;
}

export interface CreatePremisesTypeData {
  name: string;
  description?: string;
}

export interface UpdatePremisesTypeData extends CreatePremisesTypeData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function usePremisesTypes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: PremisesTypesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getPremisesTypes = async (filters: PremisesTypesFilters = {}): Promise<PremisesTypesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/premises-types?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        const responseData = response.data as { 
          premises_types: PremisesType[]; 
          pagination: PremisesTypesPagination;
        };
        return {
          premises_types: responseData.premises_types || [],
          pagination: responseData.pagination || {
            current_page: 1,
            per_page: 10,
            total: 0,
            last_page: 1,
            from: 0,
            to: 0,
            has_more_pages: false
          }
        };
      } else {
        throw new Error(response.message || 'Failed to fetch premises types');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch premises types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getPremisesTypeById = async (id: number): Promise<PremisesType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/premises-types/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as PremisesType;
      } else {
        throw new Error(response.message || 'Failed to fetch premises type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch premises type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createPremisesType = async (premisesTypeData: CreatePremisesTypeData): Promise<PremisesType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/premises-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(premisesTypeData),
      });

      if (response.success) {
        return response.data as unknown as PremisesType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create premises type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create premises type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updatePremisesType = async (id: number, premisesTypeData: Partial<CreatePremisesTypeData>): Promise<PremisesType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/premises-types/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(premisesTypeData),
      });

      if (response.success) {
        return response.data as unknown as PremisesType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update premises type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update premises type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deletePremisesType = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/premises-types/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete premises type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete premises type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getPremisesTypes,
    getPremisesTypeById,
    createPremisesType,
    updatePremisesType,
    deletePremisesType,
  };
} 