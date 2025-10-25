import React, { useState, useCallback, useEffect, useRef } from 'react';
import { DragEndEvent } from '@dnd-kit/core';
import {
  Settings, X, Move, Maximize2, Eye, Lock, Send, Sparkles,
  TrendingUp, Users, AlertCircle, Target, DollarSign,
  BarChart3, Brain, Calendar, Zap, RefreshCw, Grid3x3,
  ChevronUp, ChevronDown, Check, Clock, FileText, Search,
  Plus, FolderOpen, CheckCircle, Bot, Layers, Download,
  Share2, History, MessageSquare, Palette, Wand2, Play,
  ArrowRight, LineChart, PieChart, Activity, Award,
  Shield, Rocket, Globe, Building2, Briefcase, TrendingDown,
  Lightbulb, Heart, Star, MoreVertical, Copy, Trash2,
  Save, Volume2, VolumeX, ChevronRight, Filter, ArrowUpRight
} from 'lucide-react';

import { TileData, ViewMode, TileComment } from './tiles';
import TileToolbar from './TileToolbar';
import DashboardCanvas from './DashboardCanvas';

interface Collaborator {
  id: number;
  name: string;
  avatar: string;
  color: string;
  active: boolean;
}

interface Session {
  id: string;
  name: string;
  date: string;
  status: string;
  invoices: string[];
  value: string;
  aiScore: number;
  stage: string;
  probability: number;
}

interface Template {
  id: string;
  name: string;
  icon: any;
  tiles: Array<{
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
}

interface DashboardContext {
  customer_name: string;
  current_provider: string;
  annual_consumption: number;
  current_cost: number;
  current_rate: number;
}

interface TileType {
  type: string;
  name: string;
  icon: any;
  color: string;
  category: string;
  hasChart?: boolean;
  hasInteractive?: boolean;
  hasAI?: boolean;
  miniPreview: {
    value: string;
    label?: string;
    role?: string;
  };
  preview: {
    customer: any;
    internal: any;
  };
}

interface ProposalMachineProps {
  activeId?: string | null;
  onDragEnd?: (event: any) => void;
}

const ProposalMachine: React.FC<ProposalMachineProps> = ({ activeId, onDragEnd }) => {
  const [tiles, setTiles] = useState<TileData[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('customer');
  const [draggedTileType, setDraggedTileType] = useState<TileType | null>(null);
  const [draggedTileId, setDraggedTileId] = useState<number | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [selectedTileId, setSelectedTileId] = useState<number | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [toolbarExpanded, setToolbarExpanded] = useState(true);
  const [selectedSession, setSelectedSession] = useState('session-1');
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [aiSuggestions, setAiSuggestions] = useState(true);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([
    { id: 1, name: 'Alex Chen', avatar: '👤', color: 'blue', active: true },
    { id: 2, name: 'Jordan Smith', avatar: '👥', color: 'green', active: false }
  ]);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [tileComments, setTileComments] = useState<Record<number, TileComment[]>>({});
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [theme, setTheme] = useState<'modern' | 'dark' | 'vibrant'>('modern');
  const [sidebarWidth, setSidebarWidth] = useState(320); // Default sidebar width
  const [isDraggingSidebar, setIsDraggingSidebar] = useState(false);

  // Enhanced theme styles
  const themes = {
    modern: {
      primary: 'from-blue-600 to-indigo-600',
      secondary: 'from-purple-600 to-pink-600',
      accent: 'from-cyan-500 to-blue-500',
      background: 'bg-gradient-to-br from-gray-50 via-white to-blue-50',
      card: 'bg-white/90 backdrop-blur-xl',
      border: 'border-gray-200/50'
    },
    dark: {
      primary: 'from-blue-500 to-purple-600',
      secondary: 'from-pink-500 to-orange-500',
      accent: 'from-teal-400 to-blue-500',
      background: 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900',
      card: 'bg-gray-800/90 backdrop-blur-xl',
      border: 'border-gray-700/50'
    },
    vibrant: {
      primary: 'from-pink-500 to-rose-500',
      secondary: 'from-violet-500 to-purple-500',
      accent: 'from-amber-400 to-orange-500',
      background: 'bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50',
      card: 'bg-white/80 backdrop-blur-xl',
      border: 'border-purple-200/50'
    }
  };

  const currentTheme = themes[theme];

  // Templates
  const proposalTemplates: Template[] = [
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

  // Enhanced sessions with more data
  const sessions: Session[] = [
    {
      id: 'session-1',
      name: 'TechCorp Enterprise',
      date: '2 hours ago',
      status: 'completed',
      invoices: ['INV-2024-001', 'INV-2024-002'],
      value: '$2.4M',
      aiScore: 92,
      stage: 'Negotiation',
      probability: 85
    },
    {
      id: 'session-2',
      name: 'GlobalSoft Inc',
      date: 'Yesterday',
      status: 'completed',
      invoices: ['INV-2024-003'],
      value: '$1.8M',
      aiScore: 78,
      stage: 'Proposal',
      probability: 65
    },
    {
      id: 'session-3',
      name: 'DataFlow Systems',
      date: '3 days ago',
      status: 'processing',
      invoices: ['INV-2024-004', 'INV-2024-005'],
      value: '$3.2M',
      aiScore: 95,
      stage: 'Due Diligence',
      probability: 90
    }
  ];

  // Extended tile types with better organization
  const tileTypes: TileType[] = [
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

  // Grid settings
  const gridSize = 20;
  const minTileWidth = 300;
  const minTileHeight = 200;
  const maxTileWidth = 600;
  const maxTileHeight = 500;

  // Get current dragged tile dimensions
  const getCurrentDraggedTile = () => {
    if (draggedTileType) {
      return { width: 360, height: 260 }; // Default size for new tiles
    }
    if (draggedTileId) {
      const tile = tiles.find(t => t.id === draggedTileId);
      if (tile) {
        return { id: draggedTileId, width: tile.width, height: tile.height };
      }
    }
    return null;
  };

  // Sidebar resize handlers
  const handleSidebarResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingSidebar(true);
    
    const startX = e.clientX;
    const startWidth = sidebarWidth;
    
    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const newWidth = Math.max(250, Math.min(600, startWidth + deltaX)); // Min 250px, Max 600px
      setSidebarWidth(newWidth);
    };
    
    const handleMouseUp = () => {
      setIsDraggingSidebar(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // AI Suggestions
  const getAISuggestions = useCallback(() => {
    if (!aiSuggestions) return [];
    
    const suggestions = [
      {
        icon: Lightbulb,
        text: "Add ROI Calculator - CFO values clear financial metrics",
        action: () => {
          const roiTile = tileTypes.find(t => t.type === 'roi-calculator');
          if (roiTile) {
            const newTile: TileData = {
              id: Date.now(),
              type: roiTile.type,
              name: roiTile.name,
              icon: roiTile.icon,
              color: roiTile.color,
              category: roiTile.category,
              preview: roiTile.preview,
              hasChart: roiTile.hasChart,
              hasInteractive: roiTile.hasInteractive,
              hasAI: roiTile.hasAI,
              x: 400,
              y: 100,
              width: 400,
              height: 300
            };
            setTiles([...tiles, newTile]);
          }
        }
      },
      {
        icon: TrendingUp,
        text: "Competitor mentioned 3x in emails - add competitive analysis",
        action: () => {
          const competitiveTile = tileTypes.find(t => t.type === 'competitive-intel');
          if (competitiveTile) {
            const newTile: TileData = {
              id: Date.now(),
              type: competitiveTile.type,
              name: competitiveTile.name,
              icon: competitiveTile.icon,
              color: competitiveTile.color,
              category: competitiveTile.category,
              preview: competitiveTile.preview,
              hasChart: competitiveTile.hasChart,
              hasInteractive: competitiveTile.hasInteractive,
              hasAI: competitiveTile.hasAI,
              x: 100,
              y: 300,
              width: 320,
              height: 250
            };
            setTiles([...tiles, newTile]);
          }
        }
      },
      {
        icon: Shield,
        text: "Security is a key concern - highlight compliance certifications",
        action: () => {
          const securityTile = tileTypes.find(t => t.type === 'security-score');
          if (securityTile) {
            const newTile: TileData = {
              id: Date.now(),
              type: securityTile.type,
              name: securityTile.name,
              icon: securityTile.icon,
              color: securityTile.color,
              category: securityTile.category,
              preview: securityTile.preview,
              hasChart: securityTile.hasChart,
              hasInteractive: securityTile.hasInteractive,
              hasAI: securityTile.hasAI,
              x: 600,
              y: 200,
              width: 320,
              height: 200
            };
            setTiles([...tiles, newTile]);
          }
        }
      }
    ];
    
    return suggestions.slice(0, 3);
  }, [tiles, aiSuggestions, tileTypes]);

  // Apply template
  const applyTemplate = (template: Template) => {
    const newTiles = template.tiles.map((tile, index) => {
      const tileType = tileTypes.find(t => t.type === tile.type);
      if (!tileType) return null;
      
      return {
        id: Date.now() + index,
        type: tileType.type,
        name: tileType.name,
        icon: tileType.icon,
        color: tileType.color,
        category: tileType.category,
        preview: tileType.preview,
        hasChart: tileType.hasChart,
        hasInteractive: tileType.hasInteractive,
        hasAI: tileType.hasAI,
        x: tile.x,
        y: tile.y,
        width: tile.width,
        height: tile.height
      } as TileData;
    }).filter(Boolean) as TileData[];
    
    setTiles(newTiles);
    setSelectedTemplate(template.id);
  };

  // Auto-arrange tiles
  const autoArrangeTiles = () => {
    const sortedTiles = [...tiles].sort((a, b) => {
      const categoryOrder = ['Financial', 'People', 'Strategy', 'Technical', 'Planning', 'Risk', 'Action'];
      return categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    });

    const columns = 3;
    const spacing = gridSize * 2;
    const tileWidth = 360;
    const tileHeight = 260;
    const startX = gridSize;
    const startY = gridSize;

    const arrangedTiles = sortedTiles.map((tile, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      
      return {
        ...tile,
        x: startX + col * (tileWidth + spacing),
        y: startY + row * (tileHeight + spacing),
        width: tileWidth,
        height: tileHeight
      };
    });

    setTiles(arrangedTiles);
  };

  // Presentation mode handlers
  const enterPresentationMode = () => {
    setIsPresentationMode(true);
    setCurrentSlide(0);
  };

  const exitPresentationMode = () => {
    setIsPresentationMode(false);
  };

  const nextSlide = () => {
    if (currentSlide < tiles.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  // Add comment to tile
  const addComment = (tileId: number, comment: string) => {
    setTileComments({
      ...tileComments,
      [tileId]: [...(tileComments[tileId] || []), {
        id: Date.now(),
        text: comment,
        author: 'You',
        timestamp: new Date().toISOString()
      }]
    });
  };

  // NEW: Improved drag and drop handlers for toolbar
  const handleDragStart = (e: React.DragEvent, tileType: TileType) => {
    setDraggedTileType(tileType);
    setDraggedTileId(null);
    e.dataTransfer.effectAllowed = 'copy';
    // Set a custom drag image if needed
    const dragImage = document.createElement('div');
    dragImage.style.width = '360px';
    dragImage.style.height = '260px';
    dragImage.style.backgroundColor = 'rgba(99, 102, 241, 0.2)';
    dragImage.style.border = '2px solid rgba(99, 102, 241, 0.4)';
    dragImage.style.borderRadius = '12px';
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 180, 130);
    setTimeout(() => document.body.removeChild(dragImage), 0);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent | any) => {
    e.preventDefault?.();
    setIsDraggingOver(false);
    
    // React DnD provides adjusted positions and tile data via custom event from DashboardCanvas
    if (e.adjustedX !== undefined && e.adjustedY !== undefined && e.draggedTile) {
      const { adjustedX, adjustedY, draggedTile, isNewTile } = e;
      
      if (isNewTile) {
        // Create a new tile from toolbar drop
        const tileInfo = tileTypes.find(t => t.type === draggedTile.type);
        if (tileInfo) {
          const newTile: TileData = {
            id: Date.now(),
            type: draggedTile.type,
            name: tileInfo.name,
            icon: tileInfo.icon,
            color: tileInfo.color,
            category: tileInfo.category,
            hasChart: tileInfo.hasChart,
            hasInteractive: tileInfo.hasInteractive,
            hasAI: tileInfo.hasAI,
            x: adjustedX,
            y: adjustedY,
            width: draggedTile.width || minTileWidth,
            height: draggedTile.height || minTileHeight,
            preview: tileInfo.preview,
            miniPreview: tileInfo.miniPreview
          };
          setTiles([...tiles, newTile]);
          setSelectedTileId(newTile.id);
        }
      } else {
        // For existing tiles, position update is already handled by onMoveTile
        // This is just for cleanup
        setDraggedTileId(null);
      }
    }
    
    setDraggedTileType(null);
    setDraggedTileId(null);
  };

  const removeTile = (tileId: number) => {
    setTiles(tiles.filter(t => t.id !== tileId));
    setSelectedTileId(null);
  };

  const duplicateTile = (tileId: number) => {
    const tileToDuplicate = tiles.find(t => t.id === tileId);
    if (tileToDuplicate) {
      const newTile = {
        ...tileToDuplicate,
        id: Date.now(),
        x: tileToDuplicate.x + 40,
        y: tileToDuplicate.y + 40
      };
      setTiles([...tiles, newTile]);
    }
  };

  const handleResize = (tileId: number, newWidth: number, newHeight: number) => {
    setTiles(tiles.map(tile => 
      tile.id === tileId 
        ? { 
            ...tile, 
            width: Math.min(maxTileWidth, Math.max(minTileWidth, newWidth)), 
            height: Math.min(maxTileHeight, Math.max(minTileHeight, newHeight)) 
          }
        : tile
    ));
  };

  // NEW: Real-time move handler with snapping and boundaries
  const handleMove = useCallback((tileId: number, x: number, y: number) => {
    // Get canvas dimensions
    const dashboardEl = document.querySelector('[data-droppable-id="dashboard-canvas"]');
    if (!dashboardEl) return;
    
    const rect = dashboardEl.getBoundingClientRect();
    const tile = tiles.find(t => t.id === tileId);
    if (!tile) return;
    
    // Apply boundary constraints
    const padding = 10;
    const boundedX = Math.max(padding, Math.min(x, rect.width - tile.width - padding));
    const boundedY = Math.max(padding, Math.min(y, rect.height - tile.height - padding));
    
    // Update position immediately for smooth movement
    setTiles(prevTiles => prevTiles.map(t =>
      t.id === tileId
        ? { ...t, x: boundedX, y: boundedY }
        : t
    ));
    
    // Set the dragged tile ID for the magnetic grid
    setDraggedTileId(tileId);
    setIsDraggingOver(true);
  }, [tiles]);

  // Handle @dnd-kit drag end event
  useEffect(() => {
    if (onDragEnd) {
      // Register a custom handler with App.jsx
      const handleDragEndEvent = (event: DragEndEvent) => {
        const { active, over } = event;
        
        if (!over || over.id !== 'dashboard-canvas') return;
        
        const dragData = active.data.current;
        if (!dragData) return;
        
        // Get the dashboard canvas bounds
        const dashboardEl = document.querySelector('[data-droppable-id="dashboard-canvas"]') as HTMLElement;
        if (!dashboardEl) return;
        
        const rect = dashboardEl.getBoundingClientRect();
        
        // Calculate drop position based on the event
        const activatorEvent = event.activatorEvent as MouseEvent;
        if (!activatorEvent) return;
        
        // Get the current pointer position
        const currentX = activatorEvent.clientX + event.delta.x;
        const currentY = activatorEvent.clientY + event.delta.y;
        
        // Calculate relative position within the canvas
        const relativeX = currentX - rect.left;
        const relativeY = currentY - rect.top;
        
        if (dragData.isNewTile) {
          // Create a new tile from toolbar
          const tileInfo = tileTypes.find(t => t.type === dragData.type);
          if (tileInfo) {
            const tileWidth = dragData.width || minTileWidth;
            const tileHeight = dragData.height || minTileHeight;
            
            // Center the tile on the drop position and apply grid snapping
            const centerX = relativeX - tileWidth / 2;
            const centerY = relativeY - tileHeight / 2;
            
            // Apply bounds and grid snapping
            const snappedX = Math.round(Math.max(10, Math.min(centerX, rect.width - tileWidth - 10)) / gridSize) * gridSize;
            const snappedY = Math.round(Math.max(10, Math.min(centerY, rect.height - tileHeight - 10)) / gridSize) * gridSize;
            
            const newTile: TileData = {
              id: Date.now(),
              type: dragData.type,
              name: tileInfo.name,
              icon: tileInfo.icon,
              color: tileInfo.color,
              category: tileInfo.category,
              hasChart: tileInfo.hasChart,
              hasInteractive: tileInfo.hasInteractive,
              hasAI: tileInfo.hasAI,
              x: snappedX,
              y: snappedY,
              width: tileWidth,
              height: tileHeight,
              preview: tileInfo.preview,
              miniPreview: tileInfo.miniPreview
            };
            setTiles(prevTiles => [...prevTiles, newTile]);
            setSelectedTileId(newTile.id);
          }
        } else if (dragData.id) {
          // Move existing tile
          const tile = tiles.find(t => t.id === dragData.id);
          if (tile) {
            // Apply bounds and grid snapping
            const snappedX = Math.round(Math.max(10, Math.min(tile.x + event.delta.x, rect.width - tile.width - 10)) / gridSize) * gridSize;
            const snappedY = Math.round(Math.max(10, Math.min(tile.y + event.delta.y, rect.height - tile.height - 10)) / gridSize) * gridSize;
            
            handleMove(dragData.id, snappedX, snappedY);
          }
        }
      };
      
      // Register the handler so App.jsx can use it
      (window as any).__proposalMachineDragEndHandler = handleDragEndEvent;
      
      // Cleanup
      return () => {
        delete (window as any).__proposalMachineDragEndHandler;
      };
    }
  }, [onDragEnd, tileTypes, handleMove]);

  // Presentation Mode Component
  if (isPresentationMode) {
    const currentTile = tiles[currentSlide];
    if (!currentTile) {
      exitPresentationMode();
      return null;
    }

    const Icon = currentTile.icon;
    const preview = viewMode === 'customer' ? currentTile.preview.customer : currentTile.preview.internal;

    return (
      <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
        <div className="absolute top-4 right-4 flex items-center space-x-4">
          <span className="text-white text-sm">
            {currentSlide + 1} / {tiles.length}
          </span>
          <button
            onClick={exitPresentationMode}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="max-w-4xl w-full mx-auto p-8">
          <div className={`${currentTheme.card} rounded-2xl shadow-2xl p-12 transform transition-all duration-500`}>
            <div className="flex items-center space-x-4 mb-8">
              <div className={`p-4 rounded-xl bg-gradient-to-br from-${currentTile.color}-500 to-${currentTile.color}-600`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">{currentTile.name}</h2>
                <p className="text-lg text-gray-600 mt-1">{preview.title}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="text-5xl font-bold text-gray-900">{preview.value}</div>
              {preview.trend && (
                <div className="text-2xl text-green-600 font-medium">{preview.trend}</div>
              )}
              {preview.detail && (
                <p className="text-xl text-gray-700">{preview.detail}</p>
              )}
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
          <button
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="text-white hover:bg-white/20 p-3 rounded-lg transition-colors disabled:opacity-50"
          >
            <ChevronUp className="w-6 h-6 rotate-[-90deg]" />
          </button>
          <button
            onClick={nextSlide}
            disabled={currentSlide === tiles.length - 1}
            className="text-white hover:bg-white/20 p-3 rounded-lg transition-colors disabled:opacity-50"
          >
            <ChevronUp className="w-6 h-6 rotate-90" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-screen flex flex-col ${currentTheme.background} relative`}>
      {/* Full-width Top Bar */}
      <div className="absolute top-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-b border-gray-200/50 shadow-sm z-50">
        <div className="flex items-center justify-between px-6 py-4 max-w-none">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${currentTheme.primary} rounded-xl flex items-center justify-center shadow-lg`}>
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">TechCorp Enterprise Proposal</h2>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">Auto-saving</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">{tiles.length} tiles</span>
              </div>
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-purple-500" />
                <span className="text-sm text-gray-600">AI confidence: 92%</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">Due: Next Tuesday</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* Theme Selector */}
            <div className="relative group">
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Palette className="w-5 h-5 text-gray-600" />
              </button>
              <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 p-2 hidden group-hover:block z-50">
                {(Object.keys(themes) as Array<keyof typeof themes>).map((themeName) => (
                  <button
                    key={themeName}
                    onClick={() => setTheme(themeName)}
                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm capitalize ${
                      theme === themeName ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'
                    }`}
                  >
                    {themeName}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setAnimationsEnabled(!animationsEnabled)}
              className={`p-2 rounded-lg transition-colors ${
                animationsEnabled ? 'bg-gray-200 text-gray-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
              title="Toggle animations"
            >
              {animationsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            <button
              onClick={autoArrangeTiles}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Auto-arrange tiles"
            >
              <Wand2 className="w-5 h-5 text-gray-600" />
            </button>

            <button
              onClick={() => setShowGrid(!showGrid)}
              className={`p-2 rounded-lg transition-colors ${
                showGrid ? 'bg-gray-200 text-gray-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
              title="Toggle grid"
            >
              <Grid3x3 className="w-5 h-5" />
            </button>

            <div className="flex items-center bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode('customer')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  viewMode === 'customer' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Customer</span>
              </button>
              <button
                onClick={() => setViewMode('internal')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  viewMode === 'internal' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Internal</span>
              </button>
            </div>

            <button
              onClick={enterPresentationMode}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <Play className="w-4 h-4" />
              <span>Present</span>
            </button>

            <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105">
              <Send className="w-4 h-4" />
              <span>Generate PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex pt-[73px]">
        {/* Left Sidebar */}
        <div
          className="bg-white/95 backdrop-blur-xl border-r border-gray-200/50 flex flex-col shadow-xl relative"
          style={{ width: `${sidebarWidth}px` }}
        >
          {/* Resize Handle */}
          <div
            className={`absolute top-0 right-0 w-1 h-full cursor-ew-resize group ${
              isDraggingSidebar ? 'bg-blue-500' : 'hover:bg-blue-400'
            } transition-colors`}
            onMouseDown={handleSidebarResizeStart}
          >
            <div className="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-1/2">
              <div className={`h-12 w-1 rounded-full ${
                isDraggingSidebar ? 'bg-blue-600' : 'bg-gray-400 group-hover:bg-blue-500'
              } transition-colors`} />
            </div>
          </div>
          {/* Logo/Header */}
          <div className="p-5 border-b border-gray-200/50">
            <span className="font-bold text-gray-900 text-lg">Proposal Machine</span>
            <span className="text-xs text-gray-500 block">AI-Powered Sales Intelligence</span>
          </div>

          {/* Search */}
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sessions, invoices..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* AI Suggestions Panel */}
          {aiSuggestions && (
            <div className="mx-4 mb-4">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-5 h-5 text-purple-600" />
                    <h3 className="text-sm font-semibold text-purple-900">AI Suggestions</h3>
                  </div>
                  <button
                    onClick={() => setAiSuggestions(false)}
                    className="text-purple-600 hover:bg-purple-100 p-1 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {getAISuggestions().map((suggestion, i) => (
                    <div
                      key={i}
                      className="flex items-start space-x-2 p-2 hover:bg-purple-100/50 rounded-lg cursor-pointer transition-colors"
                      onClick={suggestion.action}
                    >
                      <suggestion.icon className="w-4 h-4 text-purple-600 mt-0.5" />
                      <p className="text-xs text-purple-800 flex-1">{suggestion.text}</p>
                      <ArrowRight className="w-3 h-3 text-purple-500" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sessions */}
          <div className="flex-1 overflow-y-auto px-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Sessions</h3>
              <button className="text-blue-600 hover:bg-blue-50 p-1 rounded-lg">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-2">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setSelectedSession(session.id)}
                  className={`p-4 rounded-xl cursor-pointer transition-all ${
                    selectedSession === session.id
                      ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-md'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{session.name}</h4>
                        {session.status === 'completed' ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
                        )}
                      </div>
                      <div className="flex items-center space-x-3 mt-2">
                        <span className="text-xs text-gray-500">{session.date}</span>
                        <span className="text-xs font-semibold text-gray-700">{session.value}</span>
                        <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
                          {session.stage}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1">
                            <Bot className="w-3 h-3 text-purple-500" />
                            <span className="text-xs font-medium text-purple-600">{session.aiScore}%</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <TrendingUp className="w-3 h-3 text-green-500" />
                            <span className="text-xs font-medium text-green-600">{session.probability}%</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FileText className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{session.invoices.length}</span>
                        </div>
                      </div>
                      {selectedSession === session.id && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <div className="flex space-x-2">
                            <button className="flex-1 text-xs bg-blue-600 text-white py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
                              View Details
                            </button>
                            <button className="flex-1 text-xs bg-gray-100 text-gray-700 py-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                              Edit
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Templates Section */}
            <div className="mt-6 mb-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Templates</h3>
              <div className="space-y-2">
                {proposalTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <template.icon className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{template.name}</p>
                      <p className="text-xs text-gray-500">{template.tiles.length} pre-configured tiles</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Collaborators */}
          <div className="p-4 border-t border-gray-200/50">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Collaborators</h3>
              <button className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <div className="flex -space-x-2">
              {collaborators.map((collaborator) => (
                <div
                  key={collaborator.id}
                  className={`w-8 h-8 rounded-full bg-${collaborator.color}-100 border-2 border-white flex items-center justify-center text-sm font-medium relative`}
                  title={collaborator.name}
                >
                  {collaborator.avatar}
                  {collaborator.active && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
              ))}
              <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs font-medium text-gray-600">
                +2
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Dashboard Canvas */}
          <DashboardCanvas
            tiles={tiles}
            isDraggingOver={isDraggingOver}
            showGrid={showGrid}
            gridSize={gridSize}
            selectedTileId={selectedTileId}
            viewMode={viewMode}
            tileComments={tileComments}
            currentTheme={currentTheme}
            animationsEnabled={animationsEnabled}
            collaborators={collaborators}
            draggedTile={getCurrentDraggedTile()}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onSelectTile={setSelectedTileId}
            onRemoveTile={removeTile}
            onDuplicateTile={duplicateTile}
            onResizeTile={handleResize}
            onMoveTile={handleMove}
            onAddComment={addComment}
            onApplyTemplate={applyTemplate}
          />
        </div>

        {/* Bottom Toolbar */}
        <TileToolbar
          tileTypes={tileTypes}
          expanded={toolbarExpanded}
          onToggleExpanded={() => setToolbarExpanded(!toolbarExpanded)}
          onDragStart={handleDragStart}
          sidebarWidth={sidebarWidth}
        />
      </div>
    </div>
  );
};

export default ProposalMachine;