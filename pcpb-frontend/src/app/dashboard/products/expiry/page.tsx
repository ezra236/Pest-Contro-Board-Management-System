'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';
import { useExpiryReport, ExpiryProduct } from '@/hooks/useExpiryReport';
import axios from '@/lib/axios';

export default function ExpiryPage() {
  // State for filters
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    productRangeFrom: '',
    productRangeTo: '',
    expiryBefore: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
    registrationStatus: 'Active',
    registrationType: 'All',
    productType: 'All',
    outputFormat: 'Screen' as 'Screen' | 'Printer' | 'File'
  });

  const [products, setProducts] = useState<ExpiryProduct[]>([]);
  const [registrationNumbers, setRegistrationNumbers] = useState<string[]>([]);
  const { loading, generateReport, exportCsv, printReport } = useExpiryReport();

  // Load registration numbers on mount
  useEffect(() => {
    const loadRegistrationNumbers = async () => {
      try {
        const response = await axios.get('/products/registration-numbers');
        if (response.data.success) {
          setRegistrationNumbers(response.data.data);
          // Set default values if registration numbers are available
          if (response.data.data.length > 0) {
            setFilters(prev => ({
              ...prev,
              productRangeFrom: response.data.data[0],
              productRangeTo: response.data.data[response.data.data.length - 1]
            }));
          }
        }
      } catch (error) {
        console.error('Failed to load registration numbers:', error);
        Notification.error('Error', 'Failed to load registration numbers');
      }
    };

    loadRegistrationNumbers();
  }, []);

  // Handle filter changes
  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle report generation
  const handleGenerateReport = async () => {
    try {
      if (filters.outputFormat === 'File') {
        await exportCsv({
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          productRangeFrom: filters.productRangeFrom,
          productRangeTo: filters.productRangeTo,
          expiryBefore: filters.expiryBefore,
          registrationStatus: filters.registrationStatus !== 'All' ? filters.registrationStatus : undefined,
          registrationType: filters.registrationType !== 'All' ? filters.registrationType : undefined,
          productType: filters.productType !== 'All' ? filters.productType : undefined
        });
      } else if (filters.outputFormat === 'Printer') {
        await printReport({
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          productRangeFrom: filters.productRangeFrom,
          productRangeTo: filters.productRangeTo,
          expiryBefore: filters.expiryBefore,
          registrationStatus: filters.registrationStatus !== 'All' ? filters.registrationStatus : undefined,
          registrationType: filters.registrationType !== 'All' ? filters.registrationType : undefined,
          productType: filters.productType !== 'All' ? filters.productType : undefined
        });
      } else {
        const response = await generateReport({
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          productRangeFrom: filters.productRangeFrom,
          productRangeTo: filters.productRangeTo,
          expiryBefore: filters.expiryBefore,
          registrationStatus: filters.registrationStatus !== 'All' ? filters.registrationStatus : undefined,
          registrationType: filters.registrationType !== 'All' ? filters.registrationType : undefined,
          productType: filters.productType !== 'All' ? filters.productType : undefined
        });
        setProducts(response.products);
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
      Notification.error('Error', 'Failed to generate expiry report');
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Product License Expiry Management</h1>
        <p className="mt-2 text-gray-600">Monitor and manage product license expiry dates</p>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Report Filters</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Date Range */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">From Date</label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="w-full"
              />
              </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">To Date</label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="w-full"
              />
          </div>
        </div>

          {/* Product Range */}
          <div className="space-y-4">
              <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Range From</label>
                <Select
                value={filters.productRangeFrom}
                onChange={(e) => handleFilterChange('productRangeFrom', e.target.value)}
                options={[
                  { value: '', label: 'Select Registration No' },
                  ...registrationNumbers.map(no => ({
                    value: no,
                    label: no
                  }))
                ]}
                className="w-full"
                />
              </div>
              <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Range To</label>
                <Select
                value={filters.productRangeTo}
                onChange={(e) => handleFilterChange('productRangeTo', e.target.value)}
                options={[
                  { value: '', label: 'Select Registration No' },
                  ...registrationNumbers.map(no => ({
                    value: no,
                    label: no
                  }))
                ]}
                className="w-full"
                />
              </div>
            </div>

          {/* Expiry Date */}
              <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Products Expiring Before</label>
                <Input
              type="date"
              value={filters.expiryBefore}
              onChange={(e) => handleFilterChange('expiryBefore', e.target.value)}
              className="w-full"
            />
            </div>

          {/* Status and Types */}
              <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Registration Status</label>
                <Select
                  value={filters.registrationStatus}
                  onChange={(e) => handleFilterChange('registrationStatus', e.target.value)}
              options={[
                { value: 'All', label: 'All Statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Expired', label: 'Expired' },
                { value: 'Pending', label: 'Pending' }
              ]}
              className="w-full"
                />
              </div>

              <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Registration Type</label>
                <Select
                  value={filters.registrationType}
                  onChange={(e) => handleFilterChange('registrationType', e.target.value)}
              options={[
                { value: 'All', label: 'All Registration Types' },
                { value: 'Full', label: 'Full Registration' },
                { value: 'Provisional', label: 'Provisional Registration' },
                { value: 'Trial', label: 'Trial Registration' }
              ]}
              className="w-full"
                />
              </div>

              <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Type</label>
                <Select
              value={filters.productType}
              onChange={(e) => handleFilterChange('productType', e.target.value)}
              options={[
                { value: 'All', label: 'All Product Types' },
                { value: 'Insecticide', label: 'Insecticide' },
                { value: 'Fungicide', label: 'Fungicide' },
                { value: 'Herbicide', label: 'Herbicide' },
                { value: 'Rodenticide', label: 'Rodenticide' }
              ]}
              className="w-full"
            />
            </div>

          {/* Output Format */}
            <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Output Format</label>
            <Select
              value={filters.outputFormat}
              onChange={(e) => handleFilterChange('outputFormat', e.target.value as 'Screen' | 'Printer' | 'File')}
              options={[
                { value: 'Screen', label: 'Display on Screen' },
                { value: 'Printer', label: 'Send to Printer' },
                { value: 'File', label: 'Export to File' }
              ]}
              className="w-full"
            />
              </div>
            </div>

            {/* Action Buttons */}
        <div className="flex justify-end space-x-4 mt-8 pt-4 border-t border-gray-200">
              <Button
            variant="secondary"
            onClick={() => window.history.back()}
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back
              </Button>
              <Button
            onClick={handleGenerateReport}
            className="bg-pcpb-green hover:bg-emerald-600"
            loading={loading}
            disabled={loading}
          >
            <i className="fas fa-file-alt mr-2"></i>
            Generate Report
              </Button>
            </div>
          </div>

      {/* Results Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Expiry Report Results</h3>
        </div>
        
        <div className="p-6">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pcpb-green mx-auto"></div>
              <p className="mt-4 text-gray-600">Generating report...</p>
            </div>
          ) : products.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registration No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Registration Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Expiry Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th> */}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.registration_no}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.trade_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {product.company}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(product.registration_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(product.registration_expiry_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${product.status === 'Active' ? 'bg-green-100 text-green-800' : 
                            product.status === 'Expired' ? 'bg-red-100 text-red-800' : 
                            'bg-yellow-100 text-yellow-800'}`}>
                          {product.status}
                        </span>
                      </td>
                      {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {product.product_type}
                      </td> */}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <i className="fas fa-file-alt text-4xl mb-4"></i>
              <p>Select your filters and click "Generate Report" to view results</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 