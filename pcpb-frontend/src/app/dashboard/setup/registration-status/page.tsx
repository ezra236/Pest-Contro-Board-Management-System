'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Notification } from '@/components/ui/Notification';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { useCompanyTypes, CompanyType, CompanyTypesFilters, CreateCompanyTypeData, ValidationError } from '@/hooks/useCompanyTypes';

export default function CompanyTypesPage() {
  // API hook
  const { 
    loading,
    getCompanyTypes, 
    createCompanyType,
    updateCompanyType,
    deleteCompanyType
  } = useCompanyTypes();

  // State for company types and filters
  const [companyTypes, setCompanyTypes] = useState<CompanyType[]>([]);
  const [totalCompanyTypes, setTotalCompanyTypes] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedCompanyType, setSelectedCompanyType] = useState<CompanyType | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateCompanyTypeData>({
    name: ''
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCompanyTypes();
  }, [currentPage, itemsPerPage, searchTerm]);

  const loadCompanyTypes = async () => {
    try {
      const filters: CompanyTypesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: 'name',
        sort_direction: 'asc'
      };

      const response = await getCompanyTypes(filters);
      setCompanyTypes(response.company_types);
      setTotalCompanyTypes(response.pagination.total);
    } catch (error) {
      console.error('Failed to load company types:', error);
      Notification.error('Error', 'Failed to load company types');
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: ''
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateCompanyTypeData, value: string) => {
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
    setSelectedCompanyType(null);
    setShowInsertModal(true);
  };

  const handleEdit = (companyType: CompanyType) => {
    // Populate form with existing company type data
    setFormData({
      name: companyType.name
    });
    setValidationErrors({});
    setSelectedCompanyType(companyType);
    setShowEditModal(true);
  };

  const handleView = (companyType: CompanyType) => {
    setSelectedCompanyType(companyType);
    setShowViewModal(true);
  };

  const handleDelete = (companyType: CompanyType) => {
    Notification.delete(
      `Delete ${companyType.name}`,
      `This will permanently remove "${companyType.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCompanyType(companyType.id);
          Notification.success('Company Type Deleted!', `${companyType.name} has been deleted successfully.`);
          await loadCompanyTypes(); // Reload the company types list
        } catch (error) {
          console.error('Failed to delete company type:', error);
          Notification.error('Error', 'Failed to delete company type');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedCompanyType) {
        // Update existing company type
        await updateCompanyType(selectedCompanyType.id, formData);
        Notification.success('Company Type Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new company type
        await createCompanyType(formData);
        Notification.success('Company Type Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadCompanyTypes(); // Reload the company types list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save company type:', error);
        Notification.error('Error', 'Failed to save company type');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<CompanyType>[] = [
    {
      key: 'name',
      title: 'Company Type Name',
      render: (value, record) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true
    },
    {
      key: 'created_at',
      title: 'Created At',
      render: (value, record) => (
        <span className="text-gray-600">
          {record.created_at ? new Date(record.created_at).toLocaleDateString() : 'N/A'}
        </span>
      ),
      sortable: true
    },
    {
      key: 'updated_at',
      title: 'Updated At',
      render: (value, record) => (
        <span className="text-gray-600">
          {record.updated_at ? new Date(record.updated_at).toLocaleDateString() : 'N/A'}
        </span>
      ),
      sortable: true
    }
  ];

  // Table actions configuration
  const actions: TableAction<CompanyType>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Company Types</h1>
        <p className="text-gray-600 mt-2">Manage company type classifications</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search company types..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Company Types Table */}
      <Table
        data={companyTypes}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No company types found"
        title="Company Types List"
        description={`Showing ${companyTypes.length} of ${totalCompanyTypes} company types`}
        onAdd={handleInsert}
        addButtonText="Add Company Type"
      />

      {/* Insert Modal */}
      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add New Company Type"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Type Name *</label>
            <Input
              type="text"
              placeholder="Enter company type name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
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
              {isSubmitting ? 'Saving...' : 'Save Company Type'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Company Type"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Type Name *</label>
            <Input
              type="text"
              placeholder="Enter company type name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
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
              {isSubmitting ? 'Saving...' : 'Update Company Type'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Company Type Details"
        size="md"
      >
        {selectedCompanyType && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Type Name</label>
              <p className="text-gray-900">{selectedCompanyType.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedCompanyType.created_at ? new Date(selectedCompanyType.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedCompanyType.updated_at ? new Date(selectedCompanyType.updated_at).toLocaleDateString() : 'N/A'}
              </p>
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
    </div>
  );
} 