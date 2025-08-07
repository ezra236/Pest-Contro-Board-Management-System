'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select, TextArea } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import Link from 'next/link';

interface ProductInsertionData {
  registrationNo: string;
  dated: string;
  registrationExpiryDate: string;
  registrationLastRenewed: string;
  statusDated: string;
  productName: string;
  registrationStatus: string;
  commonName: string;
  registrationType: string;
  chemicalName: string;
  productClassification: string;
  countryOfOrigin: string;
  productMRLs: string;
  manufacturer: string;
  preHarvestInterval: string;
  registrant: string;
  mainPest: string;
  agent: string;
  situationOfUse: string;
  formulation: string;
  usageCategory: string;
  stateOfProduct: string;
  subCategory: string;
  activeIngredient: string;
  harmonisedSystemCode: string;
  concentration: string;
  unit: string;
  sitcNo: string;
  actionCode: string;
  uses: string;
  prevRegNo: string;
  supercedingRegNo: string;
}

interface FormErrors {
  registrationNo?: string;
  dated?: string;
  productName?: string;
  registrationStatus?: string;
  registrationExpiryDate?: string;
}

export default function ProductInsertPage() {
  const [formData, setFormData] = useState<ProductInsertionData>({
    registrationNo: '',
    dated: new Date().toISOString().split('T')[0], // Default to today's date
    registrationExpiryDate: '',
    registrationLastRenewed: '',
    statusDated: '',
    productName: '',
    registrationStatus: '',
    commonName: '',
    registrationType: '',
    chemicalName: '',
    productClassification: '',
    countryOfOrigin: '',
    productMRLs: '0',
    manufacturer: '',
    preHarvestInterval: '0',
    registrant: '',
    mainPest: '',
    agent: '',
    situationOfUse: '',
    formulation: '',
    usageCategory: '',
    stateOfProduct: '',
    subCategory: '',
    activeIngredient: '',
    harmonisedSystemCode: '',
    concentration: '',
    unit: '',
    sitcNo: '',
    actionCode: '',
    uses: '',
    prevRegNo: '',
    supercedingRegNo: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const handleInputChange = (field: keyof ProductInsertionData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Required field validations
    if (!formData.registrationNo.trim()) {
      newErrors.registrationNo = 'Registration Number is required';
    }

    if (!formData.dated) {
      newErrors.dated = 'Date is required';
    }

    if (!formData.productName.trim()) {
      newErrors.productName = 'Product Name is required';
    }

    if (!formData.registrationStatus) {
      newErrors.registrationStatus = 'Registration Status is required';
    }

    if (!formData.registrationExpiryDate) {
      newErrors.registrationExpiryDate = 'Registration Expiry Date is required';
    }

    // Validate expiry date is after current date
    if (formData.registrationExpiryDate && new Date(formData.registrationExpiryDate) <= new Date()) {
      newErrors.registrationExpiryDate = 'Expiry date must be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    // Validate form before saving
    if (!validateForm()) {
      Notification.error(
        'Validation Error',
        'Please fill in all required fields correctly before saving.'
      );
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      console.log('Inserting new product:', formData);
      
      // Here you would make the actual API call
      Notification.success(
        'Success!',
        'New product has been registered successfully.'
      );

      // Reset form after successful insertion
      setTimeout(() => {
        setFormData({
          registrationNo: '',
          dated: new Date().toISOString().split('T')[0],
          registrationExpiryDate: '',
          registrationLastRenewed: '',
          statusDated: '',
          productName: '',
          registrationStatus: '',
          commonName: '',
          registrationType: '',
          chemicalName: '',
          productClassification: '',
          countryOfOrigin: '',
          productMRLs: '0',
          manufacturer: '',
          preHarvestInterval: '0',
          registrant: '',
          mainPest: '',
          agent: '',
          situationOfUse: '',
          formulation: '',
          usageCategory: '',
          stateOfProduct: '',
          subCategory: '',
          activeIngredient: '',
          harmonisedSystemCode: '',
          concentration: '',
          unit: '',
          sitcNo: '',
          actionCode: '',
          uses: '',
          prevRegNo: '',
          supercedingRegNo: ''
        });
      }, 2000);
      
    } catch (error) {
      console.error('Error inserting product:', error);
      Notification.error(
        'Error',
        'Failed to register new product. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Dropdown options (these would typically come from your backend)
  const registrationStatusOptions = [
    { value: '', label: 'Select Status' },
    { value: 'active', label: 'Active' },
    { value: 'provisional', label: 'Provisional' },
    { value: 'pending', label: 'Pending' }
  ];

  const registrationTypeOptions = [
    { value: '', label: 'Select Type' },
    { value: 'full', label: 'Full Registration' },
    { value: 'provisional', label: 'Provisional Registration' },
    { value: 'emergency', label: 'Emergency Registration' }
  ];

  const productClassificationOptions = [
    { value: '', label: 'Select Classification' },
    { value: 'pesticide', label: 'Pesticide' },
    { value: 'herbicide', label: 'Herbicide' },
    { value: 'fungicide', label: 'Fungicide' },
    { value: 'insecticide', label: 'Insecticide' }
  ];

  const countryOptions = [
    { value: '', label: 'Select Country' },
    { value: 'kenya', label: 'Kenya' },
    { value: 'uganda', label: 'Uganda' },
    { value: 'tanzania', label: 'Tanzania' },
    { value: 'germany', label: 'Germany' },
    { value: 'usa', label: 'United States' },
    { value: 'china', label: 'China' },
    { value: 'india', label: 'India' }
  ];

  const unitOptions = [
    { value: '', label: 'Select Unit' },
    { value: 'kg', label: 'Kilogram (kg)' },
    { value: 'g', label: 'Gram (g)' },
    { value: 'l', label: 'Litre (l)' },
    { value: 'ml', label: 'Millilitre (ml)' },
    { value: '%', label: 'Percentage (%)' },
    { value: 'ppm', label: 'Parts per million (ppm)' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <i className="fas fa-plus text-white"></i>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pest Control Products Board</h1>
            <p className="text-blue-700 font-medium">Registered Products Details</p>
            <p className="text-green-600 font-semibold">INSERTION</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Link href="/dashboard/products" className="hover:text-pcpb-green">Products</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <Link href="/dashboard/products/details" className="hover:text-pcpb-green">Details</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <span className="text-pcpb-green font-medium">Insertion</span>
      </div>

      {/* Insertion Form */}
      <Card className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Registration Details */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Registration No."
                value={formData.registrationNo}
                onChange={(e) => handleInputChange('registrationNo', e.target.value)}
                placeholder="Enter registration number"
                error={errors.registrationNo}
                required
              />
              <Input
                label="Dated"
                type="date"
                value={formData.dated}
                onChange={(e) => handleInputChange('dated', e.target.value)}
                error={errors.dated}
                required
              />
            </div>

            <Input
              label="Product Name"
              value={formData.productName}
              onChange={(e) => handleInputChange('productName', e.target.value)}
              placeholder="Enter product name"
              error={errors.productName}
              required
            />

            <Input
              label="Common Name"
              value={formData.commonName}
              onChange={(e) => handleInputChange('commonName', e.target.value)}
              placeholder="Enter common name"
            />

            <TextArea
              label="Chemical Name"
              value={formData.chemicalName}
              onChange={(e) => handleInputChange('chemicalName', e.target.value)}
              rows={3}
              placeholder="Enter chemical name"
            />

            <Select
              label="Country of Origin"
              value={formData.countryOfOrigin}
              onChange={(e) => handleInputChange('countryOfOrigin', e.target.value)}
              options={countryOptions}
            />

            <Select
              label="Manufacturer"
              value={formData.manufacturer}
              onChange={(e) => handleInputChange('manufacturer', e.target.value)}
              options={[
                { value: '', label: 'Select Manufacturer' },
                { value: 'bayer', label: 'Bayer East Africa Ltd' },
                { value: 'syngenta', label: 'Syngenta Kenya Ltd' },
                { value: 'amiran', label: 'Amiran Kenya Ltd' },
                { value: 'osho', label: 'Osho Chemical Ltd' },
                { value: 'greenlife', label: 'Greenlife Crop Protection' },
                { value: 'twiga', label: 'Twiga Chemical Industries' }
              ]}
            />

            <Select
              label="Registrant"
              value={formData.registrant}
              onChange={(e) => handleInputChange('registrant', e.target.value)}
              options={[
                { value: '', label: 'Select Registrant' },
                { value: 'company1', label: 'Company 1' },
                { value: 'company2', label: 'Company 2' },
                { value: 'company3', label: 'Company 3' }
              ]}
            />

            <Select
              label="Agent"
              value={formData.agent}
              onChange={(e) => handleInputChange('agent', e.target.value)}
              options={[
                { value: '', label: 'Select Agent' },
                { value: 'agent1', label: 'Agent 1' },
                { value: 'agent2', label: 'Agent 2' },
                { value: 'agent3', label: 'Agent 3' }
              ]}
            />

            <Select
              label="Formulation"
              value={formData.formulation}
              onChange={(e) => handleInputChange('formulation', e.target.value)}
              options={[
                { value: '', label: 'Select Formulation' },
                { value: 'ec', label: 'Emulsifiable Concentrate (EC)' },
                { value: 'sc', label: 'Suspension Concentrate (SC)' },
                { value: 'wp', label: 'Wettable Powder (WP)' },
                { value: 'ew', label: 'Emulsion Oil in Water (EW)' },
                { value: 'wg', label: 'Water Dispersible Granules (WG)' }
              ]}
            />

            <Select
              label="State of Product"
              value={formData.stateOfProduct}
              onChange={(e) => handleInputChange('stateOfProduct', e.target.value)}
              options={[
                { value: '', label: 'Select State' },
                { value: 'liquid', label: 'Liquid' },
                { value: 'solid', label: 'Solid' },
                { value: 'powder', label: 'Powder' },
                { value: 'granules', label: 'Granules' }
              ]}
            />

            <Select
              label="Active Ingredient"
              value={formData.activeIngredient}
              onChange={(e) => handleInputChange('activeIngredient', e.target.value)}
              options={[
                { value: '', label: 'Select Active Ingredient' },
                { value: 'propoxur', label: 'Propoxur' },
                { value: 'lambdacyhalothrin', label: 'Lambdacyhalothrin' },
                { value: 'imidacloprid', label: 'Imidacloprid' },
                { value: 'diazinon', label: 'Diazinon' },
                { value: 'alpha-cypermethrin', label: 'Alpha-cypermethrin' },
                { value: 'cyromazine', label: 'Cyromazine' },
                { value: 'abamectin', label: 'Abamectin' },
                { value: 'mancozeb', label: 'Mancozeb' },
                { value: 'atrazine', label: 'Atrazine' }
              ]}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Concentration / Qty"
                value={formData.concentration}
                onChange={(e) => handleInputChange('concentration', e.target.value)}
                placeholder="Enter concentration"
              />
              <Select
                label="Unit"
                value={formData.unit}
                onChange={(e) => handleInputChange('unit', e.target.value)}
                options={unitOptions}
              />
            </div>

            <Select
              label="Action Code"
              value={formData.actionCode}
              onChange={(e) => handleInputChange('actionCode', e.target.value)}
              options={[
                { value: '', label: 'Select Action Code' },
                { value: 'contact', label: 'Contact' },
                { value: 'systemic', label: 'Systemic' },
                { value: 'stomach', label: 'Stomach' },
                { value: 'fumigant', label: 'Fumigant' }
              ]}
            />
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <Input
              label="Registration last Renewed"
              type="date"
              value={formData.registrationLastRenewed}
              onChange={(e) => handleInputChange('registrationLastRenewed', e.target.value)}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Registration Expiry Date"
                type="date"
                value={formData.registrationExpiryDate}
                onChange={(e) => handleInputChange('registrationExpiryDate', e.target.value)}
                error={errors.registrationExpiryDate}
                required
              />
              <Input
                label="Status Dated"
                type="date"
                value={formData.statusDated}
                onChange={(e) => handleInputChange('statusDated', e.target.value)}
              />
            </div>

            <Select
              label="Registration Status"
              value={formData.registrationStatus}
              onChange={(e) => handleInputChange('registrationStatus', e.target.value)}
              options={registrationStatusOptions}
              error={errors.registrationStatus}
              required
            />

            <Select
              label="Registration Type"
              value={formData.registrationType}
              onChange={(e) => handleInputChange('registrationType', e.target.value)}
              options={registrationTypeOptions}
            />

            <Select
              label="Product Classification"
              value={formData.productClassification}
              onChange={(e) => handleInputChange('productClassification', e.target.value)}
              options={productClassificationOptions}
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Product MRLs"
                type="number"
                value={formData.productMRLs}
                onChange={(e) => handleInputChange('productMRLs', e.target.value)}
                min="0"
              />
              <div>
                <Input
                  label="Pre Harvest Interval"
                  type="number"
                  value={formData.preHarvestInterval}
                  onChange={(e) => handleInputChange('preHarvestInterval', e.target.value)}
                  min="0"
                />
                <span className="text-sm text-gray-500 ml-2">(Days)</span>
              </div>
            </div>

            <Select
              label="Main Pest"
              value={formData.mainPest}
              onChange={(e) => handleInputChange('mainPest', e.target.value)}
              options={[
                { value: '', label: 'Select Main Pest' },
                { value: 'aphids', label: 'Aphids' },
                { value: 'whiteflies', label: 'Whiteflies' },
                { value: 'thrips', label: 'Thrips' },
                { value: 'caterpillars', label: 'Caterpillars' },
                { value: 'spider_mites', label: 'Spider Mites' },
                { value: 'scale_insects', label: 'Scale Insects' }
              ]}
            />

            <Select
              label="Situation of use"
              value={formData.situationOfUse}
              onChange={(e) => handleInputChange('situationOfUse', e.target.value)}
              options={[
                { value: '', label: 'Select Situation' },
                { value: 'field_crops', label: 'Field Crops' },
                { value: 'greenhouse', label: 'Greenhouse' },
                { value: 'storage', label: 'Storage' },
                { value: 'domestic', label: 'Domestic Use' },
                { value: 'public_health', label: 'Public Health' }
              ]}
            />

            <Select
              label="Usage Category"
              value={formData.usageCategory}
              onChange={(e) => handleInputChange('usageCategory', e.target.value)}
              options={[
                { value: '', label: 'Select Category' },
                { value: 'agricultural', label: 'Agricultural' },
                { value: 'domestic', label: 'Domestic' },
                { value: 'industrial', label: 'Industrial' },
                { value: 'public_health', label: 'Public Health' }
              ]}
            />

            <Select
              label="Sub Category"
              value={formData.subCategory}
              onChange={(e) => handleInputChange('subCategory', e.target.value)}
              options={[
                { value: '', label: 'Select Sub Category' },
                { value: 'crop_protection', label: 'Crop Protection' },
                { value: 'public_health', label: 'Public Health' },
                { value: 'veterinary', label: 'Veterinary' },
                { value: 'household', label: 'Household' }
              ]}
            />

            <Input
              label="Harmonised System (HS) Code"
              value={formData.harmonisedSystemCode}
              onChange={(e) => handleInputChange('harmonisedSystemCode', e.target.value)}
              placeholder="Enter HS code"
            />

            <Input
              label="SITC No."
              value={formData.sitcNo}
              onChange={(e) => handleInputChange('sitcNo', e.target.value)}
              placeholder="Enter SITC number"
            />

            <TextArea
              label="Uses"
              value={formData.uses}
              onChange={(e) => handleInputChange('uses', e.target.value)}
              rows={4}
              placeholder="Describe the uses of this product..."
            />

            <div className="grid grid-cols-2 gap-4">
              <Select
                label="Prev. Reg. No."
                value={formData.prevRegNo}
                onChange={(e) => handleInputChange('prevRegNo', e.target.value)}
                options={[
                  { value: '', label: 'Select Previous Registration' },
                  { value: 'prev1', label: 'Previous Registration 1' },
                  { value: 'prev2', label: 'Previous Registration 2' }
                ]}
              />
              <Input
                label="Superceding Reg. No."
                value={formData.supercedingRegNo}
                onChange={(e) => handleInputChange('supercedingRegNo', e.target.value)}
                placeholder="Enter superceding reg. no."
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              loading={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              <i className="fas fa-save mr-2"></i>
              Save (Insert)
            </Button>
            
            <Button
              variant="outline"
              className="border-gray-500 text-gray-600 hover:bg-gray-50"
            >
              <i className="fas fa-info-circle mr-2"></i>
              Click here for Categorised Breakdown Usage details
            </Button>
          </div>

          <Link href="/dashboard/products/details">
            <Button
              variant="outline"
              className="border-red-500 text-red-600 hover:bg-red-50"
            >
              <i className="fas fa-times mr-2"></i>
              Exit
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
} 