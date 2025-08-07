'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useSubLocations, SubLocation, SubLocationsFilters, CreateSubLocationData, ValidationError } from '@/hooks/useSubLocations';
import { useLocations, Location } from '@/hooks/useLocations';

export default function SubLocationsPage() {
  // API hooks
  const { 
    loading,
    getSubLocations, 
    createSubLocation,
    updateSubLocation,
    deleteSubLocation
  } = useSubLocations();

  const { getLocations: getLocationsList } = useLocations();

  // State for sub-locations and filters
  const [subLocations, setSubLocations] = useState<SubLocation[]>([]);
  const [totalSubLocations, setTotalSubLocations] = useState(0);
  const [searchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [locations, setLocations] = useState<Location[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedSubLocation, setSelectedSubLocation] = useState<SubLocation | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateSubLocationData>({
    name: '',
    location_id: 0
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadSubLocations();
    loadLocations();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadSubLocations = async () => {
    try {
      const filters: SubLocationsFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getSubLocations(filters);
      setSubLocations(response.sub_locations);
      setTotalSubLocations(response.pagination.total);
    } catch (error) {
      console.error('Failed to load sub locations:', error);
      Notification.error('Error', 'Failed to load sub locations');
    }
  };

  const loadLocations = async () => {
    try {
      const response = await getLocationsList({});
      setLocations(response.locations);
    } catch (error) {
      console.error('Failed to load locations:', error);
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      location_id: 0
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateSubLocationData, value: string | number) => {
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
    setSelectedSubLocation(null);
    setShowInsertModal(true);
  };

  const handleEdit = (subLocation: SubLocation) => {
    // Populate form with existing sub location data
    setFormData({
      name: subLocation.name,
      location_id: subLocation.location_id
    });
    setValidationErrors({});
    setSelectedSubLocation(subLocation);
    setShowEditModal(true);
  };

  const handleView = (subLocation: SubLocation) => {
    setSelectedSubLocation(subLocation);
    setShowViewModal(true);
  };

  const handleDelete = (subLocation: SubLocation) => {
    Notification.delete(
      `Delete ${subLocation.name}`,
      `This will permanently remove "${subLocation.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteSubLocation(subLocation.id);
          Notification.success('Sub Location Deleted!', `${subLocation.name} has been deleted successfully.`);
          await loadSubLocations(); // Reload the sub locations list
        } catch (error) {
          console.error('Failed to delete sub location:', error);
          Notification.error('Error', 'Failed to delete sub location');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedSubLocation) {
        // Update existing sub location
        await updateSubLocation(selectedSubLocation.id, formData);
        Notification.success('Sub Location Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new sub location
        await createSubLocation(formData);
        Notification.success('Sub Location Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadSubLocations(); // Reload the sub locations list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save sub location:', error);
        Notification.error('Error', 'Failed to save sub location');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<SubLocation>[] = [
    {
      key: 'name',
      title: 'Sub Location Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'location',
      title: 'Location',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.location?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'district',
      title: 'District',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.location?.district?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'province',
      title: 'Province',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.location?.district?.province?.name || 'N/A'}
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
  const actions: TableAction<SubLocation>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Sub Locations</h1>
        <p className="text-gray-600 mt-2">Manage sub locations and their locations</p>
      </div>

      {/* Sub Locations Table */}
      <Table
        data={subLocations}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search sub locations..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Sub Locations List"
        description={`Showing ${subLocations.length} of ${totalSubLocations} sub locations`}
        onAdd={handleInsert}
        addButtonText="Add Sub Location"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No sub locations found"
      />

      {/* Custom Pagination */}
      {!loading && subLocations.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalSubLocations / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalSubLocations / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalSubLocations)}</span> of{' '}
                <span className="font-medium">{totalSubLocations}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalSubLocations / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalSubLocations / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalSubLocations / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalSubLocations / itemsPerPage)}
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
        title="Add New Sub Location"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sub Location Name *</label>
            <Input
              type="text"
              placeholder="Enter sub location name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            {locations.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No locations available. Please add a location first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Location' },
                  ...locations.map((location) => ({
                    value: location.id.toString(),
                    label: `${location.name} (${location.district?.name || 'N/A'})`
                  }))
                ]}
                value={formData.location_id.toString()}
                onChange={(e) => handleFormChange('location_id', parseInt(e.target.value))}
                error={validationErrors.location_id}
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
              disabled={isSubmitting || locations.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Save Sub Location'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Sub Location"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sub Location Name *</label>
            <Input
              type="text"
              placeholder="Enter sub location name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            {locations.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No locations available. Please add a location first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Location' },
                  ...locations.map((location) => ({
                    value: location.id.toString(),
                    label: `${location.name} (${location.district?.name || 'N/A'})`
                  }))
                ]}
                value={formData.location_id.toString()}
                onChange={(e) => handleFormChange('location_id', parseInt(e.target.value))}
                error={validationErrors.location_id}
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
              disabled={isSubmitting || locations.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Update Sub Location'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Sub Location Details"
        size="md"
      >
        {selectedSubLocation && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sub Location Name</label>
              <p className="text-gray-900">{selectedSubLocation.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <p className="text-gray-900">{selectedSubLocation.location?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              <p className="text-gray-900">{selectedSubLocation.location?.district?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
              <p className="text-gray-900">{selectedSubLocation.location?.district?.province?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedSubLocation.created_at ? new Date(selectedSubLocation.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedSubLocation.updated_at ? new Date(selectedSubLocation.updated_at).toLocaleDateString() : 'N/A'}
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