import { useState } from 'react';
import { apiCall } from './useAuth';

export interface CompanyType {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface CompanyTypesFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface CompanyTypesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface CompanyTypesResponse {
  company_types: CompanyType[];
  pagination: CompanyTypesPagination;
}

export interface CreateCompanyTypeData {
  name: string;
}

export interface UpdateCompanyTypeData extends CreateCompanyTypeData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useCompanyTypes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: CompanyTypesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getCompanyTypes = async (filters: CompanyTypesFilters = {}): Promise<CompanyTypesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/company-types?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as CompanyTypesResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch company types');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch company types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getCompanyType = async (id: number): Promise<CompanyType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/company-types/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as CompanyType;
      } else {
        throw new Error(response.message || 'Failed to fetch company type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch company type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createCompanyType = async (companyTypeData: CreateCompanyTypeData): Promise<CompanyType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/company-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyTypeData),
      });

      if (response.success) {
        return response.data as unknown as CompanyType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create company type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create company type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateCompanyType = async (id: number, companyTypeData: Partial<CreateCompanyTypeData>): Promise<CompanyType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/company-types/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyTypeData),
      });

      if (response.success) {
        return response.data as unknown as CompanyType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update company type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update company type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteCompanyType = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/company-types/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete company type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete company type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getCompanyTypes,
    getCompanyType,
    createCompanyType,
    updateCompanyType,
    deleteCompanyType,
  };
} 