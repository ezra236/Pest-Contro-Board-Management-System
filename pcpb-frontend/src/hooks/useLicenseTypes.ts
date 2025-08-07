import { useState } from 'react';
import { apiCall } from './useAuth';

export interface LicenseType {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface LicenseTypesResponse {
  license_types: LicenseType[];
}

export function useLicenseTypes() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLicenseTypes = async (): Promise<LicenseTypesResponse> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/license-types', {
        method: 'GET',
      });

      if (response.success) {
        const responseData = response.data as { license_types: LicenseType[] };
        return {
          license_types: responseData.license_types || []
        };
      } else {
        throw new Error(response.message || 'Failed to fetch license types');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch license types';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getLicenseTypes,
  };
} 