import { useState, useCallback } from 'react';
import { TileData } from '../components/tiles/types';
import { TileType } from '../types/proposal.types';
import { getTileTypeByType } from '../data/tile-types';
import { MIN_TILE_WIDTH, MIN_TILE_HEIGHT, GRID_SIZE, CANVAS_PADDING } from '../constants/grid.constants';

interface UseDragAndDropParams {
  tiles: TileData[];
  setTiles: React.Dispatch<React.SetStateAction<TileData[]>>;
  setSelectedTileId: React.Dispatch<React.SetStateAction<number | null>>;
}

export const useDragAndDrop = ({ tiles, setTiles, setSelectedTileId }: UseDragAndDropParams) => {
  const [draggedTileType, setDraggedTileType] = useState<TileType | null>(null);
  const [draggedTileId, setDraggedTileId] = useState<number | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragStart = useCallback((e: React.DragEvent, tileType: TileType) => {
    setDraggedTileType(tileType);
    setDraggedTileId(null);
    e.dataTransfer.effectAllowed = 'copy';
    
    // Set a custom drag image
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
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDraggingOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent | any) => {
    e.preventDefault?.();
    setIsDraggingOver(false);
    
    // React DnD provides adjusted positions and tile data via custom event from DashboardCanvas
    if (e.adjustedX !== undefined && e.adjustedY !== undefined && e.draggedTile) {
      const { adjustedX, adjustedY, draggedTile, isNewTile } = e;
      
      if (isNewTile) {
        // Create a new tile from toolbar drop
        const tileInfo = getTileTypeByType(draggedTile.type);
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
            width: draggedTile.width || MIN_TILE_WIDTH,
            height: draggedTile.height || MIN_TILE_HEIGHT,
            preview: tileInfo.preview,
            miniPreview: tileInfo.miniPreview
          };
          setTiles(prevTiles => [...prevTiles, newTile]);
          setSelectedTileId(newTile.id);
        }
      } else {
        // For existing tiles, position update is already handled by onMoveTile
        setDraggedTileId(null);
      }
    }
    
    setDraggedTileType(null);
    setDraggedTileId(null);
  }, [setTiles, setSelectedTileId]); // Removed tiles dependency

  const getCurrentDraggedTile = useCallback(() => {
    if (draggedTileType) {
      return { width: 360, height: 260 }; // Default size for new tiles
    }
    if (draggedTileId) {
      // This is called during render, so we can't use setState
      // We'll need to pass the tile data differently
      return { id: draggedTileId, width: 360, height: 260 }; // Use default size for now
    }
    return null;
  }, [draggedTileType, draggedTileId]); // Removed tiles dependency

  return {
    draggedTileType,
    draggedTileId,
    isDraggingOver,
    setDraggedTileId,
    setIsDraggingOver,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    getCurrentDraggedTile
  };
};