import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';

interface MagneticGridProps {
  gridSize: number;
  showGrid: boolean;
  magneticThreshold: number;
  tiles: Array<{
    id: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }>;
  draggedTile?: {
    id?: number;
    width: number;
    height: number;
  } | null;
  mousePosition?: { x: number; y: number } | null;
  isDragging: boolean;
  onSnapPosition?: (position: { x: number; y: number }) => void;
}

interface SnapGuide {
  type: 'vertical' | 'horizontal';
  position: number;
  strength: number;
  source?: 'grid' | 'tile' | 'center' | 'edge' | 'corner';
  priority?: number;
}

interface SnapPoint {
  x: number;
  y: number;
  priority: number;
  source: string;
}

const MagneticGrid: React.FC<MagneticGridProps> = ({
  gridSize,
  showGrid,
  magneticThreshold,
  tiles,
  draggedTile,
  mousePosition,
  isDragging,
  onSnapPosition
}) => {
  const [snapGuides, setSnapGuides] = useState<SnapGuide[]>([]);
  const [ghostPosition, setGhostPosition] = useState<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Get dashboard boundaries and snap points
  const getDashboardSnapPoints = useCallback((): SnapPoint[] => {
    const container = containerRef.current;
    if (!container) return [];
    
    const rect = container.getBoundingClientRect();
    const points: SnapPoint[] = [];
    const minYOffset = gridSize; // Keep tiles at least one grid unit from top
    
    // Add corners with highest priority - but offset from top to prevent sticking
    points.push(
      { x: 0, y: minYOffset, priority: 3, source: 'corner' },
      { x: rect.width - (draggedTile?.width || 0), y: minYOffset, priority: 3, source: 'corner' },
      { x: 0, y: rect.height - (draggedTile?.height || 0), priority: 3, source: 'corner' },
      { x: rect.width - (draggedTile?.width || 0), y: rect.height - (draggedTile?.height || 0), priority: 3, source: 'corner' }
    );
    
    // Add edge points with medium priority
    const edgeInterval = gridSize * 2; // Every 2 grid cells along edges
    
    // Top and bottom edges - offset top edge to prevent sticking
    for (let x = edgeInterval; x < rect.width - (draggedTile?.width || 0); x += edgeInterval) {
      points.push(
        { x, y: minYOffset, priority: 2, source: 'edge' },
        { x, y: rect.height - (draggedTile?.height || 0), priority: 2, source: 'edge' }
      );
    }
    
    // Left and right edges
    for (let y = edgeInterval; y < rect.height - (draggedTile?.height || 0); y += edgeInterval) {
      points.push(
        { x: 0, y, priority: 2, source: 'edge' },
        { x: rect.width - (draggedTile?.width || 0), y, priority: 2, source: 'edge' }
      );
    }
    
    return points;
  }, [draggedTile, gridSize]);

  // Calculate snap guides based on mouse position
  useEffect(() => {
    if (!isDragging || !mousePosition || !draggedTile) {
      setSnapGuides([]);
      setGhostPosition(null);
      return;
    }

    const guides: SnapGuide[] = [];
    let snappedX = mousePosition.x;
    let snappedY = mousePosition.y;
    let hasStrongSnap = false;
    
    // Get dashboard snap points
    const dashboardPoints = getDashboardSnapPoints();
    
    // Check dashboard corners and edges first (highest priority)
    dashboardPoints.forEach(point => {
      const distX = Math.abs(mousePosition.x - point.x);
      const distY = Math.abs(mousePosition.y - point.y);
      
      // Use tighter threshold for corners
      const threshold = point.source === 'corner' ? magneticThreshold * 1.5 : magneticThreshold;
      
      if (distX < threshold && distY < threshold) {
        // Both axes snap for corner/edge points
        if (distX < threshold) {
          const strength = 1 - (distX / threshold);
          guides.push({
            type: 'vertical',
            position: point.x,
            strength: strength * point.priority / 3,
            source: point.source as any,
            priority: point.priority
          });
          // Make snapping more suggestive - only snap if very close
          if (strength > 0.8 && point.priority >= 3) {  // Only snap for corners when very close
            snappedX = point.x;
            hasStrongSnap = true;
          }
        }
        
        if (distY < threshold) {
          const strength = 1 - (distY / threshold);
          guides.push({
            type: 'horizontal',
            position: point.y,
            strength: strength * point.priority / 3,
            source: point.source as any,
            priority: point.priority
          });
          // Make snapping more suggestive - only snap if very close
          if (strength > 0.8 && point.priority >= 3) {  // Only snap for corners when very close
            snappedY = point.y;
            hasStrongSnap = true;
          }
        }
      }
    });
    
    // Grid snapping (only if no strong edge/corner snap)
    if (!hasStrongSnap) {
      const nearestGridX = Math.round(mousePosition.x / gridSize) * gridSize;
      const nearestGridY = Math.round(mousePosition.y / gridSize) * gridSize;
      const gridDistanceX = Math.abs(mousePosition.x - nearestGridX);
      const gridDistanceY = Math.abs(mousePosition.y - nearestGridY);
      
      if (gridDistanceX < magneticThreshold) {
        const strength = 1 - (gridDistanceX / magneticThreshold);
        guides.push({
          type: 'vertical',
          position: nearestGridX,
          strength: strength * 0.5, // Lower strength for grid
          source: 'grid'
        });
        if (strength > 0.85) snappedX = nearestGridX;  // More suggestive grid snapping
      }
      
      if (gridDistanceY < magneticThreshold) {
        const strength = 1 - (gridDistanceY / magneticThreshold);
        guides.push({
          type: 'horizontal',
          position: nearestGridY,
          strength: strength * 0.5, // Lower strength for grid
          source: 'grid'
        });
        if (strength > 0.85) snappedY = nearestGridY;  // More suggestive grid snapping
      }
    }

    // Tile edge snapping
    tiles.forEach(tile => {
      // Skip the dragged tile itself
      if (draggedTile.id && tile.id === draggedTile.id) return;
      
      // Left edge alignment
      const leftDistance = Math.abs(mousePosition.x - tile.x);
      if (leftDistance < magneticThreshold) {
        const strength = 1 - (leftDistance / magneticThreshold);
        if (strength > 0.3) {
          guides.push({
            type: 'vertical',
            position: tile.x,
            strength,
            source: 'tile'
          });
          if (strength > 0.9 && !hasStrongSnap) snappedX = tile.x;  // Very close proximity required
        }
      }

      // Right edge alignment
      const rightAlignDistance = Math.abs(mousePosition.x + draggedTile.width - (tile.x + tile.width));
      if (rightAlignDistance < magneticThreshold) {
        const strength = 1 - (rightAlignDistance / magneticThreshold);
        if (strength > 0.3) {
          guides.push({
            type: 'vertical',
            position: tile.x + tile.width - draggedTile.width,
            strength,
            source: 'tile'
          });
          if (strength > 0.7 && !hasStrongSnap) snappedX = tile.x + tile.width - draggedTile.width;
        }
      }

      // Top edge alignment
      const topDistance = Math.abs(mousePosition.y - tile.y);
      if (topDistance < magneticThreshold) {
        const strength = 1 - (topDistance / magneticThreshold);
        if (strength > 0.3) {
          guides.push({
            type: 'horizontal',
            position: tile.y,
            strength,
            source: 'tile'
          });
          if (strength > 0.7 && !hasStrongSnap) snappedY = tile.y;
        }
      }

      // Bottom edge alignment
      const bottomAlignDistance = Math.abs(mousePosition.y + draggedTile.height - (tile.y + tile.height));
      if (bottomAlignDistance < magneticThreshold) {
        const strength = 1 - (bottomAlignDistance / magneticThreshold);
        if (strength > 0.3) {
          guides.push({
            type: 'horizontal',
            position: tile.y + tile.height - draggedTile.height,
            strength,
            source: 'tile'
          });
          if (strength > 0.7 && !hasStrongSnap) snappedY = tile.y + tile.height - draggedTile.height;
        }
      }

      // Center alignment (lower priority)
      if (!hasStrongSnap) {
        const centerX = tile.x + tile.width / 2;
        const centerY = tile.y + tile.height / 2;
        const dragCenterX = mousePosition.x + draggedTile.width / 2;
        const dragCenterY = mousePosition.y + draggedTile.height / 2;
        
        const centerXDistance = Math.abs(dragCenterX - centerX);
        if (centerXDistance < magneticThreshold / 2) {
          const strength = 1 - (centerXDistance / (magneticThreshold / 2));
          guides.push({
            type: 'vertical',
            position: centerX - draggedTile.width / 2,
            strength: strength * 0.6,
            source: 'center'
          });
          if (strength > 0.8) snappedX = centerX - draggedTile.width / 2;
        }

        const centerYDistance = Math.abs(dragCenterY - centerY);
        if (centerYDistance < magneticThreshold / 2) {
          const strength = 1 - (centerYDistance / (magneticThreshold / 2));
          guides.push({
            type: 'horizontal',
            position: centerY - draggedTile.height / 2,
            strength: strength * 0.6,
            source: 'center'
          });
          if (strength > 0.8) snappedY = centerY - draggedTile.height / 2;
        }
      }
    });

    // Set guides and ghost position
    setSnapGuides(guides);
    setGhostPosition({ x: snappedX, y: snappedY });
    
    // Notify parent of snap position
    if (onSnapPosition) {
      onSnapPosition({ x: snappedX, y: snappedY });
    }
  }, [mousePosition, isDragging, draggedTile, tiles, gridSize, magneticThreshold, getDashboardSnapPoints, onSnapPosition]);

  // Draw smooth grid
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (showGrid) {
      // Main grid lines
      ctx.strokeStyle = 'rgba(156, 163, 175, 0.08)';
      ctx.lineWidth = 1;
      
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      
      for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Accent grid dots at intersections every 4 cells
      const majorGridSize = gridSize * 4;
      for (let x = 0; x <= canvas.width; x += majorGridSize) {
        for (let y = 0; y <= canvas.height; y += majorGridSize) {
          ctx.fillStyle = 'rgba(99, 102, 241, 0.15)';
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
          
          // Subtle glow
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, 20);
          gradient.addColorStop(0, 'rgba(99, 102, 241, 0.1)');
          gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(x - 20, y - 20, 40, 40);
        }
      }
      
      // Highlight dashboard edges when dragging
      if (isDragging) {
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.2)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);
        ctx.setLineDash([]);
      }
    }
  }, [showGrid, gridSize, isDragging]);

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none">
      {/* Canvas for grid */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ opacity: showGrid ? 1 : 0 }}
      />

      {/* Snap guides */}
      {isDragging && snapGuides.map((guide, index) => {
        const baseColor = guide.source === 'corner' ? '236, 72, 153' : // pink for corners
                         guide.source === 'edge' ? '59, 130, 246' : // blue for edges
                         guide.source === 'tile' ? '59, 130, 246' : // blue
                         guide.source === 'center' ? '168, 85, 247' : // purple
                         '156, 163, 175'; // gray for grid
        
        const width = guide.priority && guide.priority > 1 ? '3px' : '2px';
        
        return (
          <React.Fragment key={index}>
            {guide.type === 'vertical' ? (
              <>
                {/* Main line */}
                <div
                  className="absolute top-0 bottom-0"
                  style={{
                    left: guide.position,
                    width,
                    background: `rgba(${baseColor}, ${guide.strength * 0.8})`,
                    boxShadow: `0 0 ${8 * guide.strength}px rgba(${baseColor}, ${guide.strength * 0.5})`,
                    transition: 'opacity 150ms ease-out'
                  }}
                />
                {/* Glow effect */}
                <div
                  className="absolute top-0 bottom-0"
                  style={{
                    left: guide.position - 10,
                    width: '20px',
                    background: `linear-gradient(to right, transparent, rgba(${baseColor}, ${guide.strength * 0.2}), transparent)`,
                    transition: 'opacity 150ms ease-out'
                  }}
                />
              </>
            ) : (
              <>
                {/* Main line */}
                <div
                  className="absolute left-0 right-0"
                  style={{
                    top: guide.position,
                    height: width,
                    background: `rgba(${baseColor}, ${guide.strength * 0.8})`,
                    boxShadow: `0 0 ${8 * guide.strength}px rgba(${baseColor}, ${guide.strength * 0.5})`,
                    transition: 'opacity 150ms ease-out'
                  }}
                />
                {/* Glow effect */}
                <div
                  className="absolute left-0 right-0"
                  style={{
                    top: guide.position - 10,
                    height: '20px',
                    background: `linear-gradient(to bottom, transparent, rgba(${baseColor}, ${guide.strength * 0.2}), transparent)`,
                    transition: 'opacity 150ms ease-out'
                  }}
                />
              </>
            )}
          </React.Fragment>
        );
      })}

      {/* Ghost tile preview */}
      {isDragging && ghostPosition && draggedTile && (
        <div
          className="absolute transition-all duration-75 ease-out"
          style={{
            left: ghostPosition.x,
            top: ghostPosition.y,
            width: draggedTile.width,
            height: draggedTile.height,
            background: 'rgba(99, 102, 241, 0.1)',
            border: '2px dashed rgba(99, 102, 241, 0.4)',
            borderRadius: '12px',
            pointerEvents: 'none'
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-indigo-500/20 backdrop-blur-sm px-3 py-1 rounded-lg">
              <p className="text-xs font-medium text-indigo-700">Drop here</p>
            </div>
          </div>
        </div>
      )}

      {/* Magnetic field visualization during drag */}
      {isDragging && mousePosition && (
        <div
          className="absolute"
          style={{
            left: mousePosition.x - magneticThreshold,
            top: mousePosition.y - magneticThreshold,
            width: magneticThreshold * 2,
            height: magneticThreshold * 2,
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%)',
            borderRadius: '50%',
            pointerEvents: 'none',
            transition: 'all 150ms ease-out'
          }}
        />
      )}
      
      {/* Corner indicators when dragging */}
      {isDragging && (
        <>
          {/* Top-left corner */}
          <div className="absolute top-2 left-2 w-8 h-8 border-l-2 border-t-2 border-pink-400 rounded-tl animate-pulse" />
          {/* Top-right corner */}
          <div className="absolute top-2 right-2 w-8 h-8 border-r-2 border-t-2 border-pink-400 rounded-tr animate-pulse" />
          {/* Bottom-left corner */}
          <div className="absolute bottom-2 left-2 w-8 h-8 border-l-2 border-b-2 border-pink-400 rounded-bl animate-pulse" />
          {/* Bottom-right corner */}
          <div className="absolute bottom-2 right-2 w-8 h-8 border-r-2 border-b-2 border-pink-400 rounded-br animate-pulse" />
        </>
      )}
    </div>
  );
};

export default MagneticGrid;