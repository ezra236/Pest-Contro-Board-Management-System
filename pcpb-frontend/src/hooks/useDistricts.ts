import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Province {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface District {
  id: number;
  name: string;
  province_id: number;
  created_at?: string;
  updated_at?: string;
  province?: Province;
}

export interface DistrictsFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface DistrictsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface DistrictsResponse {
  districts: District[];
  pagination: DistrictsPagination;
}

export interface CreateDistrictData {
  name: string;
  province_id: number;
}

export interface UpdateDistrictData extends CreateDistrictData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useDistricts() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: DistrictsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getDistricts = async (filters: DistrictsFilters = {}): Promise<DistrictsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/districts?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as DistrictsResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch districts');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch districts';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getDistrict = async (id: number): Promise<District> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/districts/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as District;
      } else {
        throw new Error(response.message || 'Failed to fetch district');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch district';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createDistrict = async (districtData: CreateDistrictData): Promise<District> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/districts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(districtData),
      });

      if (response.success) {
        return response.data as unknown as District;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create district');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create district';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateDistrict = async (id: number, districtData: Partial<CreateDistrictData>): Promise<District> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/districts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(districtData),
      });

      if (response.success) {
        return response.data as unknown as District;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update district');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update district';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteDistrict = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/districts/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete district');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete district';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getDistricts,
    getDistrict,
    createDistrict,
    updateDistrict,
    deleteDistrict,
  };
} 