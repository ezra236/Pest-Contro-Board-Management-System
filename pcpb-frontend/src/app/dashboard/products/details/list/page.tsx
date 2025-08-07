'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import Link from 'next/link';

interface Product {
  id: string;
  registrationNo: string;
  productName: string;
  commonName: string;
  manufacturer: string;
  registrationStatus: string;
  registrationType: string;
  registrationDate: string;
  expiryDate: string;
  productClassification: string;
}

interface FilterOptions {
  productNameFrom: string;
  productNameTo: string;
  statusFilter: string;
  registrationTypeFilter: string;
  sortBy: string;
  exportToSpreadsheet: boolean;
  listingDestination: string;
}

export default function ProductListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  
  const [filters, setFilters] = useState<FilterOptions>({
    productNameFrom: '',
    productNameTo: '',
    statusFilter: '',
    registrationTypeFilter: '',
    sortBy: 'registration_no',
    exportToSpreadsheet: false,
    listingDestination: 'screen'
  });

  useEffect(() => {
    // Simulate loading products data
    const loadProducts = async () => {
      setLoading(true);
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data - in real app, this would come from API
        const mockProducts: Product[] = [
          {
            id: '1',
            registrationNo: 'PCPB/REG/2024/001',
            productName: 'Super Pest Control Pro',
            commonName: 'Pest Control Spray',
            manufacturer: 'Bayer East Africa Ltd',
            registrationStatus: 'Active',
            registrationType: 'Full Registration',
            registrationDate: '2024-01-15',
            expiryDate: '2027-01-15',
            productClassification: 'Insecticide'
          },
          {
            id: '2',
            registrationNo: 'PCPB/REG/2024/002',
            productName: 'AgriShield Herbicide',
            commonName: 'Weed Killer',
            manufacturer: 'Syngenta Kenya Ltd',
            registrationStatus: 'Active',
            registrationType: 'Full Registration',
            registrationDate: '2024-02-10',
            expiryDate: '2027-02-10',
            productClassification: 'Herbicide'
          },
          {
            id: '3',
            registrationNo: 'PCPB/REG/2024/003',
            productName: 'FungiGuard Plus',
            commonName: 'Fungal Treatment',
            manufacturer: 'Amiran Kenya Ltd',
            registrationStatus: 'Provisional',
            registrationType: 'Provisional Registration',
            registrationDate: '2024-03-05',
            expiryDate: '2025-03-05',
            productClassification: 'Fungicide'
          },
          {
            id: '4',
            registrationNo: 'PCPB/REG/2024/004',
            productName: 'CropProtect Advance',
            commonName: 'Multi-Purpose Pesticide',
            manufacturer: 'Osho Chemical Ltd',
            registrationStatus: 'Active',
            registrationType: 'Full Registration',
            registrationDate: '2024-01-20',
            expiryDate: '2027-01-20',
            productClassification: 'Pesticide'
          },
          {
            id: '5',
            registrationNo: 'PCPB/REG/2023/089',
            productName: 'BioSafe Organic',
            commonName: 'Organic Pest Control',
            manufacturer: 'Greenlife Crop Protection',
            registrationStatus: 'Expired',
            registrationType: 'Full Registration',
            registrationDate: '2023-12-01',
            expiryDate: '2024-12-01',
            productClassification: 'Insecticide'
          },
          {
            id: '6',
            registrationNo: 'PCPB/REG/2024/005',
            productName: 'QuickKill Emergency',
            commonName: 'Emergency Pesticide',
            manufacturer: 'Twiga Chemical Industries',
            registrationStatus: 'Active',
            registrationType: 'Emergency Registration',
            registrationDate: '2024-04-01',
            expiryDate: '2024-10-01',
            productClassification: 'Insecticide'
          }
        ];
        
        setProducts(mockProducts);
        setFilteredProducts(mockProducts);
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  const handleFilterChange = (field: keyof FilterOptions, value: string | boolean) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const applyFilters = () => {
    let filtered = [...products];

    // Filter by product name range
    if (filters.productNameFrom) {
      filtered = filtered.filter(product => 
        product.productName.toLowerCase() >= filters.productNameFrom.toLowerCase()
      );
    }

    if (filters.productNameTo) {
      filtered = filtered.filter(product => 
        product.productName.toLowerCase() <= filters.productNameTo.toLowerCase()
      );
    }

    // Filter by status
    if (filters.statusFilter) {
      filtered = filtered.filter(product => 
        product.registrationStatus.toLowerCase() === filters.statusFilter.toLowerCase()
      );
    }

    // Filter by registration type
    if (filters.registrationTypeFilter) {
      filtered = filtered.filter(product => 
        product.registrationType.toLowerCase() === filters.registrationTypeFilter.toLowerCase()
      );
    }

    // Sort products
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'registration_no':
          return a.registrationNo.localeCompare(b.registrationNo);
        case 'product_name':
          return a.productName.localeCompare(b.productName);
        case 'registration_date':
          return new Date(a.registrationDate).getTime() - new Date(b.registrationDate).getTime();
        case 'expiry_date':
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  };

  const handleRunReport = async () => {
    setGenerating(true);
    try {
      // Apply filters first
      applyFilters();

      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (filters.listingDestination === 'screen') {
        Notification.success(
          'Report Generated!',
          `Found ${filteredProducts.length} products matching your criteria.`
        );
      } else if (filters.listingDestination === 'printer') {
        // Simulate printing
        Notification.success(
          'Printing Started!',
          'The product list has been sent to the printer.'
        );
        window.print();
      } else if (filters.listingDestination === 'file') {
        // Simulate file export
        const dataStr = filteredProducts.map(product => 
          `${product.registrationNo}\t${product.productName}\t${product.manufacturer}\t${product.registrationStatus}\t${product.registrationType}`
        ).join('\n');
        
        const dataBlob = new Blob([`Registration No\tProduct Name\tManufacturer\tStatus\tType\n${dataStr}`], {type: 'text/plain'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'PRODLIST.TXT';
        link.click();
        URL.revokeObjectURL(url);

        Notification.success(
          'File Downloaded!',
          'PRODLIST.TXT has been downloaded to your computer.'
        );
      }

      if (filters.exportToSpreadsheet) {
        // Simulate spreadsheet export
        setTimeout(() => {
          const csvContent = [
            'Registration No,Product Name,Common Name,Manufacturer,Status,Type,Registration Date,Expiry Date,Classification',
            ...filteredProducts.map(product => 
              `${product.registrationNo},${product.productName},${product.commonName},${product.manufacturer},${product.registrationStatus},${product.registrationType},${product.registrationDate},${product.expiryDate},${product.productClassification}`
            )
          ].join('\n');
          
          const csvBlob = new Blob([csvContent], {type: 'text/csv'});
          const csvUrl = URL.createObjectURL(csvBlob);
          const csvLink = document.createElement('a');
          csvLink.href = csvUrl;
          csvLink.download = 'PRODLIST.csv';
          csvLink.click();
          URL.revokeObjectURL(csvUrl);

          Notification.success(
            'Spreadsheet Exported!',
            'PRODLIST.csv has been downloaded to your computer.'
          );
        }, 500);
      }

    } catch (error) {
      console.error('Error generating report:', error);
      Notification.error(
        'Report Generation Failed',
        'Failed to generate the product list report. Please try again.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      'Active': 'bg-green-100 text-green-800',
      'Provisional': 'bg-yellow-100 text-yellow-800',
      'Expired': 'bg-red-100 text-red-800',
      'Suspended': 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status as keyof typeof statusClasses] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    const typeClasses = {
      'Full Registration': 'bg-blue-100 text-blue-800',
      'Provisional Registration': 'bg-orange-100 text-orange-800',
      'Emergency Registration': 'bg-purple-100 text-purple-800'
    };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeClasses[type as keyof typeof typeClasses] || 'bg-gray-100 text-gray-800'}`}>
        {type}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
            <i className="fas fa-list text-white"></i>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pest Control Products Board</h1>
            <p className="text-blue-700 font-medium">Registered Products Details</p>
            <p className="text-green-600 font-semibold">Registered Products List</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Link href="/dashboard/products" className="hover:text-pcpb-green">Products</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <span className="text-pcpb-green font-medium">Product List</span>
      </div>

      {/* Filters Card */}
      <Card className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Filters */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Options</h3>
            
            {/* Product Name Range */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <Select
                  value={filters.productNameFrom}
                  onChange={(e) => handleFilterChange('productNameFrom', e.target.value)}
                  options={[
                    { value: '', label: 'Select Product Name' },
                    { value: 'A', label: 'A - Products starting with A' },
                    { value: 'B', label: 'B - Products starting with B' },
                    { value: 'C', label: 'C - Products starting with C' },
                    { value: 'S', label: 'S - Products starting with S' }
                  ]}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
                <Select
                  value={filters.productNameTo}
                  onChange={(e) => handleFilterChange('productNameTo', e.target.value)}
                  options={[
                    { value: '', label: 'Select Product Name' },
                    { value: 'M', label: 'M - Products up to M' },
                    { value: 'S', label: 'S - Products up to S' },
                    { value: 'Z', label: 'Z - Products up to Z' }
                  ]}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <Select
                value={filters.productNameFrom}
                onChange={(e) => handleFilterChange('productNameFrom', e.target.value)}
                options={[
                  { value: '', label: 'All Products' },
                  ...products.map(product => ({
                    value: product.productName,
                    label: product.productName
                  }))
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">List only Products with status</label>
              <Select
                value={filters.statusFilter}
                onChange={(e) => handleFilterChange('statusFilter', e.target.value)}
                options={[
                  { value: '', label: 'All Statuses' },
                  { value: 'active', label: 'Active' },
                  { value: 'provisional', label: 'Provisional' },
                  { value: 'expired', label: 'Expired' },
                  { value: 'suspended', label: 'Suspended' }
                ]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">List Only Registration Type</label>
              <Select
                value={filters.registrationTypeFilter}
                onChange={(e) => handleFilterChange('registrationTypeFilter', e.target.value)}
                options={[
                  { value: '', label: 'All Registration Types' },
                  { value: 'full registration', label: 'Full Registration' },
                  { value: 'provisional registration', label: 'Provisional Registration' },
                  { value: 'emergency registration', label: 'Emergency Registration' }
                ]}
              />
            </div>
          </div>

          {/* Right Column - Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Display Options</h3>
            
            {/* Sort Options */}
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  id="sort_reg_no"
                  name="sortBy"
                  value="registration_no"
                  checked={filters.sortBy === 'registration_no'}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="mr-2"
                />
                <label htmlFor="sort_reg_no" className="text-sm text-gray-700">List in Registration No. Order</label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="radio"
                  id="sort_name"
                  name="sortBy"
                  value="product_name"
                  checked={filters.sortBy === 'product_name'}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="mr-2"
                />
                <label htmlFor="sort_name" className="text-sm text-gray-700">List in Order of Product Name</label>
              </div>
            </div>

            {/* Export Option */}
            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="export_spreadsheet"
                  checked={filters.exportToSpreadsheet}
                  onChange={(e) => handleFilterChange('exportToSpreadsheet', e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="export_spreadsheet" className="text-sm text-gray-700">Export to Spreadsheet (PRODLIST)</label>
              </div>
            </div>

            {/* Listing Destination */}
            <div className="pt-4 border-t border-gray-200">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Select Listing Destination</h4>
              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="dest_screen"
                    name="listingDestination"
                    value="screen"
                    checked={filters.listingDestination === 'screen'}
                    onChange={(e) => handleFilterChange('listingDestination', e.target.value)}
                    className="mr-2"
                  />
                  <label htmlFor="dest_screen" className="text-sm text-gray-700">Screen</label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="dest_printer"
                    name="listingDestination"
                    value="printer"
                    checked={filters.listingDestination === 'printer'}
                    onChange={(e) => handleFilterChange('listingDestination', e.target.value)}
                    className="mr-2"
                  />
                  <label htmlFor="dest_printer" className="text-sm text-gray-700">Printer</label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="dest_file"
                    name="listingDestination"
                    value="file"
                    checked={filters.listingDestination === 'file'}
                    onChange={(e) => handleFilterChange('listingDestination', e.target.value)}
                    className="mr-2"
                  />
                  <label htmlFor="dest_file" className="text-sm text-gray-700">File (PRODLIST.TXT)</label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <div className="flex gap-3">
            <Button
              onClick={handleRunReport}
              loading={generating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <i className="fas fa-play mr-2"></i>
              Run Report
            </Button>
          </div>

          <Link href="/dashboard/products">
            <Button
              variant="outline"
              className="border-gray-500 text-gray-600 hover:bg-gray-50"
            >
              <i className="fas fa-times mr-2"></i>
              Exit
            </Button>
          </Link>
        </div>
      </Card>

      {/* Results Card */}
      {filters.listingDestination === 'screen' && !loading && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">
              Product List Results ({filteredProducts.length} products)
            </h3>
            <Button
              onClick={applyFilters}
              variant="outline"
              className="border-blue-500 text-blue-600 hover:bg-blue-50"
            >
              <i className="fas fa-filter mr-2"></i>
              Apply Filters
            </Button>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-search text-gray-400 text-xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Products Found</h3>
              <p className="text-gray-600">Try adjusting your filter criteria to see more results.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration No.</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manufacturer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expiry Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {product.registrationNo}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{product.productName}</div>
                          <div className="text-sm text-gray-500">{product.commonName}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.manufacturer}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(product.registrationStatus)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getTypeBadge(product.registrationType)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(product.expiryDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <Link href={`/dashboard/products/details/view`}>
                            <Button variant="outline" size="sm">
                              <i className="fas fa-eye mr-1"></i>
                              View
                            </Button>
                          </Link>
                          <Link href={`/dashboard/products/details/amend`}>
                            <Button variant="outline" size="sm">
                              <i className="fas fa-edit mr-1"></i>
                              Edit
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {loading && (
        <Card className="p-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading products...</p>
          </div>
        </Card>
      )}
    </div>
  );
} 