'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, StatsCard } from '@/components/ui/Card';
import { Table, TableColumn } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';

interface TriedProduct {
  id: string;
  productName: string;
  applicationRefNo: string;
  dossierRefNo: string;
  activeIngredient: string;
  isSelected: boolean;
}

export default function TriedProductsPage() {
  const [loading, setLoading] = useState(false);
  const [searchRef, setSearchRef] = useState('0');
  
  const [products, setProducts] = useState<TriedProduct[]>([
    {
      id: '1',
      productName: 'CLODEX 100EC',
      applicationRefNo: '909.00 BFA1-4',
      dossierRefNo: '',
      activeIngredient: 'Clodinafop-Propargy',
      isSelected: false
    },
    {
      id: '2',
      productName: 'RUSTOP 250 SC',
      applicationRefNo: '1007.00 38-1(7)',
      dossierRefNo: '',
      activeIngredient: 'Azoxystrobin',
      isSelected: false
    },
    {
      id: '3',
      productName: 'BULLET TECHNICAL',
      applicationRefNo: '1008.00 41-2(13)',
      dossierRefNo: '',
      activeIngredient: 'Chlorpyrifos',
      isSelected: false
    },
    {
      id: '4',
      productName: 'FINISH SC540',
      applicationRefNo: '1009.00 BFA3',
      dossierRefNo: '',
      activeIngredient: 'Ethephon',
      isSelected: false
    },
    {
      id: '5',
      productName: 'STARMET DF',
      applicationRefNo: '1107.00 38-2(1)',
      dossierRefNo: '',
      activeIngredient: 'Metribuzin',
      isSelected: false
    },
    {
      id: '6',
      productName: 'CANON TECHNICAL',
      applicationRefNo: '1108.00 41-2(14)',
      dossierRefNo: '',
      activeIngredient: 'Permethrin',
      isSelected: false
    },
    {
      id: '7',
      productName: 'MOBRID 10EC',
      applicationRefNo: '1109.00 Parallel File (3)',
      dossierRefNo: '',
      activeIngredient: 'Alphacypermethrin',
      isSelected: false
    },
    {
      id: '8',
      productName: 'ELCAZIM 50% SC',
      applicationRefNo: '1207.00 38-1(8)',
      dossierRefNo: '',
      activeIngredient: 'Carbendazim',
      isSelected: false
    },
    {
      id: '9',
      productName: 'RIZOBEX 72% WP',
      applicationRefNo: '1208.00 42-1(2)',
      dossierRefNo: '',
      activeIngredient: 'Mancozeb',
      isSelected: false
    },
    {
      id: '10',
      productName: 'DEFT WG METOSURON',
      applicationRefNo: '1209.00 BFA2',
      dossierRefNo: '',
      activeIngredient: 'Methyl',
      isSelected: false
    }
  ]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      // Simulate search
      await new Promise(resolve => setTimeout(resolve, 1000));
      Notification.success('Search Complete', 'Tried products loaded successfully.');
    } catch {
      Notification.error('Search Failed', 'Unable to load tried products.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRecord = (id: string) => {
    setProducts(prev => prev.map(product => 
      product.id === id 
        ? { ...product, isSelected: !product.isSelected }
        : product
    ));
  };

  const handleRegisterProduct = () => {
    const selectedProducts = products.filter(product => product.isSelected);
    if (selectedProducts.length === 0) {
      Notification.warning('No Selection', 'Please select at least one product to register.');
      return;
    }
    
    // Navigate to product registration page
    Notification.success('Opening Registration', `Processing registration for ${selectedProducts.length} product(s).`);
    // TODO: Navigate to product registration page
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations';
  };

  // Table columns configuration
  const columns: TableColumn<TriedProduct>[] = [
    {
      key: 'select',
      title: '',
      render: (_, record) => (
        <input
          type="checkbox"
          checked={record.isSelected}
          onChange={() => handleSelectRecord(record.id)}
          className="text-blue-600"
        />
      ),
      width: '50px'
    },
    {
      key: 'productName',
      title: 'Product Name',
      sortable: true,
      render: (value, record) => (
        <div 
          className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      )
    },
    {
      key: 'applicationRefNo',
      title: 'Application Ref. No.',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 text-center cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      ),
      width: '180px'
    },
    {
      key: 'dossierRefNo',
      title: 'Dossier Ref No.',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 text-center cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value || '-'}
        </div>
      ),
      width: '150px'
    },
    {
      key: 'activeIngredient',
      title: 'Active Ingredient',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      )
    }
  ];

  const selectedCount = products.filter(product => product.isSelected).length;

  return (
    <div 
      className="min-h-screen p-6"
      style={{
        background: 'linear-gradient(to bottom, #87CEEB, #4682B4, #1E90FF)',
      }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 text-white">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              onClick={() => window.history.back()}
              className="flex items-center gap-2 bg-white text-gray-800 border-white hover:bg-gray-100"
            >
              <i className="fas fa-arrow-left"></i>
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">PESTS CONTROL PRODUCTS MANAGEMENT SYSTEM (PCPBMS)</h1>
              <div className="mt-2">
                <h2 className="text-xl text-blue-200 font-semibold">Pest Control Products Board</h2>
                <h3 className="text-lg text-green-300 font-medium">Product Registration Process</h3>
                <h4 className="text-lg text-green-300 font-semibold">Registration of Tried Product</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card className="mb-6 bg-white/95">
          <div className="p-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">Please: Give codes to locate</label>
                <div className="flex items-center gap-2">
                  <Input
                    value={searchRef}
                    onChange={(e) => setSearchRef(e.target.value)}
                    placeholder="0"
                    className="w-32 bg-blue-600 text-white text-center placeholder-blue-200 border-blue-500"
                  />
                  <Button
                    onClick={handleSearch}
                    loading={loading}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <StatsCard
            title="Total Tried Products"
            value={products.length}
            icon="fas fa-flask"
            color="blue"
          />
          <StatsCard
            title="Selected for Registration"
            value={selectedCount}
            icon="fas fa-check-square"
            color="green"
          />
        </div>

        {/* Data Table */}
        <Table
          title="Tried Products"
          description="Products that have completed trials and are ready for registration"
          data={products}
          columns={columns}
          paginated={true}
          pageSize={10}
          searchable={false}
          loading={loading}
          emptyMessage="No tried products found. Use the search function to load product data."
        />

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4 mt-6">
          <Button
            onClick={handleRegisterProduct}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8"
          >
            Register Product
          </Button>
          
          <Button
            onClick={handleExit}
            className="bg-green-600 hover:bg-green-700 text-white px-8"
          >
            Exit
          </Button>
        </div>
      </div>
    </div>
  );
} 