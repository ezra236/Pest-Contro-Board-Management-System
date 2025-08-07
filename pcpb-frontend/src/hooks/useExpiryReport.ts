import { useState } from 'react';
import { isAxiosError } from 'axios';
import axios from '@/lib/axios';
import { Notification } from '@/components/ui/Notification';

export interface ExpiryProduct {
  id: string;
  registration_no: string;
  trade_name: string;
  company: string;
  registration_date: string;
  registration_expiry_date: string;
  status: string;
  registration_type: string;
  product_type: string;
}

export interface ExpiryFilters {
  dateFrom?: string;
  dateTo?: string;
  productRangeFrom?: string;
  productRangeTo?: string;
  expiryBefore?: string;
  registrationStatus?: string;
  registrationType?: string;
  productType?: string;
}

interface ExpiryResponse {
  products: ExpiryProduct[];
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

export const useExpiryReport = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateReport = async (filters: ExpiryFilters): Promise<ExpiryResponse> => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get('api/products/expiry-report', {
        params: filters
      });

      return response.data;
    } catch (err) {
      console.error('Failed to generate expiry report:', err);
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to generate expiry report';
        setError(message);
        throw new Error(message);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const exportCsv = async (filters: ExpiryFilters): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get('api/products/expiry-report/export', {
        params: filters,
        responseType: 'blob'
      });

      // Create and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `expiry_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      Notification.success('Export Successful', 'Expiry report has been exported to CSV successfully');
    } catch (err) {
      console.error('Export failed:', err);
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to export expiry report';
        setError(message);
        Notification.error('Export Failed', message);
      } else {
        Notification.error('Export Failed', 'An unexpected error occurred while exporting data');
      }
    } finally {
      setLoading(false);
    }
  };

  const printReport = async (filters: ExpiryFilters): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get('api/products/expiry-report', {
        params: filters
      });

      const products = response.data.products;

      // Create print content
      const printContent = `
        <html>
          <head>
            <title>PCPB Product Expiry Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #059669; margin: 0; }
              .header h2 { color: #1f2937; margin: 5px 0; }
              .info { margin-bottom: 20px; font-size: 14px; }
              table { width: 100%; border-collapse: collapse; font-size: 12px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f8f9fa; font-weight: bold; }
              .status-active { color: #059669; font-weight: bold; }
              .status-expired { color: #dc2626; font-weight: bold; }
              .status-pending { color: #d97706; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>PEST CONTROL PRODUCTS BOARD</h1>
              <h2>Product Expiry Report</h2>
            </div>
            <div class="info">
              <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
              <p><strong>Total Products:</strong> ${products.length}</p>
              <p><strong>Filters Applied:</strong> 
                ${filters.dateFrom ? `From: ${filters.dateFrom}` : ''} 
                ${filters.dateTo ? `To: ${filters.dateTo}` : ''}
                ${filters.registrationStatus ? `Status: ${filters.registrationStatus}` : ''}
                ${filters.productType ? `Type: ${filters.productType}` : ''}
              </p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Registration No</th>
                  <th>Product Name</th>
                  <th>Company</th>
                  <th>Registration Date</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                ${products.map((product: ExpiryProduct) => `
                  <tr>
                    <td>${product.registration_no}</td>
                    <td>${product.trade_name}</td>
                    <td>${product.company}</td>
                    <td>${new Date(product.registration_date).toLocaleDateString()}</td>
                    <td>${new Date(product.registration_expiry_date).toLocaleDateString()}</td>
                    <td class="status-${product.status.toLowerCase()}">${product.status}</td>
                    <td>${product.product_type}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;

      // Open print window
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);

        Notification.success('Print Ready', 'The expiry report has been prepared for printing');
      }
    } catch (err) {
      console.error('Print failed:', err);
      if (isAxiosError(err)) {
        const message = err.response?.data?.message || 'Failed to print expiry report';
        setError(message);
        Notification.error('Print Failed', message);
      } else {
        Notification.error('Print Failed', 'An unexpected error occurred while preparing the print');
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    generateReport,
    exportCsv,
    printReport
  };
}; 