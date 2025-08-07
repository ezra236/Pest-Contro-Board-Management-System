import { useState } from 'react';
import { apiCall } from './useAuth';

export interface SituationType {
  id: number;
  code: string;
  description?: string;
  usage_category: string;
  primary_usage: string;
  created_at?: string;
  updated_at?: string;
}

export interface SituationTypesFilters {
  search?: string;
  usage_category?: string;
  primary_usage?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface SituationTypesPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface SituationTypesResponse {
  situation_types: SituationType[];
  usage_categories: string[];
  primary_usages: string[];
  pagination: SituationTypesPagination;
}

export interface CreateSituationTypeData {
  code: string;
  description?: string;
  usage_category: string;
  primary_usage: string;
}

export interface UpdateSituationTypeData extends CreateSituationTypeData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useSituationTypes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: SituationTypesFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getSituationTypes = async (filters: SituationTypesFilters = {}): Promise<SituationTypesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/situation-types?${queryString}`, {
        method: 'GET',
      });

      if (response.data) {
        return response.data as unknown as SituationTypesResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch situation types');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch situation types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSituationType = async (id: number): Promise<SituationType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/situation-types/${id}`, {
        method: 'GET',
      });

      if (response.data) {
        return response.data.situation_type as unknown as SituationType;
      } else {
        throw new Error(response.message || 'Failed to fetch situation type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch situation type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createSituationType = async (situationTypeData: CreateSituationTypeData): Promise<SituationType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/situation-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(situationTypeData),
      });

      if (response.data) {
        return response.data as unknown as SituationType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create situation type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create situation type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateSituationType = async (id: number, situationTypeData: Partial<CreateSituationTypeData>): Promise<SituationType> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/situation-types/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(situationTypeData),
      });

      if (response.data) {
        return response.data as unknown as SituationType;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update situation type');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update situation type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteSituationType = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/situation-types/${id}`, {
        method: 'DELETE',
      });

      if (!response.message) {
        throw new Error(response.message || 'Failed to delete situation type');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete situation type';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const exportSituationTypes = async (): Promise<Blob> => {
    setLoading(true);
    setError(null);
    
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const token = localStorage.getItem('pcpb_token');
      
      const response = await fetch(`${API_BASE_URL}/setup/situation-types-export`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to export situation types');
      }

      const blob = await response.blob();
      return blob;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to export situation types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const importSituationTypes = async (file: File): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('import_file', file);

      const response = await apiCall('/setup/situation-types-import', {
        method: 'POST',
        body: formData,
      });

      if (!response.message) {
        throw new Error(response.message || 'Failed to import situation types');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to import situation types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getSituationTypes,
    getSituationType,
    createSituationType,
    updateSituationType,
    deleteSituationType,
    exportSituationTypes,
    importSituationTypes,
  };
} 