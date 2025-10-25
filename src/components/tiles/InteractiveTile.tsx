import React from 'react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';
import { ROICalculator } from './ROICalculator';
import { IntegrationMap } from './IntegrationMap';
import { InteractiveTimeline } from './InteractiveTimeline';

interface InteractiveTileProps extends TileProps {
  interactiveType?: string;
}

export const InteractiveTile: React.FC<InteractiveTileProps> = (props) => {
  const { tile, viewMode, interactiveType } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  const renderInteractiveContent = () => {
    const type = preview.interactive || interactiveType;
    
    switch (type) {
      case 'roi':
        return <ROICalculator />;
      case 'integration':
        return <IntegrationMap />;
      case 'timeline':
        return <InteractiveTimeline />;
      default:
        return (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p className="text-sm">Interactive content not available</p>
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
        
        {preview.value && (
          <div className="mb-3">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {preview.value}
            </p>
            {preview.detail && (
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {preview.detail}
              </p>
            )}
          </div>
        )}
        
        <div className="flex-1 min-h-0">
          {renderInteractiveContent()}
        </div>
        
        {viewMode === 'internal' && preview.extra && (
          <div className="text-xs text-gray-500 mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
            {preview.extra}
          </div>
        )}
      </div>
    </BaseTile>
  );
};