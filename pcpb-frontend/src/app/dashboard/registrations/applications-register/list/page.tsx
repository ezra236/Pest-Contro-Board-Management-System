'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface ListFilters {
  referenceNoFrom: string;
  referenceNoTo: string;
  productNameFrom: string;
  productNameTo: string;
  dossierNoFrom: string;
  dossierNoTo: string;
  handlingOfficerFrom: string;
  handlingOfficerTo: string;
  registrationDateFrom: string;
  registrationDateTo: string;
  expiryDateFrom: string;
  expiryDateTo: string;
  listingOrder: string;
  destination: string;
  exportToExcel: boolean;
  filename: string;
}

export default function ApplicationsRegisterListPage() {
  const [generating, setGenerating] = useState(false);
  
  const [filters, setFilters] = useState<ListFilters>({
    referenceNoFrom: '',
    referenceNoTo: '',
    productNameFrom: '',
    productNameTo: '',
    dossierNoFrom: '',
    dossierNoTo: '',
    handlingOfficerFrom: '',
    handlingOfficerTo: '',
    registrationDateFrom: '',
    registrationDateTo: '',
    expiryDateFrom: '',
    expiryDateTo: '',
    listingOrder: 'reference',
    destination: 'screen',
    exportToExcel: false,
    filename: 'PRRGLIST.TXT'
  });

  // Sample options for dropdowns
  const officerOptions = [
    { value: '', label: 'Select Officer' },
    { value: 'officer1', label: 'Officer 1' },
    { value: 'officer2', label: 'Officer 2' },
    { value: 'officer3', label: 'Officer 3' }
  ];

  const productOptions = [
    { value: '', label: 'Select Product' },
    { value: 'FOERTA 200 SC', label: 'FOERTA 200 SC Suspension Concrete' },
    { value: 'CHLORPYRIFOS', label: 'CHLORPYRIFOS TECHNIC' },
    { value: 'DOMAIN', label: 'DOMAIN Emulsiable Concrate' }
  ];

  const handleFilterChange = (field: keyof ListFilters, value: string | boolean) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRunReport = async () => {
    setGenerating(true);
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      if (filters.destination === 'screen') {
        Notification.success('Report Generated', 'Concise list of products in registration process displayed on screen.');
      } else if (filters.destination === 'printer') {
        Notification.success('Report Printed', 'Concise list of products in registration process sent to printer.');
      } else if (filters.destination === 'file') {
        Notification.success('File Generated', `Report saved as ${filters.filename}`);
      }
      
      if (filters.exportToExcel) {
        Notification.success('Excel Export', 'Report exported to PRRGLIST.XLS');
      }
    } catch {
      Notification.error('Generation Failed', 'There was an error generating the report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations/applications-register';
  };

  return (
    <div 
      className="min-h-screen p-6"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 ">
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
                <h4 className="text-lg text-gray-600 font-semibold">Concise List of Products in Registration Process</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <Card className="mb-6 bg-white/95">
          <div className="p-6 space-y-6">
            {/* Filter Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-4">
                {/* Reference No Range */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-800">From</label>
                    <label className="text-sm font-medium text-gray-800">To</label>
                  </div>
                  <div className="grid grid-cols-3 gap-2 items-center">
                    <label className="text-sm font-medium text-gray-800">Reference No.</label>
                    <Input
                      value={filters.referenceNoFrom}
                      onChange={(e) => handleFilterChange('referenceNoFrom', e.target.value)}
                      placeholder="0"
                      className="bg-white min-h-[35px]"
                    />
                    <Input
                      value={filters.referenceNoTo}
                      onChange={(e) => handleFilterChange('referenceNoTo', e.target.value)}
                      placeholder="0"
                      className="bg-white min-h-[35px]"
                    />
                  </div>
                </div>

                {/* Product Name Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Product Name</label>
                  <Select
                    value={filters.productNameFrom}
                    onChange={(e) => handleFilterChange('productNameFrom', e.target.value)}
                    options={productOptions}
                    className="bg-white min-h-[35px]"
                  />
                  <Select
                    value={filters.productNameTo}
                    onChange={(e) => handleFilterChange('productNameTo', e.target.value)}
                    options={productOptions}
                    className="bg-white min-h-[35px]"
                  />
                </div>

                {/* Dossier Nos Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Dossier Nos</label>
                  <Input
                    value={filters.dossierNoFrom}
                    onChange={(e) => handleFilterChange('dossierNoFrom', e.target.value)}
                    placeholder="0"
                    className="bg-white min-h-[35px]"
                  />
                  <Input
                    value={filters.dossierNoTo}
                    onChange={(e) => handleFilterChange('dossierNoTo', e.target.value)}
                    placeholder="0"
                    className="bg-white min-h-[35px]"
                  />
                </div>

                {/* Handling Officers Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Handling Officers</label>
                  <Select
                    value={filters.handlingOfficerFrom}
                    onChange={(e) => handleFilterChange('handlingOfficerFrom', e.target.value)}
                    options={officerOptions}
                    className="bg-white min-h-[35px]"
                  />
                  <Select
                    value={filters.handlingOfficerTo}
                    onChange={(e) => handleFilterChange('handlingOfficerTo', e.target.value)}
                    options={officerOptions}
                    className="bg-white min-h-[35px]"
                  />
                </div>

                {/* Registration Dates Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Registration dates</label>
                  <Input
                    type="date"
                    value={filters.registrationDateFrom}
                    onChange={(e) => handleFilterChange('registrationDateFrom', e.target.value)}
                    className="bg-white min-h-[35px]"
                  />
                  <Input
                    type="date"
                    value={filters.registrationDateTo}
                    onChange={(e) => handleFilterChange('registrationDateTo', e.target.value)}
                    className="bg-white min-h-[35px]"
                  />
                </div>

                {/* Expiry Dates Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Expiry dates</label>
                  <Input
                    type="date"
                    value={filters.expiryDateFrom}
                    onChange={(e) => handleFilterChange('expiryDateFrom', e.target.value)}
                    className="bg-white min-h-[35px]"
                  />
                  <Input
                    type="date"
                    value={filters.expiryDateTo}
                    onChange={(e) => handleFilterChange('expiryDateTo', e.target.value)}
                    className="bg-white min-h-[35px]"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Listing Order */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-800 mb-2">Listing Order:</h3>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="listingOrder"
                        value="reference"
                        checked={filters.listingOrder === 'reference'}
                        onChange={(e) => handleFilterChange('listingOrder', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">List in Reference No. Order</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="listingOrder"
                        value="product"
                        checked={filters.listingOrder === 'product'}
                        onChange={(e) => handleFilterChange('listingOrder', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">List in Order of Product Name</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="listingOrder"
                        value="dossier"
                        checked={filters.listingOrder === 'dossier'}
                        onChange={(e) => handleFilterChange('listingOrder', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">List in Dossier No Order</span>
                    </label>
                  </div>
                </div>

                {/* Export to Excel */}
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={filters.exportToExcel}
                      onChange={(e) => handleFilterChange('exportToExcel', e.target.checked)}
                      className="text-blue-600"
                    />
                    <span className="text-sm text-gray-700">Export to Ms Excel (PRRGLIST.XLS)</span>
                  </label>
                </div>

                {/* Listing Destination */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-gray-800">Select Listing Destination</h3>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="destination"
                        value="screen"
                        checked={filters.destination === 'screen'}
                        onChange={(e) => handleFilterChange('destination', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">Screen</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="destination"
                        value="printer"
                        checked={filters.destination === 'printer'}
                        onChange={(e) => handleFilterChange('destination', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">Printer</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="destination"
                        value="file"
                        checked={filters.destination === 'file'}
                        onChange={(e) => handleFilterChange('destination', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">File</span>
                    </label>
                  </div>
                  
                  {filters.destination === 'file' && (
                    <div className="mt-3">
                      <label className="block text-sm text-gray-700 mb-1">(Filename=PRRGLIST.TXT)</label>
                      <Input
                        value={filters.filename}
                        onChange={(e) => handleFilterChange('filename', e.target.value)}
                        placeholder="PRRGLIST.TXT"
                        className="bg-white min-h-[35px]"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6 border-t border-gray-200">
              <Button
                onClick={handleRunReport}
                loading={generating}
                className="bg-green-600 hover:bg-green-700 text-white px-8"
              >
                {generating ? 'Generating...' : 'Run Report'}
              </Button>
              
              <Button
                onClick={handleExit}
                variant="outline"
                className="border-gray-500 text-gray-600 hover:bg-gray-50 px-8"
              >
                Exit
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 