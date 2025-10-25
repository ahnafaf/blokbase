import React from 'react';
import { TrendingUp, TrendingDown, Bot } from 'lucide-react';
import { TileData, ViewMode } from './types';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

interface TileContentProps {
  tile: TileData;
  viewMode: ViewMode;
}

// Financial Tile Content
export const FinancialTileContent: React.FC<TileContentProps> = ({ tile, viewMode }) => {
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  return (
    <div className="h-full flex flex-col">
      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
        {preview.title}
      </h3>
      
      <div className="flex-1">
        <p className="text-2xl font-bold text-gray-900 mb-2">{preview.value}</p>
        
        {preview.trend && (
          <div className="flex items-center space-x-1 mb-2">
            {preview.trend.includes('+') ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={`text-sm font-medium ${
              preview.trend.includes('+') ? 'text-green-600' : 'text-red-600'
            }`}>{preview.trend}</span>
          </div>
        )}
        
        {preview.detail && (
          <p className="text-sm text-gray-600 mb-2">{preview.detail}</p>
        )}
      </div>
      
      {viewMode === 'internal' && preview.extra && (
        <div className="text-xs text-gray-500 mt-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
          {preview.extra}
        </div>
      )}
    </div>
  );
};

// Chart Tile Content
export const ChartTileContent: React.FC<TileContentProps> = ({ tile, viewMode }) => {
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  // Sample data for different chart types
  const getChartData = () => {
    switch (preview.chart) {
      case 'revenue':
        return [
          { month: 'Jan', value: 4000 },
          { month: 'Feb', value: 3000 },
          { month: 'Mar', value: 5000 },
          { month: 'Apr', value: 4500 },
          { month: 'May', value: 6000 },
          { month: 'Jun', value: 5500 },
        ];
      case 'adoption':
        return [
          { week: 'W1', rate: 20 },
          { week: 'W2', rate: 35 },
          { week: 'W3', rate: 60 },
          { week: 'W4', rate: 87 },
        ];
      case 'pie':
        return [
          { name: 'Product A', value: 400 },
          { name: 'Product B', value: 300 },
          { name: 'Product C', value: 300 },
          { name: 'Product D', value: 200 },
        ];
      default:
        return [];
    }
  };

  const data = getChartData();
  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'];

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
        {preview.title}
      </h3>
      
      <div className="flex items-baseline space-x-2 mb-2">
        <p className="text-2xl font-bold text-gray-900">{preview.value}</p>
        {preview.trend && (
          <span className={`text-sm font-medium ${
            preview.trend.includes('+') ? 'text-green-600' : 'text-red-600'
          }`}>{preview.trend}</span>
        )}
      </div>
      
      {preview.detail && (
        <p className="text-sm text-gray-600 mb-2">{preview.detail}</p>
      )}
      
      <div className="flex-1 mt-2">
        <ResponsiveContainer width="100%" height="100%">
          {preview.chart === 'pie' ? (
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={30}
                outerRadius={50}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          ) : preview.chart === 'adoption' ? (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="rate" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
      
      {viewMode === 'internal' && preview.extra && (
        <div className="text-xs text-gray-500 mt-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
          {preview.extra}
        </div>
      )}
    </div>
  );
};

// Insights Tile Content
export const InsightsTileContent: React.FC<TileContentProps> = ({ tile, viewMode }) => {
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center space-x-2 mb-3">
        <Bot className="w-4 h-4 text-purple-500" />
        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {preview.title}
        </h3>
      </div>
      
      <div className="flex-1">
        <p className="text-xl font-bold text-gray-900 mb-2">{preview.value}</p>
        
        {preview.detail && (
          <p className="text-sm text-gray-600 mb-3">{preview.detail}</p>
        )}
        
        {viewMode === 'internal' && preview.extra && (
          <div className="space-y-2">
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-800">{preview.extra}</p>
            </div>
          </div>
        )}
        
        {viewMode === 'customer' && (
          <div className="space-y-2 mt-3">
            <div className="p-2 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">• Process optimization opportunity</p>
            </div>
            <div className="p-2 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">• Integration efficiency gain</p>
            </div>
            <div className="p-2 bg-gray-50 rounded">
              <p className="text-xs text-gray-600">• Cost reduction potential</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Generic content for other tile types
export const GenericTileContent: React.FC<TileContentProps> = ({ tile, viewMode }) => {
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  return (
    <div className="h-full flex flex-col">
      <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">
        {preview.title}
      </h3>
      
      <div className="flex-1">
        <p className="text-2xl font-bold text-gray-900 mb-2">{preview.value}</p>
        
        {preview.trend && (
          <p className="text-sm text-gray-600 mb-2">{preview.trend}</p>
        )}
        
        {preview.detail && (
          <p className="text-sm text-gray-600">{preview.detail}</p>
        )}
      </div>
      
      {viewMode === 'internal' && preview.extra && (
        <div className="text-xs text-gray-500 mt-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
          {preview.extra}
        </div>
      )}
    </div>
  );
};

// Map tile types to content components
export const getTileContent = (type: string): React.FC<TileContentProps> => {
  const contentMap: Record<string, React.FC<TileContentProps>> = {
    'annual-spend': FinancialTileContent,
    'roi-calculator': FinancialTileContent,
    'cost-comparison': ChartTileContent,
    'stakeholder': ChartTileContent,
    'adoption-metrics': ChartTileContent,
    'ai-insights': InsightsTileContent,
    'competitive-intel': ChartTileContent,
    'integration-map': GenericTileContent,
    'security-score': ChartTileContent,
    'performance-metrics': ChartTileContent,
    'implementation-timeline': GenericTileContent,
    'success-metrics': ChartTileContent,
    'risk-assessment': GenericTileContent,
    'next-action': GenericTileContent,
  };

  return contentMap[type] || GenericTileContent;
};