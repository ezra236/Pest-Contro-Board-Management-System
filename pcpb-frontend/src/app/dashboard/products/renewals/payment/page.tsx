'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input, Select, TextArea } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface RenewalPaymentForm {
  productRegNo: string;
  productName: string;
  licenceNumber: string;
  newLicenceNo: string;
  dateOfRenewal: string;
  duration: string;
  expiresOn: string;
  receiptNo: string;
  dated: string;
  renewalFees: string;
  modeOfPayment: string;
  paymentDetails: string;
  conditions: string;
  printCertificate: boolean;
}

export default function RenewalPaymentPage() {
  const searchParams = useSearchParams();
  const registrationNo = searchParams.get('registrationNo');
  const licenceNo = searchParams.get('licenceNo');

  const [formData, setFormData] = useState<RenewalPaymentForm>({
    productRegNo: registrationNo || '',
    productName: '',
    licenceNumber: licenceNo || '',
    newLicenceNo: '',
    dateOfRenewal: '',
    duration: '0',
    expiresOn: '',
    receiptNo: '',
    dated: '27/06/2025',
    renewalFees: '0',
    modeOfPayment: 'cash',
    paymentDetails: '',
    conditions: '',
    printCertificate: false
  });

  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<Partial<RenewalPaymentForm>>({});

  // Sample product options
  const productRegOptions = [
    { value: '', label: 'Select Product Registration No.' },
    { value: 'PCPB(CR)0074', label: 'PCPB(CR)0074' },
    { value: 'PCPB(CR)0744', label: 'PCPB(CR)0744' },
    { value: 'PCPB(CR)1219', label: 'PCPB(CR)1219' },
    { value: 'PCPB(CR)1603', label: 'PCPB(CR)1603' }
  ];

  const productNameOptions = [
    { value: '', label: 'Select Product Name' },
    { value: 'Product 1', label: 'Product 1' },
    { value: 'Product 2', label: 'Product 2' },
    { value: 'Product 3', label: 'Product 3' }
  ];

  const licenceNumberOptions = [
    { value: '', label: 'Select Licence Number' },
    { value: 'PCPB(CR)0074', label: 'PCPB(CR)0074' },
    { value: 'PCPB(CR)0744', label: 'PCPB(CR)0744' },
    { value: 'PCPB(CR)1219', label: 'PCPB(CR)1219' }
  ];

  const paymentModeOptions = [
    { value: 'cash', label: 'Cash' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'money_order', label: 'Money Order' },
    { value: 'other', label: 'Other' }
  ];

  const handleInputChange = (field: keyof RenewalPaymentForm, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<RenewalPaymentForm> = {};

    if (!formData.productRegNo) {
      newErrors.productRegNo = 'Product Registration Number is required';
    }
    if (!formData.productName) {
      newErrors.productName = 'Product Name is required';
    }
    if (!formData.licenceNumber) {
      newErrors.licenceNumber = 'Licence Number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      Notification.error('Validation Error', 'Please fill in all required fields.');
      return;
    }

    setProcessing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Notification.success(
        'Renewal Payment Processed',
        `Payment for ${formData.productRegNo} has been successfully processed.`
      );
      
      if (formData.printCertificate) {
        setTimeout(() => {
          Notification.info('Certificate Ready', 'Licence certificate is ready for printing.');
        }, 1000);
      }
    } catch {
      Notification.error('Processing Failed', 'There was an error processing the renewal payment.');
    } finally {
      setProcessing(false);
    }
  };

  const handleRenewRegistration = () => {
    if (!validateForm()) {
      Notification.error('Validation Error', 'Please fill in all required fields.');
      return;
    }
    
    Notification.success('Renewal Initiated', `Renewal process started for ${formData.productRegNo}`);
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
              </div>
            </div>
            <div className="text-right">
              <p className="text-gray-600">(Dates in DD/MM/CCYY)</p>
            </div>
          </div>
        </div>

        {/* Selection Section */}
        <Card className="mb-6">
          <div className="mb-6">
            <p className="text-pink-600 font-medium mb-4">Select Product Name, Registration No. or Last issued Licence No.</p>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Registration No.</label>
                  <Select
                    value={formData.productRegNo}
                    onChange={(e) => handleInputChange('productRegNo', e.target.value)}
                    options={productRegOptions}
                    error={errors.productRegNo}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
                  <Select
                    value={formData.productName}
                    onChange={(e) => handleInputChange('productName', e.target.value)}
                    options={productNameOptions}
                    error={errors.productName}
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Licence Number</label>
                  <Select
                    value={formData.licenceNumber}
                    onChange={(e) => handleInputChange('licenceNumber', e.target.value)}
                    options={licenceNumberOptions}
                    error={errors.licenceNumber}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Date and Duration Section */}
            <div className="grid grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Licence No.</label>
                <Input
                  value={formData.newLicenceNo}
                  onChange={(e) => handleInputChange('newLicenceNo', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Renewal</label>
                <Input
                  value={formData.dateOfRenewal}
                  onChange={(e) => handleInputChange('dateOfRenewal', e.target.value)}
                  placeholder="/ /"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration <span className="text-green-600">(Days)</span></label>
                <Input
                  value={formData.duration}
                  onChange={(e) => handleInputChange('duration', e.target.value)}
                  type="number"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expires on</label>
                <Input
                  value={formData.expiresOn}
                  onChange={(e) => handleInputChange('expiresOn', e.target.value)}
                  placeholder="/ /"
                />
              </div>
            </div>

            {/* Receipt and Payment Section */}
            <div className="grid grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Receipt No.</label>
                <Input
                  value={formData.receiptNo}
                  onChange={(e) => handleInputChange('receiptNo', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Dated</label>
                <Input
                  value={formData.dated}
                  onChange={(e) => handleInputChange('dated', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Renewal Fees</label>
                <Input
                  value={formData.renewalFees}
                  onChange={(e) => handleInputChange('renewalFees', e.target.value)}
                  type="number"
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="printCertificate"
                  checked={formData.printCertificate}
                  onChange={(e) => handleInputChange('printCertificate', e.target.checked)}
                  className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300 rounded mr-2"
                />
                <label htmlFor="printCertificate" className="text-sm font-medium text-gray-700">
                  Print Licence Certificate
                </label>
              </div>
            </div>

            {/* Mode of Payment */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">Mode of Payment</label>
                <div className="flex gap-6">
                  {paymentModeOptions.map((option) => (
                    <div key={option.value} className="flex items-center">
                      <input
                        type="radio"
                        id={option.value}
                        name="modeOfPayment"
                        value={option.value}
                        checked={formData.modeOfPayment === option.value}
                        onChange={(e) => handleInputChange('modeOfPayment', e.target.value)}
                        className="h-4 w-4 text-pcpb-green focus:ring-pcpb-green border-gray-300"
                      />
                      <label htmlFor={option.value} className="ml-2 text-sm text-gray-700">
                        {option.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Details</label>
              <TextArea
                value={formData.paymentDetails}
                onChange={(e) => handleInputChange('paymentDetails', e.target.value)}
                rows={3}
                className="w-full"
              />
            </div>

            {/* Conditions Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conditions under which pest control product is registered
              </label>
              <TextArea
                value={formData.conditions}
                onChange={(e) => handleInputChange('conditions', e.target.value)}
                rows={4}
                className="w-full"
              />
              <p className="text-green-600 text-sm mt-2">
                Optionally give the Received form details to appear on the receipt here
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4 pt-6">
              <Button
                type="button"
                onClick={handleRenewRegistration}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-2"
                disabled={processing}
              >
                Renew Registration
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
          </form>
        </Card>
      </div>
    </div>
  );
} 