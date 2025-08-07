import { useState } from 'react';
import { isAxiosError } from 'axios';
import axios from '@/lib/axios';
import { Notification } from '@/components/ui/Notification';

export interface Renewal {
  id: string;
  registration_no: string;
  licence_no: string;
  expiry: string;
  licence_fees_paid: number;
  receipt_no: string;
  dated: string;
  status: string;
  trade_name: string;
  formulation?: string;
  company?: string;
  is_expired: boolean;
  is_expiring: boolean;
  created_at: string;
  updated_at: string;
}

export interface RenewalStats {
  total: number;
  active: number;
  expiring: number;
  expired: number;
}

interface RenewalFilters {
  page?: number;
  per_page?: number;
  search?: string;
  status?: string;
  company?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
}

interface RenewalResponse {
  renewals: Renewal[];
  stats: RenewalStats;
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
  filter_options: {
    companies: string[];
  };
}

export const useRenewals = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRenewals = async (filters: RenewalFilters = {}): Promise<RenewalResponse> => {
    try {
      console.log('Calling getRenewals with filters:', filters);
      setLoading(true);
      setError(null);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);

      const response = await axios.get('/renewals', { 
        params: filters,
        signal: controller.signal 
      });
      
      clearTimeout(timeoutId);
      console.log('Received response:', response.data);
      return response.data;
    } catch (err: unknown) {
      console.error('Error in getRenewals:', err);
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to fetch renewals';
        setError(message);
        throw new Error(message);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getRenewal = async (id: string): Promise<Renewal> => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`/renewals/${id}`);
      return response.data;
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to fetch renewal';
        setError(message);
        throw new Error(message);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateRenewal = async (id: string, data: Partial<Renewal>): Promise<Renewal> => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.put(`/renewals/${id}`, data);
      Notification.success('Success', 'Renewal updated successfully');
      return response.data;
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to update renewal';
        setError(message);
        Notification.error('Error', message);
        throw new Error(message);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const bulkRenew = async (renewalIds: string[]) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post('/renewals/bulk-renew', { renewal_ids: renewalIds });
      return response.data;
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to process bulk renewal';
        setError(message);
        throw new Error(message);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = async (filters: Partial<RenewalFilters> = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/renewals/export/csv', {
        params: filters,
        responseType: 'blob'
      });

      // Create and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `renewals_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      Notification.success('Export Successful', 'Renewals data has been exported to CSV successfully');
    } catch (err: unknown) {
      console.error('Export failed:', err);
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to export renewals';
        setError(message);
        Notification.error('Export Failed', message);
      } else {
        Notification.error('Export Failed', 'An unexpected error occurred while exporting data');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    getRenewals,
    getRenewal,
    updateRenewal,
    bulkRenew,
    exportCsv
  };
}; 