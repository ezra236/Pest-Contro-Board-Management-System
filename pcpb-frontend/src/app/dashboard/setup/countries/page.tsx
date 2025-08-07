'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useCountries, Country, CountriesFilters, CreateCountryData, ValidationError } from '@/hooks/useCountries';

export default function CountriesPage() {
  // API hooks
  const { 
    loading,
    getCountries, 
    createCountry,
    updateCountry,
    deleteCountry
  } = useCountries();

  // State for countries and filters
  const [countries, setCountries] = useState<Country[]>([]);
  const [totalCountries, setTotalCountries] = useState(0);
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
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateCountryData>({
    name: '',
    code: '',
    iso3: '',
    phone_code: '',
    currency: '',
    region: '',
    status: true
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCountries();
  }, [currentPage, itemsPerPage, searchTerm, sortConfig]);

  const loadCountries = async () => {
    try {
      const filters: CountriesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getCountries(filters);
      setCountries(response.countries);
      setTotalCountries(response.pagination.total);
    } catch (error) {
      console.error('Failed to load countries:', error);
      Notification.error('Error', 'Failed to load countries');
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      iso3: '',
      phone_code: '',
      currency: '',
      region: '',
      status: true
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateCountryData, value: string | boolean) => {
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
    setSelectedCountry(null);
    setShowInsertModal(true);
  };

  const handleEdit = (country: Country) => {
    // Populate form with existing country data
    setFormData({
      name: country.name,
      code: country.code,
      iso3: country.iso3 || '',
      phone_code: country.phone_code || '',
      currency: country.currency || '',
      region: country.region || '',
      status: country.status
    });
    setValidationErrors({});
    setSelectedCountry(country);
    setShowEditModal(true);
  };

  const handleView = (country: Country) => {
    setSelectedCountry(country);
    setShowViewModal(true);
  };

  const handleDelete = (country: Country) => {
    Notification.delete(
      `Delete ${country.name}`,
      `This will permanently remove "${country.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCountry(country.id);
          Notification.success('Country Deleted!', `${country.name} has been deleted successfully.`);
          await loadCountries(); // Reload the countries list
        } catch (error) {
          console.error('Failed to delete country:', error);
          Notification.error('Error', 'Failed to delete country');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedCountry) {
        // Update existing country
        await updateCountry(selectedCountry.id, formData);
        Notification.success('Country Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new country
        await createCountry(formData);
        Notification.success('Country Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadCountries(); // Reload the countries list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save country:', error);
        Notification.error('Error', 'Failed to save country');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Country>[] = [
    {
      key: 'name',
      title: 'Country Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'code',
      title: 'Code',
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-600">{value}</span>
      )
    },
    {
      key: 'iso3',
      title: 'ISO3',
      render: (value) => (
        <span className="text-sm text-gray-600">{value || 'N/A'}</span>
      )
    },
    {
      key: 'phone_code',
      title: 'Phone Code',
      render: (value) => (
        <span className="text-sm text-gray-600">{value || 'N/A'}</span>
      )
    },
    {
      key: 'currency',
      title: 'Currency',
      render: (value) => (
        <span className="text-sm text-gray-600">{value || 'N/A'}</span>
      )
    },
    {
      key: 'region',
      title: 'Region',
      render: (value) => (
        <span className="text-sm text-gray-600">{value || 'N/A'}</span>
      )
    },
    {
      key: 'status',
      title: 'Status',
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs ${
          value ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
        }`}>
          {value ? 'Active' : 'Inactive'}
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
  const actions: TableAction<Country>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Countries</h1>
        <p className="text-gray-600 mt-2">Manage countries and their information</p>
      </div>

      {/* Countries Table */}
      <Table
        data={countries}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search countries..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Countries List"
        description={`Showing ${countries.length} of ${totalCountries} countries`}
        onAdd={handleInsert}
        addButtonText="Add Country"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No countries found"
      />

      {/* Custom Pagination */}
      {!loading && countries.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalCountries / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalCountries / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalCountries)}</span> of{' '}
                <span className="font-medium">{totalCountries}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalCountries / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalCountries / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalCountries / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalCountries / itemsPerPage)}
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
        title="Add New Country"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <Input
                type="text"
                placeholder="Enter country name"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                error={validationErrors.name}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Code (ISO 2-letter) *</label>
              <Input
                type="text"
                placeholder="e.g., US, GB"
                value={formData.code}
                onChange={(e) => handleFormChange('code', e.target.value.toUpperCase())}
                error={validationErrors.code}
                maxLength={2}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ISO3 (3-letter)</label>
              <Input
                type="text"
                placeholder="e.g., USA, GBR"
                value={formData.iso3}
                onChange={(e) => handleFormChange('iso3', e.target.value.toUpperCase())}
                error={validationErrors.iso3}
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Code</label>
              <Input
                type="text"
                placeholder="e.g., +1, +44"
                value={formData.phone_code}
                onChange={(e) => handleFormChange('phone_code', e.target.value)}
                error={validationErrors.phone_code}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
              <Input
                type="text"
                placeholder="e.g., USD, EUR"
                value={formData.currency}
                onChange={(e) => handleFormChange('currency', e.target.value.toUpperCase())}
                error={validationErrors.currency}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Region</label>
              <Input
                type="text"
                placeholder="e.g., North America, Europe"
                value={formData.region}
                onChange={(e) => handleFormChange('region', e.target.value)}
                error={validationErrors.region}
              />
            </div>
          </div>
          <div>
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={formData.status}
                onChange={(e) => handleFormChange('status', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Active</span>
            </label>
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
              {isSubmitting ? 'Saving...' : 'Save Country'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Country"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
              <Input
                type="text"
                placeholder="Enter country name"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                error={validationErrors.name}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Code (ISO 2-letter) *</label>
              <Input
                type="text"
                placeholder="e.g., US, GB"
                value={formData.code}
                onChange={(e) => handleFormChange('code', e.target.value.toUpperCase())}
                error={validationErrors.code}
                maxLength={2}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">ISO3 (3-letter)</label>
              <Input
                type="text"
                placeholder="e.g., USA, GBR"
                value={formData.iso3}
                onChange={(e) => handleFormChange('iso3', e.target.value.toUpperCase())}
                error={validationErrors.iso3}
                maxLength={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Code</label>
              <Input
                type="text"
                placeholder="e.g., +1, +44"
                value={formData.phone_code}
                onChange={(e) => handleFormChange('phone_code', e.target.value)}
                error={validationErrors.phone_code}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
              <Input
                type="text"
                placeholder="e.g., USD, EUR"
                value={formData.currency}
                onChange={(e) => handleFormChange('currency', e.target.value.toUpperCase())}
                error={validationErrors.currency}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Region</label>
              <Input
                type="text"
                placeholder="e.g., North America, Europe"
                value={formData.region}
                onChange={(e) => handleFormChange('region', e.target.value)}
                error={validationErrors.region}
              />
            </div>
          </div>
          <div>
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={formData.status}
                onChange={(e) => handleFormChange('status', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
              />
              <span className="ml-2 text-sm text-gray-700">Active</span>
            </label>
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
              {isSubmitting ? 'Saving...' : 'Update Country'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Country Details"
        size="md"
      >
        {selectedCountry && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <p className="text-gray-900">{selectedCountry.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
                <p className="text-gray-900">{selectedCountry.code}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ISO3</label>
                <p className="text-gray-900">{selectedCountry.iso3 || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Code</label>
                <p className="text-gray-900">{selectedCountry.phone_code || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                <p className="text-gray-900">{selectedCountry.currency || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
                <p className="text-gray-900">{selectedCountry.region || 'N/A'}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <p className="text-gray-900">
                {selectedCountry.status ? (
                  <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs">Active</span>
                ) : (
                  <span className="px-2 py-1 bg-red-200 text-red-800 rounded text-xs">Inactive</span>
                )}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedCountry.created_at ? new Date(selectedCountry.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedCountry.updated_at ? new Date(selectedCountry.updated_at).toLocaleDateString() : 'N/A'}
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