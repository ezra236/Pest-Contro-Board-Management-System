'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useTowns, Town, TownsFilters, CreateTownData, ValidationError } from '@/hooks/useTowns';
import { useSubLocations, SubLocation } from '@/hooks/useSubLocations';

export default function TownsPage() {
  // API hooks
  const { 
    loading,
    getTowns, 
    createTown,
    updateTown,
    deleteTown
  } = useTowns();

  const { getSubLocations: getSubLocationsList } = useSubLocations();

  // State for towns and filters
  const [towns, setTowns] = useState<Town[]>([]);
  const [totalTowns, setTotalTowns] = useState(0);
  const [searchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [subLocations, setSubLocations] = useState<SubLocation[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedTown, setSelectedTown] = useState<Town | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateTownData>({
    name: '',
    sub_location_id: 0
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadTowns();
    loadSubLocations();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadTowns = async () => {
    try {
      const filters: TownsFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getTowns(filters);
      setTowns(response.towns);
      setTotalTowns(response.pagination.total);
    } catch (error) {
      console.error('Failed to load towns:', error);
      Notification.error('Error', 'Failed to load towns');
    }
  };

  const loadSubLocations = async () => {
    try {
      const response = await getSubLocationsList({});
      setSubLocations(response.sub_locations);
    } catch (error) {
      console.error('Failed to load sub locations:', error);
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      sub_location_id: 0
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateTownData, value: string | number) => {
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
    setSelectedTown(null);
    setShowInsertModal(true);
  };

  const handleEdit = (town: Town) => {
    // Populate form with existing town data
    setFormData({
      name: town.name,
      sub_location_id: town.sub_location_id
    });
    setValidationErrors({});
    setSelectedTown(town);
    setShowEditModal(true);
  };

  const handleView = (town: Town) => {
    setSelectedTown(town);
    setShowViewModal(true);
  };

  const handleDelete = (town: Town) => {
    Notification.delete(
      `Delete ${town.name}`,
      `This will permanently remove "${town.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteTown(town.id);
          Notification.success('Town Deleted!', `${town.name} has been deleted successfully.`);
          await loadTowns(); // Reload the towns list
        } catch (error) {
          console.error('Failed to delete town:', error);
          Notification.error('Error', 'Failed to delete town');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedTown) {
        // Update existing town
        await updateTown(selectedTown.id, formData);
        Notification.success('Town Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new town
        await createTown(formData);
        Notification.success('Town Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadTowns(); // Reload the towns list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save town:', error);
        Notification.error('Error', 'Failed to save town');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Town>[] = [
    {
      key: 'name',
      title: 'Town/Village Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'sub_location',
      title: 'Sub Location',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.sub_location?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'location',
      title: 'Location',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.sub_location?.location?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'district',
      title: 'District',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.sub_location?.location?.district?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'province',
      title: 'Province',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.sub_location?.location?.district?.province?.name || 'N/A'}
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
  const actions: TableAction<Town>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Towns & Villages</h1>
        <p className="text-gray-600 mt-2">Manage towns and villages and their sub locations</p>
      </div>

      {/* Towns Table */}
      <Table
        data={towns}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search towns..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Towns & Villages List"
        description={`Showing ${towns.length} of ${totalTowns} towns`}
        onAdd={handleInsert}
        addButtonText="Add Town/Village"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No towns found"
      />

      {/* Custom Pagination */}
      {!loading && towns.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalTowns / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalTowns / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalTowns)}</span> of{' '}
                <span className="font-medium">{totalTowns}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalTowns / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalTowns / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalTowns / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalTowns / itemsPerPage)}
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
        title="Add New Town/Village"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Town/Village Name *</label>
            <Input
              type="text"
              placeholder="Enter town/village name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sub Location *</label>
            {subLocations.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No sub locations available. Please add a sub location first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Sub Location' },
                  ...subLocations.map((subLocation) => ({
                    value: subLocation.id.toString(),
                    label: `${subLocation.name} (${subLocation.location?.name || 'N/A'})`
                  }))
                ]}
                value={formData.sub_location_id.toString()}
                onChange={(e) => handleFormChange('sub_location_id', parseInt(e.target.value))}
                error={validationErrors.sub_location_id}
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
              disabled={isSubmitting || subLocations.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Save Town/Village'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Town/Village"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Town/Village Name *</label>
            <Input
              type="text"
              placeholder="Enter town/village name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Sub Location *</label>
            {subLocations.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No sub locations available. Please add a sub location first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Sub Location' },
                  ...subLocations.map((subLocation) => ({
                    value: subLocation.id.toString(),
                    label: `${subLocation.name} (${subLocation.location?.name || 'N/A'})`
                  }))
                ]}
                value={formData.sub_location_id.toString()}
                onChange={(e) => handleFormChange('sub_location_id', parseInt(e.target.value))}
                error={validationErrors.sub_location_id}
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
              disabled={isSubmitting || subLocations.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Update Town/Village'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Town/Village Details"
        size="md"
      >
        {selectedTown && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Town/Village Name</label>
              <p className="text-gray-900">{selectedTown.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sub Location</label>
              <p className="text-gray-900">{selectedTown.sub_location?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <p className="text-gray-900">{selectedTown.sub_location?.location?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              <p className="text-gray-900">{selectedTown.sub_location?.location?.district?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
              <p className="text-gray-900">{selectedTown.sub_location?.location?.district?.province?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedTown.created_at ? new Date(selectedTown.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedTown.updated_at ? new Date(selectedTown.updated_at).toLocaleDateString() : 'N/A'}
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