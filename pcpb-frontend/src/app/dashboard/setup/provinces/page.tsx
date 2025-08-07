'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useProvinces, Province, ProvincesFilters, CreateProvinceData, ValidationError } from '@/hooks/useProvinces';
import React from 'react';

export default function ProvincesPage() {
  // API hook
  const { 
    loading,
    getProvinces, 
    createProvince,
    updateProvince,
    deleteProvince
  } = useProvinces();

  // State for provinces and filters
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [totalProvinces, setTotalProvinces] = useState(0);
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
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateProvinceData>({
    name: ''
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadProvinces();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadProvinces = async () => {
    try {
      const filters: ProvincesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getProvinces(filters);
      setProvinces(response.provinces);
      setTotalProvinces(response.pagination.total);
    } catch (error) {
      console.error('Failed to load provinces:', error);
      Notification.error('Error', 'Failed to load provinces');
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
  const handleFormChange = (field: keyof CreateProvinceData, value: string) => {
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
    setSelectedProvince(null);
    setShowInsertModal(true);
  };

  const handleEdit = (province: Province) => {
    // Populate form with existing province data
    setFormData({
      name: province.name
    });
    setValidationErrors({});
    setSelectedProvince(province);
    setShowEditModal(true);
  };

  const handleView = (province: Province) => {
    setSelectedProvince(province);
    setShowViewModal(true);
  };

  const handleDelete = (province: Province) => {
    Notification.delete(
      `Delete ${province.name}`,
      `This will permanently remove "${province.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProvince(province.id);
          Notification.success('Province Deleted!', `${province.name} has been deleted successfully.`);
          await loadProvinces(); // Reload the provinces list
        } catch (error) {
          console.error('Failed to delete province:', error);
          Notification.error('Error', 'Failed to delete province');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedProvince) {
        // Update existing province
        await updateProvince(selectedProvince.id, formData);
        Notification.success('Province Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new province
        await createProvince(formData);
        Notification.success('Province Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadProvinces(); // Reload the provinces list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save province:', error);
        Notification.error('Error', 'Failed to save province');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Province>[] = [
    {
      key: 'name',
      title: 'Province Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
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
  const actions: TableAction<Province>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Provinces</h1>
        <p className="text-gray-600 mt-2">Manage provinces and their districts</p>
      </div>

      {/* Provinces Table */}
      <Table
        data={provinces}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search provinces..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Provinces List"
        description={`Showing ${provinces.length} of ${totalProvinces} provinces`}
        onAdd={handleInsert}
        addButtonText="Add Province"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No provinces found"
      />

      {/* Custom Pagination */}
      {!loading && provinces.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalProvinces / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalProvinces / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalProvinces)}</span> of{' '}
                <span className="font-medium">{totalProvinces}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalProvinces / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalProvinces / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalProvinces / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalProvinces / itemsPerPage)}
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
        title="Add New Province"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Province Name *</label>
            <Input
              type="text"
              placeholder="Enter province name"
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
              {isSubmitting ? 'Saving...' : 'Save Province'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Province"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Province Name *</label>
            <Input
              type="text"
              placeholder="Enter province name"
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
              {isSubmitting ? 'Saving...' : 'Update Province'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Province Details"
        size="md"
      >
        {selectedProvince && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Province Name</label>
              <p className="text-gray-900">{selectedProvince.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedProvince.created_at ? new Date(selectedProvince.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedProvince.updated_at ? new Date(selectedProvince.updated_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            {selectedProvince.districts && selectedProvince.districts.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Districts</label>
                <ul className="list-disc pl-5 space-y-1">
                  {selectedProvince.districts.map((district) => (
                    <li key={district.id} className="text-gray-900">
                      {district.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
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