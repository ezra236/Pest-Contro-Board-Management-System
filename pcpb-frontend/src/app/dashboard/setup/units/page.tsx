'use client';

import React, { useState, useEffect } from 'react';
import { useUnits, Unit, ValidationError } from '@/hooks/useUnits';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function UnitsPage() {
  const {
    loading,
    getUnits,
    createUnit,
    updateUnit,
    deleteUnit,
  } = useUnits();

  const [units, setUnits] = useState<Unit[]>([]);
  const [totalUnits, setTotalUnits] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [formData, setFormData] = useState<{ name: string; symbol: string; status: 'Active' | 'Inactive'; description?: string }>({ 
    name: '', 
    symbol: '', 
    status: 'Active',
    description: ''
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewUnit, setViewUnit] = useState<Unit | null>(null);

  useEffect(() => {
    loadUnits();
  }, [currentPage, searchTerm, filterStatus]);

  const loadUnits = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
      };
      const response = await getUnits(filters);
      setUnits(response.units);
      setTotalUnits(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load units');
      setUnits([]);
      setTotalUnits(0);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', symbol: '', status: 'Active', description: '' });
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
    setSelectedUnit(null);
    setShowInsertModal(true);
  };

  const handleEdit = (unit: Unit) => {
    setFormData({ 
      name: unit.name, 
      symbol: unit.symbol,
      status: unit.status,
      description: unit.description || ''
    });
    setValidationErrors({});
    setSelectedUnit(unit);
    setShowEditModal(true);
  };

  const handleDelete = (unit: Unit) => {
    Notification.delete(
      `Delete ${unit.name}`,
      `This will permanently remove "${unit.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteUnit(unit.id);
          Notification.success('Unit Deleted!', `${unit.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadUnits();
        } catch {
          Notification.error('Error', 'Failed to delete unit');
        }
      }
    });
  };

  const handleView = (unit: Unit) => {
    setViewUnit(unit);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedUnit) {
        await updateUnit(selectedUnit.id, formData);
        Notification.success('Unit Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createUnit(formData);
        Notification.success('Unit Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadUnits();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save unit');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Unit>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: Unit) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'symbol',
      title: 'Symbol',
      render: (_value: unknown, record: Unit) => (
        <span className="text-gray-600 font-mono">{record.symbol}</span>
      ),
      sortable: true,
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Unit) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: Unit) => (
        <span className="text-gray-600">{record.description || 'N/A'}</span>
      ),
    },
  ];

  const tableActions: TableAction<Unit>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Units in Use</h1>
          <p className="text-gray-600">Manage measurement units and their symbols</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search name or symbol..."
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
        data={units}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No units found"
        title="Units List"
        description={`Showing ${units.length} of ${totalUnits} units`}
        onAdd={handleInsert}
        addButtonText="Add Unit"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Unit"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Kilogram, Liter, Meter"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Symbol *</label>
            <Input
              type="text"
              value={formData.symbol}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('symbol', e.target.value)}
              placeholder="e.g., kg, L, m"
              error={validationErrors.symbol}
              required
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full border rounded px-3 py-2"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
              placeholder="Describe this unit (optional)"
              rows={3}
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
        title="Edit Unit"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., Kilogram, Liter, Meter"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Symbol *</label>
            <Input
              type="text"
              value={formData.symbol}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('symbol', e.target.value)}
              placeholder="e.g., kg, L, m"
              error={validationErrors.symbol}
              required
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full border rounded px-3 py-2"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
              placeholder="Describe this unit (optional)"
              rows={3}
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
        title="View Unit"
        size="md"
      >
        {viewUnit && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewUnit.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Symbol</label>
              <p className="text-gray-900 font-mono">{viewUnit.symbol}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewUnit.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewUnit.status}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{viewUnit.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">
                {viewUnit.created_at ? new Date(viewUnit.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">
                {viewUnit.updated_at ? new Date(viewUnit.updated_at).toLocaleDateString() : 'N/A'}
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