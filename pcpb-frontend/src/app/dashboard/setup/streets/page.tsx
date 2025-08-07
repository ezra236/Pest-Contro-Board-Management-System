'use client';

import React, { useState, useEffect } from 'react';
import { useStreets, Street, ValidationError } from '@/hooks/useStreets';
import { useTowns } from '@/hooks/useTowns';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function StreetsPage() {
  const {
    loading,
    getStreets,
    createStreet,
    updateStreet,
    deleteStreet,
  } = useStreets();

  const { getTowns } = useTowns();

  const [streets, setStreets] = useState<Street[]>([]);
  const [totalStreets, setTotalStreets] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTownId, setFilterTownId] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedStreet, setSelectedStreet] = useState<Street | null>(null);
  const [formData, setFormData] = useState<{ name: string; town_id: number; status: 'Active' | 'Inactive' }>({ 
    name: '', 
    town_id: 0,
    status: 'Active'
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewStreet, setViewStreet] = useState<Street | null>(null);
  const [towns, setTowns] = useState<Array<{ id: number; name: string }>>([]);

  useEffect(() => {
    loadStreets();
    loadTowns();
  }, [currentPage, searchTerm, filterTownId]);

  const loadStreets = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        town_id: filterTownId ? parseInt(filterTownId) : undefined,
      };
      const response = await getStreets(filters);
      setStreets(response.streets);
      setTotalStreets(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load streets');
      setStreets([]);
      setTotalStreets(0);
    }
  };

  const loadTowns = async () => {
    try {
      const response = await getTowns();
      setTowns(response.towns);
    } catch {
      console.error('Failed to load towns');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', town_id: 0, status: 'Active' });
    setValidationErrors({});
  };

  const handleFormChange = (field: keyof typeof formData, value: string | number) => {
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
    setSelectedStreet(null);
    setShowInsertModal(true);
  };

  const handleEdit = (street: Street) => {
    setFormData({ 
      name: street.name, 
      town_id: street.town_id,
      status: street.status
    });
    setValidationErrors({});
    setSelectedStreet(street);
    setShowEditModal(true);
  };

  const handleDelete = (street: Street) => {
    Notification.delete(
      `Delete ${street.name}`,
      `This will permanently remove "${street.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteStreet(street.id);
          Notification.success('Street Deleted!', `${street.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadStreets();
        } catch {
          Notification.error('Error', 'Failed to delete street');
        }
      }
    });
  };

  const handleView = (street: Street) => {
    setViewStreet(street);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedStreet) {
        await updateStreet(selectedStreet.id, formData);
        Notification.success('Street Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createStreet(formData);
        Notification.success('Street Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadStreets();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save street');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Street>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: Street) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'town',
      title: 'Town',
      render: (_value: unknown, record: Street) => (
        <span className="text-gray-600">{record.town?.name || 'N/A'}</span>
      ),
      sortable: true,
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Street) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
  ];

  const tableActions: TableAction<Street>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Streets</h1>
          <p className="text-gray-600">Manage street addresses and their towns</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search street name..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              icon="fas fa-search"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Town</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={filterTownId}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setFilterTownId(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Towns</option>
              {towns.map(town => (
                <option key={town.id} value={town.id}>{town.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <Table
        data={streets}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No streets found"
        title="Streets List"
        description={`Showing ${streets.length} of ${totalStreets} streets`}
        onAdd={handleInsert}
        addButtonText="Add Street"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Street"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Main Street, Oak Avenue"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Town *</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.town_id}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('town_id', parseInt(e.target.value))}
              required
            >
              <option value="">Select Town</option>
              {towns.map(town => (
                <option key={town.id} value={town.id}>{town.name}</option>
              ))}
            </select>
            {validationErrors.town_id && (
              <p className="text-red-600 text-sm mt-1">{validationErrors.town_id}</p>
            )}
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
        title="Edit Street"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Main Street, Oak Avenue"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Town *</label>
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.town_id}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleFormChange('town_id', parseInt(e.target.value))}
              required
            >
              <option value="">Select Town</option>
              {towns.map(town => (
                <option key={town.id} value={town.id}>{town.name}</option>
              ))}
            </select>
            {validationErrors.town_id && (
              <p className="text-red-600 text-sm mt-1">{validationErrors.town_id}</p>
            )}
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
        title="View Street"
        size="md"
      >
        {viewStreet && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewStreet.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Town</label>
              <p className="text-gray-900">{viewStreet.town?.name || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewStreet.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewStreet.status}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">
                {viewStreet.created_at ? new Date(viewStreet.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">
                {viewStreet.updated_at ? new Date(viewStreet.updated_at).toLocaleDateString() : 'N/A'}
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