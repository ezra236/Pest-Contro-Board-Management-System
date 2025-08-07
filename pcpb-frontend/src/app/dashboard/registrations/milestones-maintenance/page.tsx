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

interface MilestoneTemplate {
  id: number;
  name: string;
  description: string;
  category: string;
  defaultDuration: number;
  isActive: boolean;
  createdDate: string;
  lastModified: string;
}

const mockMilestoneTemplates: MilestoneTemplate[] = [
  {
    id: 1,
    name: 'Initial Review',
    description: 'Complete initial technical review of application documents',
    category: 'Technical Review',
    defaultDuration: 14,
    isActive: true,
    createdDate: '2023-01-15',
    lastModified: '2024-01-10'
  },
  {
    id: 2,
    name: 'Efficacy Data Review',
    description: 'Review efficacy trial data and supporting documentation',
    category: 'Technical Review',
    defaultDuration: 21,
    isActive: true,
    createdDate: '2023-01-15',
    lastModified: '2024-01-08'
  },
  {
    id: 3,
    name: 'Environmental Assessment',
    description: 'Conduct environmental impact assessment',
    category: 'Environmental',
    defaultDuration: 30,
    isActive: true,
    createdDate: '2023-01-15',
    lastModified: '2023-12-20'
  },
  {
    id: 4,
    name: 'Toxicology Review',
    description: 'Review toxicological studies and risk assessment',
    category: 'Safety',
    defaultDuration: 28,
    isActive: true,
    createdDate: '2023-01-15',
    lastModified: '2024-01-05'
  }
];

export default function MilestonesMaintenancePage() {
  const [milestoneTemplates] = useState<MilestoneTemplate[]>(mockMilestoneTemplates);

  const columns: TableColumn<MilestoneTemplate>[] = [
    {
      key: 'name',
      title: 'Milestone Name',
      sortable: true,
      render: (value) => (
        <div className="font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'description',
      title: 'Description',
      sortable: false,
      render: (value) => (
        <div className="text-sm text-gray-600 max-w-xs truncate">{value}</div>
      )
    },
    {
      key: 'category',
      title: 'Category',
      sortable: true,
      render: (value) => {
        const colors = {
          'Technical Review': 'bg-blue-100 text-blue-800',
          'Environmental': 'bg-green-100 text-green-800',
          'Safety': 'bg-red-100 text-red-800',
          'Administrative': 'bg-purple-100 text-purple-800'
        };
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[value as keyof typeof colors]}`}>
            {value}
          </span>
        );
      }
    },
    {
      key: 'defaultDuration',
      title: 'Default Duration (Days)',
      sortable: true,
      render: (value) => (
        <div className="text-center font-medium text-gray-900">{value}</div>
      )
    },
    {
      key: 'isActive',
      title: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'lastModified',
      title: 'Last Modified',
      sortable: true,
      render: (value) => (
        <div className="text-sm text-gray-600">
          {new Date(value).toLocaleDateString()}
        </div>
      )
    }
  ];

  const actions: TableAction<MilestoneTemplate>[] = [
    {
      key: 'edit',
      label: 'Edit Milestone',
      icon: 'fas fa-edit',
      variant: 'primary',
      onClick: (record) => {
        Notification.info('Edit Milestone', `Editing milestone: ${record.name}`);
      }
    },
    {
      key: 'duplicate',
      label: 'Duplicate',
      icon: 'fas fa-copy',
      variant: 'info',
      onClick: (record) => {
        Notification.success('Milestone Duplicated', `Created copy of ${record.name}`);
      }
    },
    {
      key: 'toggle',
      label: 'Toggle Status',
      icon: 'fas fa-exchange-alt',
      variant: 'warning',
      onClick: (record) => {
        const action = record.isActive ? 'deactivated' : 'activated';
        Notification.warning('Status Changed', `${record.name} has been ${action}`);
      }
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: 'fas fa-trash',
      variant: 'danger',
      onClick: (record) => {
        Notification.error('Milestone Deleted', `${record.name} has been deleted`);
      },
      show: (record) => !record.isActive
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Milestones Maintenance</h1>
          <p className="text-gray-600 mt-1">Manage milestone templates and configurations</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            icon="fas fa-upload"
            onClick={() => Notification.info('Import', 'Opening import dialog...')}
          >
            Import Templates
          </Button>
          <Button 
            icon="fas fa-plus"
            onClick={() => Notification.info('New Milestone', 'Creating new milestone template...')}
          >
            Add Milestone
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Templates"
          value="24"
          icon="fas fa-flag"
          color="blue"
        />
        <StatsCard
          title="Active Templates"
          value="18"
          icon="fas fa-check-circle"
          color="green"
        />
        <StatsCard
          title="Recently Modified"
          value="6"
          icon="fas fa-edit"
          color="yellow"
        />
        <StatsCard
          title="Inactive Templates"
          value="6"
          icon="fas fa-pause-circle"
          color="red"
        />
      </div>

      {/* Filters */}
      <Card>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Input
              placeholder="Search milestones..."
              icon="fas fa-search"
            />
            <Select
              placeholder="Filter by Category"
              options={[
                { value: '', label: 'All Categories' },
                { value: 'technical', label: 'Technical Review' },
                { value: 'environmental', label: 'Environmental' },
                { value: 'safety', label: 'Safety' },
                { value: 'administrative', label: 'Administrative' }
              ]}
            />
            <Select
              placeholder="Filter by Status"
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' }
              ]}
            />
            <Select
              placeholder="Sort by Duration"
              options={[
                { value: '', label: 'Default Order' },
                { value: 'duration-asc', label: 'Duration (Low to High)' },
                { value: 'duration-desc', label: 'Duration (High to Low)' }
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Milestone Templates Table */}
      <Table
        title="Milestone Templates"
        description="Manage and configure milestone templates for registration processes"
        data={milestoneTemplates}
        columns={columns}
        actions={actions}
        searchPlaceholder="Search by milestone name or description..."
        emptyMessage="No milestone templates found"
        pageSize={10}
      />

      {/* Bulk Actions */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Bulk Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              icon="fas fa-download"
              onClick={() => Notification.info('Export', 'Exporting milestone templates...')}
            >
              Export Templates
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-sync-alt"
              onClick={() => Notification.info('Sync', 'Synchronizing with active applications...')}
            >
              Sync with Applications
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-history"
              onClick={() => Notification.info('Audit Log', 'Opening milestone audit log...')}
            >
              View Audit Log
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-cog"
              onClick={() => Notification.info('Settings', 'Opening milestone settings...')}
            >
              Global Settings
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
} 