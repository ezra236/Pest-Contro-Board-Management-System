import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Product {
  id: number;
  trade_name: string;
  registration_no: string;
  active_ingredients: string;
  company: string;
  status: 'Active' | 'Inactive' | 'Pending' | 'Expired';
  registration_date?: string;
  registration_expiry_date?: string;
  common_name?: string;
  chemical_name?: string;
  product_classification?: 'Insecticide' | 'Herbicide' | 'Fungicide' | 'Rodenticide' | 'Disinfectant' | 'Acaricide' | 'Nematicide' | 'Plant Growth Regulator' | 'Other';
  formulation?: string;
  concentration?: string;
  main_pest?: string;
  manufacturer?: string;
  country_of_origin?: string;
  registrant?: string;
  agent?: string;
  situation_of_use?: string;
  uses?: string;
  application_method?: string;
  precautions?: string;
  registration_type?: 'Full Registration' | 'Provisional Registration' | 'Emergency Registration' | 'Research Registration' | 'Re-registration';
  is_expired?: boolean;
  days_until_expiry?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProductsFilters {
  search?: string;
  status?: string;
  company?: string;
  classification?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface ProductsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface ProductsStatistics {
  total: number;
  active: number;
  pending: number;
  inactive: number;
  expired: number;
  expiring_soon: number;
  companies: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: ProductsPagination;
  statistics: ProductsStatistics;
  filter_options: {
    companies: string[];
    classifications: string[];
    statuses: string[];
  };
}

export interface CreateProductData {
  trade_name: string;
  registration_no: string;
  active_ingredients: string;
  company: string;
  status: string;
  registration_date?: string;
  registration_expiry_date?: string;
  common_name?: string;
  chemical_name?: string;
  product_classification?: string;
  formulation?: string;
  concentration?: string;
  main_pest?: string;
  manufacturer?: string;
  country_of_origin?: string;
  registrant?: string;
  agent?: string;
  situation_of_use?: string;
  uses?: string;
  application_method?: string;
  precautions?: string;
  registration_type?: string;
}

export interface UpdateProductData extends CreateProductData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

// Analytics interfaces
export interface AnalyticsFilters {
  company?: string;
  status?: string;
  classification?: string;
  search?: string;
  date_range?: string;
}

export interface AnalyticsMetrics {
  total_products: number;
  active_products: number;
  pending_products: number;
  expiring_soon: number;
}

export interface StatusDistribution {
  name: string;
  value: number;
  color: string;
}

export interface ClassificationDistribution {
  name: string;
  value: number;
}

export interface CompanyDistribution {
  name: string;
  value: number;
}

export interface TrendData {
  month: string;
  count: number;
}

export interface ForecastData {
  month: string;
  expiring: number;
}

export interface AnalyticsOverview {
  metrics: AnalyticsMetrics;
  status_distribution: StatusDistribution[];
  classification_distribution: ClassificationDistribution[];
  company_distribution: CompanyDistribution[];
}

export function useProducts() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: ProductsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getProducts = async (filters: ProductsFilters = {}): Promise<ProductsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/products?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as ProductsResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch products');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getProduct = async (id: number): Promise<Product> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Product;
      } else {
        throw new Error(response.message || 'Failed to fetch product');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createProduct = async (productData: CreateProductData): Promise<Product> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/products', {
        method: 'POST',
        body: JSON.stringify(productData),
      });

      if (response.success) {
        return response.data as unknown as Product;
      } else {
        if (response.errors) {
          // Format validation errors for display
          const formattedErrors: Record<string, string> = {};
          Object.entries(response.errors).forEach(([field, messages]) => {
            if (Array.isArray(messages)) {
              formattedErrors[field] = messages[0];
            }
          });
          const error = new Error(response.message || 'Validation failed') as ValidationError;
          error.validationErrors = formattedErrors;
          return Promise.reject(error);
        }
        return Promise.reject(new Error(response.message || 'Failed to create product'));
      }
    } catch (err: unknown) {
      // Don't override validation errors with generic messages
      if (err instanceof Error && 'validationErrors' in err) {
        return Promise.reject(err); // Return rejected promise instead of throwing
      }
      
      const errorMessage = err instanceof Error ? err.message : 'Failed to create product';
      setError(errorMessage);
      return Promise.reject(new Error(errorMessage));
    } finally {
      setLoading(false);
    }
  };

  const updateProduct = async (id: number, productData: Partial<CreateProductData>): Promise<Product> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/${id}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
      });

      if (response.success) {
        return response.data as unknown as Product;
      } else {
        if (response.errors) {
          // Format validation errors for display
          const formattedErrors: Record<string, string> = {};
          Object.entries(response.errors).forEach(([field, messages]) => {
            if (Array.isArray(messages)) {
              formattedErrors[field] = messages[0];
            }
          });
          const error = new Error(response.message || 'Validation failed') as ValidationError;
          error.validationErrors = formattedErrors;
          return Promise.reject(error);
        }
        return Promise.reject(new Error(response.message || 'Failed to update product'));
      }
    } catch (err: unknown) {
      // Don't override validation errors with generic messages
      if (err instanceof Error && 'validationErrors' in err) {
        return Promise.reject(err); // Return rejected promise instead of throwing
      }
      
      const errorMessage = err instanceof Error ? err.message : 'Failed to update product';
      setError(errorMessage);
      return Promise.reject(new Error(errorMessage));
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete product');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete product';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getStatistics = async (): Promise<ProductsStatistics> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/products/statistics', {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as ProductsStatistics;
      } else {
        throw new Error(response.message || 'Failed to fetch statistics');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch statistics';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getFilterOptions = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/products/filter-options', {
        method: 'GET',
      });

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch filter options');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch filter options';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getExpiringSoon = async (days: number = 90, perPage: number = 10): Promise<{ products: Product[]; pagination: ProductsPagination }> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/expiring-soon?days=${days}&per_page=${perPage}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as { products: Product[]; pagination: ProductsPagination };
      } else {
        throw new Error(response.message || 'Failed to fetch expiring products');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch expiring products';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Analytics methods
  const getAnalyticsOverview = async (filters: AnalyticsFilters = {}): Promise<AnalyticsOverview> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = new URLSearchParams(filters as Record<string, string>).toString();
      const response = await apiCall(`/products/analytics/overview?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as AnalyticsOverview;
      } else {
        throw new Error(response.message || 'Failed to fetch analytics overview');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch analytics overview';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getRegistrationTrends = async (months: number = 12): Promise<TrendData[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/analytics/registration-trends?months=${months}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as TrendData[];
      } else {
        throw new Error(response.message || 'Failed to fetch registration trends');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch registration trends';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getExpiryForecast = async (months: number = 12): Promise<ForecastData[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/analytics/expiry-forecast?months=${months}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as ForecastData[];
      } else {
        throw new Error(response.message || 'Failed to fetch expiry forecast');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch expiry forecast';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getPendingProducts = async (limit: number = 10): Promise<Product[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/products/analytics/pending-products?limit=${limit}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Product[];
      } else {
        throw new Error(response.message || 'Failed to fetch pending products');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch pending products';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getStatistics,
    getFilterOptions,
    getExpiringSoon,
    // Analytics methods
    getAnalyticsOverview,
    getRegistrationTrends,
    getExpiryForecast,
    getPendingProducts,
  };
} 