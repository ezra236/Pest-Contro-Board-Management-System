'use client';

import React, { useState, useEffect } from 'react';
import { useCurrencies, Currency, ValidationError } from '@/hooks/useCurrencies';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function CurrenciesPage() {
  const {
    loading,
    getCurrencies,
    createCurrency,
    updateCurrency,
    deleteCurrency,
  } = useCurrencies();

  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [totalCurrencies, setTotalCurrencies] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<Currency | null>(null);
  const [formData, setFormData] = useState<{ name: string; code: string; symbol: string; status: 'Active' | 'Inactive' }>({ 
    name: '', 
    code: '',
    symbol: '',
    status: 'Active'
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewCurrency, setViewCurrency] = useState<Currency | null>(null);

  useEffect(() => {
    loadCurrencies();
  }, [currentPage, searchTerm, filterStatus]);

  const loadCurrencies = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
      };
      const response = await getCurrencies(filters);
      setCurrencies(response.currencies);
      setTotalCurrencies(response.pagination.total);
    } catch {
      Notification.error('Error', 'Failed to load currencies');
      setCurrencies([]);
      setTotalCurrencies(0);
    }
  };

  const resetForm = () => {
    setFormData({ name: '', code: '', symbol: '', status: 'Active' });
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
    setSelectedCurrency(null);
    setShowInsertModal(true);
  };

  const handleEdit = (currency: Currency) => {
    setFormData({ 
      name: currency.name, 
      code: currency.code,
      symbol: currency.symbol,
      status: currency.status
    });
    setValidationErrors({});
    setSelectedCurrency(currency);
    setShowEditModal(true);
  };

  const handleDelete = (currency: Currency) => {
    Notification.delete(
      `Delete ${currency.name}`,
      `This will permanently remove "${currency.name}" (${currency.code}) from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteCurrency(currency.id);
          Notification.success('Currency Deleted!', `${currency.name} has been deleted successfully.`);
          setCurrentPage(1);
          await loadCurrencies();
        } catch {
          Notification.error('Error', 'Failed to delete currency');
        }
      }
    });
  };

  const handleView = (currency: Currency) => {
    setViewCurrency(currency);
    setShowViewModal(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedCurrency) {
        await updateCurrency(selectedCurrency.id, formData);
        Notification.success('Currency Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createCurrency(formData);
        Notification.success('Currency Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      setCurrentPage(1);
      await loadCurrencies();
      resetForm();
    } catch (error) {
      if (error instanceof Error && 'validationErrors' in error) {
        const validationError = error as ValidationError;
        setValidationErrors(validationError.validationErrors || {});
      } else {
        Notification.error('Error', 'Failed to save currency');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Currency>[] = [
    {
      key: 'name',
      title: 'Name',
      render: (_value: unknown, record: Currency) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'code',
      title: 'Code',
      render: (_value: unknown, record: Currency) => (
        <span className="text-gray-600 font-mono">{record.code}</span>
      ),
      sortable: true,
    },
    {
      key: 'symbol',
      title: 'Symbol',
      render: (_value: unknown, record: Currency) => (
        <span className="text-gray-600">{record.symbol}</span>
      ),
      sortable: true,
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Currency) => (
        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
  ];

  const tableActions: TableAction<Currency>[] = [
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
          <h1 className="text-2xl font-bold text-gray-900">Foreign Currencies</h1>
          <p className="text-gray-600">Manage foreign currency codes and symbols</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <Input
              type="text"
              placeholder="Search currency name, code, or symbol..."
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
        data={currencies}
        columns={columns}
        actions={tableActions}
        loading={loading}
        searchable={false}
        paginated={true}
        pageSize={itemsPerPage}
        emptyMessage="No currencies found"
        title="Currencies List"
        description={`Showing ${currencies.length} of ${totalCurrencies} currencies`}
        onAdd={handleInsert}
        addButtonText="Add Currency"
      />

      <Modal
        isOpen={showInsertModal}
        onClose={() => setShowInsertModal(false)}
        title="Add Currency"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., US Dollar, Euro, British Pound"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Code *</label>
            <Input
              type="text"
              value={formData.code}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('code', e.target.value.toUpperCase())}
              placeholder="e.g., USD, EUR, GBP"
              error={validationErrors.code}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Symbol *</label>
            <Input
              type="text"
              value={formData.symbol}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('symbol', e.target.value)}
              placeholder="e.g., $, €, £"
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
        title="Edit Currency"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="e.g., US Dollar, Euro, British Pound"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Code *</label>
            <Input
              type="text"
              value={formData.code}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('code', e.target.value.toUpperCase())}
              placeholder="e.g., USD, EUR, GBP"
              error={validationErrors.code}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Symbol *</label>
            <Input
              type="text"
              value={formData.symbol}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('symbol', e.target.value)}
              placeholder="e.g., $, €, £"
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
        title="View Currency"
        size="md"
      >
        {viewCurrency && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{viewCurrency.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Code</label>
              <p className="text-gray-900 font-mono">{viewCurrency.code}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Symbol</label>
              <p className="text-gray-900">{viewCurrency.symbol}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-semibold ${viewCurrency.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{viewCurrency.status}</span>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created</label>
              <p className="text-gray-900">
                {viewCurrency.created_at ? new Date(viewCurrency.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
              <p className="text-gray-900">
                {viewCurrency.updated_at ? new Date(viewCurrency.updated_at).toLocaleDateString() : 'N/A'}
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