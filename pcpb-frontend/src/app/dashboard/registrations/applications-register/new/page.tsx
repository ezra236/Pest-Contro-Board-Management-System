'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select, TextArea } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';

interface InsertionForm {
  applicationRefNo: string;
  applicationDate: string;
  applicant: string;
  dossierLocation: string;
  fileNo: string;
  folioNo: string;
  productName: string;
  countryOfOrigin: string;
  manufacturer: string;
  registrant: string;
  agent: string;
  formulation: string;
  formulator: string;
  usesRemarks: string;
  activeIngredient: string;
  concentrationQty: string;
  actionCode: string;
  productClassification: string;
  productMRLs: string;
  preHarvestInterval: string;
  mainPest: string;
  situationOfUse: string;
  usageCategory: string;
  subCategory: string;
  officer: string;
}

export default function NewApplicationPage() {
  const [formData, setFormData] = useState<InsertionForm>({
    applicationRefNo: '/ 0',
    applicationDate: '27/06/2025',
    applicant: '',
    dossierLocation: '',
    fileNo: '',
    folioNo: '',
    productName: '',
    countryOfOrigin: '',
    manufacturer: '',
    registrant: '',
    agent: '',
    formulation: '',
    formulator: '',
    usesRemarks: '',
    activeIngredient: '',
    concentrationQty: '',
    actionCode: '',
    productClassification: '',
    productMRLs: '0',
    preHarvestInterval: '0',
    mainPest: '',
    situationOfUse: '',
    usageCategory: '',
    subCategory: '',
    officer: ''
  });

  const [saving, setSaving] = useState(false);

  // Sample options for dropdowns
  const applicantOptions = [
    { value: '', label: 'Select Applicant' },
    { value: 'applicant1', label: 'Applicant 1' },
    { value: 'applicant2', label: 'Applicant 2' },
    { value: 'applicant3', label: 'Applicant 3' }
  ];

  const countryOptions = [
    { value: '', label: 'Select Country' },
    { value: 'CHINA', label: 'CHINA' },
    { value: 'USA', label: 'USA' },
    { value: 'GERMANY', label: 'GERMANY' },
    { value: 'INDIA', label: 'INDIA' },
    { value: 'KENYA', label: 'KENYA' }
  ];

  const manufacturerOptions = [
    { value: '', label: 'Select Manufacturer' },
    { value: 'HANGZHOU D LTD. CHIN', label: 'HANGZHOU D LTD. CHIN' },
    { value: 'manufacturer2', label: 'Manufacturer 2' },
    { value: 'manufacturer3', label: 'Manufacturer 3' }
  ];

  const registrantOptions = [
    { value: '', label: 'Select Registrant' },
    { value: 'registrant1', label: 'Registrant 1' },
    { value: 'registrant2', label: 'Registrant 2' }
  ];

  const agentOptions = [
    { value: '', label: 'Select Agent' },
    { value: 'agent1', label: 'Agent 1' },
    { value: 'agent2', label: 'Agent 2' }
  ];

  const formulationOptions = [
    { value: '', label: 'Select Formulation' },
    { value: 'Technical grade', label: 'Technical grade' },
    { value: 'Emulsifiable Concentrate', label: 'Emulsifiable Concentrate' },
    { value: 'Suspension Concentrate', label: 'Suspension Concentrate' },
    { value: 'Wettable Powder', label: 'Wettable Powder' }
  ];

  const formulatorOptions = [
    { value: '', label: 'Select Formulator' },
    { value: 'formulator1', label: 'Formulator 1' },
    { value: 'formulator2', label: 'Formulator 2' }
  ];

  const activeIngredientOptions = [
    { value: '', label: 'Select Active Ingredient' },
    { value: 'Fenazaquin', label: 'Fenazaquin' },
    { value: 'Chlorpyrifos', label: 'Chlorpyrifos' },
    { value: 'Tebuconazole', label: 'Tebuconazole' },
    { value: 'Azoxystrobin', label: 'Azoxystrobin' }
  ];

  const actionCodeOptions = [
    { value: '', label: 'Select Action Code' },
    { value: 'action1', label: 'Action Code 1' },
    { value: 'action2', label: 'Action Code 2' }
  ];

  const classificationOptions = [
    { value: '', label: 'Select Classification' },
    { value: 'insecticide', label: 'Insecticide' },
    { value: 'herbicide', label: 'Herbicide' },
    { value: 'fungicide', label: 'Fungicide' }
  ];

  const pestOptions = [
    { value: '', label: 'Select Main Pest' },
    { value: 'Spider mites (Tetranyc)', label: 'Spider mites (Tetranyc)' },
    { value: 'Aphids', label: 'Aphids' },
    { value: 'Thrips', label: 'Thrips' }
  ];

  const situationOptions = [
    { value: '', label: 'Select Situation' },
    { value: 'AGRICULTURAL', label: 'AGRICULTURAL' },
    { value: 'HORTICULTURAL', label: 'HORTICULTURAL' },
    { value: 'DOMESTIC', label: 'DOMESTIC' }
  ];

  const usageCategoryOptions = [
    { value: '', label: 'Select Usage Category' },
    { value: 'HORTICULTURAL', label: 'HORTICULTURAL' },
    { value: 'FIELD CROPS', label: 'FIELD CROPS' },
    { value: 'VEGETABLES', label: 'VEGETABLES' }
  ];

  const subCategoryOptions = [
    { value: '', label: 'Select Sub Category' },
    { value: 'Roses', label: 'Roses' },
    { value: 'Flowers', label: 'Flowers' },
    { value: 'Fruits', label: 'Fruits' }
  ];

  const officerOptions = [
    { value: '', label: 'Select Officer' },
    { value: 'officer1', label: 'Officer 1' },
    { value: 'officer2', label: 'Officer 2' }
  ];

  const handleInputChange = (field: keyof InsertionForm, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Simulate save operation
      await new Promise(resolve => setTimeout(resolve, 2000));
      Notification.success('Application Created', 'New product registration application has been created successfully.');
      
      // Redirect back to applications register after successful save
      setTimeout(() => {
        window.location.href = '/dashboard/registrations/applications-register';
      }, 1500);
    } catch {
      Notification.error('Save Failed', 'There was an error creating the application.');
    } finally {
      setSaving(false);
    }
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations/applications-register';
  };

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
                <h3 className="text-lg text-green-600 font-medium">Product Registration Process</h3>
                <h4 className="text-lg text-red-600 font-semibold">INSERTION</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Main Form Card */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Application Ref No */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Application Ref. No.</label>
                <div className="col-span-2">
                  <Input
                    value={formData.applicationRefNo}
                    onChange={(e) => handleInputChange('applicationRefNo', e.target.value)}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Application Date */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Application Date</label>
                <div className="col-span-2">
                  <Input
                    value={formData.applicationDate}
                    onChange={(e) => handleInputChange('applicationDate', e.target.value)}
                    placeholder="DD/MM/YYYY"
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Applicant */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Applicant</label>
                <div className="col-span-2">
                  <Select
                    value={formData.applicant}
                    onChange={(e) => handleInputChange('applicant', e.target.value)}
                    options={applicantOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Dossier Location */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Dossier Location</label>
                <div className="col-span-2">
                  <Input
                    value={formData.dossierLocation}
                    onChange={(e) => handleInputChange('dossierLocation', e.target.value)}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* File No and Folio No */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">File No.</label>
                <div>
                  <Input
                    value={formData.fileNo}
                    onChange={(e) => handleInputChange('fileNo', e.target.value)}
                    className="bg-white"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-800 mb-1 block">Folio No.</label>
                  <Input
                    value={formData.folioNo}
                    onChange={(e) => handleInputChange('folioNo', e.target.value)}
                    className="bg-blue-500 text-white"
                  />
                </div>
              </div>

              {/* Product Name */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Product Name</label>
                <div className="col-span-2">
                  <Input
                    value={formData.productName}
                    onChange={(e) => handleInputChange('productName', e.target.value)}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Country of Origin */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Country of Origin</label>
                <div className="col-span-2">
                  <Select
                    value={formData.countryOfOrigin}
                    onChange={(e) => handleInputChange('countryOfOrigin', e.target.value)}
                    options={countryOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Manufacturer */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Manufacturer</label>
                <div className="col-span-2">
                  <Select
                    value={formData.manufacturer}
                    onChange={(e) => handleInputChange('manufacturer', e.target.value)}
                    options={manufacturerOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Registrant */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Registrant</label>
                <div className="col-span-2">
                  <Select
                    value={formData.registrant}
                    onChange={(e) => handleInputChange('registrant', e.target.value)}
                    options={registrantOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Agent */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Agent</label>
                <div className="col-span-2">
                  <Select
                    value={formData.agent}
                    onChange={(e) => handleInputChange('agent', e.target.value)}
                    options={agentOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Formulation */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Formulation</label>
                <div className="col-span-2">
                  <Select
                    value={formData.formulation}
                    onChange={(e) => handleInputChange('formulation', e.target.value)}
                    options={formulationOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Formulator */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Formulator</label>
                <div className="col-span-2">
                  <Select
                    value={formData.formulator}
                    onChange={(e) => handleInputChange('formulator', e.target.value)}
                    options={formulatorOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Uses & Remarks */}
              <div className="grid grid-cols-3 gap-4">
                <label className="text-sm font-medium text-gray-800 text-right pt-2">Uses & Remarks</label>
                <div className="col-span-2">
                  <TextArea
                    value={formData.usesRemarks}
                    onChange={(e) => handleInputChange('usesRemarks', e.target.value)}
                    rows={4}
                    className="bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Active Ingredient */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Active Ingredient</label>
                <div className="col-span-2">
                  <Select
                    value={formData.activeIngredient}
                    onChange={(e) => handleInputChange('activeIngredient', e.target.value)}
                    options={activeIngredientOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Concentration / Qty */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Concentration / Qty</label>
                <div className="col-span-2">
                  <div className="relative">
                    <Input
                      value={formData.concentrationQty}
                      onChange={(e) => handleInputChange('concentrationQty', e.target.value)}
                      className="bg-white"
                    />
                    <span className="text-xs text-green-600 mt-1 block">(of Active ingredient)</span>
                  </div>
                </div>
              </div>

              {/* Action Code */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Action Code</label>
                <div className="col-span-2">
                  <Select
                    value={formData.actionCode}
                    onChange={(e) => handleInputChange('actionCode', e.target.value)}
                    options={actionCodeOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Product Classification */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Product Classification</label>
                <div className="col-span-2">
                  <Select
                    value={formData.productClassification}
                    onChange={(e) => handleInputChange('productClassification', e.target.value)}
                    options={classificationOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Product MRLs */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Product MRLs</label>
                <div className="col-span-2">
                  <Input
                    value={formData.productMRLs}
                    onChange={(e) => handleInputChange('productMRLs', e.target.value)}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Pre Harvest Interval */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Pre Harvest Interval</label>
                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={formData.preHarvestInterval}
                      onChange={(e) => handleInputChange('preHarvestInterval', e.target.value)}
                      className="bg-white flex-1"
                    />
                    <span className="text-sm text-blue-600">(Days)</span>
                  </div>
                </div>
              </div>

              {/* Main Pest */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Main Pest</label>
                <div className="col-span-2">
                  <Select
                    value={formData.mainPest}
                    onChange={(e) => handleInputChange('mainPest', e.target.value)}
                    options={pestOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Situation of use */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Situation of use</label>
                <div className="col-span-2">
                  <Select
                    value={formData.situationOfUse}
                    onChange={(e) => handleInputChange('situationOfUse', e.target.value)}
                    options={situationOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Usage Category */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Usage Category</label>
                <div className="col-span-2">
                  <Select
                    value={formData.usageCategory}
                    onChange={(e) => handleInputChange('usageCategory', e.target.value)}
                    options={usageCategoryOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Sub Category */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Sub Category</label>
                <div className="col-span-2">
                  <Select
                    value={formData.subCategory}
                    onChange={(e) => handleInputChange('subCategory', e.target.value)}
                    options={subCategoryOptions}
                    className="bg-white"
                  />
                </div>
              </div>

              {/* Officer */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Officer</label>
                <div className="col-span-2">
                  <Select
                    value={formData.officer}
                    onChange={(e) => handleInputChange('officer', e.target.value)}
                    options={officerOptions}
                    className="bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4 pt-6 pb-6 border-t border-gray-200">
            <Button
              onClick={handleSave}
              loading={saving}
              className="bg-red-600 hover:bg-red-700 text-white px-8"
            >
              {saving ? 'Saving...' : 'Save (Insert)'}
            </Button>
            
            <Button
              onClick={handleExit}
              variant="outline"
              className="border-gray-500 text-gray-600 hover:bg-gray-50 px-8"
            >
              Exit
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
} 