'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select, TextArea } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';

interface ApplicationInquiryData {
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

export default function ApplicationInquiryPage() {
  // Sample data - in real app this would come from API based on URL parameters
  const [applicationData] = useState<ApplicationInquiryData>({
    applicationRefNo: '/ 0',
    applicationDate: '/ /',
    applicant: '',
    dossierLocation: '',
    fileNo: '',
    folioNo: '',
    productName: 'FOERTA 200 SC Suspension Concrete',
    countryOfOrigin: 'CHINA',
    manufacturer: 'HANGZHOU D LTD. CHIN',
    registrant: '',
    agent: '',
    formulation: 'Technical grade',
    formulator: '',
    usesRemarks: 'Miticide for Control of Red Spider on Roses.',
    activeIngredient: 'Fenazaquin',
    concentrationQty: '97% min',
    actionCode: '',
    productClassification: '',
    productMRLs: '0',
    preHarvestInterval: '0',
    mainPest: 'Spider mites (Tetranyc)',
    situationOfUse: 'AGRICULTURAL',
    usageCategory: 'HORTICULTURAL',
    subCategory: 'Roses',
    officer: 'Roses'
  });

  // Sample options for dropdowns
  const applicantOptions = [
    { value: '', label: 'Select Applicant' },
    { value: 'applicant1', label: 'Applicant 1' }
  ];

  const countryOptions = [
    { value: '', label: 'Select Country' },
    { value: 'CHINA', label: 'CHINA' },
    { value: 'USA', label: 'USA' },
    { value: 'GERMANY', label: 'GERMANY' }
  ];

  const manufacturerOptions = [
    { value: '', label: 'Select Manufacturer' },
    { value: 'HANGZHOU D LTD. CHIN', label: 'HANGZHOU D LTD. CHIN' }
  ];

  const registrantOptions = [
    { value: '', label: 'Select Registrant' },
    { value: 'registrant1', label: 'Registrant 1' }
  ];

  const agentOptions = [
    { value: '', label: 'Select Agent' },
    { value: 'agent1', label: 'Agent 1' }
  ];

  const formulationOptions = [
    { value: '', label: 'Select Formulation' },
    { value: 'Technical grade', label: 'Technical grade' },
    { value: 'Emulsifiable Concentrate', label: 'Emulsifiable Concentrate' }
  ];

  const formulatorOptions = [
    { value: '', label: 'Select Formulator' },
    { value: 'formulator1', label: 'Formulator 1' }
  ];

  const activeIngredientOptions = [
    { value: '', label: 'Select Active Ingredient' },
    { value: 'Fenazaquin', label: 'Fenazaquin' },
    { value: 'Chlorpyrifos', label: 'Chlorpyrifos' }
  ];

  const actionCodeOptions = [
    { value: '', label: 'Select Action Code' },
    { value: 'action1', label: 'Action Code 1' }
  ];

  const classificationOptions = [
    { value: '', label: 'Select Classification' },
    { value: 'insecticide', label: 'Insecticide' }
  ];

  const pestOptions = [
    { value: '', label: 'Select Main Pest' },
    { value: 'Spider mites (Tetranyc)', label: 'Spider mites (Tetranyc)' }
  ];

  const situationOptions = [
    { value: '', label: 'Select Situation' },
    { value: 'AGRICULTURAL', label: 'AGRICULTURAL' },
    { value: 'HORTICULTURAL', label: 'HORTICULTURAL' }
  ];

  const usageCategoryOptions = [
    { value: '', label: 'Select Usage Category' },
    { value: 'HORTICULTURAL', label: 'HORTICULTURAL' }
  ];

  const subCategoryOptions = [
    { value: '', label: 'Select Sub Category' },
    { value: 'Roses', label: 'Roses' }
  ];

  const officerOptions = [
    { value: '', label: 'Select Officer' },
    { value: 'Roses', label: 'Roses' }
  ];

  const handleExit = () => {
    window.location.href = '/dashboard/registrations/applications-register';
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
                <h3 className="text-lg text-green-600 font-medium">Product Registration Process</h3>
                <h4 className="text-lg text-red-600 font-semibold">INQUIRY</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Main Form Card */}
        <Card className="mb-6 bg-white/95">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Application Ref No */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Application Ref No.</label>
                <div className="col-span-2">
                  <Input
                    value={applicationData.applicationRefNo}
                    placeholder="Application Reference Number"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Dossier Location */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Dossier Location</label>
                <div className="col-span-2">
                  <Input
                    value={applicationData.dossierLocation}
                    placeholder="Dossier Location"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* File No and Folio No */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">File No.</label>
                <div>
                  <Input
                    value={applicationData.fileNo}
                    placeholder="File Number"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-800 mb-1 block">Folio No.</label>
                  <Input
                    value={applicationData.folioNo}
                    placeholder="Folio Number"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Product Name */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Product Name</label>
                <div className="col-span-2">
                  <Input
                    value={applicationData.productName}
                    placeholder="Product Name"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Application Date */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Application Date</label>
                <div className="col-span-2">
                  <Input
                    value={applicationData.applicationDate}
                    placeholder="DD/MM/YYYY"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Applicant */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Applicant</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.applicant}
                    options={applicantOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Country of Origin */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Country of Origin</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.countryOfOrigin}
                    options={countryOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Manufacturer */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Manufacturer</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.manufacturer}
                    options={manufacturerOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Registrant */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Registrant</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.registrant}
                    options={registrantOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Agent */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Agent</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.agent}
                    options={agentOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Formulation */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Formulation</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.formulation}
                    options={formulationOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Formulator */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Formulator</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.formulator}
                    options={formulatorOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Uses & Remarks */}
              <div className="grid grid-cols-3 gap-4">
                <label className="text-sm font-medium text-gray-800 text-right pt-2">Uses (& Remarks)</label>
                <div className="col-span-2">
                  <TextArea
                    value={applicationData.usesRemarks}
                    placeholder="Uses and Remarks"
                    rows={4}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[100px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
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
                    value={applicationData.activeIngredient}
                    options={activeIngredientOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Concentration / Qty */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Concentration / Qty</label>
                <div className="col-span-2">
                  <div className="space-y-1">
                    <Input
                      value={applicationData.concentrationQty}
                      placeholder="Concentration/Quantity"
                      disabled
                      className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                    />
                    <span className="text-xs text-green-600">(of Active ingredient)</span>
                  </div>
                </div>
              </div>

              {/* Action Code */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Action Code</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.actionCode}
                    options={actionCodeOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Product Classification */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Product Classification</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.productClassification}
                    options={classificationOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Product MRLs */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Product MRLs</label>
                <div className="col-span-2">
                  <Input
                    value={applicationData.productMRLs}
                    placeholder="Product MRLs"
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Pre Harvest Interval */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Pre Harvest Interval</label>
                <div className="col-span-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={applicationData.preHarvestInterval}
                      placeholder="Pre Harvest Interval"
                      disabled
                      className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100 flex-1"
                    />
                    <span className="text-sm text-gray-600">(Days)</span>
                  </div>
                </div>
              </div>

              {/* Main Pest */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Main Pest</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.mainPest}
                    options={pestOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Situation of use */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Situation of use</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.situationOfUse}
                    options={situationOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Usage Category */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Usage Category</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.usageCategory}
                    options={usageCategoryOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Sub Category */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Sub Category</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.subCategory}
                    options={subCategoryOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Officer */}
              <div className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-800 text-right">Officer</label>
                <div className="col-span-2">
                  <Select
                    value={applicationData.officer}
                    options={officerOptions}
                    disabled
                    className="bg-white text-gray-900 border-gray-300 min-h-[40px] disabled:bg-white disabled:text-gray-900 disabled:opacity-100"
                  />
                </div>
              </div>

              {/* Milestones Button */}
              <div className="flex justify-end mt-8">
                <div className="bg-gray-100 border border-gray-300 rounded p-4 text-center">
                  <Button
                    variant="outline"
                    className="text-xs px-3 py-1 border-gray-400 text-gray-600"
                  >
                    Click to view the milestones of this products registration process
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center pt-6 pb-6 border-t border-gray-200">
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