'use client';

import { useState } from 'react';
import { 
  Card, 
  Table, 
  Button, 
  Input, 
  Select, 
  StatsCard,
  TableColumn,
  TableAction,
  Notification 
} from '@/components/ui';

interface Institution {
  id: number;
  name: string;
  registrationNumber: string;
  location: string;
  contactPerson: string;
  email: string;
  phone: string;
  specializations: string[];
  accreditationDate: string;
  expiryDate: string;
  status: 'Active' | 'Expired' | 'Suspended' | 'Under Review';
  completedTrials: number;
}

const mockInstitutions: Institution[] = [
  {
    id: 1,
    name: 'Kenya Agricultural Research Institute (KARI)',
    registrationNumber: 'ETI-001',
    location: 'Nairobi, Kenya',
    contactPerson: 'Dr. James Mwangi',
    email: 'j.mwangi@kari.org',
    phone: '+254-20-4444000',
    specializations: ['Insecticides', 'Herbicides', 'Fungicides'],
    accreditationDate: '2020-03-15',
    expiryDate: '2025-03-14',
    status: 'Active',
    completedTrials: 45
  },
  {
    id: 2,
    name: 'University of Nairobi - Crop Protection Lab',
    registrationNumber: 'ETI-002',
    location: 'Nairobi, Kenya',
    contactPerson: 'Prof. Sarah Kimani',
    email: 's.kimani@uonbi.ac.ke',
    phone: '+254-20-4913000',
    specializations: ['Biological Control', 'Integrated Pest Management'],
    accreditationDate: '2019-07-20',
    expiryDate: '2024-07-19',
    status: 'Active',
    completedTrials: 32
  },
  {
    id: 3,
    name: 'Egerton University Research Center',
    registrationNumber: 'ETI-003',
    location: 'Njoro, Kenya',
    contactPerson: 'Dr. Peter Wachira',
    email: 'p.wachira@egerton.ac.ke',
    phone: '+254-51-2217000',
    specializations: ['Rodenticides', 'Post-harvest Protection'],
    accreditationDate: '2021-11-10',
    expiryDate: '2026-11-09',
    status: 'Active',
    completedTrials: 18
  },
  {
    id: 4,
    name: 'Moi University Agricultural Research Lab',
    registrationNumber: 'ETI-004',
    location: 'Eldoret, Kenya',
    contactPerson: 'Dr. Grace Njeri',
    email: 'g.njeri@mu.ac.ke',
    phone: '+254-53-2063000',
    specializations: ['Nematicides', 'Soil Treatment'],
    accreditationDate: '2018-05-08',
    expiryDate: '2023-05-07',
    status: 'Expired',
    completedTrials: 28
  }
];

export default function EfficacyTrialInstitutionsPage() {
  const [institutions] = useState<Institution[]>(mockInstitutions);

  const columns: TableColumn<Institution>[] = [
    {
      key: 'registrationNumber',
      title: 'Registration #',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-blue-600">{value}</div>
      )
    },
    {
      key: 'name',
      title: 'Institution Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'location',
      title: 'Location',
      sortable: true,
      render: (value) => (
        <div className="text-sm text-gray-600">{value}</div>
      )
    },
    {
      key: 'contactPerson',
      title: 'Contact Person',
      sortable: true
    },
    {
      key: 'specializations',
      title: 'Specializations',
      sortable: false,
      render: (value: string[]) => (
        <div className="flex flex-wrap gap-1">
          {value.slice(0, 2).map((spec, index) => (
            <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
              {spec}
            </span>
          ))}
          {value.length > 2 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
              +{value.length - 2} more
            </span>
          )}
        </div>
      )
    },
    {
      key: 'completedTrials',
      title: 'Completed Trials',
      sortable: true,
      render: (value) => (
        <div className="text-center font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'expiryDate',
      title: 'Accreditation Expiry',
      sortable: true,
      render: (value) => (
        <div className="text-sm text-gray-600">
          {new Date(value).toLocaleDateString()}
        </div>
      )
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: (value) => {
        const colors = {
          'Active': 'bg-green-100 text-green-800',
          'Expired': 'bg-red-100 text-red-800',
          'Suspended': 'bg-yellow-100 text-yellow-800',
          'Under Review': 'bg-blue-100 text-blue-800'
        };
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[value as keyof typeof colors]}`}>
            {value}
          </span>
        );
      }
    }
  ];

  const actions: TableAction<Institution>[] = [
    {
      key: 'view',
      label: 'View Details',
      icon: 'fas fa-eye',
      variant: 'info',
      onClick: (record) => {
        Notification.info('View Institution', `Viewing details for ${record.name}`);
      }
    },
    {
      key: 'edit',
      label: 'Edit Institution',
      icon: 'fas fa-edit',
      variant: 'primary',
      onClick: (record) => {
        Notification.info('Edit Institution', `Editing ${record.name}`);
      },
      show: (record) => record.status === 'Active'
    },
    {
      key: 'renew',
      label: 'Renew Accreditation',
      icon: 'fas fa-sync-alt',
      variant: 'success',
      onClick: (record) => {
        Notification.success('Renewal Initiated', `Accreditation renewal started for ${record.name}`);
      },
      show: (record) => record.status === 'Expired' || new Date(record.expiryDate) <= new Date(Date.now() + 180 * 24 * 60 * 60 * 1000)
    },
    {
      key: 'suspend',
      label: 'Suspend',
      icon: 'fas fa-pause',
      variant: 'warning',
      onClick: (record) => {
        Notification.warning('Institution Suspended', `${record.name} has been suspended`);
      },
      show: (record) => record.status === 'Active'
    },
    {
      key: 'contact',
      label: 'Contact',
      icon: 'fas fa-envelope',
      variant: 'info',
      onClick: (record) => {
        Notification.info('Contact Institution', `Opening contact form for ${record.name}`);
      }
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Registered Efficacy Trial Institutions</h1>
          <p className="text-gray-600 mt-1">Manage accredited institutions for conducting efficacy trials</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            icon="fas fa-download"
            onClick={() => Notification.info('Export', 'Exporting institutions list...')}
          >
            Export List
          </Button>
          <Button 
            icon="fas fa-plus"
            onClick={() => Notification.info('New Institution', 'Registering new institution...')}
          >
            Register Institution
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Institutions"
          value="24"
          icon="fas fa-university"
          color="blue"
          trend={{ value: 3, isPositive: true }}
        />
        <StatsCard
          title="Active Institutions"
          value="18"
          icon="fas fa-check-circle"
          color="green"
        />
        <StatsCard
          title="Expiring Soon"
          value="4"
          icon="fas fa-clock"
          color="yellow"
        />
        <StatsCard
          title="Total Trials Completed"
          value="342"
          icon="fas fa-flask"
          color="purple"
          trend={{ value: 28, isPositive: true }}
        />
      </div>

      {/* Filters */}
      <Card>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Search institutions..."
              icon="fas fa-search"
            />
            <Select
              placeholder="Filter by Status"
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'expired', label: 'Expired' },
                { value: 'suspended', label: 'Suspended' },
                { value: 'under-review', label: 'Under Review' }
              ]}
            />
            <Select
              placeholder="Filter by Location"
              options={[
                { value: '', label: 'All Locations' },
                { value: 'nairobi', label: 'Nairobi' },
                { value: 'eldoret', label: 'Eldoret' },
                { value: 'njoro', label: 'Njoro' },
                { value: 'kisumu', label: 'Kisumu' }
              ]}
            />
            <Select
              placeholder="Filter by Specialization"
              options={[
                { value: '', label: 'All Specializations' },
                { value: 'insecticides', label: 'Insecticides' },
                { value: 'herbicides', label: 'Herbicides' },
                { value: 'fungicides', label: 'Fungicides' },
                { value: 'rodenticides', label: 'Rodenticides' },
                { value: 'biological', label: 'Biological Control' }
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Institutions Table */}
      <Table
        title="Efficacy Trial Institutions"
        description="Complete list of registered and accredited institutions for conducting efficacy trials"
        data={institutions}
        columns={columns}
        actions={actions}
        searchPlaceholder="Search by institution name, registration number, or contact person..."
        emptyMessage="No institutions found"
        pageSize={10}
      />

      {/* Quick Actions */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              icon="fas fa-calendar-check"
              onClick={() => Notification.info('Renewal Reminders', 'Setting up renewal reminders...')}
            >
              Set Renewal Reminders
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-chart-bar"
              onClick={() => Notification.info('Performance Report', 'Generating performance report...')}
            >
              Performance Report
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-users"
              onClick={() => Notification.info('Contact Directory', 'Opening contact directory...')}
            >
              Contact Directory
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-file-contract"
              onClick={() => Notification.info('Accreditation Forms', 'Opening accreditation forms...')}
            >
              Accreditation Forms
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
} 