import { useState } from 'react';
import { apiCall } from './useAuth';

export interface ProductRegistrationType {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductRegistrationTypeFilters {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface ProductRegistrationTypePagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface ProductRegistrationTypesResponse {
  productRegistrationTypes: ProductRegistrationType[];
  pagination: ProductRegistrationTypePagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useProductRegistrationTypes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ProductRegistrationTypeFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getProductRegistrationTypes = async (filters: ProductRegistrationTypeFilters = {}): Promise<ProductRegistrationTypesResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/product-registration-types?${queryString}`, { method: 'GET' });
      
      // Updated ProductRegistrationTypeController now returns consistent format
      if (response.success && response.data) {
        const responseData = response.data as {
          productRegistrationTypes: ProductRegistrationType[];
          pagination: ProductRegistrationTypePagination;
        };
        return {
          productRegistrationTypes: responseData.productRegistrationTypes || [],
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
        throw new Error(response.message || 'Failed to fetch product registration types');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product registration types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createProductRegistrationType = async (data: { name: string; description?: string }): Promise<ProductRegistrationType> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/product-registration-types', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      // Updated ProductRegistrationTypeController now returns consistent format
      if (response.success && response.data) {
        return response.data as unknown as ProductRegistrationType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create product registration type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create product registration type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateProductRegistrationType = async (id: number, data: { name: string; description?: string }): Promise<ProductRegistrationType> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/product-registration-types/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      // Updated ProductRegistrationTypeController now returns consistent format
      if (response.success && response.data) {
        return response.data as unknown as ProductRegistrationType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update product registration type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update product registration type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteProductRegistrationType = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/product-registration-types/${id}`, { method: 'DELETE' });
      
      // Updated ProductRegistrationTypeController now returns consistent format
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete product registration type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete product registration type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getProductRegistrationTypes,
    createProductRegistrationType,
    updateProductRegistrationType,
    deleteProductRegistrationType,
  };
} 