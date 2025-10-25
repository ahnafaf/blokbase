import React from 'react';
import { AlertCircle, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';

export const AlertTile: React.FC<TileProps> = (props) => {
  const { tile, viewMode, currentTheme } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  const isDark = currentTheme.card.includes('gray-800');
  
  // Alert severity colors
  const getSeverityStyles = () => {
    const severity = preview.extra?.includes('critical') ? 'critical' : 
                    preview.extra?.includes('warning') ? 'warning' : 'info';
    
    const styles = {
      critical: {
        bg: isDark ? 'bg-red-500/20' : 'bg-red-50',
        border: 'border-red-500/20',
        icon: 'text-red-500',
        text: isDark ? 'text-red-400' : 'text-red-700',
        accent: isDark ? 'text-red-300' : 'text-red-600'
      },
      warning: {
        bg: isDark ? 'bg-yellow-500/20' : 'bg-yellow-50',
        border: 'border-yellow-500/20',
        icon: 'text-yellow-500',
        text: isDark ? 'text-yellow-400' : 'text-yellow-700',
        accent: isDark ? 'text-yellow-300' : 'text-yellow-600'
      },
      info: {
        bg: isDark ? 'bg-blue-500/20' : 'bg-blue-50',
        border: 'border-blue-500/20',
        icon: 'text-blue-500',
        text: isDark ? 'text-blue-400' : 'text-blue-700',
        accent: isDark ? 'text-blue-300' : 'text-blue-600'
      }
    };
    
    return { severity, styles: styles[severity] };
  };

  const { severity, styles } = getSeverityStyles();
  
  // Mock alerts data
  const alerts = [
    {
      title: "Budget Authority Required",
      message: "CFO approval needed for deals over $500K",
      type: severity === 'critical' ? 'urgent' : 'warning',
      impact: "May delay decision by 2 weeks",
      action: "Schedule meeting with CFO next week"
    },
    {
      title: "Competitor Activity",
      message: "TechCorp also pitching to this client",
      type: 'info',
      impact: "Need to differentiate on implementation speed",
      action: "Emphasize our 6-week deployment"
    }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'urgent': return <AlertTriangle className="w-4 h-4" />;
      case 'warning': return <AlertCircle className="w-4 h-4" />;
      case 'info': return <Info className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <BaseTile {...props}>
      <div className="h-full flex flex-col">
        {/* Animated border for critical alerts */}
        {severity === 'critical' && (
          <div className="absolute inset-0 rounded-xl p-[2px] bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 animate-pulse">
            <div className={`h-full w-full rounded-xl ${currentTheme.card}`} />
          </div>
        )}
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className={`p-2 rounded-lg ${styles.bg}`}>
              <AlertCircle className={`w-6 h-6 ${styles.icon}`} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">
              {preview.title}
            </h3>
          </div>
          
          {preview.detail && (
            <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
              {preview.detail}
            </p>
          )}
          
          {/* Alerts list */}
          <div className="space-y-3 flex-1">
            {alerts.map((alert, i) => (
              <div
                key={i}
                className={`rounded-lg p-4 ${
                  alert.type === 'urgent' ? 'bg-red-500/10 border border-red-500/20' :
                  alert.type === 'warning' ? 'bg-yellow-500/10 border border-yellow-500/20' :
                  'bg-blue-500/10 border border-blue-500/20'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-start gap-2">
                    {getAlertIcon(alert.type)}
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-white">
                      {alert.title}
                    </h4>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${
                    alert.type === 'urgent' ? 'bg-red-500/20 text-red-600 dark:text-red-400' :
                    alert.type === 'warning' ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400' :
                    'bg-blue-500/20 text-blue-600 dark:text-blue-400'
                  }`}>
                    {alert.type}
                  </span>
                </div>
                
                {alert.message && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                    {alert.message}
                  </p>
                )}
                
                {alert.impact && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <strong>Impact:</strong> {alert.impact}
                  </p>
                )}
                
                {alert.action && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                    <strong>Action:</strong> {alert.action}
                  </p>
                )}
              </div>
            ))}
          </div>
          
          {/* Urgency score */}
          {severity === 'critical' && (
            <div className="mt-4 flex items-center gap-2">
              <span className="text-sm text-gray-600 dark:text-gray-300">Urgency Score:</span>
              <div className={`text-lg font-bold ${styles.text}`}>
                8/10
              </div>
            </div>
          )}
          
          {viewMode === 'internal' && preview.extra && (
            <div className="mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {preview.extra}
              </p>
            </div>
          )}
        </div>
      </div>
    </BaseTile>
  );
};