import React, { useState } from 'react';

export const ROICalculator: React.FC = () => {
  const [investment, setInvestment] = useState(250000);
  const [savings, setSavings] = useState(85000);
  const [timeframe, setTimeframe] = useState(36);
  
  const roi = ((savings * timeframe - investment) / investment * 100).toFixed(0);
  const payback = (investment / savings).toFixed(1);
  
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">
          Initial Investment
        </label>
        <input
          type="range"
          min="50000"
          max="1000000"
          step="10000"
          value={investment}
          onChange={(e) => setInvestment(Number(e.target.value))}
          className="w-full accent-blue-500"
        />
        <div className="text-sm font-semibold text-gray-800 dark:text-white">
          ${investment.toLocaleString()}
        </div>
      </div>
      
      <div>
        <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">
          Monthly Savings
        </label>
        <input
          type="range"
          min="10000"
          max="200000"
          step="5000"
          value={savings}
          onChange={(e) => setSavings(Number(e.target.value))}
          className="w-full accent-green-500"
        />
        <div className="text-sm font-semibold text-gray-800 dark:text-white">
          ${savings.toLocaleString()}/mo
        </div>
      </div>
      
      <div>
        <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">
          Timeframe (months)
        </label>
        <input
          type="range"
          min="12"
          max="60"
          step="6"
          value={timeframe}
          onChange={(e) => setTimeframe(Number(e.target.value))}
          className="w-full accent-purple-500"
        />
        <div className="text-sm font-semibold text-gray-800 dark:text-white">
          {timeframe} months
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4">
          <div className="text-xs text-gray-600 dark:text-gray-400">ROI</div>
          <div className="text-3xl font-bold text-green-600 dark:text-green-400">
            {roi}%
          </div>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4">
          <div className="text-xs text-gray-600 dark:text-gray-400">Payback</div>
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {payback} mo
          </div>
        </div>
      </div>
      
      <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
        💡 Adjust the sliders to see how different scenarios affect your ROI
      </div>
    </div>
  );
};