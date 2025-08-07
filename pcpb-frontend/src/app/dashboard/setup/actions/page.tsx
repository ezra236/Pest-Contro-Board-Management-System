'use client';

import React, { useState, useEffect } from 'react';
import { useActions, Action, ValidationError, ACTION_CATEGORIES } from '@/hooks/useActions';
import { usePests } from '@/hooks/usePests';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function ActionsPage() {
  const {
    loading,
    getActions,
    createAction,
    updateAction,
    deleteAction,
  } = useActions();

  const { getPests } = usePests();

  const [actions, setActions] = useState<Action[]>([]);
  const [totalActions, setTotalActions] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState<Action | null>(null);
  const [formData, setFormData] = useState<{ name: string; description?: string; status: 'Active' | 'Inactive'; category?: string; pest_id?: number }>({ name: '', description: '', status: 'Active', category: '', pest_id: undefined });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewAction, setViewAction] = useState<Action | null>(null);
  const [pests, setPests] = useState<Array<{ id: number; name: string }>>([]);

  useEffect(() => {
    loadActions();
    loadPests();
  }, [currentPage, searchTerm, filterStatus]);

  const loadActions = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
      };
      const response = await getActions(filters);
      setActions(response.actions);
      setTotalActions(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load actions');
      setActions([]);
      setTotalActions(0);
    }
  };

  const loadPests = async () => {
    try {
      const response = await getPests({ per_page: 1000 }); // Get all pests for dropdown
      setPests(response.pests.map(pest => ({ id: pest.id, name: pest.name })));
    } catch {
      console.error('Failed to load pests for dropdown');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', description: '', status: 'Active', category: '', pest_id: undefined });
    setValidationErrors({});
  };

  const handleFormChange = (field: keyof typeof formData, value: string | number | undefined) => {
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
    setSelectedAction(null);
    setShowInsertModal(true);
  };

  const handleEdit = (action: Action) => {
    setFormData({ 
      name: action.name, 
      description: action.description || '', 
      status: action.status,
      category: action.category || '',
      pest_id: action.pest_id || undefined
    });
    setValidationErrors({});
    setSelectedAction(action);
    setShowEditModal(true);
  };

  const handleDelete = (action: Action) => {
    Notification.delete(
      `Delete ${action.name}`,
      `This will permanently remove "${action.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteAction(action.id);
          Notification.success('Action Deleted!', `${action.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadActions();
        } catch {
          Notification.error('Error', 'Failed to delete action');
        }
      }
    });
  };

  const handleView = (action: Action) => {
    setViewAction(action);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedAction) {
        await updateAction(selectedAction.id, formData);
        Notification.success('Action Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createAction(formData);
        Notification.success('Action Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadActions();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save action');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Action>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: Action) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: Action) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Action) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
    {
      key: 'category',
      title: 'Category',
      render: (_value: unknown, record: Action) => (
        <span className="text-gray-600">{record.category || 'N/A'}</span>
      ),
    },
    {
      key: 'pest',
      title: 'Pest',
      render: (_value: unknown, record: Action) => (
        <span className="text-gray-600">{record.pest?.name || 'N/A'}</span>
      ),
    },
  ];

  const tableActions: TableAction<Action>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Actions</h1>
          <p className="text-gray-600">Manage actions</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        data={actions}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No actions found"
        title="Actions List"
        description={`Showing ${actions.length} of ${totalActions} actions`}
        onAdd={handleInsert}
        addButtonText="Add Action"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Action"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="Enter name"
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
              placeholder="Enter description"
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.category}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('category', e.target.value || undefined)}
            >
              <option value="">Select Category</option>
              {ACTION_CATEGORIES.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pest</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.pest_id || ''}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('pest_id', e.target.value ? parseInt(e.target.value) : undefined)}
            >
              <option value="">Select Pest</option>
              {pests.map(pest => (
                <option key={pest.id} value={pest.id}>{pest.name}</option>
              ))}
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
        title="Edit Action"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="Enter name"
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
              placeholder="Enter description"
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
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.category}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('category', e.target.value || undefined)}
            >
              <option value="">Select Category</option>
              {ACTION_CATEGORIES.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pest</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.pest_id || ''}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('pest_id', e.target.value ? parseInt(e.target.value) : undefined)}
            >
              <option value="">Select Pest</option>
              {pests.map(pest => (
                <option key={pest.id} value={pest.id}>{pest.name}</option>
              ))}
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
        title="View Action"
        size="md"
      >
        {viewAction && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewAction.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{viewAction.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewAction.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewAction.status}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <p className="text-gray-900">{viewAction.category || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pest</label>
              <p className="text-gray-900">{viewAction.pest?.name || 'N/A'}</p>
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