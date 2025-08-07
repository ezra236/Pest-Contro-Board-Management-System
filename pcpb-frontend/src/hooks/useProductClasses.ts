import { useState } from 'react';
import { apiCall } from './useAuth';

export interface ProductClass {
  id: number;
  name: string;
  description?: string;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface ProductClassFilters {
  search?: string;
  status?: string;
  page?: number;
  per_page?: number;
}

export interface ProductClassPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages?: boolean;
}

export interface ProductClassesResponse {
  productClasses: ProductClass[];
  pagination: ProductClassPagination;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useProductClasses() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ProductClassFilters): string => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    return params.toString();
  };

  const getProductClasses = async (filters: ProductClassFilters = {}): Promise<ProductClassesResponse> => {
    setLoading(true);
    setError(null);
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/product-classes?${queryString}`, { method: 'GET' });
      if (response.success && response.data) {
        // ProductClassController returns data in format: { productClasses: [], pagination: {} }
        const responseData = response.data as {
          productClasses: ProductClass[];
          pagination: ProductClassPagination;
        };
        return {
          productClasses: responseData.productClasses || [],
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
        throw new Error(response.message || 'Failed to fetch product classes');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product classes';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createProductClass = async (data: { name: string; description?: string; status: 'Active' | 'Inactive' }): Promise<ProductClass> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/product-classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as ProductClass;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create product class');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create product class';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateProductClass = async (id: number, data: { name: string; description?: string; status: 'Active' | 'Inactive' }): Promise<ProductClass> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/product-classes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.success && response.data) {
        return response.data as unknown as ProductClass;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update product class');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update product class';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteProductClass = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall(`/setup/product-classes/${id}`, { method: 'DELETE' });
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete product class');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete product class';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getProductClasses,
    createProductClass,
    updateProductClass,
    deleteProductClass,
  };
} 