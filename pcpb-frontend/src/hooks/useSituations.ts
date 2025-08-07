import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Situation {
  id: number;
  name: string;
  description?: string;
  status: 'Active' | 'Inactive';
  situation_type_id: number;
  type?: {
    id: number;
    description: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface SituationType {
  id: number;
  description: string;
}

export interface SituationsFilters {
  search?: string;
  status?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface LaravelPaginationResponse<T> {
  data: T[];
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface SituationsResponse {
  data: Situation[];
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface CreateSituationData {
  name: string;
  description?: string;
  status: 'Active' | 'Inactive';
  situation_type_id: number;
}

export interface UpdateSituationData extends CreateSituationData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useSituations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: SituationsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getSituations = async (filters: SituationsFilters = {}): Promise<SituationsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/situations?${queryString}`, {
        method: 'GET',
      });

      console.log('Situations response:', response);

      // Handle Laravel pagination response structure
      const laravelResponse = response as unknown as LaravelPaginationResponse<Situation>;
      
      if (laravelResponse && Array.isArray(laravelResponse.data)) {
        return {
          data: laravelResponse.data,
          current_page: laravelResponse.current_page || 1,
          per_page: laravelResponse.per_page || 10,
          total: laravelResponse.total || 0,
          last_page: laravelResponse.last_page || 1,
          from: laravelResponse.from || 0,
          to: laravelResponse.to || 0,
          has_more_pages: laravelResponse.has_more_pages || false,
        };
      } else {
        throw new Error('Failed to fetch situations');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch situations';
      setError(errorMessage);
      console.error('Error fetching situations:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSituation = async (id: number): Promise<Situation> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/situations/${id}`, {
        method: 'GET',
      });

      if (response.data) {
        return response.data.situation as unknown as Situation;
      } else {
        throw new Error(response.message || 'Failed to fetch situation');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch situation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSituationTypes = async (): Promise<SituationType[]> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/situations/types', {
        method: 'GET',
      });

      console.log('Situation types response:', response);

      if (response && Array.isArray(response)) {
        return response as SituationType[];
      } else if (response && response.data && Array.isArray(response.data)) {
        return response.data as SituationType[];
      } else {
        console.error('Unexpected response structure:', response);
        throw new Error('Invalid response structure from server');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch situation types';
      setError(errorMessage);
      console.error('Error fetching situation types:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSituationCategories = async (): Promise<{ id: number; name: string }[]> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiCall('/setup/situation-categories?per_page=1000', { method: 'GET' });
      if (response && response.data) {
        const cats = response.data as unknown as Array<{ id: number; name: string }>;
        return cats.map((cat) => ({ id: cat.id, name: cat.name }));
      } else {
        throw new Error(response.message || 'Failed to fetch categories');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch categories';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createSituation = async (situationData: CreateSituationData): Promise<Situation> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/situations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(situationData),
      });

      if (response.data) {
        return response.data as unknown as Situation;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create situation');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create situation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateSituation = async (id: number, situationData: Partial<CreateSituationData>): Promise<Situation> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/situations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(situationData),
      });

      if (response.data) {
        return response.data as unknown as Situation;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update situation');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update situation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteSituation = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/situations/${id}`, {
        method: 'DELETE',
      });

      if (!response.message) {
        throw new Error(response.message || 'Failed to delete situation');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete situation';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const bulkDeleteSituations = async (ids: number[]): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/situations/bulk-delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
      });

      if (!response.message) {
        throw new Error(response.message || 'Failed to delete situations');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete situations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const exportSituations = async (): Promise<Blob> => {
    setLoading(true);
    setError(null);
    
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const token = localStorage.getItem('pcpb_token');
      
      const response = await fetch(`${API_BASE_URL}/setup/situations-export`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to export situations');
      }

      const blob = await response.blob();
      return blob;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export situations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const importSituations = async (file: File): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('import_file', file);

      const response = await apiCall('/setup/situations-import', {
        method: 'POST',
        body: formData,
      });

      if (!response.message) {
        throw new Error(response.message || 'Failed to import situations');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import situations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getSituations,
    getSituation,
    getSituationTypes,
    getSituationCategories,
    createSituation,
    updateSituation,
    deleteSituation,
    bulkDeleteSituations,
    exportSituations,
    importSituations,
  };
} 