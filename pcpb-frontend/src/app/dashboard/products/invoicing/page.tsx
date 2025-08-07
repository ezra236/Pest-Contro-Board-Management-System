'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import { useProducts, Product } from '@/hooks/useProducts';
import axios from '@/lib/axios';

interface InvoicingFilters {
  productFrom: string;
  productTo: string;
  agentFrom: string;
  agentTo: string;
  registrantFrom: string;
  registrantTo: string;
  manufacturerFrom: string;
  manufacturerTo: string;
  expiryDateFrom: string;
  expiryDateTo: string;
  registrationMonthFrom: string;
  registrationMonthTo: string;
  invoiceDate: string;
  printOrder: string;
  renewStatus: string;
  earliestExpiryDate: string;
  printingDestination: string;
}

export default function InvoicingPage() {
  const { loading, getProducts } = useProducts();
  const [products, setProducts] = useState<Product[]>([]);
  const [registrationNumbers, setRegistrationNumbers] = useState<string[]>([]);
  const [agents, setAgents] = useState<string[]>([]);
  const [registrants, setRegistrants] = useState<string[]>([]);
  const [manufacturers, setManufacturers] = useState<string[]>([]);
  
  const [filters, setFilters] = useState<InvoicingFilters>({
    productFrom: '',
    productTo: '',
    agentFrom: '',
    agentTo: '',
    registrantFrom: '',
    registrantTo: '',
    manufacturerFrom: '',
    manufacturerTo: '',
    expiryDateFrom: '',
    expiryDateTo: '',
    registrationMonthFrom: '0',
    registrationMonthTo: '0',
    invoiceDate: new Date().toISOString().split('T')[0],
    printOrder: 'registration',
    renewStatus: '',
    earliestExpiryDate: new Date(new Date().setDate(new Date().getDate() + 60)).toISOString().split('T')[0],
    printingDestination: 'screen'
  });

  const [generating, setGenerating] = useState(false);

  // Load registration numbers and other options on mount
  useEffect(() => {
    const loadOptions = async () => {
      try {
        // Load registration numbers
        const regResponse = await axios.get('/products/registration-numbers');
        if (regResponse.data.success) {
          const sortedNumbers = regResponse.data.data.sort();
          setRegistrationNumbers(sortedNumbers);
        }

        // Load unique agents
        const productsResponse = await getProducts({ per_page: 1000 });
        const uniqueAgents = [...new Set(productsResponse.products.map(p => p.agent).filter((a): a is string => a !== undefined && a !== null))].sort();
        const uniqueRegistrants = [...new Set(productsResponse.products.map(p => p.registrant).filter((r): r is string => r !== undefined && r !== null))].sort();
        const uniqueManufacturers = [...new Set(productsResponse.products.map(p => p.manufacturer).filter((m): m is string => m !== undefined && m !== null))].sort();

        setAgents(uniqueAgents);
        setRegistrants(uniqueRegistrants);
        setManufacturers(uniqueManufacturers);
      } catch (err) {
        console.error('Failed to load options:', err);
        Notification.error('Error', 'Failed to load filter options');
      }
    };

    loadOptions();
  }, []);

  const renewStatusOptions = [
    { value: '', label: 'All Status' },
    { value: 'Active', label: 'Active' },
    { value: 'Expired', label: 'Expired' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Inactive', label: 'Inactive' }
  ];

  const printOrderOptions = [
    { value: 'registration', label: 'Print in Registration No. Order' },
    { value: 'product', label: 'Print in Order of Product Name' }
  ];

  const printingDestinationOptions = [
    { value: 'screen', label: 'Screen' },
    { value: 'printer', label: 'Printer' },
    { value: 'file', label: 'File' }
  ];

  const handleFilterChange = (field: keyof InvoicingFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePrint = (products: Product[]) => {
    try {
      const printContent = `
        <html>
          <head>
            <title>PCPB Products Invoicing</title>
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
              <h2>Products Invoicing Report</h2>
            </div>
            <div class="info">
              <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
              <p><strong>Total Products:</strong> ${products.length}</p>
              <p><strong>Invoice Date:</strong> ${filters.invoiceDate}</p>
              <p><strong>Filters:</strong> 
                ${filters.productFrom ? `Products From: ${filters.productFrom}` : ''} 
                ${filters.productTo ? `To: ${filters.productTo}` : ''}
                ${filters.renewStatus ? `Status: ${filters.renewStatus}` : ''} 
              </p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Registration No</th>
                  <th>Product Name</th>
                  <th>Company</th>
                  <th>Agent</th>
                  <th>Registrant</th>
                  <th>Status</th>
                  <th>Expiry Date</th>
                  <th>Invoice Amount</th>
                </tr>
              </thead>
              <tbody>
                ${products.map(product => `
                  <tr>
                    <td>${product.registration_no || 'N/A'}</td>
                    <td>${product.trade_name || 'N/A'}</td>
                    <td>${product.company || 'N/A'}</td>
                    <td>${product.agent || 'N/A'}</td>
                    <td>${product.registrant || 'N/A'}</td>
                    <td class="status-${(product.status || '').toLowerCase()}">${product.status || 'N/A'}</td>
                    <td>${product.registration_expiry_date ? new Date(product.registration_expiry_date).toLocaleDateString() : 'N/A'}</td>
                    <td>KES ${(Math.random() * 50000 + 10000).toFixed(2)}</td>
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
    } catch (error) {
      console.error('Print failed:', error);
      Notification.error('Print Failed', 'Failed to prepare products for printing');
    }
  };

  const handleExportCSV = (products: Product[]) => {
    try {
      const headers = [
        'Registration No',
        'Product Name',
        'Company',
        'Agent',
        'Registrant',
        'Status',
        'Expiry Date',
        'Invoice Amount'
      ];

      const csvData = products.map(product => [
        product.registration_no || '',
        product.trade_name || '',
        product.company || '',
        product.agent || '',
        product.registrant || '',
        product.status || '',
        product.registration_expiry_date ? new Date(product.registration_expiry_date).toLocaleDateString() : '',
        `KES ${(Math.random() * 50000 + 10000).toFixed(2)}`
      ]);

      // Escape CSV field content
      const escapeCSV = (field: string) => {
        const escaped = field.replace(/"/g, '""');
        return `"${escaped}"`;
      };

      const csvContent = [
        headers.map(escapeCSV).join(','),
        ...csvData.map(row => row.map(escapeCSV).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `PCPB_Products_Invoicing_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Export failed:', error);
      Notification.error('Export Failed', 'Failed to export products to CSV');
    }
  };

  const handleGenerateReport = async () => {
    try {
      setGenerating(true);
      
      // Get all products first
      const response = await getProducts({
        status: filters.renewStatus || undefined,
        sort_by: filters.printOrder === 'registration' ? 'registration_no' : 'trade_name',
        sort_direction: 'asc',
        per_page: 1000
      });

      let filteredProducts = response.products || [];

      // Apply filters
      filteredProducts = filteredProducts.filter(product => {
        // Filter by registration number range
        if (filters.productFrom || filters.productTo) {
          const fromIndex = filters.productFrom ? registrationNumbers.indexOf(filters.productFrom) : 0;
          const toIndex = filters.productTo ? registrationNumbers.indexOf(filters.productTo) : registrationNumbers.length - 1;
          const productIndex = registrationNumbers.indexOf(product.registration_no);
          if (productIndex < fromIndex || productIndex > toIndex) return false;
        }

        // Filter by agent range
        if (filters.agentFrom || filters.agentTo) {
          const fromIndex = filters.agentFrom ? agents.indexOf(filters.agentFrom) : 0;
          const toIndex = filters.agentTo ? agents.indexOf(filters.agentTo) : agents.length - 1;
          const agentIndex = agents.indexOf(product.agent || '');
          if (agentIndex < fromIndex || agentIndex > toIndex) return false;
        }

        // Filter by registrant range
        if (filters.registrantFrom || filters.registrantTo) {
          const fromIndex = filters.registrantFrom ? registrants.indexOf(filters.registrantFrom) : 0;
          const toIndex = filters.registrantTo ? registrants.indexOf(filters.registrantTo) : registrants.length - 1;
          const registrantIndex = registrants.indexOf(product.registrant || '');
          if (registrantIndex < fromIndex || registrantIndex > toIndex) return false;
        }

        // Filter by manufacturer range
        if (filters.manufacturerFrom || filters.manufacturerTo) {
          const fromIndex = filters.manufacturerFrom ? manufacturers.indexOf(filters.manufacturerFrom) : 0;
          const toIndex = filters.manufacturerTo ? manufacturers.indexOf(filters.manufacturerTo) : manufacturers.length - 1;
          const manufacturerIndex = manufacturers.indexOf(product.manufacturer || '');
          if (manufacturerIndex < fromIndex || manufacturerIndex > toIndex) return false;
        }

        // Filter by expiry date range
        if (filters.expiryDateFrom || filters.expiryDateTo) {
          const expiryDate = product.registration_expiry_date ? new Date(product.registration_expiry_date) : null;
          if (!expiryDate) return false;
          
          if (filters.expiryDateFrom && expiryDate < new Date(filters.expiryDateFrom)) return false;
          if (filters.expiryDateTo && expiryDate > new Date(filters.expiryDateTo)) return false;
        }

        return true;
      });

      setProducts(filteredProducts);

      if (filteredProducts.length === 0) {
        Notification.warning('No Data', 'No products found matching the selected criteria.');
        return;
      }

      // Handle different output formats
      switch (filters.printingDestination) {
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
        <h1 className="text-3xl font-bold text-gray-900">Product Invoicing</h1>
        <p className="mt-2 text-gray-600">Generate invoices for product registrations and renewals</p>
      </div>

      {/* Filters Card */}
      <Card className="mb-6">
        <div className="p-6 space-y-6">
          {/* From/To Selection Grid */}
          <div className="grid grid-cols-3 gap-6">
            {/* Column Headers */}
            <div></div>
            <div className="text-center">
              <h3 className="font-medium text-gray-800">From</h3>
            </div>
            <div className="text-center">
              <h3 className="font-medium text-gray-800">To</h3>
            </div>

            {/* Product Row */}
            <div className="flex items-center">
              <label className="text-sm font-medium text-gray-800">Product</label>
            </div>
            <div>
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

            {/* Agent Row */}
            <div className="flex items-center">
              <label className="text-sm font-medium text-gray-800">Agent</label>
            </div>
            <div>
              <Select
                value={filters.agentFrom}
                onChange={(e) => handleFilterChange('agentFrom', e.target.value)}
                options={[
                  { value: '', label: 'Select Agent' },
                  ...agents.map(agent => ({
                    value: agent,
                    label: agent
                  }))
                ]}
                className="w-full"
              />
            </div>
            <div>
              <Select
                value={filters.agentTo}
                onChange={(e) => handleFilterChange('agentTo', e.target.value)}
                options={[
                  { value: '', label: 'Select Agent' },
                  ...agents.map(agent => ({
                    value: agent,
                    label: agent
                  }))
                ]}
                className="w-full"
              />
            </div>

            {/* Registrant Row */}
            <div className="flex items-center">
              <label className="text-sm font-medium text-gray-800">Registrant</label>
            </div>
            <div>
              <Select
                value={filters.registrantFrom}
                onChange={(e) => handleFilterChange('registrantFrom', e.target.value)}
                options={[
                  { value: '', label: 'Select Registrant' },
                  ...registrants.map(registrant => ({
                    value: registrant,
                    label: registrant
                  }))
                ]}
                className="w-full"
              />
            </div>
            <div>
              <Select
                value={filters.registrantTo}
                onChange={(e) => handleFilterChange('registrantTo', e.target.value)}
                options={[
                  { value: '', label: 'Select Registrant' },
                  ...registrants.map(registrant => ({
                    value: registrant,
                    label: registrant
                  }))
                ]}
                className="w-full"
              />
            </div>

            {/* Manufacturer Row */}
            <div className="flex items-center">
              <label className="text-sm font-medium text-gray-800">Manufacturer</label>
            </div>
            <div>
              <Select
                value={filters.manufacturerFrom}
                onChange={(e) => handleFilterChange('manufacturerFrom', e.target.value)}
                options={[
                  { value: '', label: 'Select Manufacturer' },
                  ...manufacturers.map(manufacturer => ({
                    value: manufacturer,
                    label: manufacturer
                  }))
                ]}
                className="w-full"
              />
            </div>
            <div>
              <Select
                value={filters.manufacturerTo}
                onChange={(e) => handleFilterChange('manufacturerTo', e.target.value)}
                options={[
                  { value: '', label: 'Select Manufacturer' },
                  ...manufacturers.map(manufacturer => ({
                    value: manufacturer,
                    label: manufacturer
                  }))
                ]}
                className="w-full"
              />
            </div>

            {/* Expiry Date Row */}
            <div className="flex items-center">
              <label className="text-sm font-medium text-gray-800">Expiry date</label>
            </div>
            <div>
              <Input
                type="date"
                value={filters.expiryDateFrom}
                onChange={(e) => handleFilterChange('expiryDateFrom', e.target.value)}
                className="w-full"
              />
            </div>
            <div>
              <Input
                type="date"
                value={filters.expiryDateTo}
                onChange={(e) => handleFilterChange('expiryDateTo', e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Lower Section - Invoice Date and Options */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  Invoice Date
                </label>
                <Input
                  type="date"
                  value={filters.invoiceDate}
                  onChange={(e) => handleFilterChange('invoiceDate', e.target.value)}
                  className="w-full max-w-xs"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  Renew only for Status
                </label>
                <Select
                  value={filters.renewStatus}
                  onChange={(e) => handleFilterChange('renewStatus', e.target.value)}
                  options={renewStatusOptions}
                  className="w-full max-w-xs"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  Earliest expiry for Renewed licences
                </label>
                <Input
                  type="date"
                  value={filters.earliestExpiryDate}
                  onChange={(e) => handleFilterChange('earliestExpiryDate', e.target.value)}
                  className="w-full max-w-xs"
                />
              </div>
            </div>

            {/* Right Column - Print Order and Warning */}
            <div className="space-y-4">
              {/* Important Note */}
              <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
                <p className="text-sm text-red-700">
                  <strong>Note:</strong> You must specify the expiry date range to determine which invoices to generate
                </p>
              </div>

              {/* Print Order Options */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-800 mb-2">
                  Print Order
                </label>
                {printOrderOptions.map((option) => (
                  <div key={option.value} className="flex items-center">
                    <input
                      type="radio"
                      id={`order_${option.value}`}
                      name="printOrder"
                      value={option.value}
                      checked={filters.printOrder === option.value}
                      onChange={(e) => handleFilterChange('printOrder', e.target.value)}
                      className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300"
                    />
                    <label htmlFor={`order_${option.value}`} className="ml-3 text-sm text-gray-800">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Output Format Section */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-2">
              Output Format
            </label>
            <div className="flex gap-6">
              {printingDestinationOptions.map((option) => (
                <div key={option.value} className="flex items-center">
                  <input
                    type="radio"
                    id={`destination_${option.value}`}
                    name="printingDestination"
                    value={option.value}
                    checked={filters.printingDestination === option.value}
                    onChange={(e) => handleFilterChange('printingDestination', e.target.value)}
                    className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300"
                  />
                  <label htmlFor={`destination_${option.value}`} className="ml-2 text-sm text-gray-800">
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4 pt-6 border-t border-gray-200">
            <Button
              onClick={handleGenerateReport}
              className="bg-pcpb-green hover:bg-emerald-600"
              disabled={generating}
            >
              {generating ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Generating...
                </>
              ) : (
                <>
                  <i className="fas fa-file-invoice-dollar mr-2"></i>
                  Generate Invoices
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="border-gray-300"
            >
              <i className="fas fa-times mr-2"></i>
              Cancel
            </Button>
          </div>
        </div>
      </Card>

      {/* Results Section */}
      {filters.printingDestination === 'screen' && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Invoice Results</h3>
          </div>
          
          <div className="p-6">
            {loading || generating ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pcpb-green mx-auto"></div>
                <p className="mt-4 text-gray-600">Generating invoices...</p>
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
                        Agent
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Expiry Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Invoice Amount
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
                          {product.agent || 'N/A'}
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
                          {product.registration_expiry_date ? new Date(product.registration_expiry_date).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          KES {(Math.random() * 50000 + 10000).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <i className="fas fa-file-invoice text-4xl mb-4"></i>
                <p>Select your filters and click "Generate Invoices" to view results</p>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
} 