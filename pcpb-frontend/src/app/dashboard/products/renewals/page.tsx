'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Table, TableColumn } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { Notification } from '@/components/ui/Notification';
import Link from 'next/link';
import { Select } from '@/components/ui/Form';
import { PaymentModal } from '@/components/renewals/PaymentModal';
import { useRenewals, Renewal as RenewalType, RenewalStats } from '@/hooks/useRenewals';

// Extend the RenewalType to add any additional fields if needed
type RenewalRecord = RenewalType;

interface QuickAction {
  title: string;
  description: string;
  icon: string;
  action: () => void;
  variant: 'primary' | 'secondary' | 'danger';
}

interface TableSortConfig {
  key: string;
  direction: 'asc' | 'desc' | '';
}

export default function RenewalsPage() {
  console.log('RenewalsPage rendered');
  
  const {
    getRenewals,
    exportCsv,
    loading,
    error
  } = useRenewals();

  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCompany, setFilterCompany] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [renewals, setRenewals] = useState<RenewalType[]>([]);
  const [companies, setCompanies] = useState<string[]>([]);
  const [stats, setStats] = useState<RenewalStats>({
    total: 0,
    active: 0,
    expiring: 0,
    expired: 0
  });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRenewal, setSelectedRenewal] = useState<RenewalType | null>(null);

  // Debounce search term
  useEffect(() => {
    console.log('Search term changed:', searchTerm);
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  // Load renewals when filters change
  useEffect(() => {
    console.log('Filter dependencies changed:', {
      currentPage,
      itemsPerPage,
      debouncedSearchTerm,
      filterStatus,
      filterCompany
    });
    loadRenewals();
  }, [currentPage, itemsPerPage, debouncedSearchTerm, filterStatus, filterCompany]);

  const loadRenewals = async () => {
    console.log('loadRenewals called');
    try {
      const filters = {
        page: currentPage,
        per_page: itemsPerPage,
        search: debouncedSearchTerm || undefined,
        status: filterStatus || undefined,
        company: filterCompany || undefined,
        sort_by: 'expiry',
        sort_direction: 'desc' as const
      };

      console.log('Calling getRenewals with filters:', filters);
      const response = await getRenewals(filters);
      console.log('Received response:', response);
      
      setRenewals(response.renewals);
      setStats(response.stats);
      setTotalPages(response.pagination.last_page);
      setCompanies(response.filter_options.companies);
    } catch (error) {
      console.error('Failed to load renewals:', error);
      Notification.error(
        'Error Loading Renewals',
        error instanceof Error ? error.message : 'Failed to load renewals. Please try again.'
      );
    }
  };

  // Handle search with debounce
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  // Handle filter changes
  const handleFilterChange = (type: 'status' | 'company', value: string) => {
    if (type === 'status') {
      setFilterStatus(value);
    } else {
      setFilterCompany(value);
    }
    setCurrentPage(1);
  };

  // Handle row selection for payment
  const handleRowSelection = (recordId: string) => {
    const record = renewals.find(r => r.id === recordId);
    if (record) {
    setSelectedRenewal(record);
    setShowPaymentModal(true);
    }
  };

  // Handle export
  const handleExport = async () => {
    try {
      await exportCsv({
        search: debouncedSearchTerm,
        status: filterStatus,
        company: filterCompany
      });
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  // Handle print
  const handlePrint = () => {
    try {
      const printContent = `
        <html>
          <head>
            <title>PCPB License Renewals</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; }
              .header h1 { color: #059669; margin: 0; }
              .header h2 { color: #1f2937; margin: 5px 0; }
              .info { margin-bottom: 20px; font-size: 14px; }
              table { width: 100%; border-collapse: collapse; font-size: 12px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f8f9fa; font-weight: bold; }
              .status-active { color: #059669; font-weight: bold; }
              .status-expired { color: #dc2626; font-weight: bold; }
              .status-pending { color: #d97706; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>PEST CONTROL PRODUCTS BOARD</h1>
              <h2>License Renewals List</h2>
            </div>
            <div class="info">
              <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
              <p><strong>Total Records:</strong> ${stats.total}</p>
              <p><strong>Filters Applied:</strong> ${debouncedSearchTerm ? `Search: "${debouncedSearchTerm}"` : ''} ${filterStatus ? `Status: ${filterStatus}` : ''}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Registration No</th>
                  <th>License No</th>
                  <th>Product Name</th>
                  <th>Company</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>License Fees</th>
                </tr>
              </thead>
              <tbody>
                ${renewals.map(record => `
                  <tr>
                    <td>${record.registration_no}</td>
                    <td>${record.licence_no}</td>
                    <td>${record.trade_name}</td>
                    <td>${record.company || 'N/A'}</td>
                    <td>${new Date(record.expiry).toLocaleDateString()}</td>
                    <td class="status-${record.status.toLowerCase()}">${record.status}</td>
                    <td>KES ${record.licence_fees_paid.toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
          printWindow.close();
        }, 250);
      }
    } catch (error) {
      console.error('Print failed:', error);
      Notification.error('Print Failed', 'Failed to prepare records for printing. Please try again.');
    }
  };

  // Handle view renewal details
  const handleView = (renewal: RenewalType) => {
    setSelectedRenewal(renewal);
    setShowViewModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Show error message if any */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 text-red-700">
          <p className="font-medium">Error</p>
          <p>{error}</p>
        </div>
      )}

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Product License Renewals</h1>
        <p className="text-gray-600 mt-2">Manage and track your product license renewals</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <i className="fas fa-boxes text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Records</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <i className="fas fa-check-circle text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Licenses</p>
              <p className="text-2xl font-bold text-green-600">{stats.active}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <i className="fas fa-clock text-yellow-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
              <p className="text-2xl font-bold text-amber-600">{stats.expiring}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-100 rounded-lg">
              <i className="fas fa-exclamation-circle text-red-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Expired Licenses</p>
              <p className="text-2xl font-bold text-red-600">{stats.expired}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Records</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-search text-gray-400"></i>
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search by registration no, license no..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
            <Select
              value={filterStatus}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              options={[
                { value: '', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Expired', label: 'Expired' },
                { value: 'Pending', label: 'Pending' }
              ]}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Company</label>
            <Select
              value={filterCompany}
              onChange={(e) => handleFilterChange('company', e.target.value)}
              options={[
                { value: '', label: 'All Companies' },
                ...companies.map(company => ({
                  value: company,
                  label: company
                }))
              ]}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Items per Page</label>
            <Select
              value={itemsPerPage.toString()}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              options={[
                { value: '5', label: '5 per page' },
                { value: '10', label: '10 per page' },
                { value: '20', label: '20 per page' },
                { value: '50', label: '50 per page' }
              ]}
            />
          </div>
        </div>
        
        {/* Action Buttons Row */}
        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-200">
          <Button
            onClick={handleExport}
            variant="outline"
            className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            disabled={loading}
          >
            <i className="fas fa-download mr-2"></i>
            Export CSV ({stats.total} items)
          </Button>
          
          <Button
            onClick={handlePrint}
            variant="outline"
            className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
            disabled={loading}
          >
            <i className="fas fa-print mr-2"></i>
            Print List
          </Button>
          
          <div className="text-sm text-gray-600 flex items-center">
            <i className="fas fa-info-circle mr-2"></i>
            Export and print functions work on currently filtered results
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              License Renewals ({stats.total})
            </h3>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registration No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  License No
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Expiry Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center">
                    <div className="flex justify-center items-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pcpb-green"></div>
                      <span className="ml-2 text-gray-500">Loading renewals...</span>
                    </div>
                  </td>
                </tr>
              ) : renewals.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No renewals found. {debouncedSearchTerm || filterStatus || filterCompany ? 'Try adjusting your filters.' : ''}
                  </td>
                </tr>
              ) : (
                renewals.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{record.trade_name}</div>
                        <div className="text-sm text-gray-500">{record.formulation || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.registration_no}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.licence_no}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.company}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(record.expiry).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                        ${record.status === 'Active' ? 'bg-green-100 text-green-800' : 
                          record.status === 'Expired' ? 'bg-red-100 text-red-800' : 
                          'bg-yellow-100 text-yellow-800'}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {/* <button
                          onClick={() => handleRowSelection(record.id)}
                          className="text-pcpb-green hover:text-emerald-600"
                          title="Process Renewal"
                        >
                          <i className="fas fa-sync-alt"></i>
                        </button> */}
                        <button
                          onClick={() => handleView(record)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || loading}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages || loading}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{renewals.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, stats.total)}</span> of{' '}
                <span className="font-medium">{stats.total}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1 || loading}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-left"></i>
                </button>
                
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={loading}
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
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages || loading}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Renewal Details"
        size="lg"
      >
        {selectedRenewal && (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Product Name</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRenewal.trade_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Registration No</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRenewal.registration_no}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">License No</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRenewal.licence_no}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Company</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRenewal.company}</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Renewal Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Status</label>
                  <span className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${selectedRenewal.status === 'Active' ? 'bg-green-100 text-green-800' : 
                    selectedRenewal.status === 'Expired' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'}`}>
                    {selectedRenewal.status}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Expiry Date</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {new Date(selectedRenewal.expiry).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">License Fees</label>
                  <p className="mt-1 text-sm text-gray-900">
                    KES {selectedRenewal.licence_fees_paid.toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Receipt No</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRenewal.receipt_no || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Receipt Date</label>
                  <p className="mt-1 text-sm text-gray-900">
                    {selectedRenewal.dated ? new Date(selectedRenewal.dated).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        renewalData={selectedRenewal}
        onSuccess={() => {
          setShowPaymentModal(false);
          loadRenewals();
          Notification.success(
            'Renewal Processed',
            'The license renewal has been processed successfully.'
          );
        }}
      />
    </div>
  );
} 