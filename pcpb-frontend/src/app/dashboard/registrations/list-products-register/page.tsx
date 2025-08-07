'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface RegisterListFilters {
  referenceNoFrom: string;
  referenceNoTo: string;
  productNameFrom: string;
  productNameTo: string;
  dossierNoFrom: string;
  dossierNoTo: string;
  listingOrder: string;
  registrationStatus: string;
  exportToExcel: boolean;
  destination: string;
  filename: string;
}

export default function ListProductsRegisterPage() {
  const [generating, setGenerating] = useState(false);
  
  const [filters, setFilters] = useState<RegisterListFilters>({
    referenceNoFrom: '',
    referenceNoTo: '',
    productNameFrom: '',
    productNameTo: '',
    dossierNoFrom: '',
    dossierNoTo: '',
    listingOrder: 'reference',
    registrationStatus: 'completed',
    exportToExcel: false,
    destination: 'screen',
    filename: 'PIRRLIST.TXT'
  });

  // Sample options for dropdowns
  const productOptions = [
    { value: '', label: 'Select Product' },
    { value: 'FOERTA 200 SC', label: 'FOERTA 200 SC Suspension Concrete' },
    { value: 'CHLORPYRIFOS', label: 'CHLORPYRIFOS TECHNIC' },
    { value: 'DOMAIN', label: 'DOMAIN Emulsiable Concrate' },
    { value: 'CONSIST MAX', label: 'CONSIST MAX WG 75 + Wettable Granule' },
    { value: 'BADGE 225', label: 'BADGE 225/225 EC' }
  ];

  const handleFilterChange = (field: keyof RegisterListFilters, value: string | boolean) => {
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
        Notification.success('Report Generated', 'List of products in registration register displayed on screen.');
      } else if (filters.destination === 'printer') {
        Notification.success('Report Printed', 'List of products in registration register sent to printer.');
      } else if (filters.destination === 'file') {
        Notification.success('File Generated', `Report saved as ${filters.filename}`);
      }
      
      if (filters.exportToExcel) {
        Notification.success('Excel Export', 'Report exported to PIRRLIST.XLS');
      }
    } catch {
      Notification.error('Generation Failed', 'There was an error generating the report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations';
  };

  return (
    <div 
      className="min-h-screen p-6"
    >
      <div className="max-w-7xl mx-auto">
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
                <h4 className="text-lg text-gray-600 font-semibold">List of Products in Registration Register</h4>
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
                {/* From/To Headers */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <div></div>
                  <div className="text-center">
                    <label className="text-sm font-medium text-gray-800">From</label>
                  </div>
                  <div className="text-center">
                    <label className="text-sm font-medium text-gray-800">To</label>
                  </div>
                </div>

                {/* Reference No Range */}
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

                {/* Product Names Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Product Names</label>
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

                {/* Export to Excel */}
                <div className="pt-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={filters.exportToExcel}
                      onChange={(e) => handleFilterChange('exportToExcel', e.target.checked)}
                      className="text-blue-600"
                    />
                    <span className="text-sm text-gray-700">Export to MS Excel Spreadsheet (PIRRLIST.XLS)</span>
                  </label>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Listing Order */}
                <div className="space-y-3">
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

                {/* Registration Status Filter */}
                <div className="space-y-3">
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="registrationStatus"
                        value="completed"
                        checked={filters.registrationStatus === 'completed'}
                        onChange={(e) => handleFilterChange('registrationStatus', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">With Completed Registration only</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="registrationStatus"
                        value="incomplete"
                        checked={filters.registrationStatus === 'incomplete'}
                        onChange={(e) => handleFilterChange('registrationStatus', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">With incomplete Registration only</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="registrationStatus"
                        value="both"
                        checked={filters.registrationStatus === 'both'}
                        onChange={(e) => handleFilterChange('registrationStatus', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">Both complete & Incomplete</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Listing Destination Section */}
            <div className="border-t pt-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="text-sm font-medium text-gray-800 mb-3">Select Listing Destination</h3>
                <div className="flex items-center space-x-6">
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
                  
                  {filters.destination === 'file' && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-700">(Filename=PIRRLIST.TXT)</span>
                      <Input
                        value={filters.filename}
                        onChange={(e) => handleFilterChange('filename', e.target.value)}
                        placeholder="PIRRLIST.TXT"
                        className="bg-white min-h-[30px] w-40"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6">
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