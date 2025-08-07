'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';

interface ProductData {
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

export default function ProductViewPage() {
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading product data
    const loadProductData = async () => {
      setLoading(true);
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock data - in real app, this would come from API
        const mockData: ProductData = {
          registrationNo: 'PCPB/REG/2024/001',
          dated: '2024-01-15',
          registrationExpiryDate: '2027-01-15',
          registrationLastRenewed: '2024-01-15',
          statusDated: '2024-01-15',
          productName: 'Super Pest Control Pro',
          registrationStatus: 'Active',
          commonName: 'Pest Control Spray',
          registrationType: 'Full Registration',
          chemicalName: 'Lambda-cyhalothrin 2.5% + Imidacloprid 17.8% SL',
          productClassification: 'Insecticide',
          countryOfOrigin: 'Germany',
          productMRLs: '5',
          manufacturer: 'Bayer East Africa Ltd',
          preHarvestInterval: '14',
          registrant: 'Kenya Crop Protection Ltd',
          mainPest: 'Aphids, Whiteflies, Thrips',
          agent: 'Agricultural Solutions Kenya',
          situationOfUse: 'Field Crops, Greenhouse',
          formulation: 'Suspension Concentrate (SC)',
          usageCategory: 'Agricultural',
          stateOfProduct: 'Liquid',
          subCategory: 'Crop Protection',
          activeIngredient: 'Lambda-cyhalothrin + Imidacloprid',
          harmonisedSystemCode: '3808.91.00',
          concentration: '20.3',
          unit: '%',
          sitcNo: '591.43',
          actionCode: 'Systemic, Contact',
          uses: 'For control of aphids, whiteflies, thrips and other sucking insects on vegetables, fruits and field crops. Apply as foliar spray at recommended rates.',
          prevRegNo: 'PCPB/REG/2021/045',
          supercedingRegNo: ''
        };
        
        setProductData(mockData);
      } catch (error) {
        console.error('Error loading product data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProductData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!productData) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-exclamation-triangle text-red-600 text-xl"></i>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Product Not Found</h3>
        <p className="text-gray-600 mb-4">The requested product could not be found.</p>
        <Link href="/dashboard/products">
          <Button variant="outline">Back to Products</Button>
        </Link>
      </div>
    );
  }

  const DisplayField = ({ label, value, className = "" }: { label: string; value: string; className?: string }) => (
    <div className={`space-y-1 ${className}`}>
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="w-full px-3 py-2 bg-purple-200 border border-purple-300 rounded-md text-gray-900 font-medium">
        {value || 'N/A'}
      </div>
    </div>
  );

  const DisplayTextArea = ({ label, value }: { label: string; value: string }) => (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="w-full px-3 py-2 bg-purple-200 border border-purple-300 rounded-md text-gray-900 font-medium min-h-20">
        {value || 'N/A'}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-violet-600 rounded-lg flex items-center justify-center">
            <i className="fas fa-eye text-white"></i>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pest Control Products Board</h1>
            <p className="text-blue-700 font-medium">Registered Products Details</p>
            <p className="text-purple-600 font-semibold">INQUIRY</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Link href="/dashboard/products" className="hover:text-pcpb-green">Products</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <Link href="/dashboard/products/details" className="hover:text-pcpb-green">Details</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <span className="text-pcpb-green font-medium">View</span>
      </div>

      {/* Product Details View */}
      <Card className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {/* Registration Details */}
            <div className="grid grid-cols-2 gap-4">
              <DisplayField 
                label="Registration No." 
                value={productData.registrationNo}
              />
              <DisplayField 
                label="Dated" 
                value={new Date(productData.dated).toLocaleDateString()}
              />
            </div>

            <DisplayField 
              label="Product Name" 
              value={productData.productName}
            />

            <DisplayField 
              label="Common Name" 
              value={productData.commonName}
            />

            <DisplayTextArea 
              label="Chemical Name" 
              value={productData.chemicalName}
            />

            <DisplayField 
              label="Country of Origin" 
              value={productData.countryOfOrigin}
            />

            <DisplayField 
              label="Manufacturer" 
              value={productData.manufacturer}
            />

            <DisplayField 
              label="Registrant" 
              value={productData.registrant}
            />

            <DisplayField 
              label="Agent" 
              value={productData.agent}
            />

            <DisplayField 
              label="Formulation" 
              value={productData.formulation}
            />

            <DisplayField 
              label="State of Product" 
              value={productData.stateOfProduct}
            />

            <DisplayField 
              label="Active Ingredient" 
              value={productData.activeIngredient}
            />

            <div className="grid grid-cols-2 gap-4">
              <DisplayField 
                label="Concentration / Qty" 
                value={productData.concentration}
              />
              <DisplayField 
                label="Unit" 
                value={productData.unit}
              />
            </div>

            <DisplayField 
              label="Action Code" 
              value={productData.actionCode}
            />
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <DisplayField 
              label="Registration last Renewed" 
              value={productData.registrationLastRenewed ? new Date(productData.registrationLastRenewed).toLocaleDateString() : 'N/A'}
            />

            <div className="grid grid-cols-2 gap-4">
              <DisplayField 
                label="Registration Expiry Date" 
                value={new Date(productData.registrationExpiryDate).toLocaleDateString()}
              />
              <DisplayField 
                label="Status Dated" 
                value={productData.statusDated ? new Date(productData.statusDated).toLocaleDateString() : 'N/A'}
              />
            </div>

            <DisplayField 
              label="Registration Status" 
              value={productData.registrationStatus}
            />

            <DisplayField 
              label="Registration Type" 
              value={productData.registrationType}
            />

            <DisplayField 
              label="Product Classification" 
              value={productData.productClassification}
            />

            <div className="grid grid-cols-2 gap-4">
              <DisplayField 
                label="Product MRLs" 
                value={productData.productMRLs}
              />
              <div>
                <DisplayField 
                  label="Pre Harvest Interval" 
                  value={productData.preHarvestInterval}
                />
                <span className="text-sm text-gray-500 ml-2">(Days)</span>
              </div>
            </div>

            <DisplayField 
              label="Main Pest" 
              value={productData.mainPest}
            />

            <DisplayField 
              label="Situation of use" 
              value={productData.situationOfUse}
            />

            <DisplayField 
              label="Usage Category" 
              value={productData.usageCategory}
            />

            <DisplayField 
              label="Sub Category" 
              value={productData.subCategory}
            />

            <DisplayField 
              label="Harmonised System (HS) Code" 
              value={productData.harmonisedSystemCode}
            />

            <DisplayField 
              label="SITC No." 
              value={productData.sitcNo}
            />

            <DisplayTextArea 
              label="Uses" 
              value={productData.uses}
            />

            <div className="grid grid-cols-2 gap-4">
              <DisplayField 
                label="Prev. Reg. No." 
                value={productData.prevRegNo}
              />
              <DisplayField 
                label="Superceding Reg. No." 
                value={productData.supercedingRegNo}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <div className="flex gap-3">
            <Link href={`/dashboard/products/details/amend`}>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <i className="fas fa-edit mr-2"></i>
                Edit Product
              </Button>
            </Link>
            
            <Button
              variant="outline"
              className="border-gray-500 text-gray-600 hover:bg-gray-50"
              onClick={() => window.print()}
            >
              <i className="fas fa-print mr-2"></i>
              Print Details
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

      {/* Additional Information Card */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-violet-600 rounded-lg flex items-center justify-center">
            <i className="fas fa-info text-white text-sm"></i>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Product Information Summary</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="flex items-center gap-2 mb-2">
              <i className="fas fa-calendar-check text-purple-600"></i>
              <h4 className="font-medium text-gray-900">Registration Status</h4>
            </div>
            <p className="text-sm text-gray-600">Status: <span className="font-medium text-green-600">{productData.registrationStatus}</span></p>
            <p className="text-sm text-gray-600">Expires: <span className="font-medium">{new Date(productData.registrationExpiryDate).toLocaleDateString()}</span></p>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <i className="fas fa-industry text-blue-600"></i>
              <h4 className="font-medium text-gray-900">Manufacturing Details</h4>
            </div>
            <p className="text-sm text-gray-600">Manufacturer: <span className="font-medium">{productData.manufacturer}</span></p>
            <p className="text-sm text-gray-600">Origin: <span className="font-medium">{productData.countryOfOrigin}</span></p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <i className="fas fa-leaf text-green-600"></i>
              <h4 className="font-medium text-gray-900">Usage Information</h4>
            </div>
            <p className="text-sm text-gray-600">Category: <span className="font-medium">{productData.usageCategory}</span></p>
            <p className="text-sm text-gray-600">Classification: <span className="font-medium">{productData.productClassification}</span></p>
          </div>
        </div>
      </Card>
    </div>
  );
} 