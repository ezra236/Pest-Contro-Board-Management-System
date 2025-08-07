'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { Card } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import { useAuth } from '@/hooks/useAuth';
import { 
  useProducts, 
  AnalyticsFilters, 
  AnalyticsOverview, 
  TrendData, 
  ForecastData, 
  Product 
} from '@/hooks/useProducts';

interface MetricCard {
  title: string;
  value: number;
  icon: string;
  color: string;
}

interface FilterOptions {
  companies: string[];
  classifications: string[];
  statuses: string[];
}

export default function ProductAnalyticsPage() {
  const router = useRouter();
  const { isAuthenticated, token } = useAuth();
  const { 
    getAnalyticsOverview, 
    getRegistrationTrends, 
    getExpiryForecast, 
    getPendingProducts,
    getExpiringSoon,
    getFilterOptions,
    loading 
  } = useProducts();
  
  const [analyticsData, setAnalyticsData] = useState<AnalyticsOverview | null>(null);
  const [trendsData, setTrendsData] = useState<TrendData[]>([]);
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [pendingProducts, setPendingProducts] = useState<Product[]>([]);
  const [expiringProducts, setExpiringProducts] = useState<Product[]>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [exporting, setExporting] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<AnalyticsFilters>({
    date_range: 'all',
    company: '',
    status: '',
    classification: '',
    search: ''
  });

  const [activeView, setActiveView] = useState<'overview' | 'trends' | 'companies' | 'compliance'>('overview');

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      loadInitialData();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      if (activeView === 'overview') {
        loadAnalyticsOverview();
      } else if (activeView === 'trends') {
        loadTrendsData();
      } else if (activeView === 'compliance') {
        loadComplianceData();
      }
    }
  }, [filters, activeView, isAuthenticated]);

  const loadInitialData = async () => {
    try {
      setDataLoading(true);
      // Load filter options
      const options = await getFilterOptions();
      setFilterOptions(options as unknown as FilterOptions);
      
      // Load default overview data
      await loadAnalyticsOverview();
    } catch (error) {
      console.error('Failed to load initial data:', error);
      Notification.error('Error', 'Failed to load analytics data');
    } finally {
      setDataLoading(false);
    }
  };

  const loadAnalyticsOverview = async () => {
    try {
      const data = await getAnalyticsOverview(filters);
      setAnalyticsData(data);
    } catch (error) {
      console.error('Failed to load analytics overview:', error);
      Notification.error('Error', 'Failed to load analytics overview');
    }
  };

  const loadTrendsData = async () => {
    try {
      const [trends, forecast] = await Promise.all([
        getRegistrationTrends(12),
        getExpiryForecast(12)
      ]);
      setTrendsData(trends);
      setForecastData(forecast);
    } catch (error) {
      console.error('Failed to load trends data:', error);
      Notification.error('Error', 'Failed to load trends data');
    }
  };

  const loadComplianceData = async () => {
    try {
      const [pending, expiring] = await Promise.all([
        getPendingProducts(10),
        getExpiringSoon(90, 10)
      ]);
      setPendingProducts(pending);
      setExpiringProducts(expiring.products);
    } catch (error) {
      console.error('Failed to load compliance data:', error);
      Notification.error('Error', 'Failed to load compliance data');
    }
  };

  const handleExport = async (format: 'csv' | 'pdf') => {
    if (!token) {
      Notification.error('Error', 'Authentication required');
      return;
    }

    setExporting(format);
    try {
      // Build query parameters from current filters
      const queryParams = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });

      const endpoint = format === 'csv' 
        ? `/products/analytics/export-csv?${queryParams.toString()}`
        : `/products/analytics/export-pdf?${queryParams.toString()}`;

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': format === 'csv' ? 'text/csv' : 'text/html',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to export ${format.toUpperCase()}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Get filename from response headers or generate one
      const contentDisposition = response.headers.get('Content-Disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '')
        : `pcpb_analytics_${new Date().toISOString().split('T')[0]}.${format === 'csv' ? 'csv' : 'html'}`;
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      Notification.success('Export Successful', `Analytics data exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error(`Export ${format} failed:`, error);
      Notification.error('Export Failed', `Failed to export analytics data as ${format.toUpperCase()}`);
    } finally {
      setExporting(null);
    }
  };

  const getMetrics = (): MetricCard[] => {
    if (!analyticsData) return [];
    
    return [
      {
        title: 'Total Products',
        value: analyticsData.metrics.total_products,
        icon: 'fas fa-boxes',
        color: 'bg-blue-500'
      },
      {
        title: 'Active Products',
        value: analyticsData.metrics.active_products,
        icon: 'fas fa-check-circle',
        color: 'bg-green-500'
      },
      {
        title: 'Expiring Soon',
        value: analyticsData.metrics.expiring_soon,
        icon: 'fas fa-exclamation-triangle',
        color: 'bg-yellow-500'
      },
      {
        title: 'Pending Approval',
        value: analyticsData.metrics.pending_products,
        icon: 'fas fa-clock',
        color: 'bg-orange-500'
      }
    ];
  };

  // Show loading screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pcpb-green mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (dataLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pcpb-green mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products Analytics</h1>
          <p className="text-gray-600 mt-2">Comprehensive insights into your product portfolio</p>
        </div>
        <div className="flex gap-3 mt-4 lg:mt-0">
          <Button 
            onClick={() => handleExport('csv')} 
            variant="outline" 
            className="bg-green-50 border-green-200 text-green-700"
            loading={exporting === 'csv'}
            disabled={!!exporting}
          >
            <i className="fas fa-download mr-2"></i>
            {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Button 
            onClick={() => handleExport('pdf')} 
            variant="outline" 
            className="bg-red-50 border-red-200 text-red-700"
            loading={exporting === 'pdf'}
            disabled={!!exporting}
          >
            <i className="fas fa-file-pdf mr-2"></i>
            {exporting === 'pdf' ? 'Exporting...' : 'Export PDF'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
            <Input
              type="text"
              placeholder="Search by name, company, ingredients..."
              value={filters.search || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
            <Select
              value={filters.date_range || 'all'}
              onChange={(e) => setFilters(prev => ({ ...prev, date_range: e.target.value }))}
              options={[
                { value: 'all', label: 'All Time' },
                { value: '30d', label: 'Last 30 Days' },
                { value: '90d', label: 'Last 90 Days' },
                { value: '1y', label: 'Last Year' },
                { value: '2y', label: 'Last 2 Years' }
              ]}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
            <Select
              value={filters.company || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, company: e.target.value }))}
              options={[
                { value: '', label: 'All Companies' },
                ...(filterOptions?.companies || []).map((company: string) => ({ value: company, label: company }))
              ]}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <Select
              value={filters.status || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              options={[
                { value: '', label: 'All Status' },
                { value: 'Active', label: 'Active' },
                { value: 'Inactive', label: 'Inactive' },
                { value: 'Pending', label: 'Pending' },
                { value: 'Expired', label: 'Expired' }
              ]}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Classification</label>
            <Select
              value={filters.classification || ''}
              onChange={(e) => setFilters(prev => ({ ...prev, classification: e.target.value }))}
              options={[
                { value: '', label: 'All Classifications' },
                ...(filterOptions?.classifications || []).map((classification: string) => 
                  ({ value: classification, label: classification })
                )
              ]}
              className="w-full"
            />
          </div>
        </div>
      </Card>

      {/* View Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        {[
          { key: 'overview', label: 'Overview', icon: 'fas fa-chart-pie' },
          { key: 'trends', label: 'Trends', icon: 'fas fa-chart-line' },
          { key: 'companies', label: 'Companies', icon: 'fas fa-building' },
          { key: 'compliance', label: 'Compliance', icon: 'fas fa-shield-alt' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveView(tab.key as 'overview' | 'trends' | 'companies' | 'compliance')}
            className={`px-4 py-2 rounded-t-lg font-medium transition-colors ${
              activeView === tab.key
                ? 'text-pcpb-green border-b-2 border-pcpb-green bg-green-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <i className={`${tab.icon} mr-2`}></i>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {getMetrics().map((metric, index) => (
          <Card key={index} className="p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${metric.color}`}>
                <i className={`${metric.icon} text-white text-xl`}></i>
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                <p className="text-2xl font-bold text-gray-900">{metric.value.toLocaleString()}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts Section */}
      {activeView === 'overview' && analyticsData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status Distribution */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
            <div className="space-y-3">
              {analyticsData.status_distribution.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div 
                      className="w-4 h-4 rounded mr-3"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-sm font-bold text-gray-900 mr-2">{item.value}</span>
                    <div className="w-24 h-2 bg-gray-200 rounded-full">
                      <div 
                        className="h-2 rounded-full"
                        style={{ 
                          backgroundColor: item.color,
                          width: `${(item.value / analyticsData.metrics.total_products) * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Classification Distribution */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Classifications</h3>
            <div className="space-y-3">
              {analyticsData.classification_distribution.slice(0, 6).map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 truncate">{item.name}</span>
                  <div className="flex items-center ml-4">
                    <span className="text-sm font-bold text-gray-900 mr-2">{item.value}</span>
                    <div className="w-16 h-2 bg-gray-200 rounded-full">
                      <div 
                        className="h-2 bg-pcpb-green rounded-full"
                        style={{ width: `${(item.value / Math.max(...analyticsData.classification_distribution.map(c => c.value))) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeView === 'trends' && (
        <div className="space-y-6">
          {/* Registration Trends */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Registration Trends (Last 12 Months)</h3>
            <div className="h-64 flex items-end space-x-2">
              {trendsData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-blue-500 rounded-t"
                    style={{ 
                      height: `${trendsData.length > 0 ? Math.max((item.count / Math.max(...trendsData.map(m => m.count))) * 200, 4) : 4}px` 
                    }}
                    title={`${item.month}: ${item.count} registrations`}
                  ></div>
                  <span className="text-xs text-gray-600 mt-2 transform -rotate-45 whitespace-nowrap">
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Expiry Trends */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expiry Forecast (Next 12 Months)</h3>
            <div className="h-64 flex items-end space-x-2">
              {forecastData.map((item, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-red-500 rounded-t"
                    style={{ 
                      height: `${forecastData.length > 0 ? Math.max((item.expiring / Math.max(...forecastData.map(m => m.expiring))) * 200, 4) : 4}px` 
                    }}
                    title={`${item.month}: ${item.expiring} expiring`}
                  ></div>
                  <span className="text-xs text-gray-600 mt-2 transform -rotate-45 whitespace-nowrap">
                    {item.month}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeView === 'companies' && analyticsData && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Companies by Product Count</h3>
          <div className="space-y-4">
            {analyticsData.company_distribution.map((company, index) => (
              <div key={index} className="flex items-center">
                <div className="w-8 text-center">
                  <span className="text-sm font-bold text-gray-500">#{index + 1}</span>
                </div>
                <div className="flex-1 ml-4">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{company.name}</span>
                    <span className="text-sm font-bold text-gray-700">{company.value} products</span>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full">
                    <div 
                      className="h-3 bg-gradient-to-r from-pcpb-green to-emerald-600 rounded-full"
                      style={{ width: `${analyticsData.company_distribution.length > 0 ? (company.value / analyticsData.company_distribution[0].value) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeView === 'compliance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expiring Soon</h3>
            <div className="space-y-3">
              {expiringProducts.slice(0, 5).map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{product.trade_name}</p>
                    <p className="text-sm text-gray-600">{product.company}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-yellow-700">
                      {product.registration_expiry_date ? 
                        new Date(product.registration_expiry_date).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Approvals</h3>
            <div className="space-y-3">
              {pendingProducts.slice(0, 5).map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{product.trade_name}</p>
                    <p className="text-sm text-gray-600">{product.company}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      Pending
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
} 