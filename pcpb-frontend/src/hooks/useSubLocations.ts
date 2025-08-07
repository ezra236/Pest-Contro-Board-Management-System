import { useState } from 'react';
import { apiCall } from './useAuth';

export interface Location {
  id: number;
  name: string;
  district_id: number;
  created_at?: string;
  updated_at?: string;
  district?: {
    id: number;
    name: string;
    province?: {
      id: number;
      name: string;
    };
  };
}

export interface SubLocation {
  id: number;
  name: string;
  location_id: number;
  created_at?: string;
  updated_at?: string;
  location?: Location;
}

export interface SubLocationsFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface SubLocationsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface SubLocationsResponse {
  sub_locations: SubLocation[];
  pagination: SubLocationsPagination;
}

export interface CreateSubLocationData {
  name: string;
  location_id: number;
}

export interface UpdateSubLocationData extends CreateSubLocationData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useSubLocations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: SubLocationsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getSubLocations = async (filters: SubLocationsFilters = {}): Promise<SubLocationsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/sub-locations?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as SubLocationsResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch sub locations');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sub locations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSubLocation = async (id: number): Promise<SubLocation> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/sub-locations/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as SubLocation;
      } else {
        throw new Error(response.message || 'Failed to fetch sub location');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch sub location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createSubLocation = async (subLocationData: CreateSubLocationData): Promise<SubLocation> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/sub-locations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subLocationData),
      });

      if (response.success) {
        return response.data as unknown as SubLocation;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create sub location');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create sub location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateSubLocation = async (id: number, subLocationData: Partial<CreateSubLocationData>): Promise<SubLocation> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/sub-locations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subLocationData),
      });

      if (response.success) {
        return response.data as unknown as SubLocation;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update sub location');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update sub location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteSubLocation = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/sub-locations/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete sub location');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete sub location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getSubLocations,
    getSubLocation,
    createSubLocation,
    updateSubLocation,
    deleteSubLocation,
  };
} 