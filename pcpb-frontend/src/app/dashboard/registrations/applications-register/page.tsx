'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';

interface ProductApplication {
  id: string;
  productName: string;
  applicationRefNo: string;
  dossierRefNo: string;
  activeIngredient: string;
}

export default function ApplicationsRegisterPage() {
  const [refNumber, setRefNumber] = useState('0');
  const [productName, setProductName] = useState('FOERTA 200 SC Suspension Concrete');
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);

  // Sample application data matching the screenshot
  const applicationData: ProductApplication[] = [
    {
      id: '1',
      productName: 'FOERTA 200 SC Suspension Concrete',
      applicationRefNo: '0.00',
      dossierRefNo: '-',
      activeIngredient: 'Fenazaquin'
    },
    {
      id: '2',
      productName: 'CHLORPYRIFOS TECHNIC',
      applicationRefNo: '107.00',
      dossierRefNo: '38-5',
      activeIngredient: 'Chlorpyrifos'
    },
    {
      id: '3',
      productName: 'DOMAIN Emulsiable Concrate',
      applicationRefNo: '108.00',
      dossierRefNo: '41-4(5)',
      activeIngredient: 'Fenazaquin'
    },
    {
      id: '4',
      productName: 'CONSIST MAX WG 75 + Wettable Granule',
      applicationRefNo: '109.00',
      dossierRefNo: 'Parallel File',
      activeIngredient: 'Tebuconazole'
    },
    {
      id: '5',
      productName: 'BADGE 225/225 EC',
      applicationRefNo: '205.00',
      dossierRefNo: '30-2(3)',
      activeIngredient: ''
    },
    {
      id: '6',
      productName: 'LAMBDA STAR 2.5 EC',
      applicationRefNo: '207.00',
      dossierRefNo: '38-5(1)',
      activeIngredient: 'Lambdacyhalothrin'
    },
    {
      id: '7',
      productName: 'EUPIRIMATE 25 EC',
      applicationRefNo: '208.00',
      dossierRefNo: '41-2(7)',
      activeIngredient: 'Bupirimate'
    },
    {
      id: '8',
      productName: 'MILESTONE 250 SC',
      applicationRefNo: '209.00',
      dossierRefNo: 'BF2-V3',
      activeIngredient: 'Azoxystrobin'
    },
    {
      id: '9',
      productName: 'KARMEX 80 DF',
      applicationRefNo: '301.00',
      dossierRefNo: '38-3(1)',
      activeIngredient: 'Diuron'
    },
    {
      id: '10',
      productName: 'DUCASSE Emulsion oil',
      applicationRefNo: '307.00',
      dossierRefNo: '38-1',
      activeIngredient: 'Tebuconazole'
    }
  ];

  const [filteredData, setFilteredData] = useState<ProductApplication[]>(applicationData);

  const handleSearch = () => {
    let filtered = applicationData;
    
    if (refNumber && refNumber !== '0') {
      filtered = filtered.filter(record =>
        record.applicationRefNo.includes(refNumber) ||
        record.dossierRefNo.toLowerCase().includes(refNumber.toLowerCase())
      );
    }
    
    if (productName.trim() !== '') {
      filtered = filtered.filter(record =>
        record.productName.toLowerCase().includes(productName.toLowerCase()) ||
        record.activeIngredient.toLowerCase().includes(productName.toLowerCase())
      );
    }
    
    setFilteredData(filtered);
  };

  const handleRowSelection = (recordId: string) => {
    setSelectedRecords(prev => 
      prev.includes(recordId) 
        ? prev.filter(id => id !== recordId)
        : [...prev, recordId]
    );
  };

  const handleAmend = async () => {
    if (selectedRecords.length === 0) {
      Notification.error('No Record Selected', 'Please select at least one application record.');
      return;
    }

    const selectedRecord = filteredData.find(record => record.id === selectedRecords[0]);
    if (selectedRecord) {
      // Navigate to amendment page with the selected record data
      window.location.href = `/dashboard/registrations/applications-register/amend?id=${selectedRecord.id}&productName=${encodeURIComponent(selectedRecord.productName)}&applicationRefNo=${encodeURIComponent(selectedRecord.applicationRefNo)}`;
    }
  };

  const handleInsert = () => {
    // Navigate to new application form
    window.location.href = '/dashboard/registrations/applications-register/new';
  };

  const handleView = (application: ProductApplication) => {
    // Navigate to view/inquiry page
    window.location.href = `/dashboard/registrations/applications-register/view?id=${application.id}&refNo=${encodeURIComponent(application.applicationRefNo)}`;
  };

  const handleDelete = async () => {
    if (selectedRecords.length === 0) {
      Notification.error('No Record Selected', 'Please select at least one application record.');
      return;
    }

    const selectedRecord = filteredData.find(record => record.id === selectedRecords[0]);
    if (selectedRecord) {
      // Navigate to deletion page with the selected record data
      window.location.href = `/dashboard/registrations/applications-register/delete?id=${selectedRecord.id}&productName=${encodeURIComponent(selectedRecord.productName)}&applicationRefNo=${encodeURIComponent(selectedRecord.applicationRefNo)}`;
    }
  };

  const handleList = () => {
    // Navigate to applications list/report page
    window.location.href = '/dashboard/registrations/applications-register/list';
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations';
  };

  const columns = [
    {
      key: 'select',
      title: '',
      width: '40px',
      render: (_value: unknown, record: ProductApplication) => (
        <input
          type="checkbox"
          checked={selectedRecords.includes(record.id)}
          onChange={() => handleRowSelection(record.id)}
          className="rounded border-gray-300 text-pcpb-green focus:ring-pcpb-green"
        />
      )
    },
    {
      key: 'productName',
      title: 'Product Name',
      sortable: true,
      width: '300px',
      render: (value: string) => (
        <span className="font-medium text-blue-600">{value}</span>
      )
    },
    {
      key: 'applicationRefNo',
      title: 'Application Ref. No.',
      sortable: true,
      width: '150px',
      render: (value: string) => (
        <span className="text-sm">{value}</span>
      )
    },
    {
      key: 'dossierRefNo',
      title: 'Dossier Ref. No.',
      sortable: true,
      width: '150px',
      render: (value: string) => (
        <span className="text-sm">{value}</span>
      )
    },
    {
      key: 'activeIngredient',
      title: 'Active Ingredient',
      sortable: true,
      width: '200px',
      render: (value: string) => (
        <span className="text-sm">{value || '-'}</span>
      )
    }
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              onClick={() => window.history.back()}
              className="flex items-center gap-2"
            >
              <i className="fas fa-arrow-left"></i>
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">PESTS CONTROL PRODUCTS MANAGEMENT SYSTEM (PCPBMS)</h1>
              <div className="mt-2">
                <h2 className="text-xl text-blue-600 font-semibold">Pest Control Products Board</h2>
                <h3 className="text-lg text-orange-600 font-medium">Product Registration Process</h3>
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card className="mb-6">
          <div className="flex flex-col lg:flex-row items-end gap-4 p-2">
            {/* Ref Number Input */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <label className="text-sm font-medium text-gray-700">Ref. Number</label>
                <span className="text-xs text-gray-500">Please: Give codes to locate</span>
              </div>
              <Input
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
                placeholder="0"
                className="w-full"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            {/* Product Name Input */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                or give product name.....
              </label>
              <Input
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="FOERTA 200 SC Suspension Concrete"
                className="w-full"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            {/* Search Button */}
            <div className="flex-shrink-0">
              <Button
                onClick={handleSearch}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 h-10"
              >
                <i className="fas fa-search mr-2"></i>
                Search
              </Button>
            </div>
          </div>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600">Total Applications</p>
                <p className="text-2xl font-bold text-blue-800">{filteredData.length}</p>
              </div>
              <i className="fas fa-file-alt text-blue-400 text-2xl"></i>
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600">Active Products</p>
                <p className="text-2xl font-bold text-green-800">
                  {filteredData.filter(record => record.activeIngredient).length}
                </p>
              </div>
              <i className="fas fa-check-circle text-green-400 text-2xl"></i>
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600">Pending Review</p>
                <p className="text-2xl font-bold text-purple-800">
                  {filteredData.filter(record => record.dossierRefNo === '-' || record.dossierRefNo === 'Parallel File').length}
                </p>
              </div>
              <i className="fas fa-clock text-purple-400 text-2xl"></i>
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600">Selected Records</p>
                <p className="text-2xl font-bold text-orange-800">{selectedRecords.length}</p>
              </div>
              <i className="fas fa-list-check text-orange-400 text-2xl"></i>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <Card className="mb-6">
          <div className="overflow-x-auto">
            <Table
              data={filteredData}
              columns={columns}
              searchable={false}
              emptyMessage="No application records found"
            />
          </div>

          {/* Selected Records Info */}
          {selectedRecords.length > 0 && (
            <div className="p-4 bg-blue-50 border-t">
              <p className="text-sm text-blue-800">
                <strong>Selected:</strong> {selectedRecords.length} record(s)
              </p>
            </div>
          )}
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            onClick={handleAmend}
            className="bg-purple-600 hover:bg-purple-700 px-6"
            disabled={selectedRecords.length === 0}
          >
            <i className="fas fa-edit mr-2"></i>
            Amend
          </Button>
          
          <Button
            onClick={handleInsert}
            className="bg-green-600 hover:bg-green-700 px-6"
          >
            <i className="fas fa-plus mr-2"></i>
            Insert
          </Button>
          
          <Button
            onClick={() => handleView(filteredData.find(record => record.id === selectedRecords[0]) as ProductApplication)}
            className="bg-blue-600 hover:bg-blue-700 px-6"
            disabled={selectedRecords.length === 0}
          >
            <i className="fas fa-eye mr-2"></i>
            View
          </Button>
          
          <Button
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 px-6"
            disabled={selectedRecords.length === 0}
          >
            <i className="fas fa-trash mr-2"></i>
            Delete
          </Button>
          
          <Button
            onClick={handleList}
            className="bg-indigo-600 hover:bg-indigo-700 px-6"
          >
            <i className="fas fa-list mr-2"></i>
            List
          </Button>
          
          <Button
            onClick={handleExit}
            variant="outline"
            className="border-gray-500 text-gray-600 hover:bg-gray-50 px-6"
          >
            <i className="fas fa-times mr-2"></i>
            Exit
          </Button>
        </div>
      </div>
    </div>
  );
} 