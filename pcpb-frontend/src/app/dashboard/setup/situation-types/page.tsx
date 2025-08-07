'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select, TextArea } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Notification } from '@/components/ui/Notification';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { useSituationTypes, SituationType, SituationTypesFilters, CreateSituationTypeData, ValidationError } from '@/hooks/useSituationTypes';

export default function SituationTypesPage() {
  // API hook
  const { 
    loading,
    getSituationTypes, 
    createSituationType,
    updateSituationType,
    deleteSituationType,
    exportSituationTypes,
    importSituationTypes
  } = useSituationTypes();

  // State for situation types and filters
  const [situationTypes, setSituationTypes] = useState<SituationType[]>([]);
  const [totalSituationTypes, setTotalSituationTypes] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterUsageCategory, setFilterUsageCategory] = useState('');
  const [filterPrimaryUsage, setFilterPrimaryUsage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [usageCategories, setUsageCategories] = useState<string[]>([]);
  const [primaryUsages, setPrimaryUsages] = useState<string[]>([]);

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedSituationType, setSelectedSituationType] = useState<SituationType | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateSituationTypeData>({
    code: '',
    description: '',
    usage_category: '',
    primary_usage: ''
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadSituationTypes();
  }, [currentPage, itemsPerPage, searchTerm, filterUsageCategory, filterPrimaryUsage]);

  const loadSituationTypes = async () => {
    try {
      const filters: SituationTypesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        usage_category: filterUsageCategory || undefined,
        primary_usage: filterPrimaryUsage || undefined,
        sort_by: 'code',
        sort_direction: 'asc'
      };

      const response = await getSituationTypes(filters);
      setSituationTypes(response.situation_types);
      setTotalSituationTypes(response.pagination.total);
      setUsageCategories(response.usage_categories);
      setPrimaryUsages(response.primary_usages);
    } catch (error) {
      console.error('Failed to load situation types:', error);
      Notification.error('Error', 'Failed to load situation types');
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      usage_category: '',
      primary_usage: ''
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateSituationTypeData, value: string) => {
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

  // Action handlers
  const handleInsert = () => {
    resetForm();
    setSelectedSituationType(null);
    setShowInsertModal(true);
  };

  const handleEdit = (situationType: SituationType) => {
    // Populate form with existing situation type data
    setFormData({
      code: situationType.code,
      description: situationType.description || '',
      usage_category: situationType.usage_category,
      primary_usage: situationType.primary_usage
    });
    setValidationErrors({});
    setSelectedSituationType(situationType);
    setShowEditModal(true);
  };

  const handleView = (situationType: SituationType) => {
    setSelectedSituationType(situationType);
    setShowViewModal(true);
  };

  const handleDelete = (situationType: SituationType) => {
    Notification.delete(
      `Delete ${situationType.code}`,
      `This will permanently remove "${situationType.code}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteSituationType(situationType.id);
          Notification.success('Situation Type Deleted!', `${situationType.code} has been deleted successfully.`);
          await loadSituationTypes(); // Reload the situation types list
        } catch (error) {
          console.error('Failed to delete situation type:', error);
          Notification.error('Error', 'Failed to delete situation type');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedSituationType) {
        // Update existing situation type
        await updateSituationType(selectedSituationType.id, formData);
        Notification.success('Situation Type Updated!', `${formData.code} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new situation type
        await createSituationType(formData);
        Notification.success('Situation Type Created!', `${formData.code} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadSituationTypes(); // Reload the situation types list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save situation type:', error);
        Notification.error('Error', 'Failed to save situation type');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const blob = await exportSituationTypes();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'situation_types.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      Notification.success('Export Successful!', 'Situation types have been exported successfully.');
    } catch (error) {
      console.error('Failed to export situation types:', error);
      Notification.error('Error', 'Failed to export situation types');
    }
  };

  const handleImport = async (file: File) => {
    try {
      await importSituationTypes(file);
      Notification.success('Import Successful!', 'Situation types have been imported successfully.');
      setShowImportModal(false);
      await loadSituationTypes(); // Reload the situation types list
    } catch (error) {
      console.error('Failed to import situation types:', error);
      Notification.error('Error', 'Failed to import situation types');
    }
  };

  // Table columns configuration
  const columns: TableColumn<SituationType>[] = [
    {
      key: 'code',
      title: 'Code',
      render: (value, record) => (
        <div className="font-medium text-gray-900">{record.code}</div>
      ),
      sortable: true
    },
    {
      key: 'description',
      title: 'Description',
      render: (value, record) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      )
    },
    {
      key: 'usage_category',
      title: 'Usage Category',
      render: (value, record) => (
        <span className="text-gray-600">{record.usage_category}</span>
      ),
      sortable: true
    },
    {
      key: 'primary_usage',
      title: 'Primary Usage',
      render: (value, record) => (
        <span className="text-gray-600">{record.primary_usage}</span>
      ),
      sortable: true
    }
  ];

  // Table actions configuration
  const actions: TableAction<SituationType>[] = [
    {
      key: 'view',
      label: 'View',
      icon: 'fas fa-eye',
      variant: 'info',
      onClick: handleView
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: 'fas fa-edit',
      variant: 'primary',
      onClick: handleEdit
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: 'fas fa-trash',
      variant: 'danger',
      onClick: handleDelete
    }
  ];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Situation Types</h1>
        <p className="text-gray-600 mt-2">Manage situation type classifications and categories</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search code or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Usage Category</label>
            <Select
              options={[
                { value: '', label: 'All Usage Categories' },
                ...usageCategories.map((category) => ({
                  value: category,
                  label: category
                }))
              ]}
              value={filterUsageCategory}
              onChange={(e) => setFilterUsageCategory(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Primary Usage</label>
            <Select
              options={[
                { value: '', label: 'All Primary Usages' },
                ...primaryUsages.map((usage) => ({
                  value: usage,
                  label: usage
                }))
              ]}
              value={filterPrimaryUsage}
              onChange={(e) => setFilterPrimaryUsage(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Situation Types Table */}
      <Table
        data={situationTypes}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No situation types found"
        title="Situation Types List"
        description={`Showing ${situationTypes.length} of ${totalSituationTypes} situation types`}
        onAdd={handleInsert}
        addButtonText="Add Situation Type"
      />

      {/* Action Buttons */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={handleExportCSV} icon="fas fa-download" variant="secondary">
          Export
        </Button>
        <Button onClick={() => setShowImportModal(true)} icon="fas fa-upload" variant="secondary">
          Import
        </Button>
      </div>

      {/* Insert Modal */}
      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add New Situation Type"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Situation Type Code *</label>
            <Input
              type="text"
              value={formData.code}
              onChange={(e) => handleFormChange('code', e.target.value)}
              error={validationErrors.code}
              placeholder="Enter situation type code"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <TextArea
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              error={validationErrors.description}
              placeholder="Enter description"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">(Situation) Usage Category *</label>
            <Select
              options={[
                { value: '', label: 'Select Usage Category' },
                ...usageCategories.map((category) => ({
                  value: category,
                  label: category
                }))
              ]}
              value={formData.usage_category}
              onChange={(e) => handleFormChange('usage_category', e.target.value)}
              error={validationErrors.usage_category}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Primary Situation of Use *</label>
            <Select
              options={[
                { value: '', label: 'Select Primary Usage' },
                ...primaryUsages.map((usage) => ({
                  value: usage,
                  label: usage
                }))
              ]}
              value={formData.primary_usage}
              onChange={(e) => handleFormChange('primary_usage', e.target.value)}
              error={validationErrors.primary_usage}
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowInsertModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Situation Type"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Situation Type Code *</label>
            <Input
              type="text"
              value={formData.code}
              onChange={(e) => handleFormChange('code', e.target.value)}
              error={validationErrors.code}
              placeholder="Enter situation type code"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <TextArea
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              error={validationErrors.description}
              placeholder="Enter description"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">(Situation) Usage Category *</label>
            <Select
              options={[
                { value: '', label: 'Select Usage Category' },
                ...usageCategories.map((category) => ({
                  value: category,
                  label: category
                }))
              ]}
              value={formData.usage_category}
              onChange={(e) => handleFormChange('usage_category', e.target.value)}
              error={validationErrors.usage_category}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Primary Situation of Use *</label>
            <Select
              options={[
                { value: '', label: 'Select Primary Usage' },
                ...primaryUsages.map((usage) => ({
                  value: usage,
                  label: usage
                }))
              ]}
              value={formData.primary_usage}
              onChange={(e) => handleFormChange('primary_usage', e.target.value)}
              error={validationErrors.primary_usage}
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowEditModal(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Updating...' : 'Update'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Situation Type Details"
        size="lg"
      >
        {selectedSituationType && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                <p className="text-gray-900">{selectedSituationType.code}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Usage Category</label>
                <p className="text-gray-900">{selectedSituationType.usage_category}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Usage</label>
                <p className="text-gray-900">{selectedSituationType.primary_usage}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{selectedSituationType.description || 'N/A'}</p>
            </div>
            <div className="flex justify-end pt-4">
              <Button
                variant="secondary"
                onClick={() => setShowViewModal(false)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Import Modal */}
      <Modal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        title="Import Situation Types"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Upload an Excel or CSV file to import situation types. The file should contain columns for code, description, usage category, and primary usage.
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select File</label>
            <input
              type="file"
              accept=".xlsx,.csv"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImport(file);
                }
              }}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pcpb-green file:text-white hover:file:bg-pcpb-green-dark"
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowImportModal(false)}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
} 