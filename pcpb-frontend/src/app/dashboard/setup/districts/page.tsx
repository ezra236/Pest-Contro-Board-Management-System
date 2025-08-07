'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useDistricts, District, DistrictsFilters, CreateDistrictData, ValidationError } from '@/hooks/useDistricts';
import { useProvinces, Province } from '@/hooks/useProvinces';

export default function DistrictsPage() {
  // API hooks
  const { 
    loading,
    getDistricts, 
    createDistrict,
    updateDistrict,
    deleteDistrict
  } = useDistricts();

  const { getProvinces: getProvincesList } = useProvinces();

  // State for districts and filters
  const [districts, setDistricts] = useState<District[]>([]);
  const [totalDistricts, setTotalDistricts] = useState(0);
  const [searchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateDistrictData>({
    name: '',
    province_id: 0
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadDistricts();
    loadProvinces();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadDistricts = async () => {
    try {
      const filters: DistrictsFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getDistricts(filters);
      setDistricts(response.districts);
      setTotalDistricts(response.pagination.total);
    } catch (error) {
      console.error('Failed to load districts:', error);
      Notification.error('Error', 'Failed to load districts');
    }
  };

  const loadProvinces = async () => {
    try {
      const response = await getProvincesList({});
      setProvinces(response.provinces);
    } catch (error) {
      console.error('Failed to load provinces:', error);
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      province_id: 0
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateDistrictData, value: string | number) => {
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
    setSelectedDistrict(null);
    setShowInsertModal(true);
  };

  const handleEdit = (district: District) => {
    // Populate form with existing district data
    setFormData({
      name: district.name,
      province_id: district.province_id
    });
    setValidationErrors({});
    setSelectedDistrict(district);
    setShowEditModal(true);
  };

  const handleView = (district: District) => {
    setSelectedDistrict(district);
    setShowViewModal(true);
  };

  const handleDelete = (district: District) => {
    Notification.delete(
      `Delete ${district.name}`,
      `This will permanently remove "${district.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteDistrict(district.id);
          Notification.success('District Deleted!', `${district.name} has been deleted successfully.`);
          await loadDistricts(); // Reload the districts list
        } catch (error) {
          console.error('Failed to delete district:', error);
          Notification.error('Error', 'Failed to delete district');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedDistrict) {
        // Update existing district
        await updateDistrict(selectedDistrict.id, formData);
        Notification.success('District Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new district
        await createDistrict(formData);
        Notification.success('District Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadDistricts(); // Reload the districts list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save district:', error);
        Notification.error('Error', 'Failed to save district');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<District>[] = [
    {
      key: 'name',
      title: 'District Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'province',
      title: 'Province',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.province?.name || 'N/A'}
        </span>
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
  const actions: TableAction<District>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Districts</h1>
        <p className="text-gray-600 mt-2">Manage districts and their provinces</p>
      </div>

      {/* Districts Table */}
      <Table
        data={districts}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search districts..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Districts List"
        description={`Showing ${districts.length} of ${totalDistricts} districts`}
        onAdd={handleInsert}
        addButtonText="Add District"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No districts found"
      />

      {/* Custom Pagination */}
      {!loading && districts.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalDistricts / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalDistricts / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalDistricts)}</span> of{' '}
                <span className="font-medium">{totalDistricts}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalDistricts / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalDistricts / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalDistricts / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalDistricts / itemsPerPage)}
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
        title="Add New District"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">District Name *</label>
            <Input
              type="text"
              placeholder="Enter district name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Province *</label>
            {provinces.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No provinces available. Please add a province first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Province' },
                  ...provinces.map((province) => ({
                    value: province.id.toString(),
                    label: province.name
                  }))
                ]}
                value={formData.province_id.toString()}
                onChange={(e) => handleFormChange('province_id', parseInt(e.target.value))}
                error={validationErrors.province_id}
                required
              />
            )}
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
              disabled={isSubmitting || provinces.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Save District'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit District"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">District Name *</label>
            <Input
              type="text"
              placeholder="Enter district name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Province *</label>
            {provinces.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No provinces available. Please add a province first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Province' },
                  ...provinces.map((province) => ({
                    value: province.id.toString(),
                    label: province.name
                  }))
                ]}
                value={formData.province_id.toString()}
                onChange={(e) => handleFormChange('province_id', parseInt(e.target.value))}
                error={validationErrors.province_id}
                required
              />
            )}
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
              disabled={isSubmitting || provinces.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Update District'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="District Details"
        size="md"
      >
        {selectedDistrict && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District Name</label>
              <p className="text-gray-900">{selectedDistrict.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
              <p className="text-gray-900">{selectedDistrict.province?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedDistrict.created_at ? new Date(selectedDistrict.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedDistrict.updated_at ? new Date(selectedDistrict.updated_at).toLocaleDateString() : 'N/A'}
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