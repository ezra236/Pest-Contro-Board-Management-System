import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Currency {
  id: number;
  name: string;
  code: string;
  symbol: string;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface CurrencyFilters {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface CurrencyPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface CurrenciesResponse {
  currencies: Currency[];
  pagination: CurrencyPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useCurrencies() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: CurrencyFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getCurrencies = async (filters: CurrencyFilters = {}): Promise<CurrenciesResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/currencies?${queryString}`, { method: 'GET' });
      
      // CurrencyController returns data in format: { currencies: [], pagination: {} }
      if (response.success && response.data) {
        const responseData = response.data as {
          currencies: Currency[];
          pagination: CurrencyPagination;
        };
        return {
          currencies: responseData.currencies || [],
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
        throw new Error(response.message || 'Failed to fetch currencies');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch currencies';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createCurrency = async (data: { name: string; code: string; symbol: string; status: 'Active' | 'Inactive' }): Promise<Currency> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/currencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Currency;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create currency');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create currency';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateCurrency = async (id: number, data: { name: string; code: string; symbol: string; status: 'Active' | 'Inactive' }): Promise<Currency> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/currencies/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as Currency;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update currency');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update currency';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteCurrency = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/currencies/${id}`, { method: 'DELETE' });
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete currency');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete currency';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getCurrencies,
    createCurrency,
    updateCurrency,
    deleteCurrency,
  };
} 