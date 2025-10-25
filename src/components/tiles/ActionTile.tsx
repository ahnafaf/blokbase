import React from 'react';
import { Sparkles, ArrowRight, Target, Zap } from 'lucide-react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';

export const ActionTile: React.FC<TileProps> = (props) => {
  const { tile, viewMode, currentTheme } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  const isDark = currentTheme.card.includes('gray-800');
  
  // Action-oriented gradients
  const getGradient = () => {
    const gradients: Record<string, { bg: string; text: string; accent: string }> = {
      orange: {
        bg: isDark ? 'from-orange-500 to-red-500' : 'from-orange-100 to-red-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-orange-100' : 'text-orange-700'
      },
      yellow: {
        bg: isDark ? 'from-yellow-500 to-orange-500' : 'from-yellow-100 to-orange-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-yellow-100' : 'text-yellow-700'
      },
      green: {
        bg: isDark ? 'from-green-500 to-emerald-500' : 'from-green-100 to-emerald-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-green-100' : 'text-green-700'
      },
      blue: {
        bg: isDark ? 'from-blue-500 to-indigo-500' : 'from-blue-100 to-indigo-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-blue-100' : 'text-blue-700'
      }
    };
    
    return gradients[tile.color] || gradients.orange;
  };

  const colors = getGradient();
  
  // Mock strategies data
  const strategies = [
    "Schedule demo with technical team next week",
    "Prepare custom pricing proposal",
    "Share case study from similar industry",
    "Set up security compliance review"
  ];

  const confidence = 85; // Mock confidence score

  return (
    <BaseTile {...props} className="overflow-visible cursor-pointer group">
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} rounded-xl`} />
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl" />
      
      <div className="relative h-full flex flex-col">
        <div className="mb-4">
          <h3 className={`text-xl font-bold mb-2 ${colors.text}`}>
            {preview.title}
          </h3>
          {preview.detail && (
            <p className={`${colors.accent} text-sm`}>
              {preview.detail}
            </p>
          )}
        </div>
        
        {/* Strategies list */}
        {strategies.length > 0 && (
          <div className="flex-1 space-y-2 mb-4">
            {strategies.map((strategy, i) => (
              <div 
                key={i} 
                className={`rounded-lg p-3 transition-all ${
                  isDark ? 'bg-white bg-opacity-10 hover:bg-opacity-20' : 'bg-white bg-opacity-60 hover:bg-opacity-80'
                } backdrop-blur-sm`}
              >
                <p className={`text-sm ${colors.text} flex items-start gap-2`}>
                  <Target className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {strategy}
                </p>
              </div>
            ))}
          </div>
        )}
        
        {/* Confidence indicator */}
        {confidence && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-sm ${colors.accent}`}>Confidence</span>
              <span className={`text-sm font-bold ${colors.text}`}>{confidence}%</span>
            </div>
            <div className={`flex-1 rounded-full h-2 ${
              isDark ? 'bg-white bg-opacity-30' : 'bg-gray-300'
            }`}>
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  isDark ? 'bg-white' : 'bg-orange-500'
                }`}
                style={{ width: `${confidence}%` }}
              />
            </div>
          </div>
        )}
        
        {/* CTA Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className={`w-5 h-5 ${colors.text}`} />
            <span className={`text-sm font-medium ${colors.text}`}>
              Ready to proceed
            </span>
          </div>
          <div className={`rounded-full p-3 transition-all ${
            isDark ? 'bg-white bg-opacity-20 group-hover:bg-opacity-30' : 'bg-orange-200 bg-opacity-50 group-hover:bg-opacity-70'
          }`}>
            <ArrowRight className={`w-5 h-5 ${colors.text} group-hover:translate-x-1 transition-transform`} />
          </div>
        </div>
        
        {viewMode === 'internal' && preview.extra && (
          <div className={`mt-3 p-2 rounded-lg ${
            isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
          }`}>
            <p className={`text-xs ${colors.text}`}>
              {preview.extra}
            </p>
          </div>
        )}
      </div>
    </BaseTile>
  );
};