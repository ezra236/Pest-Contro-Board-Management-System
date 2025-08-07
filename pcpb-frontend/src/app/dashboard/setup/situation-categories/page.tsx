'use client';

import React, { useState, useEffect } from 'react';
import { useSituationCategories, SituationCategory, ValidationError } from '@/hooks/useSituationCategories';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function SituationCategoriesPage() {
  const {
    loading,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useSituationCategories();

  const [categories, setCategories] = useState<SituationCategory[]>([]);
  const [totalCategories, setTotalCategories] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SituationCategory | null>(null);
  const [formData, setFormData] = useState<{ name: string }>({ name: '' });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
  }, [currentPage, searchTerm]);

  const loadCategories = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
      };
      const response = await getCategories(filters);
      setCategories(response.data);
      setTotalCategories(response.total);
    } catch (error) {
      Notification.error('Error', 'Failed to load categories');
      setCategories([]);
      setTotalCategories(0);
    }
  };

  const resetForm = () => {
    setFormData({ name: '' });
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
    setSelectedCategory(null);
    setShowInsertModal(true);
  };

  const handleEdit = (category: SituationCategory) => {
    setFormData({ name: category.name });
    setValidationErrors({});
    setSelectedCategory(category);
    setShowEditModal(true);
  };

  const handleDelete = (category: SituationCategory) => {
    Notification.delete(
      `Delete ${category.name}`,
      `This will permanently remove "${category.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteCategory(category.id);
          Notification.success('Category Deleted!', `${category.name} has been deleted successfully.`);
          await loadCategories();
        } catch (error) {
          Notification.error('Error', 'Failed to delete category');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedCategory) {
        await updateCategory(selectedCategory.id, formData);
        Notification.success('Category Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createCategory(formData);
        Notification.success('Category Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      await loadCategories();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save category');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<SituationCategory>[] = [
    {
      key: 'name',
      title: 'Category Name',
      render: (_value: unknown, record: SituationCategory) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
  ];

  const actions: TableAction<SituationCategory>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Situation Categories</h1>
          <p className="text-gray-600">Manage situation categories</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search categories..."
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
        data={categories}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No categories found"
        title="Categories List"
        description={`Showing ${categories.length} of ${totalCategories} categories`}
        onAdd={handleInsert}
        addButtonText="Add Category"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Category"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="Enter category name"
              error={validationErrors.name}
              required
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
        title="Edit Category"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="Enter category name"
              error={validationErrors.name}
              required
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
    </div>
  );
} 