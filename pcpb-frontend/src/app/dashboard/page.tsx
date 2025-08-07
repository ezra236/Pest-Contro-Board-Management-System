'use client';

import React, { useState } from 'react';
import AuthGuard from '@/components/auth/AuthGuard';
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
  TableColumn,
  TableAction
} from '@/components/ui';

interface DashboardUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
  lastLogin: string;
  avatar: string;
}

const dashboardUsers: DashboardUser[] = [
  { id: 1, name: 'John Doe', email: 'john.doe@pcpb.go.ke', role: 'Administrator', status: 'Active', lastLogin: '2024-01-15 09:30', avatar: 'JD' },
  { id: 2, name: 'Jane Smith', email: 'jane.smith@pcpb.go.ke', role: 'Manager', status: 'Active', lastLogin: '2024-01-14 16:45', avatar: 'JS' },
  { id: 3, name: 'Michael Johnson', email: 'michael.johnson@pcpb.go.ke', role: 'Inspector', status: 'Inactive', lastLogin: '2024-01-10 11:20', avatar: 'MJ' },
  { id: 4, name: 'Sarah Wilson', email: 'sarah.wilson@pcpb.go.ke', role: 'User', status: 'Active', lastLogin: '2024-01-15 08:15', avatar: 'SW' }
];

export default function DashboardPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [isSuspendUserModalOpen, setIsSuspendUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<DashboardUser | null>(null);
  const [formData, setFormData] = useState({
    productName: '',
    category: '',
    status: '',
    description: '',
    notifications: false,
    priority: ''
  });
  const [editUserData, setEditUserData] = useState({
    name: '',
    email: '',
    role: '',
    status: 'Active' as 'Active' | 'Inactive'
  });
  const [suspendReason, setSuspendReason] = useState('');
  const [suspendDuration, setSuspendDuration] = useState('');

  // Table columns configuration
  const columns: TableColumn<DashboardUser>[] = [
    {
      key: 'user',
      title: 'User',
      render: (_, record) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
            {record.avatar}
          </div>
          <div>
            <div className="font-medium text-gray-900">{record.name}</div>
            <div className="text-gray-500 text-sm">{record.email}</div>
          </div>
        </div>
      )
    },
    {
      key: 'role',
      title: 'Role',
      sortable: true,
      render: (value) => {
        const roleColors = {
          Administrator: 'bg-purple-100 text-purple-800',
          Manager: 'bg-blue-100 text-blue-800',
          Inspector: 'bg-orange-100 text-orange-800',
          User: 'bg-gray-100 text-gray-800'
        };
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[value as keyof typeof roleColors] || 'bg-gray-100 text-gray-800'}`}>
            {value}
          </span>
        );
      }
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          <div className={`w-2 h-2 rounded-full mr-2 ${value === 'Active' ? 'bg-green-500' : 'bg-red-500'}`}></div>
          {value}
        </span>
      )
    },
    {
      key: 'lastLogin',
      title: 'Last Login',
      sortable: true,
      render: (value) => (
        <div className="text-sm text-gray-900">{value}</div>
      )
    }
  ];

  // Table actions configuration
  const actions: TableAction<DashboardUser>[] = [
    {
      key: 'view',
      label: 'View Details',
      icon: 'fas fa-eye',
      variant: 'info',
      onClick: (record) => {
        Notification.info('User Details', `Viewing details for ${record.name}`);
      }
    },
    {
      key: 'edit',
      label: 'Edit User',
      icon: 'fas fa-edit',
      variant: 'primary',
      onClick: (record) => {
        setSelectedUser(record);
        setEditUserData({
          name: record.name,
          email: record.email,
          role: record.role,
          status: record.status
        });
        setIsEditUserModalOpen(true);
      }
    },
    {
      key: 'suspend',
      label: 'Suspend User',
      icon: 'fas fa-ban',
      variant: 'warning',
      onClick: (record) => {
        setSelectedUser(record);
        setSuspendReason('');
        setSuspendDuration('');
        setIsSuspendUserModalOpen(true);
      },
      show: (record) => record.status === 'Active'
    },
    {
      key: 'delete',
      label: 'Delete User',
      icon: 'fas fa-trash',
      variant: 'danger',
      onClick: (record) => {
        Notification.delete(`Delete ${record.name}`, 'This action cannot be undone!');
      },
      show: (record) => record.status === 'Inactive'
    }
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Notification.loading('Processing...', 'Submitting your data to the system');
    
    setTimeout(() => {
      Notification.close();
      Notification.success('Success!', 'Product information saved successfully');
      setIsModalOpen(false);
      setFormData({
        productName: '',
        category: '',
        status: '',
        description: '',
        notifications: false,
        priority: ''
      });
    }, 2500);
  };

  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Notification.loading('Updating User...', 'Please wait while we update the user information');
    
    setTimeout(() => {
      Notification.close();
      Notification.success('User Updated!', `${selectedUser?.name} has been updated successfully`);
      setIsEditUserModalOpen(false);
      setSelectedUser(null);
      setEditUserData({
        name: '',
        email: '',
        role: '',
        status: 'Active'
      });
    }, 2000);
  };

  const handleSuspendUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    Notification.loading('Suspending User...', 'Please wait while we process the suspension');
    
    setTimeout(() => {
      Notification.close();
      Notification.warning('User Suspended!', `${selectedUser?.name} has been suspended successfully`);
      setIsSuspendUserModalOpen(false);
      setSelectedUser(null);
      setSuspendReason('');
      setSuspendDuration('');
    }, 2000);
  };

  return (
    <AuthGuard>
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">Welcome to PCPB Dashboard</h1>
        <p className="text-emerald-100 text-lg">Pest Control Products Board Management System</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button 
            variant="outline" 
            className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-pcpb-green"
            onClick={() => setIsModalOpen(true)}
            icon="fas fa-plus"
          >
            Add New Product
          </Button>
          <Button 
            variant="outline" 
            className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-pcpb-green"
            onClick={() => Notification.info('Reports', 'Generate comprehensive reports')}
            icon="fas fa-chart-bar"
          >
            Generate Reports
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Registered Products"
          value="2,847"
          icon="fas fa-boxes"
          color="blue"
          trend={{ value: 15, isPositive: true }}
        />
        <StatsCard
          title="Active Users"
          value="156"
          icon="fas fa-users"
          color="green"
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Pending Applications"
          value="23"
          icon="fas fa-clock"
          color="yellow"
          trend={{ value: 5, isPositive: false }}
        />
        <StatsCard
          title="Compliance Issues"
          value="7"
          icon="fas fa-exclamation-triangle"
          color="red"
          trend={{ value: 12, isPositive: false }}
        />
      </div>

      {/* Action Buttons Showcase */}
      <Card>
        <CardHeader 
          title="Quick Actions" 
          subtitle="Common dashboard operations"
          icon="fas fa-bolt"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Button 
            variant="primary" 
            onClick={() => Notification.success('Success!', 'Primary action completed')}
            icon="fas fa-check"
            fullWidth
          >
            Primary
          </Button>
          <Button 
            variant="secondary" 
            onClick={() => Notification.info('Info', 'Secondary action triggered')}
            icon="fas fa-info-circle"
            fullWidth
          >
            Secondary
          </Button>
          <Button 
            variant="success" 
            onClick={() => Notification.success('Approved!', 'Item has been approved')}
            icon="fas fa-thumbs-up"
            fullWidth
          >
            Approve
          </Button>
          <Button 
            variant="danger" 
            onClick={() => Notification.error('Rejected!', 'Item has been rejected')}
            icon="fas fa-times"
            fullWidth
          >
            Reject
          </Button>
          <Button 
            variant="warning" 
            onClick={() => Notification.warning('Warning!', 'Please review this item')}
            icon="fas fa-exclamation"
            fullWidth
          >
            Review
          </Button>
          <Button 
            variant="info" 
            onClick={() => Notification.info('Information', 'Additional details available')}
            icon="fas fa-info"
            fullWidth
          >
            Details
          </Button>
        </div>
      </Card>

      {/* Notification Examples */}
      <Card>
        <CardHeader 
          title="Notification System" 
          subtitle="SweetAlert2 powered alerts and confirmations"
          icon="fas fa-bell"
        />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button 
            variant="success" 
            onClick={() => Notification.success('Operation Successful!', 'Your request has been processed successfully')}
            size="sm"
            fullWidth
          >
            Success Alert
          </Button>
          <Button 
            variant="danger" 
            onClick={() => Notification.error('System Error!', 'An unexpected error occurred. Please try again.')}
            size="sm"
            fullWidth
          >
            Error Alert
          </Button>
          <Button 
            variant="warning" 
            onClick={() => Notification.warning('Validation Warning!', 'Please check your input and try again')}
            size="sm"
            fullWidth
          >
            Warning Alert
          </Button>
          <Button 
            variant="info" 
            onClick={() => Notification.info('System Information', 'Maintenance scheduled for tonight at 2 AM')}
            size="sm"
            fullWidth
          >
            Info Alert
          </Button>
          <Button 
            variant="outline" 
            onClick={() => Notification.confirm('Confirm Action', 'Are you sure you want to proceed with this action?')}
            size="sm"
            fullWidth
          >
            Confirm Dialog
          </Button>
          <Button 
            variant="outline" 
            onClick={() => Notification.delete('Delete Product', 'This will permanently remove the product from the system')}
            size="sm"
            fullWidth
          >
            Delete Confirm
          </Button>
          <Button 
            variant="outline" 
            onClick={() => Notification.toast('Product saved successfully!', 'success')}
            size="sm"
            fullWidth
          >
            Success Toast
          </Button>
          <Button 
            variant="outline" 
            onClick={() => Notification.toast('Connection failed!', 'error')}
            size="sm"
            fullWidth
          >
            Error Toast
          </Button>
        </div>
      </Card>

      {/* Form Validation Showcase */}
      <Card>
        <CardHeader 
          title="Form Components & Validation" 
          subtitle="How backend validation errors will appear on form inputs"
          icon="fas fa-wpforms"
        />
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Product Name"
              placeholder="Enter product name"
              value="Invalid Product @#$"
              error="Product name contains invalid characters. Only letters, numbers, and spaces are allowed."
              icon="fas fa-tag"
              required
              readOnly
            />
            <Input
              label="Registration Number"
              placeholder="Enter registration number"
              value=""
              error="Registration number is required."
              icon="fas fa-id-card"
              required
              readOnly
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              label="Expiry Date"
              type="date"
              value="2020-01-01"
              error="Expiry date cannot be in the past."
              icon="fas fa-calendar"
              required
              readOnly
            />
            <Input
              label="Batch Number"
              placeholder="Enter batch number"
              value="BATCH-001"
              icon="fas fa-barcode"
              required
              readOnly
            />
            <Select
              label="Product Category"
              placeholder="Select category"
              value=""
              error="Please select a product category."
              options={[
                { value: 'insecticide', label: 'Insecticide' },
                { value: 'herbicide', label: 'Herbicide' },
                { value: 'fungicide', label: 'Fungicide' },
                { value: 'rodenticide', label: 'Rodenticide' }
              ]}
              required
              disabled
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Input
                label="Contact Email"
                type="email"
                placeholder="Enter email address"
                value="invalid-email"
                error="Please enter a valid email address."
                icon="fas fa-envelope"
                required
                readOnly
              />
            </div>
            <div>
              <Input
                label="Phone Number"
                placeholder="Enter phone number"
                value="123"
                error="Phone number must be at least 10 digits."
                icon="fas fa-phone"
                required
                readOnly
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Application Status"
              placeholder="Select status"
              value="pending"
              options={[
                { value: 'draft', label: 'Draft' },
                { value: 'pending', label: 'Pending Review' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' }
              ]}
              required
              disabled
            />
            <Select
              label="Priority Level"
              placeholder="Select priority"
              value=""
              error="Priority level is required for processing."
              options={[
                { value: 'low', label: 'Low Priority' },
                { value: 'medium', label: 'Medium Priority' },
                { value: 'high', label: 'High Priority' },
                { value: 'urgent', label: 'Urgent' }
              ]}
              required
              disabled
            />
          </div>

          <TextArea
            label="Product Description"
            placeholder="Provide detailed product description..."
            value="Short desc"
            error="Description must be at least 50 characters long."
            rows={4}
            required
            readOnly
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Terms & Conditions</h4>
              <Checkbox
                label="I agree to the terms and conditions"
                description="You must accept the terms to proceed"
                checked={false}
                readOnly
              />
              <div className="text-red-600 text-sm flex items-center">
                <i className="fas fa-exclamation-circle mr-1"></i>
                You must accept the terms and conditions.
              </div>
            </div>
            
            <div className="space-y-4">
              <RadioGroup
                label="Document Type"
                name="document-type"
                value=""
                error="Please select a document type."
                options={[
                  { value: 'certificate', label: 'Registration Certificate', description: 'Official registration document' },
                  { value: 'permit', label: 'Import Permit', description: 'Permission to import products' },
                  { value: 'license', label: 'Manufacturing License', description: 'License to manufacture products' }
                ]}
                required
              />
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
              <i className="fas fa-exclamation-triangle text-red-600 mr-3 mt-0.5"></i>
              <div>
                <h4 className="font-medium text-red-800">Form Validation Errors</h4>
                <ul className="text-red-700 text-sm mt-2 space-y-1">
                  <li>• Product name contains invalid characters</li>
                  <li>• Registration number is required</li>
                  <li>• Expiry date cannot be in the past</li>
                  <li>• Please select a product category</li>
                  <li>• Invalid email address format</li>
                  <li>• Phone number is too short</li>
                  <li>• Priority level must be selected</li>
                  <li>• Description is too short (minimum 50 characters)</li>
                  <li>• Terms and conditions must be accepted</li>
                  <li>• Document type must be selected</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <Button 
              variant="primary" 
              icon="fas fa-save"
              onClick={() => Notification.error('Validation Failed', 'Please fix the errors above before submitting.')}
            >
              Submit Form
            </Button>
            <Button 
              variant="secondary" 
              icon="fas fa-eye"
              onClick={() => Notification.info('Form Preview', 'This would show a preview of the form data')}
            >
              Preview
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-download"
              onClick={() => Notification.info('Save Draft', 'Form saved as draft successfully')}
            >
              Save Draft
            </Button>
            <Button 
              variant="warning" 
              icon="fas fa-undo"
              onClick={() => Notification.warning('Form Reset', 'All form data has been cleared')}
            >
              Reset Form
            </Button>
          </div>
        </form>
      </Card>

      {/* Users Data Table */}
      <Table
        title="System Users"
        description="Manage user accounts and permissions"
        data={dashboardUsers}
        columns={columns}
        actions={actions}
        onAdd={() => setIsModalOpen(true)}
        addButtonText="Add New User"
        emptyMessage="No users found in the system"
        searchPlaceholder="Search users by name, email, or role..."
        pageSize={5}
      />

      {/* Empty State Example */}
      <Card>
        <EmptyState
          icon="fas fa-chart-line"
          title="No Analytics Data"
          description="Start by adding some products and users to see analytics and insights here. The dashboard will show comprehensive reports once data is available."
          action={
            <div className="flex gap-3">
              <Button 
                onClick={() => Notification.info('Add Product', 'This would open the product registration form')}
                icon="fas fa-plus"
              >
                Add Product
              </Button>
              <Button 
                variant="outline"
                onClick={() => Notification.info('Import Data', 'This would open the data import wizard')}
                icon="fas fa-upload"
              >
                Import Data
              </Button>
            </div>
          }
        />
      </Card>

      {/* Product Registration Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Product Registration Form"
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="outline" onClick={() => Notification.info('Draft Saved', 'Form saved as draft')}>
              Save Draft
            </Button>
            <Button type="submit" form="product-form" icon="fas fa-save">
              Submit Application
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleFormSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Product Name"
              placeholder="Enter product name"
              value={formData.productName}
              onChange={(e) => setFormData({...formData, productName: e.target.value})}
              icon="fas fa-tag"
              required
            />
            <Select
              label="Product Category"
              placeholder="Select category"
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
              options={[
                { value: 'insecticide', label: 'Insecticide' },
                { value: 'herbicide', label: 'Herbicide' },
                { value: 'fungicide', label: 'Fungicide' },
                { value: 'rodenticide', label: 'Rodenticide' },
                { value: 'disinfectant', label: 'Disinfectant' }
              ]}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Application Status"
              placeholder="Select status"
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              options={[
                { value: 'draft', label: 'Draft' },
                { value: 'submitted', label: 'Submitted' },
                { value: 'under_review', label: 'Under Review' },
                { value: 'approved', label: 'Approved' },
                { value: 'rejected', label: 'Rejected' }
              ]}
              required
            />
            <div className="flex items-end">
              <Button 
                variant="outline" 
                onClick={() => Notification.info('Document Upload', 'This would open the file upload dialog')}
                icon="fas fa-upload"
                fullWidth
              >
                Upload Documents
              </Button>
            </div>
          </div>

          <TextArea
            label="Product Description"
            placeholder="Provide detailed product description, usage instructions, and safety information..."
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            rows={4}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Checkbox
                label="Email Notifications"
                description="Receive updates about application status via email"
                checked={formData.notifications}
                onChange={(e) => setFormData({...formData, notifications: e.target.checked})}
              />
            </div>
            <div>
              <RadioGroup
                label="Processing Priority"
                name="priority"
                value={formData.priority}
                onChange={(value) => setFormData({...formData, priority: value})}
                options={[
                  { value: 'standard', label: 'Standard Processing', description: '30-45 business days' },
                  { value: 'expedited', label: 'Expedited Processing', description: '15-20 business days (additional fees apply)' }
                ]}
                required
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditUserModalOpen}
        onClose={() => setIsEditUserModalOpen(false)}
        title={`Edit User: ${selectedUser?.name}`}
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsEditUserModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="outline" onClick={() => Notification.info('Changes Saved as Draft', 'User changes saved as draft')}>
              Save as Draft
            </Button>
            <Button type="submit" form="edit-user-form" icon="fas fa-save">
              Save Changes
            </Button>
          </>
        }
      >
        {selectedUser && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                  {selectedUser.avatar}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedUser.name}</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                  <p className="text-sm text-gray-500">Current Role: {selectedUser.role} • Status: {selectedUser.status}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Last Login</p>
                <p className="text-sm font-medium text-gray-900">{selectedUser.lastLogin}</p>
              </div>
            </div>
          </div>
        )}

        <form id="edit-user-form" onSubmit={handleEditUserSubmit} className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <i className="fas fa-info-circle text-blue-600 mr-3"></i>
              <div>
                <h4 className="font-medium text-blue-800">Edit User Information</h4>
                <p className="text-blue-700 text-sm mt-1">
                  Update the user&apos;s profile information. Changes will take effect immediately after saving.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Full Name"
              placeholder="Enter user's full name"
              value={editUserData.name}
              onChange={(e) => setEditUserData({...editUserData, name: e.target.value})}
              icon="fas fa-user"
              required
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="Enter user's email address"
              value={editUserData.email}
              onChange={(e) => setEditUserData({...editUserData, email: e.target.value})}
              icon="fas fa-envelope"
              required
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="User Role"
              placeholder="Select user role"
              value={editUserData.role}
              onChange={(e) => setEditUserData({...editUserData, role: e.target.value})}
              options={[
                { value: 'Administrator', label: 'Administrator - Full system access' },
                { value: 'Manager', label: 'Manager - Department management' },
                { value: 'Inspector', label: 'Inspector - Field operations' },
                { value: 'User', label: 'User - Basic access' }
              ]}
              required
            />
            <Select
              label="Account Status"
              placeholder="Select account status"
              value={editUserData.status}
              onChange={(e) => setEditUserData({...editUserData, status: e.target.value as 'Active' | 'Inactive'})}
              options={[
                { value: 'Active', label: 'Active - User can access system' },
                { value: 'Inactive', label: 'Inactive - User cannot access system' }
              ]}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Permissions</h4>
              <div className="space-y-3">
                <Checkbox
                  label="Can manage users"
                  description="Allow user to create, edit, and delete other users"
                  checked={editUserData.role === 'Administrator' || editUserData.role === 'Manager'}
                  disabled={editUserData.role !== 'Administrator' && editUserData.role !== 'Manager'}
                  readOnly
                />
                <Checkbox
                  label="Can approve registrations"
                  description="Allow user to approve or reject product registrations"
                  checked={editUserData.role === 'Administrator' || editUserData.role === 'Manager' || editUserData.role === 'Inspector'}
                  disabled={editUserData.role === 'User'}
                  readOnly
                />
                <Checkbox
                  label="Can generate reports"
                  description="Allow user to generate and export system reports"
                  checked={true}
                  readOnly
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Notifications</h4>
              <div className="space-y-3">
                <Checkbox
                  label="Email notifications"
                  description="Send email notifications for important updates"
                  checked={true}
                  readOnly
                />
                <Checkbox
                  label="System alerts"
                  description="Receive alerts for system maintenance and updates"
                  checked={true}
                  readOnly
                />
                <Checkbox
                  label="Send welcome email"
                  description="Send a welcome email with updated information"
                  checked={false}
                  readOnly
                />
              </div>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start">
              <i className="fas fa-shield-alt text-green-600 mr-3 mt-0.5"></i>
              <div>
                <h4 className="font-medium text-green-800">Security Notes</h4>
                <ul className="text-green-700 text-sm mt-1 space-y-1">
                  <li>• User will be notified of any role or permission changes</li>
                  <li>• Password reset may be required for security roles</li>
                  <li>• All changes are logged for audit purposes</li>
                  <li>• Changes take effect immediately upon saving</li>
                </ul>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Suspend User Modal */}
      <Modal
        isOpen={isSuspendUserModalOpen}
        onClose={() => setIsSuspendUserModalOpen(false)}
        title={`Suspend User: ${selectedUser?.name}`}
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsSuspendUserModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="suspend-user-form" variant="warning" icon="fas fa-ban">
              Suspend User
            </Button>
          </>
        }
      >
        {selectedUser && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center text-white font-bold mr-4">
                {selectedUser.avatar}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{selectedUser.name}</h3>
                <p className="text-gray-600">{selectedUser.email}</p>
                <p className="text-sm text-gray-500">Role: {selectedUser.role} • Last Login: {selectedUser.lastLogin}</p>
              </div>
            </div>
          </div>
        )}
        
        <form id="suspend-user-form" onSubmit={handleSuspendUserSubmit} className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <i className="fas fa-exclamation-triangle text-yellow-600 mr-3"></i>
              <div>
                <h4 className="font-medium text-yellow-800">Suspension Warning</h4>
                <p className="text-yellow-700 text-sm mt-1">
                  This user will immediately lose access to the system. They will not be able to log in or perform any actions until the suspension is lifted.
                </p>
              </div>
            </div>
          </div>

          <TextArea
            label="Reason for Suspension"
            placeholder="Please provide a detailed reason for suspending this user account..."
            value={suspendReason}
            onChange={(e) => setSuspendReason(e.target.value)}
            rows={4}
            required
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Suspension Duration"
              placeholder="Select duration"
              value={suspendDuration}
              onChange={(e) => setSuspendDuration(e.target.value)}
              options={[
                { value: '1_day', label: '1 Day' },
                { value: '3_days', label: '3 Days' },
                { value: '1_week', label: '1 Week' },
                { value: '2_weeks', label: '2 Weeks' },
                { value: '1_month', label: '1 Month' },
                { value: '3_months', label: '3 Months' },
                { value: '6_months', label: '6 Months' },
                { value: 'indefinite', label: 'Indefinite (Manual Review Required)' }
              ]}
              required
            />
            <div className="flex flex-col justify-end">
              <Checkbox
                label="Send notification email"
                description="Notify the user about their account suspension"
                checked={true}
                readOnly
              />
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
              <i className="fas fa-info-circle text-red-600 mr-3 mt-0.5"></i>
              <div>
                <h4 className="font-medium text-red-800">Important Notes</h4>
                <ul className="text-red-700 text-sm mt-1 space-y-1">
                  <li>• The user will be logged out immediately</li>
                  <li>• All active sessions will be terminated</li>
                  <li>• Suspension can be lifted from the user management page</li>
                  <li>• A record of this action will be maintained in the audit log</li>
                </ul>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </div>
    </AuthGuard>
  );
} 