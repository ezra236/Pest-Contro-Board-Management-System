'use client';

import React, { useState, useEffect } from 'react';
import { useSituations, Situation, CreateSituationData } from '@/hooks/useSituations';
import { Table, TableColumn, TableAction } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Form';
import { Notification } from '@/components/ui/Notification';

export default function SituationsPage() {
  const {
    loading,
    getSituations,
    getSituationCategories,
    createSituation,
    updateSituation,
    deleteSituation,
  } = useSituations();

  const [situations, setSituations] = useState<Situation[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [totalSituations, setTotalSituations] = useState(0);
  const [searchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' }>({
    key: 'name',
    direction: 'asc'
  });

  const [showInsertModal, setShowInsertModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedSituation, setSelectedSituation] = useState<Situation | null>(null);
  const [formData, setFormData] = useState<CreateSituationData>({
    name: '',
    description: '',
    status: 'Active',
    situation_type_id: 0,
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadSituations();
  }, [currentPage, itemsPerPage, searchTerm, filterStatus, sortConfig]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadSituations = async () => {
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: searchTerm || undefined,
        status: filterStatus || undefined,
        sort_by: sortConfig.key,
        sort_direction: sortConfig.direction,
      };
      const response = await getSituations(filters);
      if (response && response.data) {
        setSituations(response.data);
        setTotalSituations(response.total || 0);
      } else {
        setSituations([]);
        setTotalSituations(0);
      }
    } catch {
      Notification.error('Error', 'Failed to load situations');
      setSituations([]);
      setTotalSituations(0);
    }
  };

  const loadCategories = async () => {
    try {
      const cats = await getSituationCategories();
      setCategories(cats);
    } catch {
      setCategories([]);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      status: 'Active',
      situation_type_id: 0,
    });
    setValidationErrors({});
  };

  const handleFormChange = (field: keyof CreateSituationData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
    setSelectedSituation(null);
    setShowInsertModal(true);
  };

  const handleEdit = (situation: Situation) => {
    setFormData({
      name: situation.name,
      description: situation.description || '',
      status: situation.status,
      situation_type_id: situation.situation_type_id,
    });
    setValidationErrors({});
    setSelectedSituation(situation);
    setShowEditModal(true);
  };

  const handleView = (situation: Situation) => {
    setSelectedSituation(situation);
    setShowViewModal(true);
  };

  const handleDelete = (situation: Situation) => {
    Notification.delete(
      `Delete ${situation.name}`,
      `This will permanently remove "${situation.name}" from the system. This action cannot be undone.`
    ).then(async (result: { isConfirmed: boolean }) => {
      if (result.isConfirmed) {
        try {
          await deleteSituation(situation.id);
          Notification.success('Situation Deleted!', `${situation.name} has been deleted successfully.`);
          await loadSituations();
        } catch {
          Notification.error('Error', 'Failed to delete situation');
        }
      }
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      if (selectedSituation) {
        await updateSituation(selectedSituation.id, formData);
        Notification.success('Situation Updated!', `${formData.name} has been updated successfully.`);
        setShowEditModal(false);
      } else {
        await createSituation(formData);
        Notification.success('Situation Created!', `${formData.name} has been created successfully.`);
        setShowInsertModal(false);
      }
      await loadSituations();
      resetForm();
    } catch {
      Notification.error('Error', 'Failed to save situation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: TableColumn<Situation>[] = [
    {
      key: 'name',
      title: 'Situation Name',
      render: (_value: unknown, record: Situation) => (
        <div className="font-medium text-gray-900">{record.name}</div>
      ),
      sortable: true,
    },
    {
      key: 'type',
      title: 'Type',
      render: (_value: unknown, record: Situation) => {
        const cat = categories.find(c => c.id === record.situation_type_id);
        return <span className="text-gray-600">{cat ? cat.name : 'N/A'}</span>;
      },
    },
    {
      key: 'status',
      title: 'Status',
      render: (_value: unknown, record: Situation) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{record.status}</span>
      ),
      sortable: true,
    },
    {
      key: 'description',
      title: 'Description',
      render: (_value: unknown, record: Situation) => (
        <div className="max-w-xs truncate" title={record.description || 'N/A'}>
          <span className="text-gray-600">{record.description || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'created_at',
      title: 'Created At',
      render: (_value: unknown, record: Situation) => (
        <span className="text-sm text-gray-600">
          {record.created_at ? new Date(record.created_at).toLocaleDateString() : 'N/A'}
        </span>
      ),
    }
  ];

  const actions: TableAction<Situation>[] = [
    {
      key: 'view',
      label: 'View',
      icon: 'fas fa-eye',
      variant: 'primary',
      onClick: handleView,
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: 'fas fa-edit',
      variant: 'info',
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
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Situations</h1>
        <p className="text-gray-600 mt-2">Manage situations and their types</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <Select
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' }
              ]}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Situations Table */}
      <Table
        data={situations}
        columns={columns}
        actions={actions}
        loading={loading}
        searchable={true}
        searchPlaceholder="Search situations..."
        paginated={false} // We'll handle pagination manually since we're using API pagination
        title="Situations List"
        description={`Showing ${situations.length} of ${totalSituations} situations`}
        onAdd={handleInsert}
        addButtonText="Add Situation"
        onSort={handleSort}
        sortConfig={sortConfig}
        emptyMessage="No situations found"
      />

      {/* Custom Pagination */}
      {!loading && situations.length > 0 && (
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
              onClick={() => setCurrentPage(Math.min(Math.ceil(totalSituations / itemsPerPage), currentPage + 1))}
              disabled={currentPage >= Math.ceil(totalSituations / itemsPerPage)}
            >
              Next
            </Button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalSituations)}</span> of{' '}
                <span className="font-medium">{totalSituations}</span> results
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
                
                {Array.from({ length: Math.min(5, Math.ceil(totalSituations / itemsPerPage)) }, (_, i) => {
                  const totalPages = Math.ceil(totalSituations / itemsPerPage);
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
                  onClick={() => setCurrentPage(Math.min(Math.ceil(totalSituations / itemsPerPage), currentPage + 1))}
                  disabled={currentPage >= Math.ceil(totalSituations / itemsPerPage)}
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
        title="Add Situation"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="Enter situation name"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
            <Select
              options={[
                { value: '0', label: 'Select Type' },
                ...categories.map(cat => ({
                  value: cat.id.toString(),
                  label: cat.name
                }))
              ]}
              value={formData.situation_type_id.toString()}
              onChange={(e) => handleFormChange('situation_type_id', Number(e.target.value))}
              error={validationErrors.situation_type_id}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
            <Select
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' }
              ]}
              value={formData.status}
              onChange={(e) => handleFormChange('status', e.target.value as 'Active' | 'Inactive')}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-200"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
              placeholder="Enter description"
              rows={3}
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
              {isSubmitting ? 'Saving...' : 'Save Situation'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Situation"
        size="md"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFormChange('name', e.target.value)}
              placeholder="Enter situation name"
              error={validationErrors.name}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type *</label>
            <Select
              options={[
                { value: '0', label: 'Select Type' },
                ...categories.map(cat => ({
                  value: cat.id.toString(),
                  label: cat.name
                }))
              ]}
              value={formData.situation_type_id.toString()}
              onChange={(e) => handleFormChange('situation_type_id', Number(e.target.value))}
              error={validationErrors.situation_type_id}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status *</label>
            <Select
              options={[
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' }
              ]}
              value={formData.status}
              onChange={(e) => handleFormChange('status', e.target.value as 'Active' | 'Inactive')}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-200"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleFormChange('description', e.target.value)}
              placeholder="Enter description"
              rows={3}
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
              {isSubmitting ? 'Saving...' : 'Update Situation'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Situation Details"
        size="md"
      >
        {selectedSituation && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <p className="text-gray-900">{selectedSituation.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <p className="text-gray-900">
                {categories.find(c => c.id === selectedSituation.situation_type_id)?.name || 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <p className="text-gray-900">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${selectedSituation.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {selectedSituation.status}
                </span>
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <p className="text-gray-900">{selectedSituation.description || 'N/A'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Created At</label>
              <p className="text-gray-900">
                {selectedSituation.created_at ? new Date(selectedSituation.created_at).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Updated At</label>
              <p className="text-gray-900">
                {selectedSituation.updated_at ? new Date(selectedSituation.updated_at).toLocaleDateString() : 'N/A'}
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