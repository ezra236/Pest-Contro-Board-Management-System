'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import AuthGuard from '@/components/auth/AuthGuard';
import LogoutButton from '@/components/auth/LogoutButton';
import { useAuth } from '@/hooks/useAuth';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [registeredProductsOpen, setRegisteredProductsOpen] = useState(false);
  const [setupParametersOpen, setSetupParametersOpen] = useState(false);
  const [productRegistrationsOpen, setProductRegistrationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  
  const { user } = useAuth();
  const pathname = usePathname();

  // Helper function to get user initials
  const getUserInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper function to get user role display
  const getUserRoleDisplay = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'Super Administrator';
      case 'admin':
        return 'Administrator';
      default:
        return 'User';
    }
  };

  // User display data with fallbacks
  const userDisplayData = useMemo(() => ({
    name: user?.name || 'Guest User',
    initials: user?.name ? getUserInitials(user.name) : 'GU',
    role: user?.role ? getUserRoleDisplay(user.role) : 'User',
    department: user?.department || 'N/A'
  }), [user]);

  // Memoize active states for better performance
  const activeStates = useMemo(() => ({
    isDashboard: pathname === '/dashboard',
    isProducts: pathname.startsWith('/dashboard/products'),
    isSetup: pathname.startsWith('/dashboard/setup'),
    isRegistrations: pathname.startsWith('/dashboard/registrations'),
    isUsers: pathname.startsWith('/dashboard/users'),
  }), [pathname]);

  // Auto-open dropdowns based on current path and close others
  useEffect(() => {
    if (activeStates.isProducts && !registeredProductsOpen) {
      setRegisteredProductsOpen(true);
      setSetupParametersOpen(false);
      setProductRegistrationsOpen(false);
    } else if (activeStates.isSetup && !setupParametersOpen) {
      setSetupParametersOpen(true);
      setRegisteredProductsOpen(false);
      setProductRegistrationsOpen(false);
    } else if (activeStates.isRegistrations && !productRegistrationsOpen) {
      setProductRegistrationsOpen(true);
      setRegisteredProductsOpen(false);
      setSetupParametersOpen(false);
    }
  }, [activeStates.isProducts, activeStates.isSetup, activeStates.isRegistrations, registeredProductsOpen, setupParametersOpen, productRegistrationsOpen]);

  // Memoize titles for performance
  const titles = useMemo(() => {
    const sectionTitles: { [key: string]: string } = {
      '/dashboard': 'Dashboard',
      '/dashboard/products': 'Product Management',
      '/dashboard/setup': 'System Configuration',
      '/dashboard/registrations': 'Registration Center',
      '/dashboard/users': 'User Management',
    };

    const subsectionTitles: { [key: string]: string } = {
      '/dashboard/products/product-details': 'Pest Control Product Details',
      '/dashboard/products/analysis': 'Analysis of Products',
      '/dashboard/products/renewals': 'Renewal of Registration',
      '/dashboard/products/expiry-list': 'Registration Expiry List',
      '/dashboard/products/product-list': 'Product List (Concise Format)',
      '/dashboard/products/invoicing': 'Invoicing',
      '/dashboard/registrations/new-registration': 'New Registration',
      '/dashboard/registrations/status-overview': 'Registration Status Overview',
      '/dashboard/registrations/pending-apps': 'Pending Applications',
      '/dashboard/registrations/approved': 'Approved Registrations',
      '/dashboard/users/manage-users': 'User Management',
      '/dashboard/users/admin-settings': 'Administrator Settings',
      '/dashboard/users/roles-permissions': 'Roles & Permissions',
      '/dashboard/setup/companies': 'Companies',
      '/dashboard/setup/company-types': 'Company Types',
      '/dashboard/setup/divisions': 'Divisions',
      '/dashboard/setup/premises-types': 'Premises Types',
      '/dashboard/setup/countries': 'Countries',
      '/dashboard/setup/product-milestones': 'Product Milestones',
      '/dashboard/setup/receipt-settings': 'Receipt Settings',
      '/dashboard/setup/situation-types': 'Situation Types',
      '/dashboard/setup/situation-categories': 'Situation Categories',
      '/dashboard/setup/situations': 'Situations',
      '/dashboard/setup/active-ingredients': 'Active Ingredients',
      '/dashboard/setup/pests': 'Pests',
      '/dashboard/setup/product-classes': 'Product Classes',
      '/dashboard/setup/registration-status': 'Registration Status',
      '/dashboard/setup/formulations': 'Formulations',
      '/dashboard/setup/registration-types': 'Registration Types',
      '/dashboard/setup/units': 'Units in Use',
      '/dashboard/setup/addresses': 'Streets & Addresses',
      '/dashboard/setup/currencies': 'Foreign Currencies',
      '/dashboard/setup/parameters': 'System Parameters',
      '/dashboard/setup/definitions': 'Definitions',
      '/dashboard/setup/locations': 'Locations',
      '/dashboard/setup/provinces': 'Provinces',
      '/dashboard/setup/districts': 'Districts',
      '/dashboard/setup/sub-locations': 'Sub Locations',
      '/dashboard/setup/towns-villages': 'Towns & Villages',
      '/dashboard/setup/premises-licence-types': 'Premises Licence Types',
      '/dashboard/setup/actions': 'Actions',
      '/dashboard/registrations/applications-register': 'Applications & Registration',
      '/dashboard/registrations/list-products-register': 'List Products Register',
      '/dashboard/registrations/milestones-register': 'Milestones Register',
      '/dashboard/registrations/expiry-list': 'Expiry List',
      '/dashboard/registrations/products-milestones-report': 'Products Milestones Report',
      '/dashboard/registrations/products-expiry-report': 'Products Expiry Report',
      '/dashboard/registrations/expiry-list-register': 'Expiry List Register',
      '/dashboard/registrations/products-milestones-report-register': 'Products Milestones Report Register',
      '/dashboard/registrations/products-expiry-report-register': 'Products Expiry Report Register',
      '/dashboard/registrations/product-registration': 'Product Registration',
      '/dashboard/registrations/product-registration-register': 'Product Registration Register',
      '/dashboard/registrations/milestones-maintenance': 'Milestones Maintenance',
      '/dashboard/registrations/expiry-list-maintenance': 'Expiry List Maintenance',
      '/dashboard/registrations/products-milestones-report-maintenance': 'Products Milestones Report Maintenance',
      '/dashboard/registrations/products-expiry-report-maintenance': 'Products Expiry Report Maintenance',
      '/dashboard/registrations/product-registration-maintenance': 'Product Registration Maintenance',
      '/dashboard/registrations/product-registration-register-maintenance': 'Product Registration Register Maintenance',
      '/dashboard/registrations/milestones-maintenance-maintenance': 'Milestones Maintenance Maintenance',
      '/dashboard/registrations/expiry-list-maintenance-maintenance': 'Expiry List Maintenance Maintenance',
      '/dashboard/registrations/efficacy-trial-institutions': 'Efficacy Trial Institutions',
      '/dashboard/registrations/efficacy-trial-institutions-register': 'Efficacy Trial Institutions Register',
      '/dashboard/registrations/efficacy-trial-institutions-maintenance': 'Efficacy Trial Institutions Maintenance',
      '/dashboard/registrations/efficacy-trial-institutions-maintenance-maintenance': 'Efficacy Trial Institutions Maintenance Maintenance',
      '/dashboard/registrations/efficacy-trial-institutions-maintenance-maintenance-maintenance': 'Efficacy Trial Institutions Maintenance Maintenance Maintenance',
      '/dashboard/registrations/efficacy-trial-institutions-maintenance-maintenance-maintenance-maintenance': 'Efficacy Trial Institutions Maintenance Maintenance Maintenance Maintenance',
      '/dashboard/registrations/efficacy-trial-institutions-maintenance-maintenance-maintenance-maintenance-maintenance': 'Efficacy Trial Institutions Maintenance Maintenance Maintenance Maintenance Maintenance',
      '/dashboard/products/details': 'Pest Control Product Details',
    };

    const currentTitle = subsectionTitles[pathname] ? 
      sectionTitles['/' + pathname.split('/').slice(0, 3).join('/').substring(1)] || 'Dashboard' :
      sectionTitles[pathname] || 'Dashboard';
    
    const currentSubtitle = subsectionTitles[pathname] || '';

    return { currentTitle, currentSubtitle };
  }, [pathname]);

  // Memoize toggle functions
  const toggleSidebar = useCallback(() => setSidebarCollapsed(prev => !prev), []);
  const toggleProfileMenu = useCallback(() => setProfileMenuOpen(prev => !prev), []);
  
  const toggleProducts = useCallback(() => {
    setRegisteredProductsOpen(prev => !prev);
    setSetupParametersOpen(false);
    setProductRegistrationsOpen(false);
  }, []);
  
  const toggleSetup = useCallback(() => {
    setSetupParametersOpen(prev => !prev);
    setRegisteredProductsOpen(false);
    setProductRegistrationsOpen(false);
  }, []);
  
  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuOpen && !(event.target as Element).closest('.profile-menu')) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileMenuOpen]);

  return (
    <AuthGuard>
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Overlay */}
      {!sidebarCollapsed && (
        <div 
          className="fixed inset-0 bg-black/20 bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar */}
      <div className={`${sidebarCollapsed ? '-translate-x-full lg:translate-x-0 lg:w-20' : 'translate-x-0 lg:w-64'} 
        w-64 h-screen bg-gradient-to-b from-gray-50 to-white border-r border-gray-100 
        fixed left-0 top-0 shadow-lg z-50 transition-all duration-300 ease-in-out`}>
        
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div onClick={() => window.location.href = '/'} className={`${sidebarCollapsed ? 'lg:hidden' : 'flex'} items-center gap-3 cursor-pointer`}>
            <div className="w-10 h-10 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
              <i className="fas fa-leaf text-white text-lg"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">PCPB MS</h1>
              <div className="text-xs text-gray-500 font-medium">Dashboard</div>
            </div>
          </div>
          
          {/* Collapsed Logo */}
          {sidebarCollapsed && (
            <div className="hidden lg:flex items-center justify-center w-full">
              <div className="w-10 h-10 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                <i className="fas fa-leaf text-white text-lg"></i>
              </div>
            </div>
          )}
          
          {/* Hamburger Menu */}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 lg:hidden"
          >
            <i className={`fas ${sidebarCollapsed ? 'fa-bars' : 'fa-times'} text-gray-600`}></i>
          </button>
        </div>
        
        {/* Collapse Toggle for Desktop */}
        <div className="hidden lg:block absolute -right-3 top-20">
          <button
            onClick={toggleSidebar}
            className="w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-md hover:shadow-lg transition-all duration-200"
          >
            <i className={`fas ${sidebarCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'} text-xs text-gray-600`}></i>
          </button>
        </div>
        
        {/* Navigation */}
        <nav className={`${sidebarCollapsed ? 'lg:px-2' : 'px-3'} p-3 space-y-1 overflow-y-auto h-full pb-20`}>
          {/* Dashboard */}
          {/* <div className="relative group">
            <Link 
              href="/dashboard"
              className={`flex items-center ${sidebarCollapsed ? 'lg:justify-center' : 'gap-3'} p-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                ${activeStates.isDashboard ? 'bg-pcpb-green text-white shadow-md' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'}`}
            >
              <div className="w-5 h-5 flex items-center justify-center z-10">
                <i className={`fas fa-tachometer-alt ${activeStates.isDashboard ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
              </div>
              {!sidebarCollapsed && <span className="font-medium z-10 ml-3">Dashboard</span>}
              {activeStates.isDashboard && (
                <div className="absolute inset-0 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl"></div>
              )}
            </Link>
            {/* Tooltip for collapsed state - below the icon *
            {sidebarCollapsed && (
              <div className="hidden lg:block absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-[70] whitespace-nowrap">
                Dashboard
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 translate-y-1 w-2 h-2 bg-gray-900 rotate-45"></div>
              </div>
            )}
          </div> */}
          
          {/* Products - Collapsible */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`flex items-center ${sidebarCollapsed ? 'lg:justify-center' : 'justify-between gap-3'} p-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                  ${activeStates.isProducts ? 'bg-pcpb-green text-white shadow-md' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'}`}>
                {sidebarCollapsed ? (
                  <Link href="/dashboard/products/details" className="flex items-center justify-center z-10 flex-1">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className={`fas fa-box ${activeStates.isProducts ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
                    </div>
                  </Link>
                ) : (
                  <>
                    <Link href="/dashboard/products/details" className="flex items-center gap-3 z-10 flex-1">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={`fas fa-box ${activeStates.isProducts ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
                      </div>
                      <span className="font-medium ml-3">Products</span>
                    </Link>
                    <button 
                      onClick={toggleProducts}
                      className="p-1 rounded hover:bg-black/10 z-10"
                      type="button"
                    >
                      <i className={`fas fa-chevron-${registeredProductsOpen ? 'up' : 'down'} text-xs`}></i>
                    </button>
                  </>
                )}
                {activeStates.isProducts && (
                  <div className="absolute inset-0 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl"></div>
                )}
              </div>
              
              {/* Tooltip for collapsed state - below the icon */}
              {sidebarCollapsed && (
                <div className="hidden lg:block absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-[70] whitespace-nowrap">
                  Products
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 translate-y-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
              
              {/* Dropdown for collapsed state - creative design */}
              {sidebarCollapsed && (
                <div className="hidden lg:block absolute left-full top-0 ml-3 w-72 bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-2xl border border-gray-200 py-3 z-[55] opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1 pointer-events-none group-hover:pointer-events-auto">
                  <div className="px-4 pb-3 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-lg flex items-center justify-center">
                        <i className="fas fa-box text-white text-sm"></i>
                      </div>
                      <h3 className="font-bold text-gray-900 text-sm">Product Management</h3>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Manage your pest control products</p>
                  </div>
                  <div className="py-2 space-y-1">
                    <Link 
                      href="/dashboard/products/details"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center group-hover/item:bg-blue-200 transition-colors">
                        <i className="fas fa-info-circle text-blue-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Product Details</span>
                    </Link>
                    <Link 
                      href="/dashboard/products/analysis"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center group-hover/item:bg-purple-200 transition-colors">
                        <i className="fas fa-microscope text-purple-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Analysis</span>
                    </Link>
                    <Link 
                      href="/dashboard/products/renewals"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center group-hover/item:bg-orange-200 transition-colors">
                        <i className="fas fa-sync-alt text-orange-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Renewals</span>
                    </Link>
                    <Link 
                      href="/dashboard/products/expiry"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-red-100 rounded-lg flex items-center justify-center group-hover/item:bg-red-200 transition-colors">
                        <i className="fas fa-clock text-red-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Expiry List</span>
                    </Link>
                    <Link 
                      href="/dashboard/products/list"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center group-hover/item:bg-indigo-200 transition-colors">
                        <i className="fas fa-list-ul text-indigo-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Product List</span>
                    </Link>
                    <Link 
                      href="/dashboard/products/invoicing"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center group-hover/item:bg-green-200 transition-colors">
                        <i className="fas fa-file-invoice-dollar text-green-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Invoicing</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            
            {!sidebarCollapsed && registeredProductsOpen && (
              <div className="ml-8 space-y-1 pt-1">
                <Link 
                  href="/dashboard/products/details"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/products/details' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-info-circle text-blue-400 text-xs"></i>
                  <span>Product Details</span>
                </Link>
                <Link 
                  href="/dashboard/products/analysis"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/products/analysis' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-microscope text-purple-400 text-xs"></i>
                  <span>Analysis</span>
                </Link>
                <Link 
                  href="/dashboard/products/renewals"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/products/renewals' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-sync-alt text-orange-400 text-xs"></i>
                  <span>Renewals</span>
                </Link>
                <Link 
                  href="/dashboard/products/expiry"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/products/expiry' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-clock text-red-400 text-xs"></i>
                  <span>Expiry List</span>
                </Link>
                <Link 
                  href="/dashboard/products/list"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/products/list' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-list-ul text-indigo-400 text-xs"></i>
                  <span>Product List</span>
                </Link>
                <Link 
                  href="/dashboard/products/invoicing"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/products/invoicing' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-file-invoice-dollar text-green-400 text-xs"></i>
                  <span>Invoicing</span>
                </Link>
              </div>
            )}
          </div>


          {/* Setup - Collapsible */}
          <div className="space-y-1">
            <div className="relative group">
              <div className={`flex items-center ${sidebarCollapsed ? 'lg:justify-center' : 'justify-between gap-3'} p-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                  ${activeStates.isSetup ? 'bg-pcpb-green text-white shadow-md' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'}`}>
                {sidebarCollapsed ? (
                  <div className="flex items-center justify-center z-10 flex-1">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className={`fas fa-cogs ${activeStates.isSetup ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
                    </div>
                  </div>
                ) : (
                  <>
                    <Link href="/dashboard/setup" className="flex items-center gap-3 z-10 flex-1">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={`fas fa-cogs ${activeStates.isSetup ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
                      </div>
                      <span className="font-medium ml-3">Setup</span>
                    </Link>
                    <button 
                      onClick={toggleSetup}
                      className="p-1 rounded hover:bg-black/10 z-10"
                      type="button"
                    >
                      <i className={`fas fa-chevron-${setupParametersOpen ? 'up' : 'down'} text-xs`}></i>
                    </button>
                  </>
                )}
                {activeStates.isSetup && (
                  <div className="absolute inset-0 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl"></div>
                )}
              </div>
              
              {/* Tooltip for collapsed state - below the icon */}
              {sidebarCollapsed && (
                <div className="hidden lg:block absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-[70] whitespace-nowrap">
                  Setup
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 translate-y-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
              
              {/* Dropdown for collapsed state - creative design */}
              {sidebarCollapsed && (
                <div className="hidden lg:block absolute left-full top-0 ml-3 w-72 bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-2xl border border-gray-200 py-3 z-[55] opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1 pointer-events-none group-hover:pointer-events-auto">
                  <div className="px-4 pb-3 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-gray-600 to-gray-700 rounded-lg flex items-center justify-center">
                        <i className="fas fa-cogs text-white text-sm"></i>
                      </div>
                      <h3 className="font-bold text-gray-900 text-sm">System Configuration</h3>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Configure system settings</p>
                  </div>
                  <div className="py-2 space-y-1 max-h-96 overflow-y-auto">
                    <Link 
                      href="/dashboard/setup/companies"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/companies' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-building text-blue-400 text-xs"></i>
                      <span>Companies</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/company-types"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/company-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-tags text-purple-400 text-xs"></i>
                      <span>Company Types</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/provinces"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/provinces' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-map text-green-400 text-xs"></i>
                      <span>Provinces</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/districts"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/districts' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-map-marker-alt text-orange-400 text-xs"></i>
                      <span>Districts</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/divisions"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/divisions' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-layer-group text-red-400 text-xs"></i>
                      <span>Divisions</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/locations"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/locations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-location-dot text-indigo-400 text-xs"></i>
                      <span>Locations</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/sub-locations"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/sub-locations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-map-pin text-cyan-400 text-xs"></i>
                      <span>Sub Locations</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/towns-villages"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/towns-villages' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-home text-pink-400 text-xs"></i>
                      <span>Towns & Villages</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/premises-licence-types"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/premises-licence-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-certificate text-yellow-400 text-xs"></i>
                      <span>Premises Licence Types</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/premises-types"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/premises-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-warehouse text-teal-400 text-xs"></i>
                      <span>Premises Types</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/countries"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/countries' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-globe text-emerald-400 text-xs"></i>
                      <span>Countries</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/product-milestones"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/product-milestones' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-flag text-violet-400 text-xs"></i>
                      <span>Product Milestones</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/receipt-settings"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/receipt-settings' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-receipt text-slate-400 text-xs"></i>
                      <span>Receipt Settings</span>
                    </Link>
                    
                    {/* Categories & Classifications Section */}
                    <div className="border-t border-gray-200 my-2 pt-2">
                      <div className="px-2 py-1">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Categories & Classifications</h4>
                      </div>
                    </div>
                    
                    <Link 
                      href="/dashboard/setup/situation-types"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/situation-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-sitemap text-rose-400 text-xs"></i>
                      <span>Types of Situations</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/situation-categories"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/situation-categories' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-list text-amber-400 text-xs"></i>
                      <span>Category of Situations</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/situations"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/situations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-exclamation-triangle text-lime-400 text-xs"></i>
                      <span>Situations</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/active-ingredients"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/active-ingredients' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-flask text-sky-400 text-xs"></i>
                      <span>Active Ingredients</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/pests"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/pests' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-bug text-red-400 text-xs"></i>
                      <span>Pests</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/actions"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/actions' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-cog text-orange-400 text-xs"></i>
                      <span>Actions</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/product-classes"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/product-classes' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-layer-group text-purple-400 text-xs"></i>
                      <span>Product Classes</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/registration-status"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/registration-status' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-check-circle text-green-400 text-xs"></i>
                      <span>Registration Status</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/formulations"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/formulations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-vial text-blue-400 text-xs"></i>
                      <span>Formulations</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/registration-types"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/registration-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-file-alt text-indigo-400 text-xs"></i>
                      <span>Registration Types</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/units"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/units' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-ruler text-cyan-400 text-xs"></i>
                      <span>Units in Use</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/addresses"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/addresses' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-address-book text-pink-400 text-xs"></i>
                      <span>Streets & Addresses</span>
                    </Link>
                    <Link 
                      href="/dashboard/setup/currencies"
                      className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                        ${pathname === '/dashboard/setup/currencies' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                    >
                      <i className="fas fa-coins text-yellow-400 text-xs"></i>
                      <span>Foreign Currencies</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            
            {!sidebarCollapsed && setupParametersOpen && (
              <div className="ml-8 space-y-1 pt-1 max-h-96 overflow-y-auto">
                <Link 
                  href="/dashboard/setup/companies"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/companies' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-building text-blue-400 text-xs"></i>
                  <span>Companies</span>
                </Link>
                <Link 
                  href="/dashboard/setup/company-types"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/company-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-tags text-purple-400 text-xs"></i>
                  <span>Company Types</span>
                </Link>
                <Link 
                  href="/dashboard/setup/provinces"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/provinces' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-map text-green-400 text-xs"></i>
                  <span>Provinces</span>
                </Link>
                <Link 
                  href="/dashboard/setup/districts"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/districts' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-map-marker-alt text-orange-400 text-xs"></i>
                  <span>Districts</span>
                </Link>
                <Link 
                  href="/dashboard/setup/divisions"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/divisions' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-layer-group text-red-400 text-xs"></i>
                  <span>Divisions</span>
                </Link>
                <Link 
                  href="/dashboard/setup/locations"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/locations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-location-dot text-indigo-400 text-xs"></i>
                  <span>Locations</span>
                </Link>
                <Link 
                  href="/dashboard/setup/sub-locations"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/sub-locations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-map-pin text-cyan-400 text-xs"></i>
                  <span>Sub Locations</span>
                </Link>
                <Link 
                  href="/dashboard/setup/towns-villages"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/towns-villages' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-home text-pink-400 text-xs"></i>
                  <span>Towns & Villages</span>
                </Link>
                <Link 
                  href="/dashboard/setup/premises-licence-types"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/premises-licence-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-certificate text-yellow-400 text-xs"></i>
                  <span>Premises Licence Types</span>
                </Link>
                <Link 
                  href="/dashboard/setup/premises-types"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/premises-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-warehouse text-teal-400 text-xs"></i>
                  <span>Premises Types</span>
                </Link>
                <Link 
                  href="/dashboard/setup/countries"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/countries' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-globe text-emerald-400 text-xs"></i>
                  <span>Countries</span>
                </Link>
                <Link 
                  href="/dashboard/setup/product-milestones"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/product-milestones' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-flag text-violet-400 text-xs"></i>
                  <span>Product Milestones</span>
                </Link>
                <Link 
                  href="/dashboard/setup/receipt-settings"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/receipt-settings' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-receipt text-slate-400 text-xs"></i>
                  <span>Receipt Settings</span>
                </Link>
                
                {/* Categories & Classifications Section */}
                <div className="border-t border-gray-200 my-2 pt-2">
                  <div className="px-2 py-1">
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Categories & Classifications</h4>
                  </div>
                </div>
                
                <Link 
                  href="/dashboard/setup/situation-types"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/situation-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-sitemap text-rose-400 text-xs"></i>
                  <span>Types of Situations</span>
                </Link>
                <Link 
                  href="/dashboard/setup/situation-categories"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/situation-categories' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-list text-amber-400 text-xs"></i>
                  <span>Category of Situations</span>
                </Link>
                <Link 
                  href="/dashboard/setup/situations"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/situations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-exclamation-triangle text-lime-400 text-xs"></i>
                  <span>Situations</span>
                </Link>
                <Link 
                  href="/dashboard/setup/active-ingredients"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/active-ingredients' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-flask text-sky-400 text-xs"></i>
                  <span>Active Ingredients</span>
                </Link>
                <Link 
                  href="/dashboard/setup/pests"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/pests' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-bug text-red-400 text-xs"></i>
                  <span>Pests</span>
                </Link>
                <Link 
                  href="/dashboard/setup/actions"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/actions' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-cog text-orange-400 text-xs"></i>
                  <span>Actions</span>
                </Link>
                <Link 
                  href="/dashboard/setup/product-classes"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/product-classes' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-layer-group text-purple-400 text-xs"></i>
                  <span>Product Classes</span>
                </Link>
                <Link 
                  href="/dashboard/setup/registration-status"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/registration-status' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-check-circle text-green-400 text-xs"></i>
                  <span>Registration Status</span>
                </Link>
                <Link 
                  href="/dashboard/setup/formulations"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/formulations' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-vial text-blue-400 text-xs"></i>
                  <span>Formulations</span>
                </Link>
                <Link 
                  href="/dashboard/setup/registration-types"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/registration-types' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-file-alt text-indigo-400 text-xs"></i>
                  <span>Registration Types</span>
                </Link>
                <Link 
                  href="/dashboard/setup/units"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/units' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-ruler text-cyan-400 text-xs"></i>
                  <span>Units in Use</span>
                </Link>
                <Link 
                  href="/dashboard/setup/addresses"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/addresses' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-address-book text-pink-400 text-xs"></i>
                  <span>Streets & Addresses</span>
                </Link>
                <Link 
                  href="/dashboard/setup/currencies"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/setup/currencies' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-coins text-yellow-400 text-xs"></i>
                  <span>Foreign Currencies</span>
                </Link>
              </div>
            )}
          </div>
          
          {/* Registrations - Collapsible */}
          {/* <div className="space-y-1">
            <div className="relative group">
              <div className={`flex items-center ${sidebarCollapsed ? 'lg:justify-center' : 'justify-between gap-3'} p-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                  ${activeStates.isRegistrations ? 'bg-pcpb-green text-white shadow-md' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'}`}>
                {sidebarCollapsed ? (
                  <div className="flex items-center justify-center z-10 flex-1">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <i className={`fas fa-file-alt ${activeStates.isRegistrations ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
                    </div>
                  </div>
                ) : (
                  <>
                    <Link href="/dashboard/registrations" className="flex items-center gap-3 z-10 flex-1">
                      <div className="w-5 h-5 flex items-center justify-center">
                        <i className={`fas fa-file-alt ${activeStates.isRegistrations ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
                      </div>
                      <span className="font-medium ml-3">Registrations</span>
                    </Link>
                    <button 
                      onClick={toggleRegistrations}
                      className="p-1 rounded hover:bg-black/10 z-10"
                      type="button"
                    >
                      <i className={`fas fa-chevron-${productRegistrationsOpen ? 'up' : 'down'} text-xs`}></i>
                    </button>
                  </>
                )}
                {activeStates.isRegistrations && (
                  <div className="absolute inset-0 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl"></div>
                )}
              </div>
              
              {/* Tooltip for collapsed state - below the icon *
              {sidebarCollapsed && (
                <div className="hidden lg:block absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-[70] whitespace-nowrap">
                  Registrations
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 translate-y-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
              
              {/* Dropdown for collapsed state - creative design *
              {sidebarCollapsed && (
                <div className="hidden lg:block absolute left-full top-0 ml-3 w-72 bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-2xl border border-gray-200 py-3 z-[55] opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1 pointer-events-none group-hover:pointer-events-auto">
                  <div className="px-4 pb-3 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                        <i className="fas fa-file-alt text-white text-sm"></i>
                      </div>
                      <h3 className="font-bold text-gray-900 text-sm">Registration Center</h3>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Product Registration Process</p>
                  </div>
                  <div className="py-2 space-y-1">
                    <Link 
                      href="/dashboard/registrations/applications-register"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center group-hover/item:bg-blue-200 transition-colors">
                        <i className="fas fa-clipboard-list text-blue-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Applications Register</span>
                    </Link>
                    <Link 
                      href="/dashboard/registrations/list-products-register"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-cyan-100 rounded-lg flex items-center justify-center group-hover/item:bg-cyan-200 transition-colors">
                        <i className="fas fa-list text-cyan-500 text-xs"></i>
                      </div>
                      <span className="font-medium">List Products in Registration Register</span>
                    </Link>
                    <Link 
                      href="/dashboard/registrations/milestones-register"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center group-hover/item:bg-purple-200 transition-colors">
                        <i className="fas fa-flag text-purple-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Milestones Register</span>
                    </Link>
                    <Link 
                      href="/dashboard/registrations/products-milestones-report"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center group-hover/item:bg-indigo-200 transition-colors">
                        <i className="fas fa-chart-bar text-indigo-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Products Milestones Report</span>
                    </Link>
                    <Link 
                      href="/dashboard/registrations/product-registration"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center group-hover/item:bg-green-200 transition-colors">
                        <i className="fas fa-file-signature text-green-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Product Registration</span>
                    </Link>
                    <Link 
                      href="/dashboard/registrations/milestones-maintenance"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center group-hover/item:bg-orange-200 transition-colors">
                        <i className="fas fa-tools text-orange-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Milestones Maintenance</span>
                    </Link>
                    <Link 
                      href="/dashboard/registrations/efficacy-trial-institutions"
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-pcpb-green/10 hover:to-emerald-50 transition-all duration-200 group/item"
                    >
                      <div className="w-6 h-6 bg-red-100 rounded-lg flex items-center justify-center group-hover/item:bg-red-200 transition-colors">
                        <i className="fas fa-flask text-red-500 text-xs"></i>
                      </div>
                      <span className="font-medium">Registered Efficacy Trial Institutions</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            
            {!sidebarCollapsed && productRegistrationsOpen && (
              <div className="ml-8 space-y-1 pt-1">
                <Link 
                  href="/dashboard/registrations/applications-register"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/applications-register' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-clipboard-list text-blue-400 text-xs"></i>
                  <span>Applications Register</span>
                </Link>
                <Link 
                  href="/dashboard/registrations/list-products-register"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/list-products-register' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-list text-cyan-400 text-xs"></i>
                  <span>List Products in Registration Register</span>
                </Link>
                <Link 
                  href="/dashboard/registrations/milestones-register"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/milestones-register' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-flag text-purple-400 text-xs"></i>
                  <span>Milestones Register</span>
                </Link>
                <Link 
                  href="/dashboard/registrations/products-milestones-report"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/products-milestones-report' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-chart-bar text-indigo-400 text-xs"></i>
                  <span>Products Milestones Report</span>
                </Link>
                <Link 
                  href="/dashboard/registrations/product-registration"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/product-registration' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-file-signature text-green-400 text-xs"></i>
                  <span>Product Registration</span>
                </Link>
                <Link 
                  href="/dashboard/registrations/milestones-maintenance"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/milestones-maintenance' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-tools text-orange-400 text-xs"></i>
                  <span>Milestones Maintenance</span>
                </Link>
                <Link 
                  href="/dashboard/registrations/efficacy-trial-institutions"
                  className={`flex items-center gap-3 p-2 text-sm rounded-lg transition-all duration-150
                    ${pathname === '/dashboard/registrations/efficacy-trial-institutions' ? 'text-pcpb-green bg-emerald-50' : 'text-gray-600 hover:text-pcpb-green hover:bg-emerald-50'}`}
                >
                  <i className="fas fa-flask text-red-400 text-xs"></i>
                  <span>Registered Efficacy Trial Institutions</span>
                </Link>
              </div>
            )}
          </div> */}

            {/* User Management - Simple Link */}
          {userDisplayData.role === 'Super Administrator' && (
          <div className="relative group">
            <Link 
              href="/dashboard/users"
              className={`flex items-center ${sidebarCollapsed ? 'lg:justify-center' : 'gap-3'} p-3 rounded-xl transition-all duration-200 group relative overflow-hidden
                ${activeStates.isUsers ? 'bg-pcpb-green text-white shadow-md' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'}`}
            >
              <div className="w-5 h-5 flex items-center justify-center z-10">
                <i className={`fas fa-users ${activeStates.isUsers ? 'text-white' : 'text-gray-400 group-hover:text-pcpb-green'}`}></i>
              </div>
              {!sidebarCollapsed && <span className="font-medium z-10 ml-3">User Management</span>}
              {activeStates.isUsers && (
                <div className="absolute inset-0 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-xl"></div>
              )}
            </Link>
            {/* Tooltip for collapsed state - below the icon */}
            {sidebarCollapsed && (
              <div className="hidden lg:block absolute top-full left-1/2 transform -translate-x-1/2 mt-2 bg-gray-900 text-white text-xs px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-[70] whitespace-nowrap">
                Users
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 translate-y-1 w-2 h-2 bg-gray-900 rotate-45"></div>
              </div>
            )}
          </div>
          )}
        </nav>
      </div>

      {/* Main Content */}
      <main className={`${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'} flex-1 min-h-screen bg-white transition-all duration-300 ml-0`}>
        {/* Mobile Header */}
          <div className="lg:hidden h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 fixed top-0 left-0 right-0 z-50">
          <div className="flex items-center">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <i className="fas fa-bars text-gray-600"></i>
            </button>
            <div className="ml-4">
              <h1 className="text-lg font-semibold text-gray-900">{titles.currentTitle}</h1>
              {titles.currentSubtitle && (
                <p className="text-sm text-gray-600">{titles.currentSubtitle}</p>
              )}
            </div>
          </div>
          
          {/* Mobile Profile */}
          <div className="relative profile-menu">
            <button
              onClick={toggleProfileMenu}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-md">
                  {userDisplayData.initials}
              </div>
                <span className="text-sm font-medium text-gray-900">{userDisplayData.name}</span>
              <i className={`fas fa-chevron-${profileMenuOpen ? 'up' : 'down'} text-xs text-gray-400 transition-transform duration-200`}></i>
            </button>
            
            {profileMenuOpen && (
              <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-50">
                <Link href="/dashboard/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150">
                  <i className="fas fa-user text-gray-400"></i>
                  <span>Profile</span>
                </Link>
                <hr className="my-1 border-gray-100" />
                  <LogoutButton className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150 w-full text-left">
                  <i className="fas fa-sign-out-alt text-red-400"></i>
                  <span>Logout</span>
                  </LogoutButton>
              </div>
            )}
          </div>
        </div>
        
        {/* Desktop Top Bar */}
          <div className="hidden lg:flex h-16 bg-white border-b border-gray-100 items-center justify-between px-6 fixed top-0 right-0 z-40" style={{ left: sidebarCollapsed ? '5rem' : '16rem' }}>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{titles.currentTitle}</h1>
            {titles.currentSubtitle && (
              <p className="text-sm text-gray-600 mt-0.5">{titles.currentSubtitle}</p>
            )}
          </div>
          
          {/* Desktop Profile */}
          <div className="relative profile-menu">
            <button
              onClick={toggleProfileMenu}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-pcpb-green to-emerald-600 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                  {userDisplayData.initials}
              </div>
              <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900">{userDisplayData.name}</p>
                  <p className="text-xs text-gray-500">{userDisplayData.role}</p>
              </div>
              <i className={`fas fa-chevron-${profileMenuOpen ? 'up' : 'down'} text-xs text-gray-400 transition-transform duration-200`}></i>
            </button>
            
            {profileMenuOpen && (
              <div className="absolute right-0 top-12 w-52 bg-white rounded-lg shadow-xl border border-gray-100 py-2 z-50">
                <Link href="/dashboard/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-150">
                  <i className="fas fa-user text-gray-400"></i>
                  <span>Profile</span>
                </Link>
                <hr className="my-1 border-gray-100" />
                  <LogoutButton className="flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-150 w-full text-left">
                  <i className="fas fa-sign-out-alt text-red-400"></i>
                  <span>Logout</span>
                  </LogoutButton>
              </div>
            )}
          </div>
        </div>
        
          <div className="pt-20 mt-16 p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
    </AuthGuard>
  );
} 