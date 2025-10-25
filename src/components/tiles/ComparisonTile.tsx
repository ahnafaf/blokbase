import React from 'react';
import { CheckCircle, XCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { TileProps } from './types';
import { BaseTile } from './BaseTile';

export const ComparisonTile: React.FC<TileProps> = (props) => {
  const { tile, viewMode, currentTheme } = props;
  const preview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;
  
  const isDark = currentTheme.card.includes('gray-800');
  
  // Mock comparison data
  const comparisonData = {
    current: {
      name: "Current Solution",
      value: "$450K",
      annual: "$450,000",
      features: ["Basic features", "Limited support", "Slow implementation"],
      score: 65
    },
    proposed: {
      name: "Our Solution",
      value: "$380K",
      annual: "$380,000",
      features: ["Advanced features", "24/7 support", "6-week implementation"],
      score: 92
    },
    savings: {
      amount: "$70K",
      percentage: "15.6%",
      trend: "down"
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return isDark ? 'text-green-400' : 'text-green-600';
    if (score >= 60) return isDark ? 'text-yellow-400' : 'text-yellow-600';
    return isDark ? 'text-red-400' : 'text-red-600';
  };

  return (
    <BaseTile {...props}>
      <div className="h-full flex flex-col">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
          {preview.title}
        </h3>
        
        <div className="flex-1 space-y-4">
          {/* Comparison cards */}
          <div className="grid grid-cols-2 gap-4">
            {/* Current solution */}
            <div className={`rounded-lg p-4 ${
              isDark ? 'bg-gray-700' : 'bg-gray-50'
            } border ${isDark ? 'border-gray-600' : 'border-gray-200'}`}>
              <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
                {comparisonData.current.name}
              </h4>
              <p className="text-2xl font-bold text-red-500 mb-2">
                {comparisonData.current.value}
              </p>
              <div className="space-y-1">
                {comparisonData.current.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-1 text-xs text-gray-600 dark:text-gray-400">
                    <XCircle className="w-3 h-3 text-red-400 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Score</span>
                  <span className={`text-sm font-bold ${getScoreColor(comparisonData.current.score)}`}>
                    {comparisonData.current.score}/100
                  </span>
                </div>
              </div>
            </div>

            {/* Proposed solution */}
            <div className={`rounded-lg p-4 ${
              isDark ? 'bg-green-900/20' : 'bg-green-50'
            } border ${isDark ? 'border-green-700' : 'border-green-200'}`}>
              <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">
                {comparisonData.proposed.name}
              </h4>
              <p className="text-2xl font-bold text-green-500 mb-2">
                {comparisonData.proposed.value}
              </p>
              <div className="space-y-1">
                {comparisonData.proposed.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-1 text-xs text-gray-600 dark:text-gray-400">
                    <CheckCircle className="w-3 h-3 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-green-200 dark:border-green-700">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">Score</span>
                  <span className={`text-sm font-bold ${getScoreColor(comparisonData.proposed.score)}`}>
                    {comparisonData.proposed.score}/100
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Savings highlight */}
          <div className={`rounded-lg p-4 ${
            isDark ? 'bg-gradient-to-r from-green-900/30 to-emerald-900/30' : 'bg-gradient-to-r from-green-100 to-emerald-100'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Annual Savings</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {comparisonData.savings.amount}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className={`px-3 py-1 rounded-full ${
                  isDark ? 'bg-green-800' : 'bg-green-200'
                }`}>
                  <span className="text-sm font-semibold text-green-600 dark:text-green-300">
                    {comparisonData.savings.percentage}
                  </span>
                </div>
                {comparisonData.savings.trend === 'down' ? (
                  <ArrowDownRight className="w-5 h-5 text-green-500" />
                ) : (
                  <ArrowUpRight className="w-5 h-5 text-red-500" />
                )}
              </div>
            </div>
          </div>
        </div>

        {preview.detail && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
            {preview.detail}
          </p>
        )}
        
        {viewMode === 'internal' && preview.extra && (
          <div className="text-xs text-gray-500 mt-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
            {preview.extra}
          </div>
        )}
      </div>
    </BaseTile>
  );
};