'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Form';
import { Card, StatsCard } from '@/components/ui/Card';
import { Table, TableColumn } from '@/components/ui/Table';
import { Notification } from '@/components/ui/Notification';
import { useSearchParams } from 'next/navigation';

interface MilestoneDetail {
  id: string;
  regReferenceNo: string;
  startedOn: string;
  regStage: string;
  milestone: string;
  name: string;
  endsEndedOn: string;
  isSelected: boolean;
}

export default function MilestoneRegisterDetailsPage() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [regStage, setRegStage] = useState('');
  const [productName, setProductName] = useState('FOERTA 200 SC Suspension Concrete');
  
  const [milestones, setMilestones] = useState<MilestoneDetail[]>([
    // Empty table as shown in screenshot
  ]);

  useEffect(() => {
    // Get product name from URL parameters if available
    const product = searchParams.get('product');
    if (product) {
      setProductName(product);
    }
  }, [searchParams]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      // Simulate search
      await new Promise(resolve => setTimeout(resolve, 1000));
      Notification.success('Search Complete', 'Milestone details loaded successfully.');
    } catch {
      Notification.error('Search Failed', 'Unable to load milestone details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRecord = (id: string) => {
    setMilestones(prev => prev.map(milestone => 
      milestone.id === id 
        ? { ...milestone, isSelected: !milestone.isSelected }
        : milestone
    ));
  };

  const handleAmend = () => {
    const selectedMilestones = milestones.filter(m => m.isSelected);
    if (selectedMilestones.length === 0) {
      Notification.warning('No Selection', 'Please select a milestone to amend.');
      return;
    }
    Notification.info('Amend Milestone', `Amending ${selectedMilestones.length} milestone(s).`);
    // TODO: Navigate to amend page
  };

  const handleInsert = () => {
    Notification.info('Insert Milestone', 'Opening milestone insertion form.');
    // TODO: Navigate to insert page
  };

  const handleView = () => {
    const selectedMilestones = milestones.filter(m => m.isSelected);
    if (selectedMilestones.length === 0) {
      Notification.warning('No Selection', 'Please select a milestone to view.');
      return;
    }
    Notification.info('View Milestone', `Viewing ${selectedMilestones.length} milestone(s).`);
    // TODO: Navigate to view page
  };

  const handleDelete = () => {
    const selectedMilestones = milestones.filter(m => m.isSelected);
    if (selectedMilestones.length === 0) {
      Notification.warning('No Selection', 'Please select a milestone to delete.');
      return;
    }
    Notification.warning('Delete Milestone', `Are you sure you want to delete ${selectedMilestones.length} milestone(s)?`);
    // TODO: Show confirmation dialog and delete
  };

  const handleList = () => {
    window.location.href = '/dashboard/registrations/milestones-register/list';
  };

  const handleExit = () => {
    window.location.href = '/dashboard/registrations/milestones-register';
  };

  // Table columns configuration
  const columns: TableColumn<MilestoneDetail>[] = [
    {
      key: 'select',
      title: '',
      render: (_, record) => (
        <input
          type="checkbox"
          checked={record.isSelected}
          onChange={() => handleSelectRecord(record.id)}
          className="text-blue-600"
        />
      ),
      width: '50px'
    },
    {
      key: 'regReferenceNo',
      title: 'Reg. Reference No.',
      sortable: true,
      render: (value, record) => (
        <div 
          className="font-medium text-gray-900 cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      )
    },
    {
      key: 'startedOn',
      title: 'Started on',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 text-center cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      ),
      width: '120px'
    },
    {
      key: 'regStage',
      title: 'Reg Stage',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 text-center cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      ),
      width: '120px'
    },
    {
      key: 'milestone',
      title: 'Milestone',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      )
    },
    {
      key: 'name',
      title: 'Name',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      )
    },
    {
      key: 'endsEndedOn',
      title: 'Ends/Ended on',
      sortable: true,
      render: (value, record) => (
        <div 
          className="text-sm text-gray-700 text-center cursor-pointer hover:text-blue-600"
          onClick={() => handleSelectRecord(record.id)}
        >
          {value}
        </div>
      ),
      width: '150px'
    }
  ];

  const selectedCount = milestones.filter(m => m.isSelected).length;

  return (
    <div className="min-h-screen p-6 bg-white">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="outline" 
              onClick={() => window.history.back()}
              className="flex items-center gap-2 bg-white text-gray-800 border-gray-300 hover:bg-gray-100"
            >
              <i className="fas fa-arrow-left"></i>
              Back
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">PESTS CONTROL PRODUCTS MANAGEMENT SYSTEM (PCPBMS)</h1>
              <div className="mt-2">
                <h2 className="text-xl text-blue-600 font-semibold">Pest Control Products Board</h2>
                <h3 className="text-lg text-green-600 font-medium">Product Registration Process</h3>
                <h4 className="text-lg text-gray-600 font-semibold">Milestones Register for product {productName}</h4>
              </div>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700">Please: Give codes to locate</label>
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-700">Reg. Stage</label>
                <Input
                  value={regStage}
                  onChange={(e) => setRegStage(e.target.value)}
                  placeholder="Enter stage"
                  className="w-40 bg-white text-gray-900 text-center placeholder-gray-400 border-gray-300"
                />
                <Button
                  onClick={handleSearch}
                  loading={loading}
                  className="bg-green-600 hover:bg-green-700 text-white px-6"
                >
                  {loading ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StatsCard
            title="Total Milestones"
            value={milestones.length}
            icon="fas fa-flag"
            color="blue"
          />
          <StatsCard
            title="Selected Milestones"
            value={selectedCount}
            icon="fas fa-check-square"
            color="green"
          />
        </div>

        {/* Data Table */}
        <Table
          title="Milestone Details"
          description={`Registration milestones for ${productName}`}
          data={milestones}
          columns={columns}
          paginated={true}
          pageSize={10}
          searchable={false}
          loading={loading}
          emptyMessage="No milestone records found. Use the search function to load milestone data."
        />

        {/* Action Buttons */}
        <div className="flex justify-center space-x-4">
          <Button
            onClick={handleAmend}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6"
          >
            Amend
          </Button>
          
          <Button
            onClick={handleInsert}
            className="bg-red-600 hover:bg-red-700 text-white px-6"
          >
            Insert
          </Button>
          
          <Button
            onClick={handleView}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6"
          >
            View
          </Button>
          
          <Button
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 text-white px-6"
          >
            Delete
          </Button>
          
          <Button
            onClick={handleList}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6"
          >
            List
          </Button>
          
          <Button
            onClick={handleExit}
            className="bg-green-600 hover:bg-green-700 text-white px-6"
          >
            Exit
          </Button>
        </div>
      </div>
    </div>
  );
} 