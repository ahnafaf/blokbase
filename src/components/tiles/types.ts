import { LucideIcon } from 'lucide-react';

export interface TilePreview {
  title: string;
  value: string;
  trend?: string;
  detail?: string;
  extra?: string;
  chart?: string;
  interactive?: string;
  ai?: boolean;
}

export interface TileData {
  id: number;
  type: string;
  name: string;
  icon: LucideIcon;
  color: string;
  category: string;
  hasChart?: boolean;
  hasInteractive?: boolean;
  hasAI?: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  preview: {
    customer: TilePreview;
    internal: TilePreview;
  };
  miniPreview?: {
    value: string;
    trend?: string;
    label?: string;
    role?: string;
  };
}

export type ViewMode = 'customer' | 'internal';

export interface TileComment {
  id: number;
  text: string;
  author: string;
  timestamp: string;
}

export interface TileProps {
  tile: TileData;
  viewMode: ViewMode;
  isSelected: boolean;
  comments: TileComment[];
  onSelect: () => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onResize: (width: number, height: number) => void;
  onMove: (x: number, y: number) => void;
  onAddComment: (comment: string) => void;
  showGrid: boolean;
  animationsEnabled: boolean;
  currentTheme: {
    card: string;
    border: string;
  };
  collaborators?: Array<{
    id: number;
    name: string;
    avatar: string;
    color: string;
    active: boolean;
  }>;
}

export interface ChartData {
  [key: string]: any;
}

export type ChartType = 'revenue' | 'adoption' | 'pie' | 'performance' | 'stakeholder' | 
  'competitive' | 'security' | 'kpi' | 'comparison';