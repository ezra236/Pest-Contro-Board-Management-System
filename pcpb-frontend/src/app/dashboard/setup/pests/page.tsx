'use client';

import React, { useState, useEffect } from 'react';
import { usePests, Pest, ValidationError } from '@/hooks/usePests';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function PestsPage() {
  const {
    loading,
    getPests,
    createPest,
    updatePest,
    deletePest,
  } = usePests();

  const [pests, setPests] = useState<Pest[]>([]);
  const [totalPests, setTotalPests] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPest, setSelectedPest] = useState<Pest | null>(null);
  const [formData, setFormData] = useState<{ name: string; scientific_name?: string; description?: string; status: 'Active' | 'Inactive' }>({ name: '', scientific_name: '', description: '', status: 'Active' });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewPest, setViewPest] = useState<Pest | null>(null);

  useEffect(() => {
    loadPests();
  }, [currentPage, searchTerm, filterStatus]);

  const loadPests = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
      };
      const response = await getPests(filters);
      setPests(response.pests);
      setTotalPests(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load pests');
      setPests([]);
      setTotalPests(0);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', scientific_name: '', description: '', status: 'Active' });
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
    setSelectedPest(null);
    setShowInsertModal(true);
  };

  const handleEdit = (pest: Pest) => {
    setFormData({ 
      name: pest.name, 
      scientific_name: pest.scientific_name || '', 
      description: pest.description || '', 
      status: pest.status 
    });
    setValidationErrors({});
    setSelectedPest(pest);
    setShowEditModal(true);
  };

  const handleDelete = (pest: Pest) => {
    Notification.delete(
      `Delete ${pest.name}`,
      `This will permanently remove "${pest.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deletePest(pest.id);
          Notification.success('Pest Deleted!', `${pest.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadPests();
        } catch {
          Notification.error('Error', 'Failed to delete pest');
        }
      }
    });
  };

  const handleView = (pest: Pest) => {
    setViewPest(pest);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedPest) {
        await updatePest(selectedPest.id, formData);
        Notification.success('Pest Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createPest(formData);
        Notification.success('Pest Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadPests();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save pest');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Pest>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: Pest) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'scientific_name',
      title: 'Scientific Name',
      render: (_value: unknown, record: Pest) => (
        <span className="text-gray-600">{record.scientific_name || 'N/A'}</span>
      ),
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: Pest) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Pest) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
  ];

  const actions: TableAction<Pest>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Pests</h1>
          <p className="text-gray-600">Manage pests</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search name or scientific name..."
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
        data={pests}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No pests found"
        title="Pests List"
        description={`Showing ${pests.length} of ${totalPests} pests`}
        onAdd={handleInsert}
        addButtonText="Add Pest"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Pest"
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Scientific Name</label>
            <Input
              type="text"
              value={formData.scientific_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('scientific_name', e.target.value)}
              placeholder="Enter scientific name"
              error={validationErrors.scientific_name}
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
        title="Edit Pest"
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Scientific Name</label>
            <Input
              type="text"
              value={formData.scientific_name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('scientific_name', e.target.value)}
              placeholder="Enter scientific name"
              error={validationErrors.scientific_name}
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
        title="View Pest"
        size="md"
      >
        {viewPest && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewPest.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Scientific Name</label>
              <p className="text-gray-900">{viewPest.scientific_name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{viewPest.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewPest.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewPest.status}</span>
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