'use client';

import { useState } from 'react';
import { 
  Card, 
  Button, 
  Input, 
  Select, 
  StatsCard,
  Notification 
} from '@/components/ui';

interface ReportData {
  productName: string;
  applicationNumber: string;
  totalMilestones: number;
  completedMilestones: number;
  overdueMilestones: number;
  nextMilestone: string;
  nextMilestoneDue: string;
  progress: number;
  status: 'On Track' | 'At Risk' | 'Delayed';
}

const mockReportData: ReportData[] = [
  {
    productName: 'EcoShield Insecticide',
    applicationNumber: 'APP-2024-001',
    totalMilestones: 8,
    completedMilestones: 5,
    overdueMilestones: 0,
    nextMilestone: 'Final Review',
    nextMilestoneDue: '2024-03-15',
    progress: 62.5,
    status: 'On Track'
  },
  {
    productName: 'BioGuard Herbicide',
    applicationNumber: 'APP-2024-002',
    totalMilestones: 10,
    completedMilestones: 4,
    overdueMilestones: 2,
    nextMilestone: 'Environmental Assessment',
    nextMilestoneDue: '2024-01-20',
    progress: 40,
    status: 'Delayed'
  },
  {
    productName: 'SafeCrop Fungicide',
    applicationNumber: 'APP-2024-003',
    totalMilestones: 6,
    completedMilestones: 3,
    overdueMilestones: 1,
    nextMilestone: 'Toxicology Review',
    nextMilestoneDue: '2024-02-28',
    progress: 50,
    status: 'At Risk'
  }
];

export default function ProductsMilestonesReportPage() {
  const [reportData] = useState<ReportData[]>(mockReportData);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [dateRange, setDateRange] = useState('current-month');

  const generateReport = () => {
    Notification.success('Report Generated', 'Products milestones report has been generated successfully');
  };

  const exportReport = () => {
    Notification.info('Export Started', 'Exporting products milestones report...');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products Milestones Report</h1>
          <p className="text-gray-600 mt-1">Comprehensive milestone progress report for all registered products</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            icon="fas fa-download"
            onClick={exportReport}
          >
            Export Report
          </Button>
          <Button 
            variant="outline" 
            icon="fas fa-print"
            onClick={() => Notification.info('Print', 'Preparing print version...')}
          >
            Print
          </Button>
          <Button 
            icon="fas fa-sync-alt"
            onClick={generateReport}
          >
            Generate Report
          </Button>
        </div>
      </div>

      {/* Report Filters */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Parameters</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Select
              label="Product"
              placeholder="All Products"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              options={[
                { value: '', label: 'All Products' },
                { value: 'ecoshield', label: 'EcoShield Insecticide' },
                { value: 'bioguard', label: 'BioGuard Herbicide' },
                { value: 'safecrop', label: 'SafeCrop Fungicide' }
              ]}
            />
            <Select
              label="Date Range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              options={[
                { value: 'current-month', label: 'Current Month' },
                { value: 'last-3-months', label: 'Last 3 Months' },
                { value: 'last-6-months', label: 'Last 6 Months' },
                { value: 'current-year', label: 'Current Year' },
                { value: 'custom', label: 'Custom Range' }
              ]}
            />
            <Input
              label="From Date"
              type="date"
            />
            <Input
              label="To Date"
              type="date"
            />
          </div>
        </div>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Products"
          value="12"
          icon="fas fa-box"
          color="blue"
        />
        <StatsCard
          title="On Track"
          value="7"
          icon="fas fa-check-circle"
          color="green"
          trend={{ value: 2, isPositive: true }}
        />
        <StatsCard
          title="At Risk"
          value="3"
          icon="fas fa-exclamation-triangle"
          color="yellow"
        />
        <StatsCard
          title="Delayed"
          value="2"
          icon="fas fa-times-circle"
          color="red"
        />
      </div>

      {/* Progress Overview */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Milestone Progress Overview</h3>
          <div className="space-y-6">
            {reportData.map((product, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-semibold text-gray-900">{product.productName}</h4>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        product.status === 'On Track' ? 'bg-green-100 text-green-800' :
                        product.status === 'At Risk' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {product.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{product.applicationNumber}</p>
                    
                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-gray-700">Progress</span>
                        <span className="text-sm text-gray-600">{product.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            product.status === 'On Track' ? 'bg-green-500' :
                            product.status === 'At Risk' ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${product.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{product.totalMilestones}</div>
                      <div className="text-xs text-gray-500">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{product.completedMilestones}</div>
                      <div className="text-xs text-gray-500">Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{product.overdueMilestones}</div>
                      <div className="text-xs text-gray-500">Overdue</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{product.totalMilestones - product.completedMilestones}</div>
                      <div className="text-xs text-gray-500">Remaining</div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Next Milestone: </span>
                      <span className="text-sm text-gray-900">{product.nextMilestone}</span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-700">Due: </span>
                      <span className={`text-sm ${
                        new Date(product.nextMilestoneDue) < new Date() ? 'text-red-600 font-semibold' : 'text-gray-900'
                      }`}>
                        {new Date(product.nextMilestoneDue).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Report Actions */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Button 
              variant="outline" 
              icon="fas fa-envelope"
              onClick={() => Notification.info('Email Report', 'Sending report via email...')}
            >
              Email Report
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-calendar-plus"
              onClick={() => Notification.info('Schedule Report', 'Setting up scheduled reports...')}
            >
              Schedule Report
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-chart-line"
              onClick={() => Notification.info('Detailed Analytics', 'Opening detailed analytics...')}
            >
              Detailed Analytics
            </Button>
            <Button 
              variant="outline" 
              icon="fas fa-file-pdf"
              onClick={() => Notification.info('PDF Export', 'Generating PDF report...')}
            >
              Export as PDF
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
} 