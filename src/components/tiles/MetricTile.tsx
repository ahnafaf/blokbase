import React from 'react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';

export const MetricTile: React.FC<TileProps> = (props) => {
  const { tile, viewMode, currentTheme } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  const Icon = tile.icon;
  
  // Dynamic color schemes based on tile color
  const getColorScheme = () => {
    const isDark = currentTheme.card.includes('gray-800');
    
    const schemes: Record<string, { gradient: string; text: string; accent: string }> = {
      emerald: {
        gradient: isDark ? 'from-emerald-600 to-green-700' : 'from-emerald-100 to-green-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-emerald-100' : 'text-emerald-700'
      },
      blue: {
        gradient: isDark ? 'from-blue-600 to-indigo-700' : 'from-blue-100 to-indigo-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-blue-100' : 'text-blue-700'
      },
      purple: {
        gradient: isDark ? 'from-purple-600 to-indigo-700' : 'from-purple-100 to-indigo-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-purple-100' : 'text-purple-700'
      },
      orange: {
        gradient: isDark ? 'from-orange-500 to-red-600' : 'from-orange-100 to-red-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-orange-100' : 'text-orange-700'
      },
      yellow: {
        gradient: isDark ? 'from-yellow-500 to-amber-600' : 'from-yellow-100 to-amber-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-yellow-100' : 'text-yellow-700'
      },
      red: {
        gradient: isDark ? 'from-red-600 to-pink-700' : 'from-red-100 to-pink-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-red-100' : 'text-red-700'
      },
      green: {
        gradient: isDark ? 'from-green-600 to-emerald-700' : 'from-green-100 to-emerald-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-green-100' : 'text-green-700'
      },
      indigo: {
        gradient: isDark ? 'from-indigo-600 to-purple-700' : 'from-indigo-100 to-purple-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-indigo-100' : 'text-indigo-700'
      },
      pink: {
        gradient: isDark ? 'from-pink-600 to-rose-700' : 'from-pink-100 to-rose-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-pink-100' : 'text-pink-700'
      },
      cyan: {
        gradient: isDark ? 'from-cyan-600 to-teal-700' : 'from-cyan-100 to-teal-100',
        text: isDark ? 'text-white' : 'text-gray-800',
        accent: isDark ? 'text-cyan-100' : 'text-cyan-700'
      }
    };
    
    return schemes[tile.color] || schemes.blue;
  };

  const colors = getColorScheme();

  return (
    <BaseTile {...props} className="overflow-visible">
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} rounded-xl`} />
      
      {/* Background decorative elements */}
      <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full blur-2xl" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full blur-3xl" />
      
      <div className="relative h-full flex flex-col justify-between">
        <div>
          <Icon className={`w-10 h-10 mb-4 ${colors.text}`} />
          <h3 className={`text-base font-medium ${colors.accent} mb-2`}>
            {preview.title}
          </h3>
        </div>
        
        <div>
          <p className={`text-4xl font-bold ${colors.text} mb-1`}>
            {preview.value}
          </p>
          {preview.detail && (
            <p className={`text-sm ${colors.accent}`}>
              {preview.detail}
            </p>
          )}
        </div>
        
        {viewMode === 'internal' && preview.extra && (
          <div className="mt-3 p-2 bg-white bg-opacity-20 backdrop-blur rounded-lg">
            <p className={`text-xs ${colors.text}`}>
              {preview.extra}
            </p>
          </div>
        )}
      </div>
    </BaseTile>
  );
};