import React, { useRef, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { draggable } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { TileType } from '../types/proposal.types';

interface TileToolbarProps {
  tileTypes: TileType[];
  expanded: boolean;
  onToggleExpanded: () => void;
  onAddTile: (tileType: string) => void;
  sidebarWidth: number;
}

interface DraggableTileProps {
  tile: TileType;
  onAddTile: (tileType: string) => void;
}

const DraggableTile: React.FC<DraggableTileProps> = ({ tile, onAddTile }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const cleanup = draggable({
      element,
      getInitialData: () => ({
        tileType: tile.type,
        isNewTile: true,
        name: tile.name,
        color: tile.color,
        category: tile.category,
        width: 300,
        height: 200
      }),
      onDragStart: () => {
        setIsDragging(true);
      },
      onDrop: () => {
        setIsDragging(false);
        // The tile will be added by the canvas drop target
      }
    });

    return cleanup;
  }, [tile]);

  const Icon = tile.icon;

  // Get color classes for gradients
  const getColorClasses = (color: string) => {
    const colors: Record<string, string> = {
      emerald: 'from-emerald-500 to-emerald-600',
      blue: 'from-blue-500 to-blue-600',
      purple: 'from-purple-500 to-purple-600',
      red: 'from-red-500 to-red-600',
      orange: 'from-orange-500 to-orange-600',
      yellow: 'from-yellow-500 to-yellow-600',
      green: 'from-green-500 to-green-600',
      indigo: 'from-indigo-500 to-indigo-600',
      pink: 'from-pink-500 to-pink-600',
      cyan: 'from-cyan-500 to-cyan-600',
      violet: 'from-violet-500 to-violet-600',
      amber: 'from-amber-500 to-amber-600'
    };
    return colors[color] || colors.blue;
  };

  return (
    <div
      ref={ref}
      className={`bg-white rounded-xl p-3 shadow-sm hover:shadow-md transition-all cursor-move border ${
        isDragging ? 'opacity-50 scale-95' : 'hover:scale-105'
      }`}
      style={{
        borderColor: isDragging ? '#3b82f6' : '#e5e7eb',
        transform: isDragging ? 'scale(0.95)' : undefined
      }}
      onClick={() => !isDragging && onAddTile(tile.type)}
    >
      <div className="flex flex-col items-center space-y-2">
        <div className={`p-3 rounded-lg bg-gradient-to-br ${getColorClasses(tile.color)}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <span className="text-xs font-medium text-gray-700 text-center">{tile.name}</span>
        {tile.miniPreview && (
          <div className="text-xs text-gray-500 text-center">
            <span className="font-semibold">{tile.miniPreview.value}</span>
            {tile.miniPreview.label && (
              <span className="ml-1">{tile.miniPreview.label}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const TileToolbar: React.FC<TileToolbarProps> = ({
  tileTypes,
  expanded,
  onToggleExpanded,
  onAddTile,
  sidebarWidth
}) => {
  // Group tiles by category
  const tilesByCategory = tileTypes.reduce((acc, tile) => {
    if (!acc[tile.category]) {
      acc[tile.category] = [];
    }
    acc[tile.category].push(tile);
    return acc;
  }, {} as Record<string, TileType[]>);

  const categories = Object.keys(tilesByCategory);

  return (
    <div
      className={`fixed bottom-0 bg-white/95 backdrop-blur-xl border-t border-gray-200/50 shadow-2xl transition-all z-40`}
      style={{
        left: `${sidebarWidth}px`,
        right: 0,
        transform: expanded ? 'translateY(0)' : 'translateY(calc(100% - 60px))'
      }}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggleExpanded}
        className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-white rounded-t-xl px-6 py-2 shadow-lg border border-gray-200 border-b-0 hover:bg-gray-50 transition-colors"
      >
        <ChevronUp 
          className={`w-5 h-5 text-gray-600 transition-transform ${
            expanded ? 'rotate-180' : ''
          }`} 
        />
      </button>

      {/* Toolbar Header */}
      <div className="px-6 py-4 border-b border-gray-200/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Tile Library</h3>
            <p className="text-sm text-gray-500">Drag tiles to canvas or click to add</p>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">{tileTypes.length} tiles available</span>
          </div>
        </div>
      </div>

      {/* Tiles Grid */}
      <div className="p-6 max-h-80 overflow-y-auto">
        <div className="space-y-6">
          {categories.map(category => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-gray-700 mb-3">{category}</h4>
              <div className="grid grid-cols-6 gap-4">
                {tilesByCategory[category].map((tile) => (
                  <DraggableTile
                    key={tile.type}
                    tile={tile}
                    onAddTile={onAddTile}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TileToolbar;