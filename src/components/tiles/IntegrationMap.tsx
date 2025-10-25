import React, { useState } from 'react';
import { CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Integration {
  name: string;
  status: 'connected' | 'pending' | 'planned';
  type: string;
}

export const IntegrationMap: React.FC = () => {
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null);
  
  const integrations: Integration[] = [
    { name: 'Salesforce', status: 'connected', type: 'CRM' },
    { name: 'Slack', status: 'connected', type: 'Communication' },
    { name: 'Jira', status: 'pending', type: 'Project Management' },
    { name: 'SAP', status: 'planned', type: 'ERP' },
    { name: 'Tableau', status: 'connected', type: 'Analytics' },
    { name: 'Office 365', status: 'connected', type: 'Productivity' },
    { name: 'HubSpot', status: 'pending', type: 'Marketing' },
    { name: 'Zendesk', status: 'planned', type: 'Support' }
  ];
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'planned': return 'bg-gray-300';
      default: return 'bg-gray-300';
    }
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'planned': return <AlertCircle className="w-4 h-4 text-gray-400" />;
      default: return null;
    }
  };
  
  const connectedCount = integrations.filter(i => i.status === 'connected').length;
  const totalCount = integrations.length;
  const percentage = (connectedCount / totalCount * 100).toFixed(0);
  
  return (
    <div className="space-y-4">
      {/* Progress indicator */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Integration Progress</span>
          <span className="text-sm font-semibold text-gray-800 dark:text-white">
            {connectedCount}/{totalCount} Connected
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
      
      {/* Integration list */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {integrations.map((integration, i) => (
          <div
            key={i}
            className={`flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer ${
              selectedIntegration === integration.name 
                ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700' 
                : ''
            }`}
            onClick={() => setSelectedIntegration(
              selectedIntegration === integration.name ? null : integration.name
            )}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${getStatusColor(integration.status)}`} />
              <div>
                <div className="text-sm font-medium text-gray-800 dark:text-white">
                  {integration.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {integration.type}
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {getStatusIcon(integration.status)}
              <span className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                {integration.status}
              </span>
            </div>
          </div>
        ))}
      </div>
      
      {/* Selected integration details */}
      {selectedIntegration && (
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            {integrations.find(i => i.name === selectedIntegration)?.status === 'connected'
              ? `✓ ${selectedIntegration} is fully integrated and syncing data`
              : integrations.find(i => i.name === selectedIntegration)?.status === 'pending'
              ? `⏳ ${selectedIntegration} integration is in progress (2-3 days)`
              : `📅 ${selectedIntegration} integration is planned for Phase 2`
            }
          </p>
        </div>
      )}
    </div>
  );
};