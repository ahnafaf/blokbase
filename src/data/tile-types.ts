import { TileType } from '../types/proposal.types';
import {
  DollarSign, TrendingUp, BarChart3, Users, Activity, Brain, Target,
  Globe, Shield, Zap, Calendar, Award, AlertCircle
} from 'lucide-react';

export const tileTypes: TileType[] = [
  // Financial Tiles
  {
    type: 'annual-spend',
    name: 'Annual Spend',
    icon: DollarSign,
    color: 'emerald',
    category: 'Financial',
    hasChart: true,
    miniPreview: { value: '$2.4M', label: '+34%' },
    preview: {
      customer: {
        title: 'Total Annual Investment',
        value: '$2.4M',
        trend: '+34% YoY',
        chart: 'revenue'
      },
      internal: {
        title: 'Revenue & Margin Analysis',
        value: '$2.4M',
        trend: '+34% YoY',
        extra: 'Margin: 42% • Upsell: $800K potential',
        chart: 'revenue'
      }
    }
  },
  {
    type: 'roi-calculator',
    name: 'ROI Calculator',
    icon: TrendingUp,
    color: 'blue',
    category: 'Financial',
    hasInteractive: true,
    miniPreview: { value: '387%', label: 'ROI' },
    preview: {
      customer: {
        title: 'Return on Investment',
        value: '387%',
        detail: 'Payback period: 8 months',
        interactive: 'roi'
      },
      internal: {
        title: 'ROI Deep Dive',
        value: '387%',
        detail: 'Break-even: Month 8',
        extra: '💡 Emphasize quick payback in pitch',
        interactive: 'roi'
      }
    }
  },
  {
    type: 'cost-comparison',
    name: 'Cost Analysis',
    icon: BarChart3,
    color: 'purple',
    category: 'Financial',
    hasChart: true,
    miniPreview: { value: '23%', label: 'Savings' },
    preview: {
      customer: {
        title: 'Cost Comparison',
        value: '23% Lower TCO',
        detail: 'vs. current solution',
        chart: 'comparison'
      },
      internal: {
        title: 'Competitive Pricing',
        value: '23% Below Market',
        detail: 'Best value proposition',
        extra: '💡 Lead with cost savings',
        chart: 'comparison'
      }
    }
  },

  // People & Process Tiles
  {
    type: 'stakeholder',
    name: 'Stakeholder Map',
    icon: Users,
    color: 'indigo',
    category: 'People',
    hasChart: true,
    miniPreview: { value: 'Sarah Chen', role: 'CFO' },
    preview: {
      customer: {
        title: 'Key Stakeholders',
        value: '8 Decision Makers',
        detail: 'Cross-functional buy-in achieved',
        chart: 'stakeholder'
      },
      internal: {
        title: 'Stakeholder Intelligence',
        value: 'Sarah Chen, CFO',
        detail: 'Champion: High influence, high interest',
        extra: '💡 Schedule 1:1 with Sarah next week',
        chart: 'stakeholder'
      }
    }
  },
  {
    type: 'adoption-metrics',
    name: 'Adoption Score',
    icon: Activity,
    color: 'green',
    category: 'People',
    hasChart: true,
    miniPreview: { value: '87%', label: 'Adoption' },
    preview: {
      customer: {
        title: 'Team Adoption Rate',
        value: '87%',
        detail: 'Above industry average',
        chart: 'adoption'
      },
      internal: {
        title: 'Usage Analytics',
        value: '87% DAU',
        detail: '5 departments fully onboarded',
        extra: '💡 Engineering team needs attention',
        chart: 'adoption'
      }
    }
  },

  // Strategy & Intelligence Tiles
  {
    type: 'ai-insights',
    name: 'AI Insights',
    icon: Brain,
    color: 'pink',
    category: 'Strategy',
    hasAI: true,
    miniPreview: { value: '3', label: 'Key insights' },
    preview: {
      customer: {
        title: 'Strategic Recommendations',
        value: '3 Key Opportunities',
        detail: 'Based on your usage patterns',
        ai: true
      },
      internal: {
        title: 'AI Deal Intelligence',
        value: '92% Win Probability',
        detail: 'Similar deals close in 45 days',
        extra: '💡 Focus on security concerns',
        ai: true
      }
    }
  },
  {
    type: 'competitive-intel',
    name: 'Competitive Intel',
    icon: Target,
    color: 'orange',
    category: 'Strategy',
    hasChart: true,
    miniPreview: { value: 'Leader', label: 'Position' },
    preview: {
      customer: {
        title: 'Market Position',
        value: 'Industry Leader',
        detail: 'Gartner Magic Quadrant 2024',
        chart: 'competitive'
      },
      internal: {
        title: 'Win/Loss Analysis',
        value: '73% Win Rate',
        detail: 'vs TechCorp: 85% wins',
        extra: '💡 They value our support quality',
        chart: 'competitive'
      }
    }
  },

  // Technical Tiles
  {
    type: 'integration-map',
    name: 'Integration Map',
    icon: Globe,
    color: 'cyan',
    category: 'Technical',
    hasInteractive: true,
    miniPreview: { value: '12', label: 'Systems' },
    preview: {
      customer: {
        title: 'System Integrations',
        value: '12 Systems Connected',
        detail: 'Seamless data flow',
        interactive: 'integration'
      },
      internal: {
        title: 'Technical Architecture',
        value: '12 API Integrations',
        detail: '2 custom connectors needed',
        extra: '💡 Budget 40hrs for custom work',
        interactive: 'integration'
      }
    }
  },
  {
    type: 'security-score',
    name: 'Security Score',
    icon: Shield,
    color: 'red',
    category: 'Technical',
    hasChart: true,
    miniPreview: { value: 'A+', label: 'Grade' },
    preview: {
      customer: {
        title: 'Security Compliance',
        value: 'A+ Rating',
        detail: 'SOC2, ISO 27001 certified',
        chart: 'security'
      },
      internal: {
        title: 'Security Assessment',
        value: 'Passed All Audits',
        detail: 'Zero critical findings',
        extra: '💡 Strong selling point for enterprise',
        chart: 'security'
      }
    }
  },
  {
    type: 'performance-metrics',
    name: 'Performance',
    icon: Zap,
    color: 'yellow',
    category: 'Technical',
    hasChart: true,
    miniPreview: { value: '99.9%', label: 'Uptime' },
    preview: {
      customer: {
        title: 'System Performance',
        value: '99.9% Uptime',
        detail: '<50ms response time',
        chart: 'performance'
      },
      internal: {
        title: 'SLA Performance',
        value: 'Exceeding SLA',
        detail: 'Zero breaches YTD',
        extra: '💡 Highlight reliability track record',
        chart: 'performance'
      }
    }
  },

  // Timeline & Planning Tiles
  {
    type: 'implementation-timeline',
    name: 'Timeline',
    icon: Calendar,
    color: 'violet',
    category: 'Planning',
    hasInteractive: true,
    miniPreview: { value: '6 weeks', label: 'Duration' },
    preview: {
      customer: {
        title: 'Implementation Plan',
        value: '6 Week Rollout',
        detail: 'Phased approach with quick wins',
        interactive: 'timeline'
      },
      internal: {
        title: 'Project Timeline',
        value: '6 Weeks Total',
        detail: 'Resources: 2 engineers, 1 PM',
        extra: '💡 Week 2 is critical path',
        interactive: 'timeline'
      }
    }
  },
  {
    type: 'success-metrics',
    name: 'Success KPIs',
    icon: Award,
    color: 'amber',
    category: 'Planning',
    hasChart: true,
    miniPreview: { value: '5', label: 'KPIs' },
    preview: {
      customer: {
        title: 'Success Metrics',
        value: '5 Key KPIs',
        detail: 'Quarterly business reviews',
        chart: 'kpi'
      },
      internal: {
        title: 'Success Criteria',
        value: '5 KPIs Tracked',
        detail: 'Monthly reporting cadence',
        extra: '💡 Automate reporting for efficiency',
        chart: 'kpi'
      }
    }
  },

  // Risk & Alert Tiles
  {
    type: 'risk-assessment',
    name: 'Risk Assessment',
    icon: AlertCircle,
    color: 'red',
    category: 'Risk',
    miniPreview: { value: '2', label: 'Critical risks' },
    preview: {
      customer: {
        title: 'Risk Mitigation',
        value: '2 Key Risks',
        detail: 'All addressed in proposal',
        extra: 'Budget approval required'
      },
      internal: {
        title: 'Deal Risk Analysis',
        value: '2 Critical Risks',
        detail: 'Budget approval, competitor activity',
        extra: '💡 CFO meeting critical path'
      }
    }
  },

  // Action Tiles
  {
    type: 'next-action',
    name: 'Next Actions',
    icon: Target,
    color: 'orange',
    category: 'Action',
    miniPreview: { value: '4', label: 'Actions' },
    preview: {
      customer: {
        title: 'Recommended Next Steps',
        value: '4 Actions',
        detail: 'To move forward',
        extra: 'Schedule technical demo'
      },
      internal: {
        title: 'Sales Actions',
        value: '4 Critical Tasks',
        detail: 'This week priorities',
        extra: '💡 Demo is make-or-break'
      }
    }
  }
];

// Helper function to get tile type by type string
export const getTileTypeByType = (type: string): TileType | undefined => {
  return tileTypes.find(t => t.type === type);
};

// Get tiles by category
export const getTilesByCategory = (category: string): TileType[] => {
  return tileTypes.filter(t => t.category === category);
};

// Get all categories
export const getTileCategories = (): string[] => {
  return Array.from(new Set(tileTypes.map(t => t.category)));
};