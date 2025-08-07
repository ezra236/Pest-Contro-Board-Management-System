'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';
import { useProducts, Product, ProductsFilters } from '@/hooks/useProducts';
import axios from '@/lib/axios';

interface ProductListFilters {
  productFrom: string;
  productTo: string;
  productStatus: string;
  registrationType: string;
  listingOrder: string;
  listingDestination: string;
}

export default function ProductListPage() {
  const { loading, getProducts } = useProducts();
  const [products, setProducts] = useState<Product[]>([]);
  const [registrationNumbers, setRegistrationNumbers] = useState<string[]>([]);
  const [filters, setFilters] = useState<ProductListFilters>({
    productFrom: '',
    productTo: '',
    productStatus: '',
    registrationType: '',
    listingOrder: 'registration',
    listingDestination: 'screen'
  });

  const [generating, setGenerating] = useState(false);

  // Load registration numbers on mount
  useEffect(() => {
    const loadRegistrationNumbers = async () => {
      try {
        const response = await axios.get('/products/registration-numbers');
        if (response.data.success) {
          // Sort registration numbers to ensure proper ordering
          const sortedNumbers = response.data.data.sort();
          setRegistrationNumbers(sortedNumbers);
        }
      } catch (err) {
        console.error('Failed to load registration numbers:', err);
        Notification.error('Error', 'Failed to load registration numbers');
      }
    };

    loadRegistrationNumbers();
  }, []);

  const productStatusOptions = [
    { value: '', label: 'All Status' },
    { value: 'Active', label: 'Active' },
    { value: 'Expired', label: 'Expired' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Inactive', label: 'Inactive' }
  ];

  const registrationTypeOptions = [
    { value: '', label: 'All Registration Types' },
    { value: 'Full Registration', label: 'Full Registration' },
    { value: 'Provisional Registration', label: 'Provisional Registration' },
    { value: 'Emergency Registration', label: 'Emergency Registration' },
    { value: 'Research Registration', label: 'Research Registration' },
    { value: 'Re-registration', label: 'Re-registration' }
  ];

  const listingOrderOptions = [
    { value: 'registration', label: 'List in Registration No. Order' },
    { value: 'product', label: 'List in Order of Product Name' }
  ];

  const listingDestinationOptions = [
    { value: 'screen', label: 'Screen' },
    { value: 'printer', label: 'Printer' },
    { value: 'file', label: 'File' }
  ];

  const handleFilterChange = (field: keyof ProductListFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePrint = (products: Product[]) => {
    const printContent = `
      <html>
        <head>
          <title>PCPB Products List</title>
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
            @media print {
              .header h1 { color: #059669 !important; -webkit-print-color-adjust: exact; }
              th { background-color: #f8f9fa !important; -webkit-print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PEST CONTROL PRODUCTS BOARD</h1>
            <h2>Products List Report</h2>
          </div>
          <div class="info">
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
            <p><strong>Total Products:</strong> ${products.length}</p>
            <p><strong>Filters:</strong> 
              ${filters.productFrom ? `From: ${filters.productFrom}` : ''} 
              ${filters.productTo ? `To: ${filters.productTo}` : ''}
              ${filters.productStatus ? `Status: ${filters.productStatus}` : ''} 
              ${filters.registrationType ? `Type: ${filters.registrationType}` : ''}
            </p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Registration No</th>
                <th>Product Name</th>
                <th>Company</th>
                <th>Registration Date</th>
                <th>Status</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              ${products.map(product => `
                <tr>
                  <td>${product.registration_no || 'N/A'}</td>
                  <td>${product.trade_name || 'N/A'}</td>
                  <td>${product.company || 'N/A'}</td>
                  <td>${product.registration_date ? new Date(product.registration_date).toLocaleDateString() : 'N/A'}</td>
                  <td class="status-${(product.status || '').toLowerCase()}">${product.status || 'N/A'}</td>
                  <td>${product.registration_type || 'N/A'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handleExportCSV = (products: Product[]) => {
    const headers = [
      'Registration No',
      'Product Name',
      'Company',
      'Registration Date',
      'Status',
      'Type',
      'Active Ingredients',
      'Formulation',
      'Concentration',
      'Main Pest',
      'Manufacturer',
      'Country of Origin'
    ];

    const csvData = products.map(product => [
      product.registration_no || '',
      product.trade_name || '',
      product.company || '',
      product.registration_date ? new Date(product.registration_date).toLocaleDateString() : '',
      product.status || '',
      product.registration_type || '',
      product.active_ingredients || '',
      product.formulation || '',
      product.concentration || '',
      product.main_pest || '',
      product.manufacturer || '',
      product.country_of_origin || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(field => `"${field.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `PCPB_Products_List_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGenerateReport = async () => {
    try {
      setGenerating(true);
      
      // Get all products first
      const requestParams: ProductsFilters = {
        status: filters.productStatus || undefined,
        classification: filters.registrationType || undefined,
        sort_by: filters.listingOrder === 'registration' ? 'registration_no' : 'trade_name',
        sort_direction: 'asc',
        per_page: 1000
      };

      const response = await getProducts(requestParams);

      let filteredProducts = response.products || [];

      // If range is selected, filter based on registration number positions
      if (filters.productFrom || filters.productTo) {
        const fromIndex = filters.productFrom ? registrationNumbers.indexOf(filters.productFrom) : 0;
        const toIndex = filters.productTo ? registrationNumbers.indexOf(filters.productTo) : registrationNumbers.length - 1;

        if (fromIndex !== -1 && toIndex !== -1) {
          // Get the valid registration numbers in the range
          const validRegNumbers = registrationNumbers.slice(fromIndex, toIndex + 1);
          
          // Filter products to only those with registration numbers in our range
          filteredProducts = filteredProducts.filter(product => 
            validRegNumbers.includes(product.registration_no)
          );
        }
      }

      setProducts(filteredProducts);

      if (filteredProducts.length === 0) {
        Notification.warning('No Data', 'No products found matching the selected criteria.');
        return;
      }

      // Handle different output formats
      switch (filters.listingDestination) {
        case 'printer':
          handlePrint(filteredProducts);
          break;
        case 'file':
          handleExportCSV(filteredProducts);
          break;
        default:
          // 'screen' is handled by the UI
          break;
      }

      Notification.success('Success', `Report generated successfully with ${filteredProducts.length} products`);
    } catch (err) {
      console.error('Failed to generate report:', err);
      Notification.error('Error', 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Product List Management</h1>
        <p className="mt-2 text-gray-600">Generate and manage product lists with comprehensive filtering options</p>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Report Filters</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Product Range */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Range From</label>
              <Select
                value={filters.productFrom}
                onChange={(e) => handleFilterChange('productFrom', e.target.value)}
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
                value={filters.productTo}
                onChange={(e) => handleFilterChange('productTo', e.target.value)}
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

          {/* Status and Type */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Status</label>
              <Select
                value={filters.productStatus}
                onChange={(e) => handleFilterChange('productStatus', e.target.value)}
                options={productStatusOptions}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registration Type</label>
              <Select
                value={filters.registrationType}
                onChange={(e) => handleFilterChange('registrationType', e.target.value)}
                options={registrationTypeOptions}
                className="w-full"
              />
            </div>
          </div>

          {/* Output Options */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Listing Order</label>
              <Select
                value={filters.listingOrder}
                onChange={(e) => handleFilterChange('listingOrder', e.target.value)}
                options={listingOrderOptions}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Output Format</label>
              <Select
                value={filters.listingDestination}
                onChange={(e) => handleFilterChange('listingDestination', e.target.value)}
                options={listingDestinationOptions}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-gray-200">
          <Button
            onClick={handleGenerateReport}
            className="bg-pcpb-green hover:bg-emerald-600"
            loading={generating}
            disabled={generating}
          >
            <i className="fas fa-file-alt mr-2"></i>
            Generate Report
          </Button>
        </div>
      </div>

      {/* Results Section */}
      {filters.listingDestination === 'screen' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Product List Results</h3>
          </div>
          
          <div className="p-6">
            {loading || generating ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pcpb-green mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading products...</p>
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
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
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
                          {product.registration_date ? new Date(product.registration_date).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                            ${product.status === 'Active' ? 'bg-green-100 text-green-800' : 
                              product.status === 'Expired' ? 'bg-red-100 text-red-800' : 
                              'bg-yellow-100 text-yellow-800'}`}>
                            {product.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {product.registration_type || 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <i className="fas fa-file-alt text-4xl mb-4"></i>
                <p>Select your filters and click &quot;Generate Report&quot; to view results</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
} 