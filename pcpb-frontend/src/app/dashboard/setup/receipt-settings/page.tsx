'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import { useReceiptSettings, ReceiptSetting, UpdateReceiptSettingData, ValidationError } from '@/hooks/useReceiptSettings';

export default function ReceiptSettingsPage() {
  // API hook
  const { 
    loading,
    getNextReceiptNo,
    updateNextReceiptNo
  } = useReceiptSettings();

  // State
  const [receiptSetting, setReceiptSetting] = useState<ReceiptSetting | null>(null);
  const [formData, setFormData] = useState<UpdateReceiptSettingData>({
    value: ''
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadReceiptSetting();
  }, []);

  const loadReceiptSetting = async () => {
    try {
      const setting = await getNextReceiptNo();
      setReceiptSetting(setting);
      setFormData({ value: setting.value });
    } catch (error) {
      console.error('Failed to load receipt setting:', error);
      Notification.error('Error', 'Failed to load receipt setting');
    }
  };

  // Handle form field changes
  const handleFormChange = (field: keyof UpdateReceiptSettingData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      await updateNextReceiptNo(formData);
      Notification.success('Setting Updated!', 'Next receipt number has been updated successfully.');
      await loadReceiptSetting(); // Reload the setting
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to update receipt setting:', error);
        Notification.error('Error', 'Failed to update receipt setting');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Receipt Settings</h1>
        <p className="text-gray-600 mt-2">Manage receipt number settings and configurations</p>
      </div>

      <div className="max-w-2xl">
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Next Receipt Number Setting</h2>
            
            <form onSubmit={handleSubmitForm} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Next Receipt Number *
                </label>
                <Input
                  type="number"
                  min="1"
                  value={formData.value}
                  onChange={(e) => handleFormChange('value', e.target.value)}
                  error={validationErrors.value}
                  placeholder="Enter next receipt number"
                  required
                />
                <p className="text-sm text-gray-500 mt-1">
                  This number will be used as the starting point for the next receipt generated in the system.
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || loading}
                  icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
                >
                  {isSubmitting ? 'Updating...' : 'Update Setting'}
                </Button>
              </div>
            </form>

            {receiptSetting && (
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Current Setting Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Setting Key</label>
                    <p className="text-gray-900">{receiptSetting.key}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Value</label>
                    <p className="text-gray-900 font-mono">{receiptSetting.value}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
                    <p className="text-gray-900">
                      {receiptSetting.updated_at ? new Date(receiptSetting.updated_at).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
                    <p className="text-gray-900">
                      {receiptSetting.created_at ? new Date(receiptSetting.created_at).toLocaleString() : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
} 