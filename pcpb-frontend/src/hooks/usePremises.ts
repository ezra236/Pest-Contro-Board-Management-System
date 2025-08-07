import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Street {
  id: number;
  name: string;
  town_id: number;
  status: string;
  created_at?: string;
  updated_at?: string;
  town?: {
    id: number;
    name: string;
    sub_location_id: number;
  };
}

export interface LicenseType {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface PremisesType {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface Premises {
  id: number;
  name: string;
  address: string;
  street_id?: number;
  license_type_id: number;
  premises_type_id?: number;
  created_at?: string;
  updated_at?: string;
  street?: Street;
  licenseType?: LicenseType;
  premisesType?: PremisesType;
}

export interface PremisesFilters {
  search?: string;
  license_type_id?: number;
  premises_type_id?: number;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface PremisesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface PremisesResponse {
  premises: Premises[];
  pagination: PremisesPagination;
  licenseTypes?: LicenseType[];
  premisesTypes?: PremisesType[];
}

export interface CreatePremisesData {
  name: string;
  address: string;
  street_id?: number;
  license_type_id: number;
  premises_type_id?: number;
}

export interface UpdatePremisesData extends CreatePremisesData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function usePremises() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: PremisesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getPremises = async (filters: PremisesFilters = {}): Promise<PremisesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/premises?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        const responseData = response.data as { 
          premises: Premises[]; 
          pagination: PremisesPagination;
          licenseTypes?: LicenseType[];
          premisesTypes?: PremisesType[];
        };
        return {
          premises: responseData.premises || [],
          pagination: responseData.pagination || {
            current_page: 1,
            per_page: 10,
            total: 0,
            last_page: 1,
            from: 0,
            to: 0,
            has_more_pages: false
          },
          licenseTypes: responseData.licenseTypes || [],
          premisesTypes: responseData.premisesTypes || []
        };
      } else {
        throw new Error(response.message || 'Failed to fetch premises');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch premises';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getPremisesById = async (id: number): Promise<Premises> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/premises/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Premises;
      } else {
        throw new Error(response.message || 'Failed to fetch premises');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch premises';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createPremises = async (premisesData: CreatePremisesData): Promise<Premises> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/premises', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(premisesData),
      });

      if (response.success) {
        return response.data as unknown as Premises;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create premises');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create premises';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updatePremises = async (id: number, premisesData: Partial<CreatePremisesData>): Promise<Premises> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/premises/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(premisesData),
      });

      if (response.success) {
        return response.data as unknown as Premises;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update premises');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update premises';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deletePremises = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/premises/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete premises');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete premises';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getPremises,
    getPremisesById,
    createPremises,
    updatePremises,
    deletePremises,
  };
} 