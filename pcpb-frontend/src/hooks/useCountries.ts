import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Country {
  id: number;
  name: string;
  code: string;
  iso3?: string;
  phone_code?: string;
  currency?: string;
  region?: string;
  status: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CountriesFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface CountriesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface CountriesResponse {
  countries: Country[];
  pagination: CountriesPagination;
}

export interface CreateCountryData {
  name: string;
  code: string;
  iso3?: string;
  phone_code?: string;
  currency?: string;
  region?: string;
  status: boolean;
}

export interface UpdateCountryData extends CreateCountryData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useCountries() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: CountriesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getCountries = async (filters: CountriesFilters = {}): Promise<CountriesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/countries?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        const responseData = response.data as { 
          countries: Country[]; 
          pagination: CountriesPagination;
        };
        return {
          countries: responseData.countries || [],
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
        throw new Error(response.message || 'Failed to fetch countries');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch countries';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getCountryById = async (id: number): Promise<Country> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/countries/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Country;
      } else {
        throw new Error(response.message || 'Failed to fetch country');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch country';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createCountry = async (countryData: CreateCountryData): Promise<Country> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/countries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(countryData),
      });

      if (response.success) {
        return response.data as unknown as Country;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create country');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create country';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateCountry = async (id: number, countryData: Partial<CreateCountryData>): Promise<Country> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/countries/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(countryData),
      });

      if (response.success) {
        return response.data as unknown as Country;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update country');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update country';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteCountry = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/countries/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete country');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete country';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getCountries,
    getCountryById,
    createCountry,
    updateCountry,
    deleteCountry,
  };
} 