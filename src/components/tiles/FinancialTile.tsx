import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';

export const FinancialTile: React.FC<TileProps> = (props) => {
  const { tile, viewMode } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  // Dynamic gradient based on tile color
  const getGradient = () => {
    const gradients: Record<string, string> = {
      emerald: 'from-emerald-50 to-green-50',
      blue: 'from-blue-50 to-indigo-50',
      purple: 'from-purple-50 to-pink-50',
      green: 'from-green-50 to-emerald-50'
    };
    return gradients[tile.color] || gradients.blue;
  };

  return (
    <BaseTile {...props} gradient={getGradient()}>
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
    </BaseTile>
  );
};