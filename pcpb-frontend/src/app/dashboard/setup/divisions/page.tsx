'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useDivisions, Division, DivisionsFilters, CreateDivisionData, ValidationError } from '@/hooks/useDivisions';
import { useDistricts, District } from '@/hooks/useDistricts';

export default function DivisionsPage() {
  // API hooks
  const { 
    loading,
    getDivisions, 
    createDivision,
    updateDivision,
    deleteDivision
  } = useDivisions();

  const { getDistricts: getDistrictsList } = useDistricts();

  // State for divisions and filters
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [totalDivisions, setTotalDivisions] = useState(0);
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
  const [selectedDivision, setSelectedDivision] = useState<Division | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateDivisionData>({
    name: '',
    district_id: 0
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadDivisions();
    loadDistricts();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadDivisions = async () => {
    try {
      const filters: DivisionsFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getDivisions(filters);
      setDivisions(response.divisions);
      setTotalDivisions(response.pagination.total);
    } catch (error) {
      console.error('Failed to load divisions:', error);
      Notification.error('Error', 'Failed to load divisions');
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
  const handleFormChange = (field: keyof CreateDivisionData, value: string | number) => {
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
    setSelectedDivision(null);
    setShowInsertModal(true);
  };

  const handleEdit = (division: Division) => {
    // Populate form with existing division data
    setFormData({
      name: division.name,
      district_id: division.district_id
    });
    setValidationErrors({});
    setSelectedDivision(division);
    setShowEditModal(true);
  };

  const handleView = (division: Division) => {
    setSelectedDivision(division);
    setShowViewModal(true);
  };

  const handleDelete = (division: Division) => {
    Notification.delete(
      `Delete ${division.name}`,
      `This will permanently remove "${division.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteDivision(division.id);
          Notification.success('Division Deleted!', `${division.name} has been deleted successfully.`);
          await loadDivisions(); // Reload the divisions list
        } catch (error) {
          console.error('Failed to delete division:', error);
          Notification.error('Error', 'Failed to delete division');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedDivision) {
        // Update existing division
        await updateDivision(selectedDivision.id, formData);
        Notification.success('Division Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new division
        await createDivision(formData);
        Notification.success('Division Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadDivisions(); // Reload the divisions list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save division:', error);
        Notification.error('Error', 'Failed to save division');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Division>[] = [
    {
      key: 'name',
      title: 'Division Name',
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
  const actions: TableAction<Division>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Divisions</h1>
        <p className="text-gray-600 mt-2">Manage divisions and their districts</p>
      </div>

      {/* Divisions Table */}
      <Table
        data={divisions}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search divisions..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Divisions List"
        description={`Showing ${divisions.length} of ${totalDivisions} divisions`}
        onAdd={handleInsert}
        addButtonText="Add Division"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No divisions found"
      />

      {/* Custom Pagination */}
      {!loading && divisions.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalDivisions / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalDivisions / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalDivisions)}</span> of{' '}
                <span className="font-medium">{totalDivisions}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalDivisions / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalDivisions / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalDivisions / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalDivisions / itemsPerPage)}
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
        title="Add New Division"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Division Name *</label>
            <Input
              type="text"
              placeholder="Enter division name"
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
              {isSubmitting ? 'Saving...' : 'Save Division'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Division"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Division Name *</label>
            <Input
              type="text"
              placeholder="Enter division name"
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
              {isSubmitting ? 'Saving...' : 'Update Division'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Division Details"
        size="md"
      >
        {selectedDivision && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Division Name</label>
              <p className="text-gray-900">{selectedDivision.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
              <p className="text-gray-900">{selectedDivision.district?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
              <p className="text-gray-900">{selectedDivision.district?.province?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedDivision.created_at ? new Date(selectedDivision.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedDivision.updated_at ? new Date(selectedDivision.updated_at).toLocaleDateString() : 'N/A'}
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