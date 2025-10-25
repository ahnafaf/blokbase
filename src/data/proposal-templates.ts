import { Template } from '../types/proposal.types';
import { Briefcase, Rocket, DollarSign } from 'lucide-react';

export const proposalTemplates: Template[] = [
  {
    id: 'executive',
    name: 'Executive Summary',
    icon: Briefcase,
    tiles: [
      { type: 'annual-spend', x: 20, y: 20, width: 360, height: 260 },
      { type: 'growth-opp', x: 400, y: 20, width: 360, height: 260 },
      { type: 'roi-calculator', x: 780, y: 20, width: 400, height: 420 },
      { type: 'stakeholder', x: 20, y: 300, width: 360, height: 260 },
      { type: 'next-action', x: 400, y: 300, width: 360, height: 260 }
    ]
  },
  {
    id: 'technical',
    name: 'Technical Deep Dive',
    icon: Rocket,
    tiles: [
      { type: 'integration-map', x: 20, y: 20, width: 400, height: 320 },
      { type: 'security-score', x: 440, y: 20, width: 360, height: 260 },
      { type: 'performance-metrics', x: 820, y: 20, width: 400, height: 320 },
      { type: 'implementation-timeline', x: 20, y: 360, width: 600, height: 260 },
      { type: 'tech-stack', x: 640, y: 360, width: 360, height: 260 }
    ]
  },
  {
    id: 'financial',
    name: 'Financial Analysis',
    icon: DollarSign,
    tiles: [
      { type: 'annual-spend', x: 20, y: 20, width: 360, height: 260 },
      { type: 'roi-calculator', x: 400, y: 20, width: 400, height: 420 },
      { type: 'payment-risk', x: 820, y: 20, width: 360, height: 260 },
      { type: 'budget-auth', x: 20, y: 300, width: 360, height: 260 },
      { type: 'cost-comparison', x: 820, y: 300, width: 400, height: 320 }
    ]
  }
];