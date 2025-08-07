'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { usePremises, Premises, PremisesFilters, CreatePremisesData, ValidationError, LicenseType, PremisesType } from '@/hooks/usePremises';
import { useStreets, Street } from '@/hooks/useStreets';

export default function PremisesPage() {
  // API hooks
  const { 
    loading,
    getPremises, 
    createPremises,
    updatePremises,
    deletePremises
  } = usePremises();

  const { getStreets: getStreetsList } = useStreets();

  // State for premises and filters
  const [premises, setPremises] = useState<Premises[]>([]);
  const [totalPremises, setTotalPremises] = useState(0);
  const [searchTerm] = useState('');
  const [licenseTypeFilter, setLicenseTypeFilter] = useState<number | ''>('');
  const [premisesTypeFilter, setPremisesTypeFilter] = useState<number | ''>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [licenseTypes, setLicenseTypes] = useState<LicenseType[]>([]);
  const [premisesTypes, setPremisesTypes] = useState<PremisesType[]>([]);
  const [streets, setStreets] = useState<Street[]>([]);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedPremises, setSelectedPremises] = useState<Premises | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreatePremisesData>({
    name: '',
    address: '',
    street_id: undefined,
    license_type_id: 0,
    premises_type_id: undefined
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadPremises();
    loadRelatedData();
  }, [currentPage, itemsPerPage, searchTerm, licenseTypeFilter, premisesTypeFilter, sortConfig]);

  const loadPremises = async () => {
    try {
      const filters: PremisesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        license_type_id: licenseTypeFilter || undefined,
        premises_type_id: premisesTypeFilter || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getPremises(filters);
      setPremises(response.premises);
      setTotalPremises(response.pagination.total);
    } catch (error) {
      console.error('Failed to load premises:', error);
      Notification.error('Error', 'Failed to load premises');
    }
  };

  const loadRelatedData = async () => {
    try {
      // Get the data from the premises API response which includes licenseTypes and premisesTypes
      const filters: PremisesFilters = {
        page: 1,
        per_page: 1,
        sort_by: 'name',
        sort_direction: 'asc'
      };

      const response = await getPremises(filters);
      
      // The API response includes licenseTypes and premisesTypes
      if (response.licenseTypes) {
        setLicenseTypes(response.licenseTypes);
      }
      if (response.premisesTypes) {
        setPremisesTypes(response.premisesTypes);
      }

      // Load streets separately
      const streetsResponse = await getStreetsList();
      setStreets(streetsResponse.streets);
    } catch (error) {
      console.error('Failed to load related data:', error);
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      street_id: undefined,
      license_type_id: 0,
      premises_type_id: undefined
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreatePremisesData, value: string | number | undefined) => {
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
    setSelectedPremises(null);
    setShowInsertModal(true);
  };

  const handleEdit = (premises: Premises) => {
    // Populate form with existing premises data
    setFormData({
      name: premises.name,
      address: premises.address,
      street_id: premises.street_id,
      license_type_id: premises.license_type_id,
      premises_type_id: premises.premises_type_id
    });
    setValidationErrors({});
    setSelectedPremises(premises);
    setShowEditModal(true);
  };

  const handleView = (premises: Premises) => {
    setSelectedPremises(premises);
    setShowViewModal(true);
  };

  const handleDelete = (premises: Premises) => {
    Notification.delete(
      `Delete ${premises.name}`,
      `This will permanently remove "${premises.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deletePremises(premises.id);
          Notification.success('Premises Deleted!', `${premises.name} has been deleted successfully.`);
          await loadPremises(); // Reload the premises list
        } catch (error) {
          console.error('Failed to delete premises:', error);
          Notification.error('Error', 'Failed to delete premises');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedPremises) {
        // Update existing premises
        await updatePremises(selectedPremises.id, formData);
        Notification.success('Premises Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new premises
        await createPremises(formData);
        Notification.success('Premises Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadPremises(); // Reload the premises list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save premises:', error);
        Notification.error('Error', 'Failed to save premises');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Premises>[] = [
    {
      key: 'name',
      title: 'Premises Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'address',
      title: 'Address',
      render: (value) => (
        <span className="text-sm text-gray-600">{value}</span>
      )
    },
    {
      key: 'street',
      title: 'Street',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.street?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'licenseType',
      title: 'License Type',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.licenseType?.name || 'N/A'}
        </span>
      )
    },
    {
      key: 'premisesType',
      title: 'Premises Type',
      render: (value, record) => (
        <span className="text-sm text-gray-600">
          {record.premisesType?.name || 'N/A'}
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
    }
  ];

  // Table actions configuration
  const actions: TableAction<Premises>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Premises</h1>
        <p className="text-gray-600 mt-2">Manage premises and their licensing information</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Type</label>
            <Select
              options={[
                { value: '', label: 'All License Types' },
                ...licenseTypes.map((type) => ({
                  value: type.id.toString(),
                  label: type.name
                }))
              ]}
              value={licenseTypeFilter.toString()}
              onChange={(e) => setLicenseTypeFilter(e.target.value ? parseInt(e.target.value) : '')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Premises Type</label>
            <Select
              options={[
                { value: '', label: 'All Premises Types' },
                ...premisesTypes.map((type) => ({
                  value: type.id.toString(),
                  label: type.name
                }))
              ]}
              value={premisesTypeFilter.toString()}
              onChange={(e) => setPremisesTypeFilter(e.target.value ? parseInt(e.target.value) : '')}
            />
          </div>
        </div>
      </div>

      {/* Premises Table */}
      <Table
        data={premises}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search premises..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Premises List"
        description={`Showing ${premises.length} of ${totalPremises} premises`}
        onAdd={handleInsert}
        addButtonText="Add Premises"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No premises found"
      />

      {/* Custom Pagination */}
      {!loading && premises.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalPremises / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalPremises / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalPremises)}</span> of{' '}
                <span className="font-medium">{totalPremises}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalPremises / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalPremises / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalPremises / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalPremises / itemsPerPage)}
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
        title="Add New Premises"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              placeholder="Enter premises name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
            <Input
              type="text"
              placeholder="Enter premises address"
              value={formData.address}
              onChange={(e) => handleFormChange('address', e.target.value)}
              error={validationErrors.address}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Street (Optional)</label>
            <Select
              options={[
                { value: '', label: 'Select Street' },
                ...streets.map((street) => ({
                  value: street.id.toString(),
                  label: `${street.town?.name || 'Unknown'} - ${street.name}`
                }))
              ]}
              value={formData.street_id?.toString() || ''}
              onChange={(e) => handleFormChange('street_id', e.target.value ? parseInt(e.target.value) : undefined)}
              error={validationErrors.street_id}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Type *</label>
            {licenseTypes.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No license types available. Please add a license type first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select License Type' },
                  ...licenseTypes.map((type) => ({
                    value: type.id.toString(),
                    label: type.name
                  }))
                ]}
                value={formData.license_type_id.toString()}
                onChange={(e) => handleFormChange('license_type_id', parseInt(e.target.value))}
                error={validationErrors.license_type_id}
                required
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Premises Type (Optional)</label>
            {premisesTypes.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No premises types available. Please add a premises type first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Premises Type' },
                  ...premisesTypes.map((type) => ({
                    value: type.id.toString(),
                    label: type.name
                  }))
                ]}
                value={formData.premises_type_id?.toString() || ''}
                onChange={(e) => handleFormChange('premises_type_id', e.target.value ? parseInt(e.target.value) : undefined)}
                error={validationErrors.premises_type_id}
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
              disabled={isSubmitting || licenseTypes.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Save Premises'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Premises"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              placeholder="Enter premises name"
              value={formData.name}
              onChange={(e) => handleFormChange('name', e.target.value)}
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
            <Input
              type="text"
              placeholder="Enter premises address"
              value={formData.address}
              onChange={(e) => handleFormChange('address', e.target.value)}
              error={validationErrors.address}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Street (Optional)</label>
            <Select
              options={[
                { value: '', label: 'Select Street' },
                ...streets.map((street) => ({
                  value: street.id.toString(),
                  label: `${street.town?.name || 'Unknown'} - ${street.name}`
                }))
              ]}
              value={formData.street_id?.toString() || ''}
              onChange={(e) => handleFormChange('street_id', e.target.value ? parseInt(e.target.value) : undefined)}
              error={validationErrors.street_id}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Type *</label>
            {licenseTypes.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No license types available. Please add a license type first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select License Type' },
                  ...licenseTypes.map((type) => ({
                    value: type.id.toString(),
                    label: type.name
                  }))
                ]}
                value={formData.license_type_id.toString()}
                onChange={(e) => handleFormChange('license_type_id', parseInt(e.target.value))}
                error={validationErrors.license_type_id}
                required
              />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Premises Type (Optional)</label>
            {premisesTypes.length === 0 ? (
              <div className="p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded">
                No premises types available. Please add a premises type first.
              </div>
            ) : (
              <Select
                options={[
                  { value: '', label: 'Select Premises Type' },
                  ...premisesTypes.map((type) => ({
                    value: type.id.toString(),
                    label: type.name
                  }))
                ]}
                value={formData.premises_type_id?.toString() || ''}
                onChange={(e) => handleFormChange('premises_type_id', e.target.value ? parseInt(e.target.value) : undefined)}
                error={validationErrors.premises_type_id}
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
              disabled={isSubmitting || licenseTypes.length === 0}
              icon={isSubmitting ? 'fas fa-spinner fa-spin' : 'fas fa-save'}
            >
              {isSubmitting ? 'Saving...' : 'Update Premises'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Premises Details"
        size="md"
      >
        {selectedPremises && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{selectedPremises.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <p className="text-gray-900">{selectedPremises.address}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
              <p className="text-gray-900">{selectedPremises.street?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">License Type</label>
              <p className="text-gray-900">{selectedPremises.licenseType?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Premises Type</label>
              <p className="text-gray-900">{selectedPremises.premisesType?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedPremises.created_at ? new Date(selectedPremises.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedPremises.updated_at ? new Date(selectedPremises.updated_at).toLocaleDateString() : 'N/A'}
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