'use client';

import React, { useState, useEffect } from 'react';
import { useFormulations, Formulation, ValidationError } from '@/hooks/useFormulations';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function FormulationsPage() {
  const {
    loading,
    getFormulations,
    createFormulation,
    updateFormulation,
    deleteFormulation,
  } = useFormulations();

  const [formulations, setFormulations] = useState<Formulation[]>([]);
  const [totalFormulations, setTotalFormulations] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFormulation, setSelectedFormulation] = useState<Formulation | null>(null);
  const [formData, setFormData] = useState<{ name: string; description?: string; status: 'Active' | 'Inactive' }>({ 
    name: '', 
    description: '', 
    status: 'Active' 
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewFormulation, setViewFormulation] = useState<Formulation | null>(null);

  useEffect(() => {
    loadFormulations();
  }, [currentPage, searchTerm, filterStatus]);

  const loadFormulations = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
      };
      const response = await getFormulations(filters);
      setFormulations(response.formulations);
      setTotalFormulations(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load formulations');
      setFormulations([]);
      setTotalFormulations(0);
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
    setSelectedFormulation(null);
    setShowInsertModal(true);
  };

  const handleEdit = (formulation: Formulation) => {
    setFormData({ 
      name: formulation.name, 
      description: formulation.description || '', 
      status: formulation.status
    });
    setValidationErrors({});
    setSelectedFormulation(formulation);
    setShowEditModal(true);
  };

  const handleDelete = (formulation: Formulation) => {
    Notification.delete(
      `Delete ${formulation.name}`,
      `This will permanently remove "${formulation.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteFormulation(formulation.id);
          Notification.success('Formulation Deleted!', `${formulation.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadFormulations();
        } catch {
          Notification.error('Error', 'Failed to delete formulation');
        }
      }
    });
  };

  const handleView = (formulation: Formulation) => {
    setViewFormulation(formulation);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedFormulation) {
        await updateFormulation(selectedFormulation.id, formData);
        Notification.success('Formulation Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createFormulation(formData);
        Notification.success('Formulation Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadFormulations();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save formulation');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Formulation>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: Formulation) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: Formulation) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Formulation) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
  ];

  const tableActions: TableAction<Formulation>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Formulations</h1>
          <p className="text-gray-600">Manage product formulations</p>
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
        data={formulations}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No formulations found"
        title="Formulations List"
        description={`Showing ${formulations.length} of ${totalFormulations} formulations`}
        onAdd={handleInsert}
        addButtonText="Add Formulation"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Formulation"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Liquid, Powder, Granular"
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
              placeholder="Describe this formulation type (optional)"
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
        title="Edit Formulation"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Liquid, Powder, Granular"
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
              placeholder="Describe this formulation type (optional)"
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
        title="View Formulation"
        size="md"
      >
        {viewFormulation && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewFormulation.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{viewFormulation.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewFormulation.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewFormulation.status}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">
                {viewFormulation.created_at ? new Date(viewFormulation.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">
                {viewFormulation.updated_at ? new Date(viewFormulation.updated_at).toLocaleDateString() : 'N/A'}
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