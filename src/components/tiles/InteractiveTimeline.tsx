import React, { useState } from 'react';
import { Check, Clock, Circle } from 'lucide-react';

interface Phase {
  name: string;
  duration: number;
  status: 'completed' | 'in-progress' | 'upcoming';
  milestones?: string[];
}

export const InteractiveTimeline: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null);
  
  const phases: Phase[] = [
    { 
      name: 'Discovery', 
      duration: 1, 
      status: 'completed',
      milestones: ['Requirements gathered', 'Stakeholders identified', 'Technical assessment done']
    },
    { 
      name: 'Setup', 
      duration: 1, 
      status: 'in-progress',
      milestones: ['Environment configuration', 'Initial data migration', 'User accounts created']
    },
    { 
      name: 'Migration', 
      duration: 2, 
      status: 'upcoming',
      milestones: ['Data validation', 'Full migration', 'Testing & verification']
    },
    { 
      name: 'Training', 
      duration: 1, 
      status: 'upcoming',
      milestones: ['Admin training', 'End-user training', 'Documentation delivery']
    },
    { 
      name: 'Go Live', 
      duration: 1, 
      status: 'upcoming',
      milestones: ['Final testing', 'Cutover', 'Post-launch support']
    }
  ];
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'in-progress': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'upcoming': return 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400';
      default: return 'bg-gray-100 text-gray-500';
    }
  };
  
  const getStatusIcon = (status: string, index: number) => {
    switch (status) {
      case 'completed': 
        return <Check className="w-4 h-4 text-green-500" />;
      case 'in-progress': 
        return <Clock className="w-4 h-4 text-blue-500 animate-pulse" />;
      case 'upcoming': 
        return <span className="text-xs font-medium text-gray-500">{index + 1}</span>;
      default: 
        return <Circle className="w-4 h-4 text-gray-400" />;
    }
  };
  
  const totalWeeks = phases.reduce((sum, phase) => sum + phase.duration, 0);
  const completedWeeks = phases
    .filter(p => p.status === 'completed')
    .reduce((sum, phase) => sum + phase.duration, 0);
  const progressPercentage = (completedWeeks / totalWeeks * 100).toFixed(0);
  
  return (
    <div className="space-y-4">
      {/* Progress overview */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">Overall Progress</span>
          <span className="text-sm font-semibold text-gray-800 dark:text-white">
            {progressPercentage}% Complete
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {completedWeeks} of {totalWeeks} weeks completed
        </p>
      </div>
      
      {/* Timeline */}
      <div className="space-y-3">
        {phases.map((phase, i) => (
          <div key={i} className="relative">
            <div 
              className={`flex items-center space-x-3 cursor-pointer p-3 rounded-lg transition-all ${
                selectedPhase === i ? 'bg-gray-50 dark:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
              onClick={() => setSelectedPhase(selectedPhase === i ? null : i)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                getStatusColor(phase.status)
              }`}>
                {getStatusIcon(phase.status, i)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-800 dark:text-white">
                    {phase.name}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {phase.duration} week{phase.duration > 1 ? 's' : ''}
                  </div>
                </div>
                <div className={`text-xs mt-0.5 ${
                  phase.status === 'completed' ? 'text-green-600 dark:text-green-400' :
                  phase.status === 'in-progress' ? 'text-blue-600 dark:text-blue-400' :
                  'text-gray-500 dark:text-gray-400'
                }`}>
                  {phase.status.charAt(0).toUpperCase() + phase.status.slice(1).replace('-', ' ')}
                </div>
              </div>
            </div>
            
            {/* Milestones dropdown */}
            {selectedPhase === i && phase.milestones && (
              <div className="ml-11 mt-2 mb-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Key Milestones:</p>
                <ul className="space-y-1">
                  {phase.milestones.map((milestone, j) => (
                    <li key={j} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-300">
                      <span className="text-gray-400 mt-0.5">•</span>
                      {milestone}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Connecting line */}
            {i < phases.length - 1 && (
              <div className={`absolute left-4 top-11 w-0.5 h-8 ${
                phase.status === 'completed' ? 'bg-green-300 dark:bg-green-700' : 'bg-gray-200 dark:bg-gray-700'
              }`} />
            )}
          </div>
        ))}
      </div>
      
      {/* Next milestone */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
        <p className="text-sm text-blue-700 dark:text-blue-300">
          <strong>Next Milestone:</strong> Complete environment configuration by end of week
        </p>
      </div>
    </div>
  );
};