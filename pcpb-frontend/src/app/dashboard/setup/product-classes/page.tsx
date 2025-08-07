'use client';

import React, { useState, useEffect } from 'react';
import { useProductClasses, ProductClass, ValidationError } from '@/hooks/useProductClasses';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function ProductClassesPage() {
  const {
    loading,
    getProductClasses,
    createProductClass,
    updateProductClass,
    deleteProductClass,
  } = useProductClasses();

  const [productClasses, setProductClasses] = useState<ProductClass[]>([]);
  const [totalProductClasses, setTotalProductClasses] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProductClass, setSelectedProductClass] = useState<ProductClass | null>(null);
  const [formData, setFormData] = useState<{ name: string; description?: string; status: 'Active' | 'Inactive' }>({ 
    name: '', 
    description: '', 
    status: 'Active' 
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewProductClass, setViewProductClass] = useState<ProductClass | null>(null);

  useEffect(() => {
    loadProductClasses();
  }, [currentPage, searchTerm, filterStatus]);

  const loadProductClasses = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
      };
      const response = await getProductClasses(filters);
      setProductClasses(response.productClasses);
      setTotalProductClasses(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load product classes');
      setProductClasses([]);
      setTotalProductClasses(0);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', status: 'Active' });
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
    setSelectedProductClass(null);
    setShowInsertModal(true);
  };

  const handleEdit = (productClass: ProductClass) => {
    setFormData({ 
      name: productClass.name, 
      description: productClass.description || '', 
      status: productClass.status
    });
    setValidationErrors({});
    setSelectedProductClass(productClass);
    setShowEditModal(true);
  };

  const handleDelete = (productClass: ProductClass) => {
    Notification.delete(
      `Delete ${productClass.name}`,
      `This will permanently remove "${productClass.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteProductClass(productClass.id);
          Notification.success('Product Class Deleted!', `${productClass.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadProductClasses();
        } catch {
          Notification.error('Error', 'Failed to delete product class');
        }
      }
    });
  };

  const handleView = (productClass: ProductClass) => {
    setViewProductClass(productClass);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedProductClass) {
        await updateProductClass(selectedProductClass.id, formData);
        Notification.success('Product Class Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createProductClass(formData);
        Notification.success('Product Class Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadProductClasses();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save product class');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<ProductClass>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: ProductClass) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: ProductClass) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: ProductClass) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
  ];

  const tableActions: TableAction<ProductClass>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Product Classes</h1>
          <p className="text-gray-600">Manage product classifications</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={filterStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <Table
        data={productClasses}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No product classes found"
        title="Product Classes List"
        description={`Showing ${productClasses.length} of ${totalProductClasses} product classes`}
        onAdd={handleInsert}
        addButtonText="Add Product Class"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Product Class"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Insecticides, Fungicides, Herbicides"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full border rounded px-3 py-2"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
              placeholder="Describe what this class is for (optional)"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.status}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('status', e.target.value as 'Active' | 'Inactive')}
              required
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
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
        title="Edit Product Class"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Insecticides, Fungicides, Herbicides"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full border rounded px-3 py-2"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
              placeholder="Describe what this class is for (optional)"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.status}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('status', e.target.value as 'Active' | 'Inactive')}
              required
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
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
        title="View Product Class"
        size="md"
      >
        {viewProductClass && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewProductClass.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{viewProductClass.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewProductClass.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewProductClass.status}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">
                {viewProductClass.created_at ? new Date(viewProductClass.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">
                {viewProductClass.updated_at ? new Date(viewProductClass.updated_at).toLocaleDateString() : 'N/A'}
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