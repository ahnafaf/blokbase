// Proposal Machine specific types

export interface Collaborator {
  id: number;
  name: string;
  avatar: string;
  color: string;
  active: boolean;
}

export interface Session {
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

export interface Template {
  id: string;
  name: string;
  icon: any; // TODO: Replace with proper icon type
  tiles: Array<{
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
}

export interface DashboardContext {
  customer_name: string;
  current_provider: string;
  annual_consumption: number;
  current_cost: number;
  current_rate: number;
}

export interface TileType {
  type: string;
  name: string;
  icon: any; // TODO: Replace with proper icon type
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

export interface ProposalMachineProps {
  activeId?: string | null;
  onDragEnd?: (event: any) => void;
}

// AI Suggestion type
export interface AISuggestion {
  icon: any; // TODO: Replace with proper icon type
  text: string;
  action: () => void;
}

// Theme types
export type ThemeName = 'modern' | 'dark' | 'vibrant';

export interface ThemeStyles {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  card: string;
  border: string;
}