'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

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

export default function ProductDeletePage() {
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationText, setConfirmationText] = useState('');
  const router = useRouter();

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

  const handleDeleteClick = () => {
    setShowConfirmation(true);
  };

  const handleConfirmDelete = async () => {
    if (confirmationText.toLowerCase() !== 'delete') {
      Notification.error(
        'Confirmation Required',
        'Please type "DELETE" to confirm the deletion.'
      );
      return;
    }

    setDeleting(true);
    try {
      // Simulate API call for deletion
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Deleting product:', productData?.registrationNo);
      
      // Here you would make the actual API call
      Notification.success(
        'Product Deleted!',
        'The product has been permanently deleted from the system.'
      );

      // Redirect to products list after successful deletion
      setTimeout(() => {
        router.push('/dashboard/products');
      }, 2000);
      
    } catch (error) {
      console.error('Error deleting product:', error);
      Notification.error(
        'Deletion Failed',
        'Failed to delete the product. Please try again.'
      );
    } finally {
      setDeleting(false);
      setShowConfirmation(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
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
          <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-red-600 rounded-lg flex items-center justify-center">
            <i className="fas fa-trash text-white"></i>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Pest Control Products Board</h1>
            <p className="text-blue-700 font-medium">Registered Products Details</p>
            <p className="text-red-600 font-semibold">DELETION</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Link href="/dashboard/products" className="hover:text-pcpb-green">Products</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <Link href="/dashboard/products/details" className="hover:text-pcpb-green">Details</Link>
        <i className="fas fa-chevron-right text-xs"></i>
        <span className="text-pcpb-green font-medium">Delete</span>
      </div>

      {/* Warning Card */}
      <Card className="p-6 border-red-200 bg-red-50">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
            <i className="fas fa-exclamation-triangle text-red-600 text-xl"></i>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-red-900 mb-2">Warning: Product Deletion</h3>
            <p className="text-red-800 mb-3">
              You are about to permanently delete this product registration. This action cannot be undone.
            </p>
            <ul className="text-red-700 text-sm space-y-1">
              <li>• All product data will be permanently removed</li>
              <li>• Registration history will be lost</li>
              <li>• Associated documents and records will be deleted</li>
              <li>• This action requires administrator approval</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Product Details for Review */}
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Product to be Deleted</h3>
          <p className="text-gray-600">Please review the product details below before confirming deletion.</p>
        </div>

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
            <Button
              onClick={handleDeleteClick}
              className="bg-red-600 hover:bg-red-700"
              disabled={deleting}
            >
              <i className="fas fa-trash mr-2"></i>
              Delete Product
            </Button>
          </div>

          <Link href="/dashboard/products/details">
            <Button
              variant="outline"
              className="border-gray-500 text-gray-600 hover:bg-gray-50"
            >
              <i className="fas fa-times mr-2"></i>
              Exit
            </Button>
          </Link>
        </div>
      </Card>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-mx-4 mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-red-600"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Confirm Deletion</h3>
            </div>
            
            <p className="text-gray-600 mb-4">
              This will permanently delete the product registration for:
            </p>
            
            <div className="bg-gray-50 p-3 rounded mb-4">
              <p className="font-medium text-gray-900">{productData.productName}</p>
              <p className="text-sm text-gray-600">Registration No: {productData.registrationNo}</p>
            </div>

            <p className="text-gray-600 mb-4">
              To confirm, please type <strong>DELETE</strong> in the field below:
            </p>

            <input
              type="text"
              value={confirmationText}
              onChange={(e) => setConfirmationText(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4"
              placeholder="Type DELETE to confirm"
            />

            <div className="flex gap-3">
              <Button
                onClick={handleConfirmDelete}
                loading={deleting}
                className="bg-red-600 hover:bg-red-700 flex-1"
                disabled={confirmationText.toLowerCase() !== 'delete'}
              >
                <i className="fas fa-trash mr-2"></i>
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </Button>
              
              <Button
                onClick={() => {
                  setShowConfirmation(false);
                  setConfirmationText('');
                }}
                variant="outline"
                className="flex-1"
                disabled={deleting}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 