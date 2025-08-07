'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface RenewalInquiryData {
  productRegNo: string;
  newLicenceNo: string;
  dateOfRenewal: string;
  duration: string;
  expiresOn: string;
  receiptNo: string;
  dated: string;
  renewalFees: string;
  conditions: string;
  printCertificate: boolean;
}

export default function RenewalInquiryPage() {
  const searchParams = useSearchParams();
  const registrationNo = searchParams.get('registrationNo');
  const licenceNo = searchParams.get('licenceNo');

  // Sample data - in real app this would come from API
  const [renewalData] = useState<RenewalInquiryData>({
    productRegNo: registrationNo || 'PCPB(CR)0074',
    newLicenceNo: licenceNo || 'PCPB(CR)0074',
    dateOfRenewal: '01/10/2013',
    duration: '2190',
    expiresOn: '30/09/2019',
    receiptNo: 'A85342',
    dated: '25/09/2018',
    renewalFees: '60000.0',
    conditions: 'Fumigant for use in post-harvest commodities and/or spaces and as a pre-plant soil fumigant RESTRICTED CLASS',
    printCertificate: true
  });

  const handleReprint = () => {
    Notification.success('Reprinting Certificate', `Printing licence certificate for ${renewalData.productRegNo}...`);
    // Here you would implement actual printing logic
  };

  const handleExit = () => {
    window.history.back();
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
                <p className="text-orange-600 font-medium">INQUIRY</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-gray-600">(Dates in DD/MM/CCYY)</p>
            </div>
          </div>
        </div>

        {/* Main Content Card */}
        <Card className="mb-6">
          <div className="space-y-6">
            {/* Product Information Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Product Reg. No.</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.productRegNo}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Licence No.</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.newLicenceNo}
                </div>
              </div>
            </div>

            {/* Date and Duration Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Renewal</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.dateOfRenewal}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration <span className="text-green-600">(Days)</span></label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.duration}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expires on</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.expiresOn}
                </div>
              </div>
            </div>

            {/* Receipt and Fees Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Receipt No.</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.receiptNo}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dated</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.dated}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Renewal Fees</label>
                <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg font-medium text-gray-900">
                  {renewalData.renewalFees}
                </div>
              </div>
            </div>

            {/* Print Certificate Option */}
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="printCertificate"
                checked={renewalData.printCertificate}
                disabled
                className="h-4 w-4 text-pcpb-green border-gray-300 rounded opacity-50 cursor-not-allowed"
              />
              <label className="text-sm font-medium text-gray-700">
                Print Licence Certificate
              </label>
            </div>

            {/* Conditions Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conditions under which pest control product is registered
              </label>
              <div className="w-full px-4 py-3 bg-purple-200 border border-purple-300 rounded-lg min-h-[120px] text-gray-900">
                {renewalData.conditions}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleExit}
                className="px-8 py-2 border-gray-400"
              >
                Exit
              </Button>
              
              <Button
                type="button"
                onClick={handleReprint}
                className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-2"
              >
                Reprint
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 