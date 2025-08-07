'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface MilestonesListFilters {
  referenceNoFrom: string;
  referenceNoTo: string;
  milestonesFrom: string;
  milestonesTo: string;
  milestoneStartDateFrom: string;
  milestoneStartDateTo: string;
  milestoneEndDateFrom: string;
  milestoneEndDateTo: string;
  listingOrder: string;
  exportToExcel: boolean;
  destination: string;
  filename: string;
}

export default function MilestonesListingPage() {
  const [generating, setGenerating] = useState(false);
  
  const [filters, setFilters] = useState<MilestonesListFilters>({
    referenceNoFrom: '0',
    referenceNoTo: '0',
    milestonesFrom: '',
    milestonesTo: '',
    milestoneStartDateFrom: '',
    milestoneStartDateTo: '',
    milestoneEndDateFrom: '',
    milestoneEndDateTo: '',
    listingOrder: 'milestone-code',
    exportToExcel: true,
    destination: 'screen',
    filename: 'PRMXLIST.TXT'
  });

  // Sample milestone options for dropdowns
  const milestoneOptions = [
    { value: '', label: 'Select Milestone' },
    { value: 'initial-review', label: 'Initial Review' },
    { value: 'technical-assessment', label: 'Technical Assessment' },
    { value: 'efficacy-evaluation', label: 'Efficacy Evaluation' },
    { value: 'safety-assessment', label: 'Safety Assessment' },
    { value: 'environmental-review', label: 'Environmental Review' },
    { value: 'final-approval', label: 'Final Approval' }
  ];

  const handleFilterChange = (field: keyof MilestonesListFilters, value: string | boolean) => {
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
        Notification.success('Report Generated', 'Product Registration Milestones listing displayed on screen.');
      } else if (filters.destination === 'printer') {
        Notification.success('Report Printed', 'Product Registration Milestones listing sent to printer.');
      } else if (filters.destination === 'file') {
        Notification.success('File Generated', `Report saved as ${filters.filename}`);
      }
      
      if (filters.exportToExcel) {
        Notification.success('Excel Export', 'Report exported to PRMXLIST.XLS');
      }
    } catch {
      Notification.error('Generation Failed', 'There was an error generating the report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations/milestones-register';
  };

  return (
    <div 
      className="min-h-screen p-6"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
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
                <h3 className="text-lg text-green-600 font-medium">Products Registration Process</h3>
                <h4 className="text-lg text-gray-600 font-semibold">Product Registration Milestones Listing</h4>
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

                {/* Milestones Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Milestones</label>
                  <Select
                    value={filters.milestonesFrom}
                    onChange={(e) => handleFilterChange('milestonesFrom', e.target.value)}
                    options={milestoneOptions}
                    className="bg-white min-h-[35px]"
                  />
                  <Select
                    value={filters.milestonesTo}
                    onChange={(e) => handleFilterChange('milestonesTo', e.target.value)}
                    options={milestoneOptions}
                    className="bg-white min-h-[35px]"
                  />
                </div>

                {/* Milestone Start Date Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Milestone Start Date</label>
                  <Input
                    type="date"
                    value={filters.milestoneStartDateFrom}
                    onChange={(e) => handleFilterChange('milestoneStartDateFrom', e.target.value)}
                    placeholder="/ /"
                    className="bg-white min-h-[35px]"
                  />
                  <Input
                    type="date"
                    value={filters.milestoneStartDateTo}
                    onChange={(e) => handleFilterChange('milestoneStartDateTo', e.target.value)}
                    placeholder="/ /"
                    className="bg-white min-h-[35px]"
                  />
                </div>

                {/* Milestone End Date Range */}
                <div className="grid grid-cols-3 gap-2 items-center">
                  <label className="text-sm font-medium text-gray-800">Milestone End Date</label>
                  <Input
                    type="date"
                    value={filters.milestoneEndDateFrom}
                    onChange={(e) => handleFilterChange('milestoneEndDateFrom', e.target.value)}
                    placeholder="/ /"
                    className="bg-white min-h-[35px]"
                  />
                  <Input
                    type="date"
                    value={filters.milestoneEndDateTo}
                    onChange={(e) => handleFilterChange('milestoneEndDateTo', e.target.value)}
                    placeholder="/ /"
                    className="bg-white min-h-[35px]"
                  />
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
                        value="milestone-code"
                        checked={filters.listingOrder === 'milestone-code'}
                        onChange={(e) => handleFilterChange('listingOrder', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">List in Milestone code order</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="listingOrder"
                        value="event-sequence"
                        checked={filters.listingOrder === 'event-sequence'}
                        onChange={(e) => handleFilterChange('listingOrder', e.target.value)}
                        className="text-blue-600"
                      />
                      <span className="text-sm text-gray-700">List in event sequence order</span>
                    </label>
                  </div>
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
                    <span className="text-sm text-gray-700">Export to Ms Excel Spreadsheet (PRMXLIST.XLS)</span>
                  </label>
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
                      className="text-green-600"
                    />
                    <span className="text-sm text-green-700 font-medium">Screen</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="destination"
                      value="printer"
                      checked={filters.destination === 'printer'}
                      onChange={(e) => handleFilterChange('destination', e.target.value)}
                      className="text-green-600"
                    />
                    <span className="text-sm text-green-700 font-medium">Printer</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="destination"
                      value="file"
                      checked={filters.destination === 'file'}
                      onChange={(e) => handleFilterChange('destination', e.target.value)}
                      className="text-green-600"
                    />
                    <span className="text-sm text-green-700 font-medium">File</span>
                  </label>
                  
                  {filters.destination === 'file' && (
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-700">(Filename=PRMXLIST.TXT)</span>
                      <Input
                        value={filters.filename}
                        onChange={(e) => handleFilterChange('filename', e.target.value)}
                        placeholder="PRMXLIST.TXT"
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
                className="bg-red-600 hover:bg-red-700 text-white px-8"
              >
                {generating ? 'Generating...' : 'Run Report'}
              </Button>
              
              <Button
                onClick={handleExit}
                className="bg-green-600 hover:bg-green-700 text-white px-8"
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