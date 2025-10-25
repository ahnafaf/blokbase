import React, { useRef, useState, useCallback, useMemo, useEffect } from 'react';
import { Sparkles, Briefcase } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import {
  TileData,
  ViewMode,
  TileComment
} from './tiles/types';
import { DragData } from '../utils/dndHelpers';
import {
  FinancialTile,
  ChartTile,
  MetricTile,
  InsightsTile,
  ActionTile,
  AlertTile,
  ComparisonTile,
  InteractiveTile
} from './tiles';
import MagneticGrid from './MagneticGrid';


interface DashboardCanvasProps {
  tiles: TileData[];
  isDraggingOver: boolean;
  showGrid: boolean;
  gridSize: number;
  selectedTileId: number | null;
  viewMode: ViewMode;
  tileComments: Record<number, TileComment[]>;
  currentTheme: any;
  animationsEnabled: boolean;
  collaborators: any[];
  draggedTile?: { id?: number; width: number; height: number } | null;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onSelectTile: (tileId: number) => void;
  onRemoveTile: (tileId: number) => void;
  onDuplicateTile: (tileId: number) => void;
  onResizeTile: (tileId: number, width: number, height: number) => void;
  onMoveTile: (tileId: number, x: number, y: number) => void;
  onAddComment: (tileId: number, comment: string) => void;
  onApplyTemplate: (template: any) => void;
}

const DashboardCanvas: React.FC<DashboardCanvasProps> = ({
  tiles,
  isDraggingOver,
  showGrid,
  gridSize,
  selectedTileId,
  viewMode,
  tileComments,
  currentTheme,
  animationsEnabled,
  collaborators,
  draggedTile,
  onDragOver,
  onDragLeave,
  onDrop,
  onSelectTile,
  onRemoveTile,
  onDuplicateTile,
  onResizeTile,
  onMoveTile,
  onAddComment,
  onApplyTemplate
}) => {
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState<{ x: number; y: number } | null>(null);
  const [snapPosition, setSnapPosition] = useState<{ x: number; y: number } | null>(null);
  const [activeDraggedTileId, setActiveDraggedTileId] = useState<number | null>(null);
  const [dropPreview, setDropPreview] = useState<{ x: number; y: number } | null>(null);

  // Calculate if position would cause overlap
  const wouldOverlap = useCallback((x: number, y: number, width: number, height: number, excludeId?: number) => {
    return tiles.some(tile => {
      if (tile.id === excludeId) return false;
      
      // Check for overlap
      const overlap = !(
        x + width <= tile.x ||
        tile.x + tile.width <= x ||
        y + height <= tile.y ||
        tile.y + tile.height <= y
      );
      
      return overlap;
    });
  }, [tiles]);

  // Find a non-overlapping position
  const findNonOverlappingPosition = useCallback((x: number, y: number, width: number, height: number, excludeId?: number) => {
    // If no overlap at current position, return it
    if (!wouldOverlap(x, y, width, height, excludeId)) {
      return { x, y };
    }
    
    // Try positions to the right
    let testX = x;
    let testY = y;
    const spacing = gridSize;
    
    // Try moving right
    for (let i = 1; i <= 10; i++) {
      testX = x + (i * (width + spacing));
      if (!wouldOverlap(testX, y, width, height, excludeId)) {
        return { x: testX, y };
      }
    }
    
    // Try moving down
    testX = x;
    for (let i = 1; i <= 10; i++) {
      testY = y + (i * (height + spacing));
      if (!wouldOverlap(x, testY, width, height, excludeId)) {
        return { x, y: testY };
      }
    }
    
    // Try diagonal
    for (let i = 1; i <= 10; i++) {
      testX = x + (i * spacing);
      testY = y + (i * spacing);
      if (!wouldOverlap(testX, testY, width, height, excludeId)) {
        return { x: testX, y: testY };
      }
    }
    
    // Fallback: find first available position
    const rect = dashboardRef.current?.getBoundingClientRect();
    if (rect) {
      for (let testY = 0; testY < rect.height - height; testY += gridSize) {
        for (let testX = 0; testX < rect.width - width; testX += gridSize) {
          if (!wouldOverlap(testX, testY, width, height, excludeId)) {
            return { x: testX, y: testY };
          }
        }
      }
    }
    
    return { x, y }; // Return original if no space found
  }, [wouldOverlap, gridSize]);

  // @dnd-kit droppable setup
  const {
    isOver,
    setNodeRef
  } = useDroppable({
    id: 'dashboard-canvas',
  });

  // Combine refs
  const setRefs = useCallback((element: HTMLDivElement | null) => {
    dashboardRef.current = element;
    setNodeRef(element);
  }, [setNodeRef]);

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dashboardRef.current && (isDraggingOver || isOver || activeDraggedTileId !== null)) {
        const rect = dashboardRef.current.getBoundingClientRect();
        setMousePosition({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        });
      }
    };

    const handleMouseLeave = () => {
      if (!isDraggingOver && !isOver && activeDraggedTileId === null) {
        setMousePosition(null);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isDraggingOver, isOver, activeDraggedTileId]);


  // Handle snap position updates from MagneticGrid
  const handleSnapPosition = useCallback((position: { x: number; y: number }) => {
    setSnapPosition(position);
    
    // Update drop preview position for new tiles being dragged in
    if (draggedTile && !draggedTile.id) {
      const nonOverlapPos = findNonOverlappingPosition(
        position.x,
        position.y,
        draggedTile.width,
        draggedTile.height
      );
      setDropPreview(nonOverlapPos);
    }
    
    // If we have an active dragged tile (existing tile being moved), update its position
    if (activeDraggedTileId) {
      const tile = tiles.find(t => t.id === activeDraggedTileId);
      if (tile) {
        const nonOverlapPos = findNonOverlappingPosition(
          position.x,
          position.y,
          tile.width,
          tile.height,
          activeDraggedTileId
        );
        onMoveTile(activeDraggedTileId, nonOverlapPos.x, nonOverlapPos.y);
      }
    }
  }, [activeDraggedTileId, draggedTile, tiles, findNonOverlappingPosition, onMoveTile]);

  // Track when a tile starts being dragged
  const handleTileMove = useCallback((tileId: number, x: number, y: number) => {
    setActiveDraggedTileId(tileId);
    
    // Check for overlaps and adjust if necessary
    const tile = tiles.find(t => t.id === tileId);
    if (tile) {
      const nonOverlapPos = findNonOverlappingPosition(x, y, tile.width, tile.height, tileId);
      onMoveTile(tileId, nonOverlapPos.x, nonOverlapPos.y);
    } else {
      onMoveTile(tileId, x, y);
    }
  }, [tiles, findNonOverlappingPosition, onMoveTile]);

  // Clear active dragged tile when drag ends
  const handleTileSelect = useCallback((tileId: number) => {
    if (activeDraggedTileId === tileId) {
      setActiveDraggedTileId(null);
      setMousePosition(null);
      setSnapPosition(null);
    }
    onSelectTile(tileId);
  }, [activeDraggedTileId, onSelectTile]);

  // Handle drag events for HTML5 drag API compatibility
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (dashboardRef.current) {
      const rect = dashboardRef.current.getBoundingClientRect();
      setMousePosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
    onDragOver(e);
  }, [onDragOver]);

  // Clear states on drag leave
  const handleDragLeave = useCallback(() => {
    setMousePosition(null);
    setSnapPosition(null);
    setDropPreview(null);
    onDragLeave();
  }, [onDragLeave]);

  // Render tile component based on type
  const renderTile = (tile: TileData) => {
    const commonProps = {
      tile,
      viewMode,
      isSelected: selectedTileId === tile.id,
      comments: tileComments[tile.id] || [],
      onSelect: () => handleTileSelect(tile.id),
      onRemove: () => onRemoveTile(tile.id),
      onDuplicate: () => onDuplicateTile(tile.id),
      onResize: (width: number, height: number) => onResizeTile(tile.id, width, height),
      onMove: (x: number, y: number) => handleTileMove(tile.id, x, y),
      onAddComment: (comment: string) => onAddComment(tile.id, comment),
      showGrid,
      animationsEnabled,
      currentTheme,
      collaborators
    };

    // Choose component based on tile properties
    if (tile.hasInteractive && tile.preview[viewMode].interactive) {
      return <InteractiveTile key={tile.id} {...commonProps} />;
    }
    
    if (tile.hasChart && tile.preview[viewMode].chart) {
      return <ChartTile key={tile.id} {...commonProps} />;
    }

    // Based on category
    switch (tile.category) {
      case 'Financial':
        return <FinancialTile key={tile.id} {...commonProps} />;
      case 'People':
      case 'Technical':
      case 'Planning':
        return <MetricTile key={tile.id} {...commonProps} />;
      case 'Strategy':
        return tile.hasAI ? <InsightsTile key={tile.id} {...commonProps} /> : <MetricTile key={tile.id} {...commonProps} />;
      case 'Risk':
        return <AlertTile key={tile.id} {...commonProps} />;
      case 'Action':
        return <ActionTile key={tile.id} {...commonProps} />;
      default:
        return <MetricTile key={tile.id} {...commonProps} />;
    }
  };

  return (
    <div className="flex-1 overflow-hidden"> {/* Remove padding to use full width */}
      <div
        ref={setRefs}
        data-droppable-id="dashboard-canvas"
        className={`
          relative w-full h-full
          ${currentTheme.card}
          transition-all duration-500
          ${isOver
            ? 'bg-gradient-to-br from-indigo-50/30 via-white to-purple-50/30'
            : 'bg-white/50'
          }
        `}
        style={{
          minHeight: '100vh',
          backdropFilter: 'blur(20px)',
          transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)'
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={onDrop}
      >
        {/* Improved Magnetic Grid System */}
        <MagneticGrid
          gridSize={gridSize}
          showGrid={showGrid}
          magneticThreshold={25}
          tiles={tiles}
          draggedTile={activeDraggedTileId ? { 
            id: activeDraggedTileId,
            width: tiles.find(t => t.id === activeDraggedTileId)?.width || 360,
            height: tiles.find(t => t.id === activeDraggedTileId)?.height || 260
          } : draggedTile}
          mousePosition={mousePosition}
          isDragging={isOver || activeDraggedTileId !== null}
          onSnapPosition={handleSnapPosition}
        />

        {/* Drop preview for new tiles and move preview for existing tiles */}
        {((isOver && dropPreview && draggedTile && !draggedTile.id) ||
          (activeDraggedTileId && snapPosition)) && (
          <div
            className="absolute transition-all duration-150 ease-out pointer-events-none z-40"
            style={{
              left: dropPreview ? dropPreview.x : (snapPosition?.x || 0),
              top: dropPreview ? dropPreview.y : (snapPosition?.y || 0),
              width: draggedTile ? draggedTile.width : tiles.find(t => t.id === activeDraggedTileId)?.width || 360,
              height: draggedTile ? draggedTile.height : tiles.find(t => t.id === activeDraggedTileId)?.height || 260,
              background: 'rgba(59, 130, 246, 0.08)',
              border: '2px dashed rgba(59, 130, 246, 0.6)',
              borderRadius: '12px',
              boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.1), 0 8px 32px rgba(59, 130, 246, 0.2)'
            }}
          >
            {!activeDraggedTileId && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-blue-600/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg">
                  <p className="text-sm font-medium text-white">Release to place here</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Empty State */}
        {tiles.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <div className="text-center max-w-2xl mx-auto">
              {/* Animated Background Elements */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-full filter blur-3xl opacity-20 animate-pulse" />
                <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-indigo-200 to-blue-200 rounded-full filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }} />
              </div>
              
              {/* Content */}
              <div className="relative z-10">
                <div className="mb-8">
                  <div className="inline-flex items-center justify-center w-28 h-28 bg-gradient-to-br from-indigo-100 via-blue-100 to-purple-100 rounded-3xl shadow-2xl mb-6 transform hover:scale-110 transition-all duration-300 hover:rotate-3">
                    <div className="w-24 h-24 bg-white/80 rounded-2xl flex items-center justify-center">
                      <Sparkles className="w-14 h-14 text-indigo-600" />
                    </div>
                  </div>
                </div>
                
                <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  Start Building Your Proposal
                </h2>
                <p className="text-xl text-gray-600 max-w-lg mx-auto mb-10 leading-relaxed">
                  Drag insight tiles from the library below or use a pre-built template to get started quickly
                </p>
                
                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mb-10">
                  <div className="group bg-white/90 backdrop-blur-xl rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                    <div className="text-2xl mb-2">✨</div>
                    <p className="text-gray-800 font-semibold">Smart Grid</p>
                    <p className="text-sm text-gray-500 mt-1">Smooth {gridSize}px snapping</p>
                  </div>
                  <div className="group bg-white/90 backdrop-blur-xl rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                    <div className="text-2xl mb-2">🧲</div>
                    <p className="text-gray-800 font-semibold">No Overlap</p>
                    <p className="text-sm text-gray-500 mt-1">Smart positioning</p>
                  </div>
                  <div className="group bg-white/90 backdrop-blur-xl rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                    <div className="text-2xl mb-2">📐</div>
                    <p className="text-gray-800 font-semibold">Flexible</p>
                    <p className="text-sm text-gray-500 mt-1">Resize & arrange</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-center space-x-4">
                  <button
                    onClick={() => {
                      const executiveTemplate = {
                        id: 'executive',
                        name: 'Executive Summary',
                        tiles: []
                      };
                      onApplyTemplate(executiveTemplate);
                    }}
                    className="group px-10 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 flex items-center space-x-3 shadow-xl hover:shadow-2xl transform hover:scale-105 font-semibold text-lg"
                  >
                    <Briefcase className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                    <span>Use Executive Template</span>
                  </button>
                  <button className="px-10 py-5 bg-white/90 backdrop-blur-xl border-2 border-indigo-200 text-gray-800 rounded-2xl hover:border-indigo-300 hover:bg-indigo-50/50 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl text-lg">
                    Browse All Templates
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Render Tiles with smooth transitions */}
        <div className="relative">
          {tiles.map(tile => (
            <div
              key={tile.id}
              className={animationsEnabled && tile.id !== activeDraggedTileId ? "transition-all duration-300 ease-in-out" : ""}
              style={{
                transform: animationsEnabled ? 'translateZ(0)' : undefined
              }}
            >
              {renderTile(tile)}
            </div>
          ))}
        </div>

        {/* Enhanced Drag Indicator */}
        {isOver && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-purple-500/5" />
            
            {/* Corner indicators */}
            <div className="absolute top-4 left-4 w-16 h-16 border-l-2 border-t-2 border-indigo-400 rounded-tl-2xl animate-pulse" />
            <div className="absolute top-4 right-4 w-16 h-16 border-r-2 border-t-2 border-indigo-400 rounded-tr-2xl animate-pulse" />
            <div className="absolute bottom-4 left-4 w-16 h-16 border-l-2 border-b-2 border-indigo-400 rounded-bl-2xl animate-pulse" />
            <div className="absolute bottom-4 right-4 w-16 h-16 border-r-2 border-b-2 border-indigo-400 rounded-br-2xl animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardCanvas;