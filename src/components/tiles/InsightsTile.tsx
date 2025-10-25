import React from 'react';
import { CheckCircle, Lightbulb, AlertCircle } from 'lucide-react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';

export const InsightsTile: React.FC<TileProps> = (props) => {
  const { tile, viewMode, currentTheme } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  const Icon = tile.icon;
  
  // Dynamic gradient based on tile color and theme
  const getGradient = () => {
    const isDark = currentTheme.card.includes('gray-800');
    
    const gradients: Record<string, { bg: string; text: string; card: string }> = {
      emerald: {
        bg: isDark ? 'from-emerald-600 to-green-700' : 'from-emerald-50 to-green-50',
        text: isDark ? 'text-white' : 'text-gray-800',
        card: isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
      },
      blue: {
        bg: isDark ? 'from-blue-600 to-indigo-700' : 'from-blue-50 to-indigo-50',
        text: isDark ? 'text-white' : 'text-gray-800',
        card: isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
      },
      purple: {
        bg: isDark ? 'from-purple-600 to-pink-700' : 'from-purple-50 to-pink-50',
        text: isDark ? 'text-white' : 'text-gray-800',
        card: isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
      },
      orange: {
        bg: isDark ? 'from-orange-500 to-red-600' : 'from-orange-50 to-red-50',
        text: isDark ? 'text-white' : 'text-gray-800',
        card: isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
      },
      indigo: {
        bg: isDark ? 'from-indigo-600 to-purple-700' : 'from-indigo-50 to-purple-50',
        text: isDark ? 'text-white' : 'text-gray-800',
        card: isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
      },
      pink: {
        bg: isDark ? 'from-pink-600 to-rose-700' : 'from-pink-50 to-rose-50',
        text: isDark ? 'text-white' : 'text-gray-800',
        card: isDark ? 'bg-white bg-opacity-10' : 'bg-white bg-opacity-60'
      }
    };
    
    return gradients[tile.color] || gradients.blue;
  };

  const colors = getGradient();
  
  // Get insights data (mock for now)
  const insights = [
    "Focus on ROI metrics - CFO values clear financial impact",
    "Security compliance is a key differentiator vs competitors",
    "Quick implementation timeline will accelerate decision",
    "Integration with existing systems is critical"
  ];

  const getInsightIcon = (index: number) => {
    const icons = [CheckCircle, Lightbulb, AlertCircle, CheckCircle];
    const IconComponent = icons[index % icons.length];
    return <IconComponent className="w-5 h-5 mt-0.5 flex-shrink-0" />;
  };

  return (
    <BaseTile {...props} className="overflow-visible">
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} rounded-xl`} />
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full blur-3xl transform translate-x-10 -translate-y-10" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl transform -translate-x-10 translate-y-10" />
      
      <div className="relative h-full flex flex-col">
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-3 rounded-xl ${colors.card} backdrop-blur-sm`}>
            <Icon className={`w-6 h-6 ${colors.text}`} />
          </div>
          <h3 className={`text-xl font-bold ${colors.text}`}>
            {preview.title}
          </h3>
        </div>
        
        <div className="flex-1 space-y-3 overflow-y-auto">
          {insights.map((insight, i) => (
            <div 
              key={i} 
              className={`rounded-xl p-4 transform transition-all hover:scale-[1.02] ${colors.card} backdrop-blur-sm hover:bg-opacity-80`}
            >
              <div className="flex gap-3">
                {getInsightIcon(i)}
                <p className={`text-sm leading-relaxed ${colors.text}`}>
                  {insight}
                </p>
              </div>
            </div>
          ))}
        </div>
        
        {tile.hasAI && (
          <div className={`mt-4 p-3 rounded-lg ${colors.card}`}>
            <p className={`text-sm font-medium ${colors.text}`}>
              💡 AI-powered insights based on deal analysis
            </p>
          </div>
        )}
        
        {viewMode === 'internal' && preview.extra && (
          <div className={`mt-3 p-2 rounded-lg ${colors.card}`}>
            <p className={`text-xs ${colors.text}`}>
              {preview.extra}
            </p>
          </div>
        )}
      </div>
    </BaseTile>
  );
};