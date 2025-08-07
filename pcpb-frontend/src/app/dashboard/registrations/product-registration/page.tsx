'use client';

import { useState } from 'react';
import { 
  Card, 
  Button, 
  Input, 
  Select, 
  TextArea,
  Checkbox,
  Notification 
} from '@/components/ui';

export default function ProductRegistrationPage() {
  const [formData, setFormData] = useState({
    applicantName: '',
    organizationName: '',
    contactEmail: '',
    contactPhone: '',
    productName: '',
    activeIngredient: '',
    concentration: '',
    formulation: '',
    category: '',
    intendedUse: '',
    applicationMethod: '',
    packagingSize: '',
    manufacturer: '',
    manufacturerCountry: '',
    efficacyData: null as File | null,
    toxicologyData: null as File | null,
    labelDesign: null as File | null,
    msds: null as File | null,
    termsAccepted: false,
    declarationSigned: false
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string | boolean | File | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = (field: string, file: File | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: file
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.termsAccepted || !formData.declarationSigned) {
      Notification.error('Validation Error', 'Please accept terms and sign declaration');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      Notification.success('Application Submitted', 'Your product registration application has been submitted successfully. Application number: APP-2024-' + Math.floor(Math.random() * 1000));
    }, 2000);
  };

  const saveDraft = () => {
    Notification.info('Draft Saved', 'Your application has been saved as draft');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Registration Application</h1>
          <p className="text-gray-600 mt-1">Submit a new pest control product for registration</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            icon="fas fa-save"
            onClick={saveDraft}
          >
            Save Draft
          </Button>
          <Button 
            variant="outline" 
            icon="fas fa-eye"
            onClick={() => Notification.info('Preview', 'Opening application preview...')}
          >
            Preview
          </Button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Applicant Information */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Applicant Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Applicant Name"
                value={formData.applicantName}
                onChange={(e) => handleInputChange('applicantName', e.target.value)}
                required
              />
              <Input
                label="Organization Name"
                value={formData.organizationName}
                onChange={(e) => handleInputChange('organizationName', e.target.value)}
                required
              />
              <Input
                label="Contact Email"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                required
              />
              <Input
                label="Contact Phone"
                value={formData.contactPhone}
                onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                required
              />
            </div>
          </div>
        </Card>

        {/* Product Information */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Product Name"
                value={formData.productName}
                onChange={(e) => handleInputChange('productName', e.target.value)}
                required
              />
              <Input
                label="Active Ingredient"
                value={formData.activeIngredient}
                onChange={(e) => handleInputChange('activeIngredient', e.target.value)}
                required
              />
              <Input
                label="Concentration"
                placeholder="e.g., 10% EC, 480g/L SL"
                value={formData.concentration}
                onChange={(e) => handleInputChange('concentration', e.target.value)}
                required
              />
              <Select
                label="Formulation Type"
                value={formData.formulation}
                onChange={(e) => handleInputChange('formulation', e.target.value)}
                required
                options={[
                  { value: '', label: 'Select Formulation' },
                  { value: 'ec', label: 'Emulsifiable Concentrate (EC)' },
                  { value: 'sl', label: 'Soluble Liquid (SL)' },
                  { value: 'wp', label: 'Wettable Powder (WP)' },
                  { value: 'sc', label: 'Suspension Concentrate (SC)' },
                  { value: 'dp', label: 'Dust Powder (DP)' },
                  { value: 'gr', label: 'Granules (GR)' }
                ]}
              />
              <Select
                label="Product Category"
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                required
                options={[
                  { value: '', label: 'Select Category' },
                  { value: 'insecticide', label: 'Insecticide' },
                  { value: 'herbicide', label: 'Herbicide' },
                  { value: 'fungicide', label: 'Fungicide' },
                  { value: 'rodenticide', label: 'Rodenticide' },
                  { value: 'acaricide', label: 'Acaricide' },
                  { value: 'nematicide', label: 'Nematicide' }
                ]}
              />
              <Input
                label="Packaging Size"
                placeholder="e.g., 1L, 500ml, 1kg"
                value={formData.packagingSize}
                onChange={(e) => handleInputChange('packagingSize', e.target.value)}
                required
              />
            </div>
            <div className="mt-4">
              <TextArea
                label="Intended Use"
                placeholder="Describe the intended use, target pests, and application instructions..."
                value={formData.intendedUse}
                onChange={(e) => handleInputChange('intendedUse', e.target.value)}
                rows={4}
                required
              />
            </div>
          </div>
        </Card>

        {/* Manufacturer Information */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Manufacturer Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Manufacturer Name"
                value={formData.manufacturer}
                onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                required
              />
              <Select
                label="Manufacturer Country"
                value={formData.manufacturerCountry}
                onChange={(e) => handleInputChange('manufacturerCountry', e.target.value)}
                required
                options={[
                  { value: '', label: 'Select Country' },
                  { value: 'kenya', label: 'Kenya' },
                  { value: 'india', label: 'India' },
                  { value: 'china', label: 'China' },
                  { value: 'germany', label: 'Germany' },
                  { value: 'usa', label: 'United States' },
                  { value: 'uk', label: 'United Kingdom' },
                  { value: 'other', label: 'Other' }
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Required Documents */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Required Documents</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Efficacy Data <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileUpload('efficacyData', e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pcpb-green file:text-white hover:file:bg-emerald-600"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Upload efficacy trial reports and data (PDF, DOC, DOCX)</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Toxicology Data <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileUpload('toxicologyData', e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pcpb-green file:text-white hover:file:bg-emerald-600"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Upload toxicological studies and risk assessment (PDF, DOC, DOCX)</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Label Design <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => handleFileUpload('labelDesign', e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pcpb-green file:text-white hover:file:bg-emerald-600"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Upload proposed product label design (PDF, JPG, PNG)</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Material Safety Data Sheet (MSDS) <span className="text-red-500">*</span>
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleFileUpload('msds', e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pcpb-green file:text-white hover:file:bg-emerald-600"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Upload Material Safety Data Sheet (PDF, DOC, DOCX)</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Terms and Declaration */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Terms and Declaration</h3>
            <div className="space-y-4">
              <Checkbox
                label="I accept the terms and conditions for product registration"
                checked={formData.termsAccepted}
                onChange={(e) => handleInputChange('termsAccepted', e.target.checked)}
                required
              />
              <Checkbox
                label="I declare that all information provided is true and accurate to the best of my knowledge"
                checked={formData.declarationSigned}
                onChange={(e) => handleInputChange('declarationSigned', e.target.checked)}
                required
              />
            </div>
          </div>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <Button 
            type="button"
            variant="outline"
            onClick={() => window.history.back()}
          >
            Cancel
          </Button>
          <Button 
            type="submit"
            loading={isSubmitting}
            disabled={!formData.termsAccepted || !formData.declarationSigned}
          >
            Submit Application
          </Button>
        </div>
      </form>
    </div>
  );
} 