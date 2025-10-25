import React from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, 
  PieChart as RechartsPieChart, Pie, Cell, 
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { TileProps, ChartData } from './types';
import { BaseTile } from './BaseTile';

interface ChartTileProps extends TileProps {
  data?: ChartData[];
  chartType?: string;
}

export const ChartTile: React.FC<ChartTileProps> = (props) => {
  const { tile, viewMode, data, chartType } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  // Chart color schemes based on tile color
  const getChartColors = () => {
    const colorSchemes: Record<string, { primary: string; secondary: string; accent: string }> = {
      emerald: {
        primary: '#10B981',
        secondary: '#34D399',
        accent: '#6EE7B7'
      },
      blue: {
        primary: '#3B82F6',
        secondary: '#60A5FA',
        accent: '#93BBFC'
      },
      purple: {
        primary: '#8B5CF6',
        secondary: '#A78BFA',
        accent: '#C4B5FD'
      },
      red: {
        primary: '#EF4444',
        secondary: '#F87171',
        accent: '#FCA5A5'
      },
      orange: {
        primary: '#F97316',
        secondary: '#FB923C',
        accent: '#FDBA74'
      }
    };
    return colorSchemes[tile.color] || colorSchemes.blue;
  };

  const colors = getChartColors();
  const chartData = data || generateMockData(preview.chart);

  const renderChart = () => {
    switch (preview.chart || chartType) {
      case 'revenue':
      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#6b7280" />
              <YAxis tick={{ fontSize: 11 }} stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={colors.primary} 
                strokeWidth={2}
                dot={{ fill: colors.primary, r: 4 }}
                activeDot={{ r: 6 }}
              />
              {chartData[0]?.value2 && (
                <Line 
                  type="monotone" 
                  dataKey="value2" 
                  stroke={colors.secondary} 
                  strokeWidth={2}
                  dot={{ fill: colors.secondary, r: 4 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.primary} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={colors.primary} stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#6b7280" />
              <YAxis tick={{ fontSize: 11 }} stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={colors.primary} 
                fillOpacity={1} 
                fill="url(#colorGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'bar':
      case 'comparison':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#6b7280" />
              <YAxis tick={{ fontSize: 11 }} stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" fill={colors.primary} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={60}
                fill="#8884d8"
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={[colors.primary, colors.secondary, colors.accent][index % 3]} />
                ))}
              </Pie>
              <Tooltip />
            </RechartsPieChart>
          </ResponsiveContainer>
        );

      case 'radar':
      case 'adoption':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={chartData}>
              <PolarGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#6b7280" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10 }} stroke="#6b7280" />
              <Radar 
                name="Value" 
                dataKey="value" 
                stroke={colors.primary} 
                fill={colors.primary} 
                fillOpacity={0.6} 
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-400">
            No chart data available
          </div>
        );
    }
  };

  return (
    <BaseTile {...props}>
      <div className="h-full flex flex-col">
        <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          {preview.title}
        </h3>
        
        <div className="flex-1 min-h-0">
          {renderChart()}
        </div>
        
        {preview.detail && (
          <p className="text-sm text-gray-600 mt-2">{preview.detail}</p>
        )}
        
        {viewMode === 'internal' && preview.extra && (
          <div className="text-xs text-gray-500 mt-3 p-2 bg-gray-50 rounded-lg border border-gray-200">
            {preview.extra}
          </div>
        )}
      </div>
    </BaseTile>
  );
};

// Generate mock data for different chart types
function generateMockData(chartType?: string): ChartData[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  
  switch (chartType) {
    case 'revenue':
      return months.map(month => ({
        name: month,
        value: Math.floor(Math.random() * 50000) + 150000,
        value2: Math.floor(Math.random() * 40000) + 120000
      }));
      
    case 'adoption':
      return [
        { name: 'Sales', value: 87 },
        { name: 'Marketing', value: 92 },
        { name: 'Engineering', value: 78 },
        { name: 'Support', value: 95 },
        { name: 'Finance', value: 83 }
      ];
      
    case 'pie':
      return [
        { name: 'Enterprise', value: 45 },
        { name: 'Mid-Market', value: 30 },
        { name: 'SMB', value: 25 }
      ];
      
    default:
      return months.map(month => ({
        name: month,
        value: Math.floor(Math.random() * 100) + 50
      }));
  }
}