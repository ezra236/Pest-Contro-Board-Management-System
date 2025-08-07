'use client';

import { useState } from 'react';
import {
  Button,
  Table,
  Notification,
  Input,
  Select,
  TextArea,
  Checkbox,
  RadioGroup,
  Card,
  CardHeader,
  StatsCard,
  EmptyState,
  Modal,
  ConfirmModal,
  TableColumn,
  TableAction
} from '@/components/ui';

interface DemoUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
  avatar: string;
}

const demoUsers: DemoUser[] = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active', avatar: 'JD' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'User', status: 'Active', avatar: 'JS' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Manager', status: 'Inactive', avatar: 'BJ' }
];

export default function DemoPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: '',
    message: '',
    newsletter: false,
    priority: ''
  });

  // Table columns configuration
  const columns: TableColumn<DemoUser>[] = [
    {
      key: 'avatar',
      title: 'User',
      render: (_, record) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-pcpb-green rounded-full flex items-center justify-center text-white font-bold mr-3">
            {record.avatar}
          </div>
          <div>
            <div className="font-medium">{record.name}</div>
            <div className="text-gray-500 text-sm">{record.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      title: 'Role',
      sortable: true,
      render: (value) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value}
        </span>
      )
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      )
    }
  ];

  // Table actions configuration
  const actions: TableAction<DemoUser>[] = [
    {
      key: 'edit',
      label: 'Edit',
      icon: 'fas fa-edit',
      variant: 'primary',
      onClick: (record) => {
        Notification.info('Edit User', `Editing ${record.name}`);
      }
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: 'fas fa-trash',
      variant: 'danger',
      onClick: (record) => {
        console.log('Deleting user:', record.name);
        setIsConfirmModalOpen(true);
      },
      show: (record) => record.status === 'Inactive'
    }
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Notification.loading('Submitting...', 'Please wait while we process your request');
    
    setTimeout(() => {
      Notification.close();
      Notification.success('Success!', 'Form submitted successfully');
      setIsModalOpen(false);
    }, 2000);
  };

  const handleConfirmDelete = () => {
    setTimeout(() => {
      setIsConfirmModalOpen(false);
      Notification.toast('User deleted successfully', 'success');
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">UI Components Demo</h1>
        <p className="text-gray-600 mt-2">Showcase of all reusable UI components</p>
      </div>

      {/* Buttons Section */}
      <Card>
        <CardHeader 
          title="Buttons" 
          subtitle="Various button styles and states"
          icon="fas fa-mouse-pointer"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button onClick={() => Notification.success('Success!', 'Primary button clicked')}>
            Primary
          </Button>
          <Button variant="secondary" onClick={() => Notification.info('Info', 'Secondary button clicked')}>
            Secondary
          </Button>
          <Button variant="success" icon="fas fa-check">
            Success
          </Button>
          <Button variant="danger" icon="fas fa-trash" iconPosition="right">
            Delete
          </Button>
          <Button variant="warning" loading>
            Loading...
          </Button>
          <Button variant="info" size="sm">
            Small
          </Button>
          <Button variant="outline" size="lg">
            Large Outline
          </Button>
          <Button fullWidth onClick={() => setIsModalOpen(true)}>
            Open Modal
          </Button>
        </div>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value="1,234"
          icon="fas fa-users"
          color="blue"
          trend={{ value: 12, isPositive: true }}
        />
        <StatsCard
          title="Active Sessions"
          value="856"
          icon="fas fa-chart-line"
          color="green"
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Revenue"
          value="$45,678"
          icon="fas fa-dollar-sign"
          color="yellow"
          trend={{ value: 3, isPositive: false }}
        />
        <StatsCard
          title="Issues"
          value="23"
          icon="fas fa-exclamation-triangle"
          color="red"
        />
      </div>

      {/* Notifications Section */}
      <Card>
        <CardHeader 
          title="Notifications" 
          subtitle="SweetAlert2 powered notifications"
          icon="fas fa-bell"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button 
            variant="success" 
            onClick={() => Notification.success('Success!', 'Operation completed successfully')}
          >
            Success Alert
          </Button>
          <Button 
            variant="danger" 
            onClick={() => Notification.error('Error!', 'Something went wrong')}
          >
            Error Alert
          </Button>
          <Button 
            variant="warning" 
            onClick={() => Notification.warning('Warning!', 'Please check your input')}
          >
            Warning Alert
          </Button>
          <Button 
            variant="info" 
            onClick={() => Notification.info('Information', 'Here is some useful information')}
          >
            Info Alert
          </Button>
          <Button 
            onClick={() => Notification.confirm('Are you sure?', 'This action cannot be undone')}
          >
            Confirm Dialog
          </Button>
          <Button 
            onClick={() => Notification.delete('Delete Item', 'This will permanently delete the item')}
          >
            Delete Confirm
          </Button>
          <Button 
            onClick={() => Notification.toast('Toast notification!', 'success')}
          >
            Success Toast
          </Button>
          <Button 
            onClick={() => Notification.toast('Error occurred!', 'error')}
          >
            Error Toast
          </Button>
        </div>
      </Card>

      {/* Table Section */}
      <Table
        title="Users Table"
        description="Example table with search, pagination, and actions"
        data={demoUsers}
        columns={columns}
        actions={actions}
        onAdd={() => setIsModalOpen(true)}
        addButtonText="Add User"
        emptyMessage="No users found"
        searchPlaceholder="Search users..."
      />

      {/* Empty State Example */}
      <Card>
        <EmptyState
          icon="fas fa-inbox"
          title="No Data Available"
          description="There are no items to display at the moment. Click the button below to add some data."
          action={
            <Button onClick={() => Notification.info('Add Data', 'This would open a form to add data')}>
              Add Data
            </Button>
          }
        />
      </Card>

      {/* Form Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Demo Form"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="demo-form">
              Submit
            </Button>
          </>
        }
      >
        <form id="demo-form" onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              icon="fas fa-user"
              required
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              icon="fas fa-envelope"
              required
            />
          </div>

          <Select
            label="Role"
            placeholder="Select a role"
            value={formData.role}
            onChange={(e) => setFormData({...formData, role: e.target.value})}
            options={[
              { value: 'admin', label: 'Administrator' },
              { value: 'manager', label: 'Manager' },
              { value: 'user', label: 'User' }
            ]}
            required
          />

          <TextArea
            label="Message"
            placeholder="Enter your message"
            value={formData.message}
            onChange={(e) => setFormData({...formData, message: e.target.value})}
            rows={4}
          />

          <Checkbox
            label="Subscribe to newsletter"
            description="Receive updates and news via email"
            checked={formData.newsletter}
            onChange={(e) => setFormData({...formData, newsletter: e.target.checked})}
          />

          <RadioGroup
            label="Priority Level"
            name="priority"
            value={formData.priority}
            onChange={(value) => setFormData({...formData, priority: value})}
            options={[
              { value: 'low', label: 'Low Priority', description: 'Can wait for later' },
              { value: 'medium', label: 'Medium Priority', description: 'Should be handled soon' },
              { value: 'high', label: 'High Priority', description: 'Needs immediate attention' }
            ]}
          />
        </form>
      </Modal>

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        confirmText="Yes, Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
} 