import { useCallback } from 'react';
import { Lightbulb, TrendingUp, Shield } from 'lucide-react';
import { TileData } from '../components/tiles/types';
import { TileType, AISuggestion } from '../types/proposal.types';
import { getTileTypeByType } from '../data/tile-types';

interface UseAISuggestionsParams {
  tiles: TileData[];
  aiSuggestions: boolean;
  onAddTile: (tile: TileData) => void;
}

export const useAISuggestions = ({ tiles, aiSuggestions, onAddTile }: UseAISuggestionsParams) => {
  const createTileFromType = useCallback((tileType: TileType, x: number, y: number, width: number, height: number): TileData => {
    return {
      id: Date.now(),
      type: tileType.type,
      name: tileType.name,
      icon: tileType.icon,
      color: tileType.color,
      category: tileType.category,
      preview: tileType.preview,
      hasChart: tileType.hasChart,
      hasInteractive: tileType.hasInteractive,
      hasAI: tileType.hasAI,
      x,
      y,
      width,
      height
    };
  }, []);

  const getAISuggestions = useCallback((): AISuggestion[] => {
    if (!aiSuggestions) return [];
    
    const suggestions: AISuggestion[] = [
      {
        icon: Lightbulb,
        text: "Add ROI Calculator - CFO values clear financial metrics",
        action: () => {
          const roiTile = getTileTypeByType('roi-calculator');
          if (roiTile) {
            const newTile = createTileFromType(roiTile, 400, 100, 400, 300);
            onAddTile(newTile);
          }
        }
      },
      {
        icon: TrendingUp,
        text: "Competitor mentioned 3x in emails - add competitive analysis",
        action: () => {
          const competitiveTile = getTileTypeByType('competitive-intel');
          if (competitiveTile) {
            const newTile = createTileFromType(competitiveTile, 100, 300, 320, 250);
            onAddTile(newTile);
          }
        }
      },
      {
        icon: Shield,
        text: "Security is a key concern - highlight compliance certifications",
        action: () => {
          const securityTile = getTileTypeByType('security-score');
          if (securityTile) {
            const newTile = createTileFromType(securityTile, 600, 200, 320, 200);
            onAddTile(newTile);
          }
        }
      }
    ];
    
    return suggestions.slice(0, 3);
  }, [tiles, aiSuggestions, onAddTile, createTileFromType]);

  return {
    getAISuggestions
  };
};