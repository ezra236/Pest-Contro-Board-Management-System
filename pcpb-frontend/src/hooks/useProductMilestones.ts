import { useState } from 'react';
import { apiCall } from './useAuth';

export interface MilestoneCode {
  id: number;
  name: string;
  code: string;
  created_at?: string;
  updated_at?: string;
}

export interface Product {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductMilestone {
  id: number;
  product_id: number;
  milestone_code_id: number;
  description: string;
  duration_days: number;
  created_at?: string;
  updated_at?: string;
  product?: Product;
  milestone_code?: MilestoneCode;
}

export interface ProductMilestonesFilters {
  search?: string;
  product_id?: number;
  milestone_code_id?: number;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface ProductMilestonesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface ProductMilestonesResponse {
  milestones: ProductMilestone[];
  pagination: ProductMilestonesPagination;
  products?: Product[];
  codes?: MilestoneCode[];
}

export interface CreateProductMilestoneData {
  product_id: number;
  milestone_code_id: number;
  description: string;
  duration_days: number;
}

export interface UpdateProductMilestoneData extends CreateProductMilestoneData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useProductMilestones() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ProductMilestonesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getProductMilestones = async (filters: ProductMilestonesFilters = {}): Promise<ProductMilestonesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/product-milestones?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        const responseData = response.data as { 
          milestones: ProductMilestone[]; 
          pagination: ProductMilestonesPagination;
          products?: Product[];
          codes?: MilestoneCode[];
        };
        return {
          milestones: responseData.milestones || [],
          pagination: responseData.pagination || {
            current_page: 1,
            per_page: 10,
            total: 0,
            last_page: 1,
            from: 0,
            to: 0,
            has_more_pages: false
          },
          products: responseData.products || [],
          codes: responseData.codes || []
        };
      } else {
        throw new Error(response.message || 'Failed to fetch product milestones');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product milestones';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getProductMilestoneById = async (id: number): Promise<ProductMilestone> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/product-milestones/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as ProductMilestone;
      } else {
        throw new Error(response.message || 'Failed to fetch product milestone');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product milestone';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createProductMilestone = async (milestoneData: CreateProductMilestoneData): Promise<ProductMilestone> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/product-milestones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(milestoneData),
      });

      if (response.success) {
        return response.data as unknown as ProductMilestone;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create product milestone');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create product milestone';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateProductMilestone = async (id: number, milestoneData: Partial<CreateProductMilestoneData>): Promise<ProductMilestone> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/product-milestones/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(milestoneData),
      });

      if (response.success) {
        return response.data as unknown as ProductMilestone;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update product milestone');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update product milestone';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteProductMilestone = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/product-milestones/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete product milestone');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete product milestone';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getProductMilestones,
    getProductMilestoneById,
    createProductMilestone,
    updateProductMilestone,
    deleteProductMilestone,
  };
} 