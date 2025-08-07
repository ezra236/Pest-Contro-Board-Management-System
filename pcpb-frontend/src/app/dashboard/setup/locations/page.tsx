'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useLocations, Location, LocationsFilters, CreateLocationData, ValidationError } from '@/hooks/useLocations';
import { useDistricts, District } from '@/hooks/useDistricts';

export default function LocationsPage() {
  // API hooks
  const { 
    loading,
    getLocations, 
    createLocation,
    updateLocation,
    deleteLocation
  } = useLocations();

  const { getDistricts: getDistrictsList } = useDistricts();

  // State for locations and filters
  const [locations, setLocations] = useState<Location[]>([]);
  const [totalLocations, setTotalLocations] = useState(0);
  const [searchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [districts, setDistricts] = useState<District[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateLocationData>({
    name: '',
    district_id: 0
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadLocations();
    loadDistricts();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadLocations = async () => {
    try {
      const filters: LocationsFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getLocations(filters);
      setLocations(response.locations);
      setTotalLocations(response.pagination.total);
    } catch (error) {
      console.error('Failed to load locations:', error);
      Notification.error('Error', 'Failed to load locations');
    }
  };

  const loadDistricts = async () => {
    try {
      const response = await getDistrictsList({});
      setDistricts(response.districts);
    } catch (error) {
      console.error('Failed to load districts:', error);
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      district_id: 0
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateLocationData, value: string | number) => {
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
    setSelectedLocation(null);
    setShowInsertModal(true);
  };

  const handleEdit = (location: Location) => {
    // Populate form with existing location data
    setFormData({
      name: location.name,
      district_id: location.district_id
    });
    setValidationErrors({});
    setSelectedLocation(location);
    setShowEditModal(true);
  };

  const handleView = (location: Location) => {
    setSelectedLocation(location);
    setShowViewModal(true);
  };

  const handleDelete = (location: Location) => {
    Notification.delete(
      `Delete ${location.name}`,
      `This will permanently remove "${location.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteLocation(location.id);
          Notification.success('Location Deleted!', `${location.name} has been deleted successfully.`);
          await loadLocations(); // Reload the locations list
        } catch (error) {
          console.error('Failed to delete location:', error);
          Notification.error('Error', 'Failed to delete location');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedLocation) {
        // Update existing location
        await updateLocation(selectedLocation.id, formData);
        Notification.success('Location Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new location
        await createLocation(formData);
        Notification.success('Location Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadLocations(); // Reload the locations list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save location:', error);
        Notification.error('Error', 'Failed to save location');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Location>[] = [
    {
      key: 'name',
      title: 'Location Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'district',
      title: 'District',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.district?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'province',
      title: 'Province',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.district?.province?.name || 'N/A'}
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
  const actions: TableAction<Location>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Locations</h1>
        <p className="text-gray-600 mt-2">Manage locations and their districts</p>
      </div>

      {/* Locations Table */}
      <Table
        data={locations}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search locations..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Locations List"
        description={`Showing ${locations.length} of ${totalLocations} locations`}
        onAdd={handleInsert}
        addButtonText="Add Location"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No locations found"
      />

      {/* Custom Pagination */}
      {!loading && locations.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalLocations / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalLocations / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalLocations)}</span> of{' '}
                <span className="font-medium">{totalLocations}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalLocations / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalLocations / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalLocations / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalLocations / itemsPerPage)}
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
        title="Add New Location"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location Name *</label>
            <Input
              type="text"
              placeholder="Enter location name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">District *</label>
            {districts.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No districts available. Please add a district first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select District' },
                  ...districts.map((district) => ({
                    value: district.id.toString(),
                    label: `${district.name} (${district.province?.name || 'N/A'})`
                  }))
                ]}
                value={formData.district_id.toString()}
                onChange={(e) => handleFormChange('district_id', parseInt(e.target.value))}
                error={validationErrors.district_id}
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
              disabled={isSubmitting || districts.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Save Location'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Location"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location Name *</label>
            <Input
              type="text"
              placeholder="Enter location name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">District *</label>
            {districts.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No districts available. Please add a district first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select District' },
                  ...districts.map((district) => ({
                    value: district.id.toString(),
                    label: `${district.name} (${district.province?.name || 'N/A'})`
                  }))
                ]}
                value={formData.district_id.toString()}
                onChange={(e) => handleFormChange('district_id', parseInt(e.target.value))}
                error={validationErrors.district_id}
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
              disabled={isSubmitting || districts.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Update Location'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Location Details"
        size="md"
      >
        {selectedLocation && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location Name</label>
              <p className="text-gray-900">{selectedLocation.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              <p className="text-gray-900">{selectedLocation.district?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
              <p className="text-gray-900">{selectedLocation.district?.province?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedLocation.created_at ? new Date(selectedLocation.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedLocation.updated_at ? new Date(selectedLocation.updated_at).toLocaleDateString() : 'N/A'}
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