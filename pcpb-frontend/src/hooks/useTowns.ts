import { useState } from 'react';
import { apiCall } from './useAuth';

export interface SubLocation {
  id: number;
  name: string;
  location_id: number;
  created_at?: string;
  updated_at?: string;
  location?: {
    id: number;
    name: string;
    district?: {
      id: number;
      name: string;
      province?: {
        id: number;
        name: string;
      };
    };
  };
}

export interface Town {
  id: number;
  name: string;
  sub_location_id: number;
  created_at?: string;
  updated_at?: string;
  sub_location?: SubLocation;
}

export interface TownsFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface TownsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface TownsResponse {
  towns: Town[];
  pagination: TownsPagination;
}

export interface CreateTownData {
  name: string;
  sub_location_id: number;
}

export interface UpdateTownData extends CreateTownData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useTowns() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: TownsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getTowns = async (filters: TownsFilters = {}): Promise<TownsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/towns?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        const responseData = response.data as { towns: Town[]; pagination: TownsPagination };
        return {
          towns: responseData.towns || [],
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
        throw new Error(response.message || 'Failed to fetch towns');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch towns';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getTown = async (id: number): Promise<Town> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/towns/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Town;
      } else {
        throw new Error(response.message || 'Failed to fetch town');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch town';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createTown = async (townData: CreateTownData): Promise<Town> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/towns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(townData),
      });

      if (response.success) {
        return response.data as unknown as Town;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create town');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create town';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateTown = async (id: number, townData: Partial<CreateTownData>): Promise<Town> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/towns/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(townData),
      });

      if (response.success) {
        return response.data as unknown as Town;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update town');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update town';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteTown = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/towns/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete town');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete town';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getTowns,
    getTown,
    createTown,
    updateTown,
    deleteTown,
  };
} 