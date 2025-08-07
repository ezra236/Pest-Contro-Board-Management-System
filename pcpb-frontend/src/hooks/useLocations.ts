import { useState } from 'react';
import { apiCall } from './useAuth';

export interface District {
  id: number;
  name: string;
  province_id: number;
  created_at?: string;
  updated_at?: string;
  province?: {
    id: number;
    name: string;
  };
}

export interface Location {
  id: number;
  name: string;
  district_id: number;
  created_at?: string;
  updated_at?: string;
  district?: District;
}

export interface LocationsFilters {
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface LocationsPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number;
  to: number;
  has_more_pages: boolean;
}

export interface LocationsResponse {
  locations: Location[];
  pagination: LocationsPagination;
}

export interface CreateLocationData {
  name: string;
  district_id: number;
}

export interface UpdateLocationData extends CreateLocationData {
  id: number;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useLocations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildQueryString = (filters: LocationsFilters): string => {
    const params = new URLSearchParams();
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });
    
    return params.toString();
  };

  const getLocations = async (filters: LocationsFilters = {}): Promise<LocationsResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const queryString = buildQueryString(filters);
      const response = await apiCall(`/setup/locations?${queryString}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as LocationsResponse;
      } else {
        throw new Error(response.message || 'Failed to fetch locations');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch locations';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getLocation = async (id: number): Promise<Location> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/locations/${id}`, {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as Location;
      } else {
        throw new Error(response.message || 'Failed to fetch location');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const createLocation = async (locationData: CreateLocationData): Promise<Location> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/locations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(locationData),
      });

      if (response.success) {
        return response.data as unknown as Location;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to create location');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to create location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateLocation = async (id: number, locationData: Partial<CreateLocationData>): Promise<Location> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/locations/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(locationData),
      });

      if (response.success) {
        return response.data as unknown as Location;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update location');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const deleteLocation = async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall(`/setup/locations/${id}`, {
        method: 'DELETE',
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to delete location');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete location';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getLocations,
    getLocation,
    createLocation,
    updateLocation,
    deleteLocation,
  };
} 