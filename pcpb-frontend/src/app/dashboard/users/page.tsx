'use client';

import { useState, useEffect } from 'react';
import { useAuth, User, UpdateUserData, PaginationInfo } from '@/hooks/useAuth';
import { Notification } from '@/components/ui/Notification';

// Define roles and status options based on backend
const roles = ['user', 'admin', 'super_admin'];
const statusOptions = ['PENDING', 'ACTIVE', 'INACTIVE', 'SUSPENDED'];

// Interface for the users response
interface GetUsersResponse {
  success: boolean;
  message: string;
  users: User[];
  pagination: PaginationInfo;
}

export default function UserManagementPage() {
  const { getAllUsers, updateUser, isAdmin } = useAuth();
  
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [editingUser, setEditingUser] = useState<number | null>(null);
  const [editingRole, setEditingRole] = useState('');
  const [editingStatus, setEditingStatus] = useState<'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'>('ACTIVE');
  const [editingPrivileges, setEditingPrivileges] = useState({
    can_view: true,
    can_edit: false,
    can_delete: false,
    can_import: false,
    can_export: false,
  });
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  // Check if current user has admin access
  useEffect(() => {
    if (!isAdmin()) {
      Notification.error('Access Denied', 'You do not have permission to access this page.');
      return;
    }
    fetchUsers();
  }, [currentPage, itemsPerPage, searchTerm, filterRole, filterStatus]);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await getAllUsers({
        search: searchTerm || undefined,
        role: filterRole || undefined,
        status: filterStatus || undefined,
        page: currentPage,
        per_page: itemsPerPage,
      });

      if (response.success) {
        const usersResponse = response as GetUsersResponse;
        if (usersResponse.users && usersResponse.pagination) {
          setUsers(usersResponse.users);
          setTotalPages(usersResponse.pagination.last_page);
          setTotalUsers(usersResponse.pagination.total);
        }
      } else {
        Notification.error('Error', response.message || 'Failed to fetch users');
        setUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      Notification.error('Error', 'Failed to fetch users');
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate initials from name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  // Get avatar color based on name
  const getAvatarColor = (name: string) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
      'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Filter and search users (now handled by backend)
  const displayedUsers = users;

  // Pagination controls
  const paginatedUsers = displayedUsers;

  const handleEditUser = (user: User) => {
    setEditingUser(user.id);
    setEditingRole(user.role);
    setEditingStatus(user.status);
    setEditingPrivileges(user.access_privileges || {
      can_view: true,
      can_edit: false,
      can_delete: false,
      can_import: false,
      can_export: false,
    });
  };

  const handleSaveUser = async (userId: number) => {
    setIsLoading(true);
    try {
      const updateData: UpdateUserData = {};
      if (editingRole) updateData.role = editingRole as 'user' | 'admin' | 'super_admin';
      if (editingStatus) updateData.status = editingStatus;
      updateData.access_privileges = editingPrivileges;

      const response = await updateUser(userId, updateData);
      
      if (response.success) {
        Notification.success('User Updated', response.message || 'User updated successfully');
        setEditingUser(null);
        setEditingRole('');
        setEditingStatus('ACTIVE');
        setEditingPrivileges({
          can_view: true,
          can_edit: false,
          can_delete: false,
          can_import: false,
          can_export: false,
        });
        // Refresh the users list
        await fetchUsers();
      } else {
        Notification.error('Update Failed', response.message || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      Notification.error('Update Failed', 'Failed to update user');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditingRole('');
    setEditingStatus('ACTIVE');
    setEditingPrivileges({
      can_view: true,
      can_edit: false,
      can_delete: false,
      can_import: false,
      can_export: false,
    });
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (status) {
      case 'ACTIVE':
        return <span className={`${baseClasses} bg-green-100 text-green-800`}>ACTIVE</span>;
      case 'INACTIVE':
        return <span className={`${baseClasses} bg-red-100 text-red-800`}>INACTIVE</span>;
      case 'PENDING':
        return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>PENDING</span>;
      case 'SUSPENDED':
        return <span className={`${baseClasses} bg-purple-100 text-purple-800`}>SUSPENDED</span>;
      default:
        return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>{status}</span>;
    }
  };

  const getRoleBadge = (role: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    switch (role) {
      case 'user':
        return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>USER</span>;
      case 'admin':
        return <span className={`${baseClasses} bg-purple-100 text-purple-800`}>ADMIN</span>;
      case 'super_admin':
        return <span className={`${baseClasses} bg-red-100 text-red-800`}>SUPER ADMIN</span>;
      default:
        return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>{role.toUpperCase()}</span>;
    }
  };

  const getPrivilegesBadge = (privileges: User['access_privileges']) => {
    if (!privileges) return <span className="text-gray-400 text-xs">No privileges set</span>;
    
    const activePrivileges = Object.entries(privileges)
      .filter(([, value]) => value === true)
      .map(([key]) => key.replace('can_', '').toUpperCase());
    
    if (activePrivileges.length === 0) {
      return <span className="text-gray-400 text-xs">No privileges</span>;
    }
    
    return (
      <div className="flex flex-wrap gap-1">
        {activePrivileges.slice(0, 2).map(privilege => (
          <span key={privilege} className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {privilege}
          </span>
        ))}
        {activePrivileges.length > 2 && (
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
            +{activePrivileges.length - 2}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <p className="text-gray-600 mt-2">Manage user accounts, roles, and permissions</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <i className="fas fa-users text-blue-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{totalUsers}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <i className="fas fa-user-check text-green-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.status === 'ACTIVE').length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <i className="fas fa-user-clock text-yellow-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.status === 'PENDING').length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <i className="fas fa-user-shield text-purple-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Administrators</p>
              <p className="text-2xl font-bold text-gray-900">{users.filter(u => u.role === 'admin').length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-indigo-100 rounded-lg">
              <i className="fas fa-key text-indigo-600 text-xl"></i>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Users with Privileges</p>
              <p className="text-2xl font-bold text-gray-900">
                {users.filter(u => u.access_privileges && Object.values(u.access_privileges).some(p => p)).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Users</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-search text-gray-400"></i>
              </div>
              <input
                type="text"
                placeholder="Search by name, email, or organization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Role</label>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
            >
              <option value="">All Roles</option>
              {roles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
            >
              <option value="">All Status</option>
              {statusOptions.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Items per Page</label>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Privileges
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Join Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full ${getAvatarColor(user.name)} flex items-center justify-center text-white font-bold text-sm`}>
                        {getInitials(user.name)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.department || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingUser === user.id ? (
                      <select
                        value={editingRole}
                        onChange={(e) => setEditingRole(e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
                      >
                        {roles.map(role => (
                          <option key={role} value={role}>
                            {role === 'super_admin' ? 'SUPER ADMIN' : role.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    ) : (
                      getRoleBadge(user.role)
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingUser === user.id ? (
                      <select
                        value={editingStatus}
                        onChange={(e) => setEditingStatus(e.target.value as 'PENDING' | 'ACTIVE' | 'INACTIVE' | 'SUSPENDED')}
                        className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-pcpb-green focus:border-transparent"
                      >
                        {statusOptions.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    ) : (
                      getStatusBadge(user.status)
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {editingUser === user.id ? (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="can_view"
                            checked={editingPrivileges.can_view}
                            onChange={(e) => setEditingPrivileges(prev => ({ ...prev, can_view: e.target.checked }))}
                            className="rounded border-gray-300 text-pcpb-green focus:ring-pcpb-green"
                          />
                          <label htmlFor="can_view" className="text-xs text-gray-700">View</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="can_edit"
                            checked={editingPrivileges.can_edit}
                            onChange={(e) => setEditingPrivileges(prev => ({ ...prev, can_edit: e.target.checked }))}
                            className="rounded border-gray-300 text-pcpb-green focus:ring-pcpb-green"
                          />
                          <label htmlFor="can_edit" className="text-xs text-gray-700">Edit</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="can_delete"
                            checked={editingPrivileges.can_delete}
                            onChange={(e) => setEditingPrivileges(prev => ({ ...prev, can_delete: e.target.checked }))}
                            className="rounded border-gray-300 text-pcpb-green focus:ring-pcpb-green"
                          />
                          <label htmlFor="can_delete" className="text-xs text-gray-700">Delete</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="can_import"
                            checked={editingPrivileges.can_import}
                            onChange={(e) => setEditingPrivileges(prev => ({ ...prev, can_import: e.target.checked }))}
                            className="rounded border-gray-300 text-pcpb-green focus:ring-pcpb-green"
                          />
                          <label htmlFor="can_import" className="text-xs text-gray-700">Import</label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            id="can_export"
                            checked={editingPrivileges.can_export}
                            onChange={(e) => setEditingPrivileges(prev => ({ ...prev, can_export: e.target.checked }))}
                            className="rounded border-gray-300 text-pcpb-green focus:ring-pcpb-green"
                          />
                          <label htmlFor="can_export" className="text-xs text-gray-700">Export</label>
                        </div>
                      </div>
                    ) : (
                      getPrivilegesBadge(user.access_privileges)
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.phone_number || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {editingUser === user.id ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleSaveUser(user.id)}
                          disabled={isLoading}
                          className="inline-flex items-center px-3 py-1 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-pcpb-green hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pcpb-green disabled:opacity-50"
                        >
                          {isLoading ? (
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin mr-1"></div>
                          ) : (
                            <i className="fas fa-check mr-1"></i>
                          )}
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="inline-flex items-center px-3 py-1 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pcpb-green"
                        >
                          <i className="fas fa-times mr-1"></i>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditUser(user)}
                          className="text-pcpb-green hover:text-emerald-600"
                          title="Edit User"
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        {/* <button
                          onClick={() => alert(`View details for ${user.name}`)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button
                          onClick={() => confirm(`Delete user ${user.name}?`) && alert('User deleted')}
                          className="text-red-600 hover:text-red-800"
                          title="Delete User"
                        >
                          <i className="fas fa-trash"></i>
                        </button> */}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{totalUsers > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalUsers)}</span> of{' '}
                <span className="font-medium">{totalUsers}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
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
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="fas fa-chevron-right"></i>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 