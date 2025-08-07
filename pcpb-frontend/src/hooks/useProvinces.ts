import { useState } from 'react';
import { apiCall } from './useAuth';

export interface District {
  id: number;
  name: string;
  province_id: number;
  created_at?: string;
  updated_at?: string;
}

export interface Province {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
  districts?: District[];
}

export interface ProvincesFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface ProvincesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface ProvincesResponse {
  provinces: Province[];
  pagination: ProvincesPagination;
}

export interface CreateProvinceData {
  name: string;
}

export interface UpdateProvinceData extends CreateProvinceData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useProvinces() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ProvincesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getProvinces = async (filters: ProvincesFilters = {}): Promise<ProvincesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/provinces?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as ProvincesResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch provinces');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch provinces';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getProvince = async (id: number): Promise<Province> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/provinces/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Province;
      } else {
        throw new Error(response.message || 'Failed to fetch province');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch province';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createProvince = async (provinceData: CreateProvinceData): Promise<Province> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/provinces', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(provinceData),
      });

      if (response.success) {
        return response.data as unknown as Province;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create province');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create province';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateProvince = async (id: number, provinceData: Partial<CreateProvinceData>): Promise<Province> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/provinces/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(provinceData),
      });

      if (response.success) {
        return response.data as unknown as Province;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update province');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update province';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteProvince = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/provinces/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete province');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete province';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getProvinces,
    getProvince,
    createProvince,
    updateProvince,
    deleteProvince,
  };
} 