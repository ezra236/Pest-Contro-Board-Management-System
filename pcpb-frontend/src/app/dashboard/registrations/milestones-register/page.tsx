'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, StatsCard } from '@/components/ui/Card';
import { Table, TableColumn } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';

interface MilestoneRecord {
  id: string;
  productName: string;
  applicationRefNo: string;
  dossierRefNo: string;
  activeIngredient: string;
  isSelected: boolean;
}

export default function MilestonesRegisterPage() {
  const [loading, setLoading] = useState(false);
  const [searchRef, setSearchRef] = useState('');
  const [productName, setProductName] = useState('');
  
  const [records, setRecords] = useState<MilestoneRecord[]>([
    {
      id: '1',
      productName: 'FOERTA 200 SC Suspension Concrete',
      applicationRefNo: '0.00',
      dossierRefNo: '',
      activeIngredient: 'Fenazaquin',
      isSelected: false
    },
    {
      id: '2', 
      productName: 'CHLORPYRIFOS TECHNIC',
      applicationRefNo: '107.00 38-5',
      dossierRefNo: '',
      activeIngredient: 'Chlorpyrifos',
      isSelected: false
    },
    {
      id: '3',
      productName: 'DOMAIN Emulsiable Concrate', 
      applicationRefNo: '108.00 41-4(5)',
      dossierRefNo: '',
      activeIngredient: 'Fenazaquin',
      isSelected: false
    },
    {
      id: '4',
      productName: 'CONSIST MAX WG 75 + Wettable Granule',
      applicationRefNo: '109.00 Parallel File',
      dossierRefNo: '',
      activeIngredient: 'Tebuconazole',
      isSelected: false
    },
    {
      id: '5',
      productName: 'BADGE 225/225 EC',
      applicationRefNo: '205.00 30-2(3)',
      dossierRefNo: '',
      activeIngredient: '',
      isSelected: false
    },
    {
      id: '6',
      productName: 'LAMBDA STAR 2.5 EC',
      applicationRefNo: '207.00 38-5(1)',
      dossierRefNo: '',
      activeIngredient: 'Lambdacyhalothrin',
      isSelected: false
    },
    {
      id: '7',
      productName: 'EUPIRIMATE 25 EC',
      applicationRefNo: '208.00 41-2(7)',
      dossierRefNo: '',
      activeIngredient: 'Bupirimate',
      isSelected: false
    },
    {
      id: '8',
      productName: 'MILESTONE 250 SC',
      applicationRefNo: '209.00 BF2-V3',
      dossierRefNo: '',
      activeIngredient: 'Azoxystrobin',
      isSelected: false
    },
    {
      id: '9',
      productName: 'KARMEX 80 DF',
      applicationRefNo: '301.00 38-3(1)',
      dossierRefNo: '',
      activeIngredient: 'Diuron',
      isSelected: false
    },
    {
      id: '10',
      productName: 'DUCASSE Emulsion oil',
      applicationRefNo: '307.00 38-1',
      dossierRefNo: '',
      activeIngredient: 'Tebuconazole',
      isSelected: false
    }
  ]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      // Simulate search
      await new Promise(resolve => setTimeout(resolve, 1000));
      Notification.success('Search Complete', 'Milestone records loaded successfully.');
    } catch {
      Notification.error('Search Failed', 'Unable to load milestone records.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRecord = (id: string) => {
    setRecords(prev => prev.map(record => 
      record.id === id 
        ? { ...record, isSelected: !record.isSelected }
        : record
    ));
  };

  const handleMilestoneRegister = () => {
    const selectedRecords = records.filter(record => record.isSelected);
    if (selectedRecords.length === 0) {
      Notification.warning('No Selection', 'Please select at least one record to proceed.');
      return;
    }
    
    // Navigate to milestone register details page with first selected product
    const firstProduct = selectedRecords[0];
    const productParam = encodeURIComponent(firstProduct.productName);
    window.location.href = `/dashboard/registrations/milestones-register/details?product=${productParam}`;
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations';
  };

  // Table columns configuration
  const columns: TableColumn<MilestoneRecord>[] = [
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
      width: '150px'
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

  const selectedCount = records.filter(record => record.isSelected).length;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-6 text-white">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              onClick={() => window.history.back()}
              className="flex items-center gap-2 bg-white text-gray-800 border-gray-300 hover:bg-gray-100"
            >
              <i className="fas fa-arrow-left"></i>
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">PESTS CONTROL PRODUCTS MANAGEMENT SYSTEM (PCPBMS)</h1>
              <div className="mt-2">
                <h2 className="text-xl text-blue-600 font-semibold">Pest Control Products Board</h2>
                <h3 className="text-lg text-green-600 font-medium">Product Registration Process</h3>
                <h4 className="text-lg text-gray-600 font-semibold">Product Registration Milestone Register management</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">Please: Give codes to locate</label>
              <div className="flex items-center gap-3">
                <Input
                  value={searchRef}
                  onChange={(e) => setSearchRef(e.target.value)}
                  placeholder="0"
                  className="w-32 text-gray-900 text-center placeholder-gray-300 border-gray-300"
                />
                <Input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Product Name"
                  className="w-64 bg-white min-h-[40px]"
                />
                <Button
                  onClick={handleSearch}
                  loading={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-6"
                >
                  {loading ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StatsCard
            title="Total Records"
            value={records.length}
            icon="fas fa-list"
            color="blue"
          />
          <StatsCard
            title="Selected Records"
            value={selectedCount}
            icon="fas fa-check-square"
            color="green"
          />
        </div>

        {/* Data Table */}
        <Table
          title="Milestone Records"
          description="Product Registration Milestone Register management"
          data={records}
          columns={columns}
          paginated={true}
          pageSize={7}
          searchable={false}
          loading={loading}
          emptyMessage="No milestone records found. Try adjusting your search criteria."
        />

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4">
          <Button
            onClick={handleMilestoneRegister}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8"
          >
            Milestone Register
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