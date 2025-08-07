'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Modal } from '@/components/ui/Modal';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useProductMilestones, ProductMilestone, ProductMilestonesFilters, CreateProductMilestoneData, ValidationError, Product, MilestoneCode } from '@/hooks/useProductMilestones';

export default function ProductMilestonesPage() {
  const { 
    loading,
    getProductMilestones, 
    createProductMilestone,
    updateProductMilestone,
    deleteProductMilestone
  } = useProductMilestones();

  const [milestones, setMilestones] = useState<ProductMilestone[]>([]);
  const [totalMilestones, setTotalMilestones] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [codes, setCodes] = useState<MilestoneCode[]>([]);
  const [searchTerm] = useState('');
  const [productFilter, setProductFilter] = useState<number | ''>('');
  const [milestoneCodeFilter, setMilestoneCodeFilter] = useState<number | ''>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'id',
    direction: 'asc'
  });

  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<ProductMilestone | null>(null);

  const [formData, setFormData] = useState<CreateProductMilestoneData>({
    product_id: 0,
    milestone_code_id: 0,
    description: '',
    duration_days: 1
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadProductMilestones();
  }, [currentPage, itemsPerPage, searchTerm, productFilter, milestoneCodeFilter, sortConfig]);

  const loadProductMilestones = async () => {
    try {
      const filters: ProductMilestonesFilters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        product_id: productFilter || undefined,
        milestone_code_id: milestoneCodeFilter || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction
      };

      const response = await getProductMilestones(filters);
      setMilestones(response.milestones);
      setTotalMilestones(response.pagination.total);
      setProducts(response.products || []);
      setCodes(response.codes || []);
    } catch (error) {
      console.error('Failed to load product milestones:', error);
      Notification.error('Error', 'Failed to load product milestones');
    }
  };

  const resetForm = () => {
    setFormData({
      product_id: 0,
      milestone_code_id: 0,
      description: '',
      duration_days: 1
    });
    setValidationErrors({});
  };

  const handleFormChange = (field: keyof CreateProductMilestoneData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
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

  const handleInsert = () => {
    resetForm();
    setSelectedMilestone(null);
    setShowInsertModal(true);
  };

  const handleEdit = (milestone: ProductMilestone) => {
    setFormData({
      product_id: milestone.product_id,
      milestone_code_id: milestone.milestone_code_id,
      description: milestone.description,
      duration_days: milestone.duration_days
    });
    setValidationErrors({});
    setSelectedMilestone(milestone);
    setShowEditModal(true);
  };

  const handleView = (milestone: ProductMilestone) => {
    setSelectedMilestone(milestone);
    setShowViewModal(true);
  };

  const handleDelete = (milestone: ProductMilestone) => {
    Notification.delete(
      `Delete Milestone`,
      `This will permanently remove this milestone from the system. This action cannot be undone.`
    ).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteProductMilestone(milestone.id);
          Notification.success('Milestone Deleted!', 'Milestone has been deleted successfully.');
          await loadProductMilestones();
        } catch (error) {
          console.error('Failed to delete milestone:', error);
          Notification.error('Error', 'Failed to delete milestone');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      if (selectedMilestone) {
        await updateProductMilestone(selectedMilestone.id, formData);
        Notification.success('Milestone Updated!', 'Milestone has been updated successfully.');
        setShowEditModal(false);
      } else {
        await createProductMilestone(formData);
        Notification.success('Milestone Created!', 'Milestone has been created successfully.');
        setShowInsertModal(false);
      }
      
      await loadProductMilestones();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        console.error('Failed to save milestone:', error);
        Notification.error('Error', 'Failed to save milestone');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Table columns configuration
  const columns: TableColumn<ProductMilestone>[] = [
    {
      key: 'product',
      title: 'Product',
      sortable: true,
      render: (value, record) => (
        <div className="font-medium text-gray-900">{record.product?.name || 'N/A'}</div>
      )
    },
    {
      key: 'milestone_code',
      title: 'Milestone Code',
      render: (value, record) => (
        <div>
          <div className="font-medium text-gray-900">{record.milestone_code?.name || 'N/A'}</div>
          <div className="text-xs text-gray-500">{record.milestone_code?.code || ''}</div>
        </div>
      )
    },
    {
      key: 'description',
      title: 'Description',
      render: (value) => (
        <div className="max-w-xs truncate" title={value}>
          <span className="text-sm text-gray-600">{value}</span>
        </div>
      )
    },
    {
      key: 'duration_days',
      title: 'Duration (Days)',
      sortable: true,
      render: (value) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value} days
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
  const actions: TableAction<ProductMilestone>[] = [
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
        <h1 className="text-3xl font-bold text-gray-900">Product Registration Milestones</h1>
        <p className="text-gray-600 mt-2">Manage product registration milestones and their durations</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Product</label>
            <Select
              options={[
                { value: '', label: 'All Products' },
                ...products.map((product) => ({
                  value: product.id.toString(),
                  label: product.name
                }))
              ]}
              value={productFilter.toString()}
              onChange={(e) => setProductFilter(e.target.value ? parseInt(e.target.value) : '')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Milestone Code</label>
            <Select
              options={[
                { value: '', label: 'All Milestone Codes' },
                ...codes.map((code) => ({
                  value: code.id.toString(),
                  label: `${code.name} (${code.code})`
                }))
              ]}
              value={milestoneCodeFilter.toString()}
              onChange={(e) => setMilestoneCodeFilter(e.target.value ? parseInt(e.target.value) : '')}
            />
          </div>
        </div>
      </div>

      {/* Milestones Table */}
      <Table
        data={milestones}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search milestones..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Product Registration Milestones"
        description={`Showing ${milestones.length} of ${totalMilestones} milestones`}
        onAdd={handleInsert}
        addButtonText="Add Milestone"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No milestones found"
      />

      {/* Custom Pagination */}
      {!loading && milestones.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalMilestones / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalMilestones / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalMilestones)}</span> of{' '}
                <span className="font-medium">{totalMilestones}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalMilestones / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalMilestones / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalMilestones / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalMilestones / itemsPerPage)}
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
        title="Add Product Registration Milestone"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Product *</label>
            <Select
              options={[
                { value: '', label: 'Select Product' },
                ...products.map((product) => ({
                  value: product.id.toString(),
                  label: product.name
                }))
              ]}
              value={formData.product_id.toString()}
              onChange={(e) => handleFormChange('product_id', parseInt(e.target.value))}
              error={validationErrors.product_id}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Milestone Code *</label>
            <Select
              options={[
                { value: '', label: 'Select Milestone Code' },
                ...codes.map((code) => ({
                  value: code.id.toString(),
                  label: `${code.name} (${code.code})`
                }))
              ]}
              value={formData.milestone_code_id.toString()}
              onChange={(e) => handleFormChange('milestone_code_id', parseInt(e.target.value))}
              error={validationErrors.milestone_code_id}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              rows={4}
              className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-200"
              placeholder="Enter milestone description..."
              required
            />
            {validationErrors.description && (
              <div className="text-red-600 text-sm mt-1">{validationErrors.description}</div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Approximate Duration in Days *</label>
            <Input
              type="number"
              value={formData.duration_days}
              onChange={(e) => handleFormChange('duration_days', Number(e.target.value))}
              min={1}
              error={validationErrors.duration_days}
              placeholder="Enter duration in days..."
              required
            />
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
              {isSubmitting ? 'Saving...' : 'Save Milestone'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Product Registration Milestone"
        size="lg"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Product *</label>
            <Select
              options={[
                { value: '', label: 'Select Product' },
                ...products.map((product) => ({
                  value: product.id.toString(),
                  label: product.name
                }))
              ]}
              value={formData.product_id.toString()}
              onChange={(e) => handleFormChange('product_id', parseInt(e.target.value))}
              error={validationErrors.product_id}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Milestone Code *</label>
            <Select
              options={[
                { value: '', label: 'Select Milestone Code' },
                ...codes.map((code) => ({
                  value: code.id.toString(),
                  label: `${code.name} (${code.code})`
                }))
              ]}
              value={formData.milestone_code_id.toString()}
              onChange={(e) => handleFormChange('milestone_code_id', parseInt(e.target.value))}
              error={validationErrors.milestone_code_id}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleFormChange('description', e.target.value)}
              rows={4}
              className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-200"
              placeholder="Enter milestone description..."
              required
            />
            {validationErrors.description && (
              <div className="text-red-600 text-sm mt-1">{validationErrors.description}</div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Approximate Duration in Days *</label>
            <Input
              type="number"
              value={formData.duration_days}
              onChange={(e) => handleFormChange('duration_days', Number(e.target.value))}
              min={1}
              error={validationErrors.duration_days}
              placeholder="Enter duration in days..."
              required
            />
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
              {isSubmitting ? 'Saving...' : 'Update Milestone'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Milestone Details"
        size="md"
      >
        {selectedMilestone && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
              <p className="text-gray-900">{selectedMilestone.product?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Milestone Code</label>
              <p className="text-gray-900">{selectedMilestone.milestone_code?.name || 'N/A'}</p>
              <p className="text-sm text-gray-600">{selectedMilestone.milestone_code?.code || ''}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{selectedMilestone.description}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
              <p className="text-gray-900">{selectedMilestone.duration_days} days</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedMilestone.created_at ? new Date(selectedMilestone.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedMilestone.updated_at ? new Date(selectedMilestone.updated_at).toLocaleDateString() : 'N/A'}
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