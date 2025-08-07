import { useState } from 'react';
import { apiCall } from './useAuth';

export interface ReceiptSetting {
  id: number;
  key: string;
  value: string;
  created_at?: string;
  updated_at?: string;
}

export interface UpdateReceiptSettingData {
  value: string;
}

export interface ValidationError extends Error {
  validationErrors?: Record<string, string>;
}

export function useReceiptSettings() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getNextReceiptNo = async (): Promise<ReceiptSetting> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/settings/next-receipt-no', {
        method: 'GET',
      });

      if (response.success) {
        return response.data as unknown as ReceiptSetting;
      } else {
        throw new Error(response.message || 'Failed to fetch next receipt number');
      }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch next receipt number';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const updateNextReceiptNo = async (data: UpdateReceiptSettingData): Promise<ReceiptSetting> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiCall('/setup/settings/next-receipt-no', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.success) {
        return response.data as unknown as ReceiptSetting;
      } else {
        if (response.errors) {
          const validationError = new Error('Validation failed') as ValidationError;
          validationError.validationErrors = Object.fromEntries(
            Object.entries(response.errors).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
          );
          throw validationError;
        }
        throw new Error(response.message || 'Failed to update next receipt number');
      }
    } catch (err: unknown) {
      if (err instanceof Error && 'validationErrors' in err) {
        throw err;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to update next receipt number';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getNextReceiptNo,
    updateNextReceiptNo,
  };
} 