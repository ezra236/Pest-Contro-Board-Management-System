import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Company {
  id: number;
  name: string;
  address?: string;
  street?: string;
  company_type_id: number;
  company_type?: {
    id: number;
    name: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface CompaniesFilters {
  search?: string;
  company_type?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface CompaniesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface CompaniesResponse {
  companies: Company[];
  pagination: CompaniesPagination;
  filter_options: {
    company_types: Array<{
      id: number;
      name: string;
    }>;
  };
}

export interface CreateCompanyData {
  name: string;
  address?: string;
  street?: string;
  company_type_id: number;
}

export interface UpdateCompanyData extends Partial<CreateCompanyData> {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useCompanies() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: CompaniesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getCompanies = async (filters: CompaniesFilters = {}): Promise<CompaniesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/companies?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as CompaniesResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch companies');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch companies';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getCompany = async (id: number): Promise<Company> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/companies/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Company;
      } else {
        throw new Error(response.message || 'Failed to fetch company');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch company';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createCompany = async (companyData: CreateCompanyData): Promise<Company> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/companies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyData),
      });

      if (response.success) {
        return response.data as unknown as Company;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create company');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      
      // Handle database constraint violations
      const errorMessage = err instanceof Error ? err.message : 'Failed to create company';
      if (errorMessage.includes('Duplicate entry') && errorMessage.includes('companies_name_unique')) {
        const validationError = new Error('Validation failed') as ValidationError;
        validationError.validationErrors = {
          name: 'A company with this name already exists.'
        };
        throw validationError;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateCompany = async (id: number, companyData: Partial<CreateCompanyData>): Promise<Company> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/companies/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(companyData),
      });

      if (response.success) {
        return response.data as unknown as Company;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update company');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      
      // Handle database constraint violations
      const errorMessage = err instanceof Error ? err.message : 'Failed to update company';
      if (errorMessage.includes('Duplicate entry') && errorMessage.includes('companies_name_unique')) {
        const validationError = new Error('Validation failed') as ValidationError;
        validationError.validationErrors = {
          name: 'A company with this name already exists.'
        };
        throw validationError;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteCompany = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/companies/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete company');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete company';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getCompanies,
    getCompany,
    createCompany,
    updateCompany,
    deleteCompany,
  };
} 