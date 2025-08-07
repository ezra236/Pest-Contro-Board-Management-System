'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { usePremisesTypes, PremisesType, PremisesTypesFilters, CreatePremisesTypeData, ValidationError } from '@/hooks/usePremisesTypes';

export default function PremisesTypesPage() {
  // API hooks
  const { 
    loading,
    getPremisesTypes, 
    createPremisesType,
    updatePremisesType,
    deletePremisesType
  } = usePremisesTypes();

  // State for premises types and filters
  const [premisesTypes, setPremisesTypes] = useState<PremisesType[]>([]);
  const [totalPremisesTypes, setTotalPremisesTypes] = useState(0);
  const [searchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedPremisesType, setSelectedPremisesType] = useState<PremisesType | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreatePremisesTypeData>({
    name: '',
    description: ''
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadPremisesTypes();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadPremisesTypes = async () => {
    try {
      const filters: PremisesTypesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getPremisesTypes(filters);
      setPremisesTypes(response.premises_types);
      setTotalPremisesTypes(response.pagination.total);
    } catch (error) {
      console.error('Failed to load premises types:', error);
      Notification.error('Error', 'Failed to load premises types');
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      description: ''
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreatePremisesTypeData, value: string) => {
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

  // Handle sort
  const handleSort = (key: string) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1); // Reset to first page when sorting
  };

  // Action handlers
  const handleInsert = () => {
    resetForm();
    setSelectedPremisesType(null);
    setShowInsertModal(true);
  };

  const handleEdit = (premisesType: PremisesType) => {
    // Populate form with existing premises type data
    setFormData({
      name: premisesType.name,
      description: premisesType.description || ''
    });
    setValidationErrors({});
    setSelectedPremisesType(premisesType);
    setShowEditModal(true);
  };

  const handleView = (premisesType: PremisesType) => {
    setSelectedPremisesType(premisesType);
    setShowViewModal(true);
  };

  const handleDelete = (premisesType: PremisesType) => {
    Notification.delete(
      `Delete ${premisesType.name}`,
      `This will permanently remove "${premisesType.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deletePremisesType(premisesType.id);
          Notification.success('Premises Type Deleted!', `${premisesType.name} has been deleted successfully.`);
          await loadPremisesTypes(); // Reload the premises types list
        } catch (error) {
          console.error('Failed to delete premises type:', error);
          Notification.error('Error', 'Failed to delete premises type');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedPremisesType) {
        // Update existing premises type
        await updatePremisesType(selectedPremisesType.id, formData);
        Notification.success('Premises Type Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new premises type
        await createPremisesType(formData);
        Notification.success('Premises Type Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadPremisesTypes(); // Reload the premises types list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save premises type:', error);
        Notification.error('Error', 'Failed to save premises type');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<PremisesType>[] = [
    {
      key: 'name',
      title: 'Premises Type Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'description',
      title: 'Description',
      render: (value) => (
        <span className="text-sm text-gray-600">{value || 'N/A'}</span>
      )
    },
    {
      key: 'created_at',
      title: 'Created At',
      render: (value) => (
        <span className="text-sm text-gray-600">
          {value ? new Date(value).toLocaleDateString() : 'N/A'}
        </span>
      )
    },
    {
      key: 'updated_at',
      title: 'Updated At',
      render: (value) => (
        <span className="text-sm text-gray-600">
          {value ? new Date(value).toLocaleDateString() : 'N/A'}
        </span>
      )
    }
  ];

  // Table actions configuration
  const actions: TableAction<PremisesType>[] = [
    {
      key: 'view',
      label: 'View',
      icon: 'fas fa-eye',
      variant: 'primary',
      onClick: handleView
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: 'fas fa-edit',
      variant: 'info',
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
        <h1 className="text-3xl font-bold text-gray-900">Premises Types</h1>
        <p className="text-gray-600 mt-2">Manage premises types and their descriptions</p>
      </div>

      {/* Premises Types Table */}
      <Table
        data={premisesTypes}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search premises types..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Premises Types List"
        description={`Showing ${premisesTypes.length} of ${totalPremisesTypes} premises types`}
        onAdd={handleInsert}
        addButtonText="Add Premises Type"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No premises types found"
      />

      {/* Custom Pagination */}
      {!loading && premisesTypes.length > 0 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-4 rounded-b-xl">
          <div className="flex-1 flex justify-between sm:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalPremisesTypes / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalPremisesTypes / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalPremisesTypes)}</span> of{' '}
                <span className="font-medium">{totalPremisesTypes}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                  <i className="fas fa-chevron-left"></i>
                        </button>
                
                {Array.from({ length: Math.min(5, Math.ceil(totalPremisesTypes / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalPremisesTypes / itemsPerPage);
                  const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                        <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === pageNum
                          ? 'z-10 bg-pcpb-green border-pcpb-green text-white'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                        </button>
                  );
                })}
                
                        <button
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalPremisesTypes / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalPremisesTypes / itemsPerPage)}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                  <i className="fas fa-chevron-right"></i>
                        </button>
              </nav>
                      </div>
          </div>
          </div>
        )}

      {/* Insert Modal */}
      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add New Premises Type"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              placeholder="Enter premises type name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <Input
              type="text"
              placeholder="Enter description (optional)"
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              error={validationErrors.description}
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
              {isSubmitting ? 'Saving...' : 'Save Premises Type'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Premises Type"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              placeholder="Enter premises type name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <Input
              type="text"
              placeholder="Enter description (optional)"
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              error={validationErrors.description}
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
              {isSubmitting ? 'Saving...' : 'Update Premises Type'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Premises Type Details"
        size="md"
      >
        {selectedPremisesType && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{selectedPremisesType.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{selectedPremisesType.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedPremisesType.created_at ? new Date(selectedPremisesType.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedPremisesType.updated_at ? new Date(selectedPremisesType.updated_at).toLocaleDateString() : 'N/A'}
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