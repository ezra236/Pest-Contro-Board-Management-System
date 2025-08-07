'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface RenewalListFilters {
  productRegNoFrom: string;
  productRegNoTo: string;
  licencesFrom: string;
  licencesTo: string;
  commencingFrom: string;
  commencingTo: string;
  expiryDatesFrom: string;
  expiryDatesTo: string;
  receiptNosFrom: string;
  receiptNosTo: string;
  paymentDatesFrom: string;
  paymentDatesTo: string;
  receiptDatesFrom: string;
  receiptDatesTo: string;
  listingSequence: string;
  listingDestination: string;
}

export default function RenewalListPage() {
  const [filters, setFilters] = useState<RenewalListFilters>({
    productRegNoFrom: '',
    productRegNoTo: '',
    licencesFrom: '',
    licencesTo: '',
    commencingFrom: '',
    commencingTo: '',
    expiryDatesFrom: '',
    expiryDatesTo: '',
    receiptNosFrom: '',
    receiptNosTo: '',
    paymentDatesFrom: '',
    paymentDatesTo: '',
    receiptDatesFrom: '',
    receiptDatesTo: '',
    listingSequence: 'registration_no',
    listingDestination: 'screen'
  });

  const [generating, setGenerating] = useState(false);

  // Sample product registration options
  const productRegOptions = [
    { value: '', label: 'Select Product Registration No.' },
    { value: 'PCPB(CR)0074', label: 'PCPB(CR)0074' },
    { value: 'PCPB(CR)0744', label: 'PCPB(CR)0744' },
    { value: 'PCPB(CR)1219', label: 'PCPB(CR)1219' },
    { value: 'PCPB(CR)1603', label: 'PCPB(CR)1603' },
    { value: 'PCPB(CR)1650', label: 'PCPB(CR)1650' },
    { value: 'PCPB(CR)1064', label: 'PCPB(CR)1064' },
    { value: 'PCPB(CR)1509', label: 'PCPB(CR)1509' }
  ];

  const listingSequenceOptions = [
    { value: 'registration_no', label: 'List in Registration No. Order' },
    { value: 'licence_no', label: 'Licence No. Order' },
    { value: 'receipt_no', label: 'Receipt No. Order' },
    { value: 'receipt_date', label: 'Receipt Date order' },
    { value: 'transaction_date', label: 'Transaction Date Order' }
  ];

  const listingDestinationOptions = [
    { value: 'screen', label: 'Screen' },
    { value: 'printer', label: 'Printer' },
    { value: 'file', label: 'File' }
  ];

  const handleFilterChange = (field: keyof RenewalListFilters, value: string) => {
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
      
      const destinationText = filters.listingDestination === 'screen' ? 'displayed on screen' :
                            filters.listingDestination === 'printer' ? 'sent to printer' :
                            'saved to file';
      
      Notification.success(
        'Report Generated',
        `Renewal list report has been ${destinationText} successfully.`
      );
      
      // If screen destination, redirect to renewals list
      if (filters.listingDestination === 'screen') {
        setTimeout(() => {
          window.location.href = '/dashboard/products/renewals';
        }, 1500);
      }
    } catch {
      Notification.error('Report Generation Failed', 'There was an error generating the renewal list report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExit = () => {
    window.location.href = '/dashboard/products/renewals';
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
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
                <h3 className="text-lg text-green-600 font-medium">PRODUCT LICENCES : RENEWAL</h3>
                <h4 className="text-base text-green-600 font-medium">Registered Products Licence Renewal List</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Main Form Card */}
        <Card className="mb-6">
          <div className="space-y-6">
            {/* Filter Section */}
            <div className="grid grid-cols-3 gap-6">
              {/* Column Headers */}
              <div></div>
              <div className="text-center">
                <h3 className="font-medium text-gray-700">From</h3>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-gray-700">To</h3>
              </div>

              {/* Product Reg No */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Product Reg No.</label>
              </div>
              <div>
                <Select
                  value={filters.productRegNoFrom}
                  onChange={(e) => handleFilterChange('productRegNoFrom', e.target.value)}
                  options={productRegOptions}
                />
              </div>
              <div>
                <Select
                  value={filters.productRegNoTo}
                  onChange={(e) => handleFilterChange('productRegNoTo', e.target.value)}
                  options={productRegOptions}
                />
              </div>

              {/* Licences */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Licences</label>
              </div>
              <div>
                <Input
                  value={filters.licencesFrom}
                  onChange={(e) => handleFilterChange('licencesFrom', e.target.value)}
                />
              </div>
              <div>
                <Input
                  value={filters.licencesTo}
                  onChange={(e) => handleFilterChange('licencesTo', e.target.value)}
                />
              </div>

              {/* Commencing */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Commencing</label>
              </div>
              <div>
                <Input
                  value={filters.commencingFrom}
                  onChange={(e) => handleFilterChange('commencingFrom', e.target.value)}
                  placeholder="/ /"
                />
              </div>
              <div>
                <Input
                  value={filters.commencingTo}
                  onChange={(e) => handleFilterChange('commencingTo', e.target.value)}
                  placeholder="/ /"
                />
              </div>

              {/* Expiry dates */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Expiry dates</label>
              </div>
              <div>
                <Input
                  value={filters.expiryDatesFrom}
                  onChange={(e) => handleFilterChange('expiryDatesFrom', e.target.value)}
                  placeholder="/ /"
                />
              </div>
              <div>
                <Input
                  value={filters.expiryDatesTo}
                  onChange={(e) => handleFilterChange('expiryDatesTo', e.target.value)}
                  placeholder="/ /"
                />
              </div>

              {/* Receipt Nos */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Receipt Nos</label>
              </div>
              <div>
                <Input
                  value={filters.receiptNosFrom}
                  onChange={(e) => handleFilterChange('receiptNosFrom', e.target.value)}
                />
              </div>
              <div>
                <Input
                  value={filters.receiptNosTo}
                  onChange={(e) => handleFilterChange('receiptNosTo', e.target.value)}
                />
              </div>

              {/* Payment dates */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Payment dates</label>
              </div>
              <div>
                <Input
                  value={filters.paymentDatesFrom}
                  onChange={(e) => handleFilterChange('paymentDatesFrom', e.target.value)}
                  placeholder="/ /"
                />
              </div>
              <div>
                <Input
                  value={filters.paymentDatesTo}
                  onChange={(e) => handleFilterChange('paymentDatesTo', e.target.value)}
                  placeholder="/ /"
                />
              </div>

              {/* Receipt dates */}
              <div className="flex items-center">
                <label className="text-sm font-medium text-gray-700">Receipt dates</label>
              </div>
              <div>
                <Input
                  value={filters.receiptDatesFrom}
                  onChange={(e) => handleFilterChange('receiptDatesFrom', e.target.value)}
                  placeholder="/ /"
                />
              </div>
              <div>
                <Input
                  value={filters.receiptDatesTo}
                  onChange={(e) => handleFilterChange('receiptDatesTo', e.target.value)}
                  placeholder="/ /"
                />
              </div>
            </div>

            {/* Listing Sequence Section */}
            <div>
              <h3 className="text-lg font-medium text-pink-600 mb-4">Listing sequence</h3>
              <div className="space-y-3">
                {listingSequenceOptions.map((option) => (
                  <div key={option.value} className="flex items-center">
                    <input
                      type="radio"
                      id={option.value}
                      name="listingSequence"
                      value={option.value}
                      checked={filters.listingSequence === option.value}
                      onChange={(e) => handleFilterChange('listingSequence', e.target.value)}
                      className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300"
                    />
                    <label htmlFor={option.value} className="ml-2 text-sm text-gray-700">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Select Listing Destination Section */}
            <div>
              <h3 className="text-lg font-medium text-red-600 mb-4">Select Listing Destination</h3>
              <div className="flex gap-8">
                {listingDestinationOptions.map((option) => (
                  <div key={option.value} className="flex items-center">
                    <input
                      type="radio"
                      id={`destination_${option.value}`}
                      name="listingDestination"
                      value={option.value}
                      checked={filters.listingDestination === option.value}
                      onChange={(e) => handleFilterChange('listingDestination', e.target.value)}
                      className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300"
                    />
                    <label htmlFor={`destination_${option.value}`} className="ml-2 text-sm text-gray-700">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6">
              <Button
                type="button"
                onClick={handleRunReport}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-2"
                disabled={generating}
              >
                {generating ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Generating...
                  </>
                ) : (
                  'Run Report'
                )}
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={handleExit}
                className="px-8 py-2 border-gray-400"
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