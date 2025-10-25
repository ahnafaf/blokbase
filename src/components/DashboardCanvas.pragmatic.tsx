import React, { useRef, useEffect, useState, useCallback } from 'react';
import { dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { monitorForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import { TileData as Tile, TileComment } from './tiles/types';
import { BaseTile } from './tiles/BaseTile.pragmatic';
import { getTileContent } from './tiles/tile-content';

// Define MagneticPoint type
export interface MagneticPoint {
  x: number;
  y: number;
  type?: 'grid' | 'edge' | 'center';
}

// Extend Tile type to use string IDs for compatibility
interface DashboardTile extends Omit<Tile, 'id'> {
  id: string;
}

interface DashboardCanvasProps {
  tiles: DashboardTile[];
  viewMode: 'internal' | 'customer';
  selectedTileId: string | null;
  comments: Record<string, TileComment[]>;
  showGrid: boolean;
  animationsEnabled: boolean;
  currentTheme: any;
  collaborators?: any[];
  onTileSelect: (id: string) => void;
  onTileRemove: (id: string) => void;
  onTileDuplicate: (id: string) => void;
  onTileResize: (id: string, width: number, height: number) => void;
  onTileMove: (id: string, x: number, y: number) => void;
  onAddComment: (tileId: string, comment: string) => void;
  magneticPoints: MagneticPoint[];
}

// Constants for performance
const MAGNETIC_THRESHOLD = 30; // Distance at which tiles attract
const MAGNETIC_STRENGTH = 15; // How strongly tiles snap together
const EDGE_PADDING = 10; // Minimum distance from canvas edges

// Helper to check tile overlap
function checkTileOverlap(tile1: { x: number; y: number; width: number; height: number },
                         tile2: { x: number; y: number; width: number; height: number }): boolean {
  return !(
    tile1.x >= tile2.x + tile2.width ||
    tile1.x + tile1.width <= tile2.x ||
    tile1.y >= tile2.y + tile2.height ||
    tile1.y + tile1.height <= tile2.y
  );
}

// Helper to find free position
function findFreePosition(
  tiles: DashboardTile[],
  width: number,
  height: number,
  excludeId?: string
): { x: number; y: number } {
  const otherTiles = tiles.filter(t => t.id !== excludeId);
  
  // Try to place tile near existing tiles for better grouping
  if (otherTiles.length > 0) {
    // Find rightmost and bottommost tiles
    let maxRight = 0;
    let maxBottom = 0;
    
    otherTiles.forEach(tile => {
      maxRight = Math.max(maxRight, tile.x + tile.width);
      maxBottom = Math.max(maxBottom, tile.y + tile.height);
    });
    
    // Try placing to the right first
    const rightPosition = { x: maxRight + 20, y: 100 };
    if (rightPosition.x + width < 1200) {
      const hasOverlap = otherTiles.some(tile => checkTileOverlap({ ...rightPosition, width, height }, tile));
      if (!hasOverlap) return rightPosition;
    }
    
    // Try placing below
    const belowPosition = { x: 50, y: maxBottom + 20 };
    const hasOverlap = otherTiles.some(tile => checkTileOverlap({ ...belowPosition, width, height }, tile));
    if (!hasOverlap) return belowPosition;
  }
  
  // Default position if no tiles or can't find space
  return { x: 50, y: 100 };
}


export const DashboardCanvas: React.FC<DashboardCanvasProps> = ({
  tiles,
  viewMode,
  selectedTileId,
  comments,
  showGrid,
  animationsEnabled,
  currentTheme,
  collaborators,
  onTileSelect,
  onTileRemove,
  onTileDuplicate,
  onTileResize,
  onTileMove,
  onAddComment,
  magneticPoints
}) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [dropPreview, setDropPreview] = useState<{ x: number; y: number } | null>(null);
  const [draggedTileId, setDraggedTileId] = useState<string | null>(null);

  // Track canvas scroll position
  const [canvasScroll, setCanvasScroll] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleScroll = () => {
      if (canvasRef.current) {
        setCanvasScroll({
          x: canvasRef.current.scrollLeft,
          y: canvasRef.current.scrollTop
        });
      }
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('scroll', handleScroll);
      return () => canvas.removeEventListener('scroll', handleScroll);
    }
  }, []);

  // Apply magnetic attraction to nearby tiles
  const applyMagneticAttraction = useCallback((
    x: number,
    y: number,
    width: number,
    height: number,
    excludeId?: string
  ) => {
    let resultX = x;
    let resultY = y;
    let magnetized = false;
    
    // Check against other tiles for magnetic attraction
    tiles.forEach(tile => {
      if (tile.id === excludeId) return;
      
      // Calculate distances to different edges
      const distances = {
        // Right edge of dragged tile to left edge of target
        rightToLeft: Math.abs((x + width) - tile.x),
        // Left edge of dragged tile to right edge of target
        leftToRight: Math.abs(x - (tile.x + tile.width)),
        // Bottom edge of dragged tile to top edge of target
        bottomToTop: Math.abs((y + height) - tile.y),
        // Top edge of dragged tile to bottom edge of target
        topToBottom: Math.abs(y - (tile.y + tile.height)),
      };
      
      // Check for horizontal alignment
      const verticalOverlap = !(y >= tile.y + tile.height || y + height <= tile.y);
      
      if (verticalOverlap) {
        if (distances.rightToLeft < MAGNETIC_THRESHOLD) {
          resultX = tile.x - width - 5; // 5px gap
          magnetized = true;
        } else if (distances.leftToRight < MAGNETIC_THRESHOLD) {
          resultX = tile.x + tile.width + 5; // 5px gap
          magnetized = true;
        }
      }
      
      // Check for vertical alignment
      const horizontalOverlap = !(x >= tile.x + tile.width || x + width <= tile.x);
      
      if (horizontalOverlap) {
        if (distances.bottomToTop < MAGNETIC_THRESHOLD) {
          resultY = tile.y - height - 5; // 5px gap
          magnetized = true;
        } else if (distances.topToBottom < MAGNETIC_THRESHOLD) {
          resultY = tile.y + tile.height + 5; // 5px gap
          magnetized = true;
        }
      }
      
      // Check for corner alignment (snap to same X or Y)
      if (!magnetized) {
        // Align left edges
        if (Math.abs(x - tile.x) < MAGNETIC_STRENGTH) {
          resultX = tile.x;
        }
        // Align right edges
        else if (Math.abs((x + width) - (tile.x + tile.width)) < MAGNETIC_STRENGTH) {
          resultX = tile.x + tile.width - width;
        }
        
        // Align top edges
        if (Math.abs(y - tile.y) < MAGNETIC_STRENGTH) {
          resultY = tile.y;
        }
        // Align bottom edges
        else if (Math.abs((y + height) - (tile.y + tile.height)) < MAGNETIC_STRENGTH) {
          resultY = tile.y + tile.height - height;
        }
      }
    });
    
    // Keep tiles within canvas bounds
    resultX = Math.max(EDGE_PADDING, Math.min(resultX, 2000 - width - EDGE_PADDING));
    resultY = Math.max(EDGE_PADDING, Math.min(resultY, 2000 - height - EDGE_PADDING));
    
    return { x: resultX, y: resultY };
  }, [tiles]);

  // Set up drop target
  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;

    const cleanup = combine(
      dropTargetForElements({
        element,
        getData: () => ({ type: 'canvas' }),
        canDrop: ({ source }) => {
          // Only accept tiles
          return source.data.tileId !== undefined;
        },
        onDragEnter: ({ source }) => {
          setIsDraggingOver(true);
          if (source.data.tileId) {
            setDraggedTileId(source.data.tileId as string);
          }
        },
        onDragLeave: () => {
          setIsDraggingOver(false);
          setDropPreview(null);
        },
        onDrop: () => {
          setIsDraggingOver(false);
          setDropPreview(null);
          setDraggedTileId(null);
        }
      })
    );

    return cleanup;
  }, [canvasScroll]);

  // Single source of truth for position calculation
  const calculateCanvasPosition = useCallback((location: any, source: any) => {
    if (!canvasRef.current) return null;

    const offsetX = (source.data.offsetX as number) || 0;
    const offsetY = (source.data.offsetY as number) || 0;

    const canvasRect = canvasRef.current.getBoundingClientRect();

    // Mouse position relative to the viewport
    const mouseX = location.current.input.clientX;
    const mouseY = location.current.input.clientY;

    // Calculate mouse position relative to the canvas's visible area
    const mouseRelativeToCanvasX = mouseX - canvasRect.left;
    const mouseRelativeToCanvasY = mouseY - canvasRect.top;

    // Adjust for the canvas's internal scroll position
    const scrolledX = mouseRelativeToCanvasX + canvasRef.current.scrollLeft;
    const scrolledY = mouseRelativeToCanvasY + canvasRef.current.scrollTop;

    // Final position is the scrolled mouse position minus the initial offset
    const finalX = scrolledX - offsetX;
    const finalY = scrolledY - offsetY;

    console.log('[calculateCanvasPosition]', {
        mouse: { x: mouseX, y: mouseY },
        canvasRect: { left: canvasRect.left, top: canvasRect.top },
        mouseRelative: { x: mouseRelativeToCanvasX, y: mouseRelativeToCanvasY },
        scroll: { x: canvasRef.current.scrollLeft, y: canvasRef.current.scrollTop },
        final: { x: finalX, y: finalY },
        offset: { x: offsetX, y: offsetY },
    });

    return { x: finalX, y: finalY };
}, []);

  // Memoize the event handlers to stabilize the useEffect below
  const handleDrag = useCallback(({ source, location }: { source: any, location: any }) => {
      const tileId = source.data.tileId as string | undefined;
      const tileData = source.data.tileData as DashboardTile | undefined;
      if (!tileId || !tileData || !canvasRef.current) return;

      const position = calculateCanvasPosition(location, source);
      if (position) {
          let finalPosition = applyMagneticAttraction(position.x, position.y, tileData.width, tileData.height, tileId);
          
          const testTile = { x: finalPosition.x, y: finalPosition.y, width: tileData.width, height: tileData.height };
          const otherTiles = tiles.filter(t => t.id !== tileId);
          const hasOverlap = otherTiles.some(tile => checkTileOverlap(testTile, tile));

          if (hasOverlap) {
              finalPosition = findFreePosition(otherTiles, tileData.width, tileData.height);
          }

          setDropPreview(finalPosition);
      }
  }, [calculateCanvasPosition, applyMagneticAttraction, tiles]);

  const handleDrop = useCallback(({ source, location }: { source: any, location: any }) => {
      const tileId = source.data.tileId as string | undefined;
      const tileData = source.data.tileData as DashboardTile | undefined;
      if (!tileId || !tileData || !canvasRef.current) return;
      
      const position = calculateCanvasPosition(location, source);

      if (position) {
          let finalPosition = applyMagneticAttraction(position.x, position.y, tileData.width, tileData.height, tileId);

          const testTile = { x: finalPosition.x, y: finalPosition.y, width: tileData.width, height: tileData.height };
          const otherTiles = tiles.filter(t => t.id !== tileId);
          const hasOverlap = otherTiles.some(tile => checkTileOverlap(testTile, tile));

          if (hasOverlap) {
              finalPosition = findFreePosition(otherTiles, tileData.width, tileData.height);
          }

          // Update tile position
          onTileMove(tileId, finalPosition.x, finalPosition.y);
      }
      
      setDropPreview(null);
  }, [calculateCanvasPosition, onTileMove, applyMagneticAttraction, tiles]);

  // Set up monitor for handling drops and drag updates
  useEffect(() => {
    console.log('[monitorForElements] Setting up monitor...');
    return monitorForElements({
      onDrag: handleDrag,
      onDrop: handleDrop,
    });
  }, [handleDrag, handleDrop]); // Re-run only if handlers change

  // Render tile components
  const renderTile = (tile: DashboardTile) => {
    const TileContent = getTileContent(tile.type);

    return (
      <BaseTile
        key={tile.id}
        tile={tile as any} // Type casting for now due to ID mismatch
        viewMode={viewMode}
        isSelected={selectedTileId === tile.id}
        comments={comments[tile.id] || []}
        onSelect={() => onTileSelect(tile.id)}
        onRemove={() => onTileRemove(tile.id)}
        onDuplicate={() => onTileDuplicate(tile.id)}
        onResize={(width, height) => onTileResize(tile.id, width, height)}
        onMove={(x, y) => onTileMove(tile.id, x, y)}
        onAddComment={(comment) => onAddComment(tile.id, comment)}
        showGrid={showGrid}
        animationsEnabled={animationsEnabled}
        currentTheme={currentTheme}
        collaborators={collaborators}
      >
        <TileContent tile={tile as any} viewMode={viewMode} />
      </BaseTile>
    );
  };

  return (
    <div 
      ref={canvasRef}
      className={`relative w-full h-full overflow-auto ${currentTheme.background}`}
      style={{
        minHeight: '100vh',
        background: currentTheme.background
      }}
    >
      {/* Canvas content area */}
      <div 
        className="relative" 
        style={{ 
          width: '2000px', 
          height: '2000px',
          border: isDraggingOver ? '2px dashed rgba(59, 130, 246, 0.5)' : 'none',
          backgroundColor: isDraggingOver ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
          transition: 'all 0.2s ease'
        }}
      >
        {/* Drop preview */}
        {dropPreview && draggedTileId && (
          <div
            className="absolute border-2 border-blue-500 bg-blue-100/30 rounded-xl pointer-events-none z-50 transition-all duration-150"
            style={{
              left: dropPreview.x,
              top: dropPreview.y,
              width: tiles.find(t => t.id === draggedTileId)?.width || 300,
              height: tiles.find(t => t.id === draggedTileId)?.height || 200,
              boxShadow: '0 0 0 3px rgba(59, 130, 246, 0.2)',
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-blue-600 text-xs font-semibold bg-white/80 px-2 py-1 rounded">Drop here</span>
            </div>
          </div>
        )}
        
        {/* Render all tiles */}
        {tiles.map(renderTile)}
        
      </div>
    </div>
  );
};