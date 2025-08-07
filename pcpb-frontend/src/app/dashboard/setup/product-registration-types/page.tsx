'use client';

import React, { useState, useEffect } from 'react';
import { useProductRegistrationTypes, ProductRegistrationType, ValidationError } from '@/hooks/useProductRegistrationTypes';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function ProductRegistrationTypesPage() {
  const {
    loading,
    getProductRegistrationTypes,
    createProductRegistrationType,
    updateProductRegistrationType,
    deleteProductRegistrationType,
  } = useProductRegistrationTypes();

  const [productRegistrationTypes, setProductRegistrationTypes] = useState<ProductRegistrationType[]>([]);
  const [totalProductRegistrationTypes, setTotalProductRegistrationTypes] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProductRegistrationType, setSelectedProductRegistrationType] = useState<ProductRegistrationType | null>(null);
  const [formData, setFormData] = useState<{ name: string; description?: string }>({ 
    name: '', 
    description: '' 
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewProductRegistrationType, setViewProductRegistrationType] = useState<ProductRegistrationType | null>(null);

  useEffect(() => {
    loadProductRegistrationTypes();
  }, [currentPage, searchTerm]);

  const loadProductRegistrationTypes = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
      };
      const response = await getProductRegistrationTypes(filters);
      setProductRegistrationTypes(response.productRegistrationTypes);
      setTotalProductRegistrationTypes(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load product registration types');
      setProductRegistrationTypes([]);
      setTotalProductRegistrationTypes(0);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '' });
    setValidationErrors({});
  };

  const handleFormChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleInsert = () => {
    resetForm();
    setSelectedProductRegistrationType(null);
    setShowInsertModal(true);
  };

  const handleEdit = (productRegistrationType: ProductRegistrationType) => {
    setFormData({ 
      name: productRegistrationType.name, 
      description: productRegistrationType.description || ''
    });
    setValidationErrors({});
    setSelectedProductRegistrationType(productRegistrationType);
    setShowEditModal(true);
  };

  const handleDelete = (productRegistrationType: ProductRegistrationType) => {
    Notification.delete(
      `Delete ${productRegistrationType.name}`,
      `This will permanently remove "${productRegistrationType.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteProductRegistrationType(productRegistrationType.id);
          Notification.success('Product Registration Type Deleted!', `${productRegistrationType.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadProductRegistrationTypes();
        } catch {
          Notification.error('Error', 'Failed to delete product registration type');
        }
      }
    });
  };

  const handleView = (productRegistrationType: ProductRegistrationType) => {
    setViewProductRegistrationType(productRegistrationType);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedProductRegistrationType) {
        await updateProductRegistrationType(selectedProductRegistrationType.id, formData);
        Notification.success('Product Registration Type Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createProductRegistrationType(formData);
        Notification.success('Product Registration Type Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadProductRegistrationTypes();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save product registration type');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<ProductRegistrationType>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: ProductRegistrationType) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: ProductRegistrationType) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      ),
    },
  ];

  const tableActions: TableAction<ProductRegistrationType>[] = [
    {
      key: 'view',
      label: 'View',
      icon: 'fas fa-eye',
      variant: 'info',
      onClick: handleView,
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: 'fas fa-edit',
      variant: 'primary',
      onClick: handleEdit,
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: 'fas fa-trash',
      variant: 'danger',
      onClick: handleDelete,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Registration Types</h1>
          <p className="text-gray-600">Manage product registration type classifications</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search name..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              icon="fas fa-search"
            />
          </div>
        </div>
      </div>

      <Table
        data={productRegistrationTypes}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No product registration types found"
        title="Product Registration Types List"
        description={`Showing ${productRegistrationTypes.length} of ${totalProductRegistrationTypes} product registration types`}
        onAdd={handleInsert}
        addButtonText="Add Registration Type"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Product Registration Type"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Full Registration, Provisional Registration"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <Input
              type="text"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('description', e.target.value)}
              placeholder="Describe this registration type (optional)"
              error={validationErrors.description}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowInsertModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
            >
              Create
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Product Registration Type"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Full Registration, Provisional Registration"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <Input
              type="text"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('description', e.target.value)}
              placeholder="Describe this registration type (optional)"
              error={validationErrors.description}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowEditModal(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
            >
              Update
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="View Product Registration Type"
        size="md"
      >
        {viewProductRegistrationType && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewProductRegistrationType.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{viewProductRegistrationType.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">
                {viewProductRegistrationType.created_at ? new Date(viewProductRegistrationType.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">
                {viewProductRegistrationType.updated_at ? new Date(viewProductRegistrationType.updated_at).toLocaleDateString() : 'N/A'}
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