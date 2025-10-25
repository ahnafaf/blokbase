import { useCallback } from 'react';
import { TileData } from '../components/tiles/types';
import { MAX_TILE_WIDTH, MAX_TILE_HEIGHT, MIN_TILE_WIDTH, MIN_TILE_HEIGHT, GRID_SIZE, CANVAS_PADDING } from '../constants/grid.constants';

interface UseTileManipulationParams {
  tiles: TileData[];
  setTiles: React.Dispatch<React.SetStateAction<TileData[]>>;
  setSelectedTileId: React.Dispatch<React.SetStateAction<number | null>>;
}

export const useTileManipulation = ({ tiles, setTiles, setSelectedTileId }: UseTileManipulationParams) => {
  const removeTile = useCallback((tileId: number) => {
    setTiles(prevTiles => prevTiles.filter(t => t.id !== tileId));
    setSelectedTileId(null);
  }, [setTiles, setSelectedTileId]);

  const duplicateTile = useCallback((tileId: number) => {
    setTiles(prevTiles => {
      const tileToDuplicate = prevTiles.find(t => t.id === tileId);
      if (tileToDuplicate) {
        const newTile = {
          ...tileToDuplicate,
          id: Date.now(),
          x: tileToDuplicate.x + 40,
          y: tileToDuplicate.y + 40
        };
        return [...prevTiles, newTile];
      }
      return prevTiles;
    });
  }, [setTiles]);

  const handleResize = useCallback((tileId: number, newWidth: number, newHeight: number) => {
    setTiles(prevTiles => prevTiles.map(tile =>
      tile.id === tileId
        ? {
            ...tile,
            width: Math.min(MAX_TILE_WIDTH, Math.max(MIN_TILE_WIDTH, newWidth)),
            height: Math.min(MAX_TILE_HEIGHT, Math.max(MIN_TILE_HEIGHT, newHeight))
          }
        : tile
    ));
  }, [setTiles]);

  const handleMove = useCallback((tileId: number, x: number, y: number) => {
    // Get canvas dimensions
    const dashboardEl = document.querySelector('[data-droppable-id="dashboard-canvas"]');
    if (!dashboardEl) return;
    
    const rect = dashboardEl.getBoundingClientRect();
    
    // Update position immediately for smooth movement
    setTiles(prevTiles => {
      const tile = prevTiles.find(t => t.id === tileId);
      if (!tile) return prevTiles;
      
      // Apply boundary constraints
      const boundedX = Math.max(CANVAS_PADDING, Math.min(x, rect.width - tile.width - CANVAS_PADDING));
      const boundedY = Math.max(CANVAS_PADDING, Math.min(y, rect.height - tile.height - CANVAS_PADDING));
      
      return prevTiles.map(t =>
        t.id === tileId
          ? { ...t, x: boundedX, y: boundedY }
          : t
      );
    });
  }, [setTiles]); // Removed tiles dependency

  const autoArrangeTiles = useCallback(() => {
    const sortedTiles = [...tiles].sort((a, b) => {
      const categoryOrder = ['Financial', 'People', 'Strategy', 'Technical', 'Planning', 'Risk', 'Action'];
      return categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    });

    const columns = 3;
    const spacing = GRID_SIZE * 2;
    const tileWidth = 360;
    const tileHeight = 260;
    const startX = GRID_SIZE;
    const startY = GRID_SIZE;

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
  }, [tiles, setTiles]);

  const addTile = useCallback((tile: TileData) => {
    setTiles(prevTiles => [...prevTiles, tile]);
    setSelectedTileId(tile.id);
  }, [setTiles, setSelectedTileId]);

  return {
    removeTile,
    duplicateTile,
    handleResize,
    handleMove,
    autoArrangeTiles,
    addTile
  };
};