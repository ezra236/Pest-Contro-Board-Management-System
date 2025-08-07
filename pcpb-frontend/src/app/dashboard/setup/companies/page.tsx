'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Notification } from '@/components/ui/Notification';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { useCompanies, Company, CompaniesFilters, CreateCompanyData, ValidationError } from '@/hooks/useCompanies';

export default function CompaniesPage() {
  // API hook
  const { 
    loading,
    getCompanies, 
    createCompany,
    updateCompany,
    deleteCompany
  } = useCompanies();

  // State for companies and filters
  const [companies, setCompanies] = useState<Company[]>([]);
  const [totalCompanies, setTotalCompanies] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCompanyType, setFilterCompanyType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [filterOptions, setFilterOptions] = useState<{
    company_types: any[];
  }>({
    company_types: []
  });

  // Modal states
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  // Form state
  const [formData, setFormData] = useState<CreateCompanyData>({
    name: '',
    address: '',
    street: '',
    company_type_id: 0
  });

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCompanies();
  }, [currentPage, itemsPerPage, searchTerm, filterCompanyType]);

  const loadCompanies = async () => {
    try {
      const filters: CompaniesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        company_type: filterCompanyType || undefined,
        sort_by: 'name',
        sort_direction: 'asc'
      };

      const response = await getCompanies(filters);
      setCompanies(response.companies);
      setTotalCompanies(response.pagination.total);
      setTotalPages(response.pagination.last_page);
      setFilterOptions(response.filter_options);
    } catch (error) {
      console.error('Failed to load companies:', error);
      Notification.error('Error', 'Failed to load companies');
    }
  };

  // Reset form helper
  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      street: '',
      company_type_id: 0
    });
    setValidationErrors({});
  };

  // Handle form field changes
  const handleFormChange = (field: keyof CreateCompanyData, value: string | number | undefined) => {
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
    setSelectedCompany(null);
    setShowInsertModal(true);
  };

  const handleEdit = (company: Company) => {
    // Populate form with existing company data
    setFormData({
      name: company.name,
      address: company.address || '',
      street: company.street || '',
      company_type_id: company.company_type_id
    });
    setValidationErrors({});
    setSelectedCompany(company);
    setShowEditModal(true);
  };

  const handleView = (company: Company) => {
    setSelectedCompany(company);
    setShowViewModal(true);
  };

  const handleDelete = (company: Company) => {
    Notification.delete(
      `Delete ${company.name}`,
      `This will permanently remove "${company.name}" from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteCompany(company.id);
          Notification.success('Company Deleted!', `${company.name} has been deleted successfully.`);
          await loadCompanies(); // Reload the companies list
        } catch (error) {
          console.error('Failed to delete company:', error);
          Notification.error('Error', 'Failed to delete company');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedCompany) {
        // Update existing company
        await updateCompany(selectedCompany.id, formData);
        Notification.success('Company Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        // Create new company
        await createCompany(formData);
        Notification.success('Company Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      
      await loadCompanies(); // Reload the companies list
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save company:', error);
        Notification.error('Error', 'Failed to save company');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<Company>[] = [
    {
      key: 'name',
      title: 'Company Name',
      render: (value, record) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true
    },
    {
      key: 'company_type',
      title: 'Company Type',
      render: (value, record) => (
        <span className="text-gray-600">{record.company_type?.name || 'N/A'}</span>
      ),
      sortable: true
    },
    {
      key: 'address',
      title: 'Address',
      render: (value, record) => (
        <span className="text-gray-600">{record.address || 'N/A'}</span>
      )
    },
    {
      key: 'street',
      title: 'Street',
      render: (value, record) => (
        <span className="text-gray-600">{record.street || 'N/A'}</span>
      )
    }
  ];

  // Table actions configuration
  const actions: TableAction<Company>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Companies</h1>
        <p className="text-gray-600 mt-2">Manage company information and details</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search companies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Type</label>
            <Select
              options={[
                { value: '', label: 'All Types' },
                ...filterOptions.company_types.map((type: any) => ({
                  value: type.name,
                  label: type.name
                }))
              ]}
              value={filterCompanyType}
              onChange={(e) => setFilterCompanyType(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Companies Table */}
      <Table
        data={companies}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No companies found"
        title="Companies List"
        description={`Showing ${companies.length} of ${totalCompanies} companies`}
        onAdd={handleInsert}
        addButtonText="Add Company"
      />

      {/* Insert Modal */}
      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add New Company"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                error={validationErrors.name}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Type *</label>
              <Select
                options={[
                  { value: '', label: 'Select Company Type' },
                  ...filterOptions.company_types.map((type: any) => ({
                    value: type.id,
                    label: type.name
                  }))
                ]}
                value={formData.company_type_id}
                onChange={(e) => handleFormChange('company_type_id', parseInt(e.target.value))}
                error={validationErrors.company_type_id}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <Input
                type="text"
                value={formData.address}
                onChange={(e) => handleFormChange('address', e.target.value)}
                error={validationErrors.address}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Street</label>
              <Input
                type="text"
                value={formData.street}
                onChange={(e) => handleFormChange('street', e.target.value)}
                error={validationErrors.street}
              />
            </div>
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
              {isSubmitting ? 'Saving...' : 'Save Company'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Company"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Name *</label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => handleFormChange('name', e.target.value)}
                error={validationErrors.name}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Company Type *</label>
              <Select
                options={[
                  { value: '', label: 'Select Company Type' },
                  ...filterOptions.company_types.map((type: any) => ({
                    value: type.id,
                    label: type.name
                  }))
                ]}
                value={formData.company_type_id}
                onChange={(e) => handleFormChange('company_type_id', parseInt(e.target.value))}
                error={validationErrors.company_type_id}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <Input
                type="text"
                value={formData.address}
                onChange={(e) => handleFormChange('address', e.target.value)}
                error={validationErrors.address}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Street</label>
              <Input
                type="text"
                value={formData.street}
                onChange={(e) => handleFormChange('street', e.target.value)}
                error={validationErrors.street}
              />
            </div>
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
              {isSubmitting ? 'Saving...' : 'Update Company'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Company Details"
        size="lg"
      >
        {selectedCompany && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <p className="text-gray-900">{selectedCompany.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Type</label>
                <p className="text-gray-900">{selectedCompany.company_type?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <p className="text-gray-900">{selectedCompany.address || 'N/A'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
                <p className="text-gray-900">{selectedCompany.street || 'N/A'}</p>
              </div>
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