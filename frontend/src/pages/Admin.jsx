import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useProperties } from '../hooks/useProperties';
import { useAgents } from '../hooks/useAgents';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Admin = () => {
  const { user } = useAuth();
  const { properties, fetchProperties } = useProperties();
  const { agents, fetchAgents } = useAgents();
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    fetchProperties();
    fetchAgents();
  }, []);

  // Redirect non-admin users
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
          <p className="text-gray-600">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  const stats = [
    { name: 'Total Properties', value: properties.length },
    { name: 'Total Agents', value: agents.length },
    { name: 'Pending Approvals', value: 12 },
    { name: 'Active Users', value: 1543 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.name} className="bg-white rounded-lg shadow p-6">
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-gray-600">{stat.name}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {['dashboard', 'properties', 'agents', 'users', 'settings'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`mr-8 py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'dashboard' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                {/* Add recent activity content */}
              </div>
            )}

            {activeTab === 'properties' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Manage Properties</h3>
                {/* Add properties management content */}
              </div>
            )}

            {activeTab === 'agents' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Manage Agents</h3>
                {/* Add agents management content */}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;