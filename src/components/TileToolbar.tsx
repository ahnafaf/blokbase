import React, { useState, useRef, useEffect } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot, ChevronDown, ChevronUp, DollarSign, TrendingUp, BarChart3,
  Users, Activity, Brain, Shield, Globe, Zap, Calendar, Award,
  AlertCircle, Target, Building2, Layers, Maximize2, Search,
  Filter, Grid3x3, List, ArrowUp
} from 'lucide-react';
import { DragData } from '../utils/dndHelpers';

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
  preview: any;
}

interface TileToolbarProps {
  tileTypes: TileType[];
  expanded: boolean;
  onToggleExpanded: () => void;
  onDragStart: (e: React.DragEvent, tileType: TileType) => void;
  sidebarWidth?: number;
}

// Draggable Tile Component with enhanced preview
const DraggableTile: React.FC<{
  tileType: TileType;
  categoryColor: string;
  viewMode: 'grid' | 'list';
  isExpanded: boolean;
}> = ({ tileType, categoryColor, viewMode, isExpanded }) => {
  const Icon = tileType.icon;
  const [showDetails, setShowDetails] = useState(false);
  
  // @dnd-kit draggable setup
  const dragData: DragData = {
    type: tileType.type,
    isNewTile: true,
    width: 360,
    height: 260
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: `new-tile-${tileType.type}`,
    data: dragData,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <motion.div
      ref={setNodeRef}
      layout
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onHoverStart={() => setShowDetails(true)}
      onHoverEnd={() => setShowDetails(false)}
      className={`
        ${viewMode === 'grid' ? (isExpanded ? 'w-56 h-40' : 'w-48 h-32') : 'w-full h-24'}
        bg-gradient-to-br ${categoryColor}
        border rounded-xl cursor-move
        hover:shadow-2xl transition-all duration-300
        group relative overflow-hidden backdrop-blur-sm
        ${isDragging ? 'opacity-50' : ''}
      `}
      style={{
        ...style,
        cursor: 'move'
      }}
      {...attributes}
      {...listeners}
    >
      {/* Enhanced Background Pattern */}
      <motion.div
        className="absolute inset-0 opacity-10"
        animate={{ rotate: showDetails ? 45 : 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="absolute inset-0" style={{
          backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.03) 10px, rgba(0,0,0,0.03) 20px)`
        }} />
      </motion.div>
      
      {/* Content */}
      <div className={`relative z-10 ${viewMode === 'grid' ? 'p-4' : 'p-3 flex items-center space-x-4'}`}>
        {viewMode === 'grid' ? (
          <>
            <div className="flex items-start justify-between mb-2">
              <motion.div
                className={`p-2 rounded-lg bg-gradient-to-br from-${tileType.color}-500 to-${tileType.color}-600 shadow-md`}
                whileHover={{ scale: 1.1, rotate: 5 }}
              >
                <Icon className={`${isExpanded ? 'w-5 h-5' : 'w-4 h-4'} text-white`} />
              </motion.div>
              {tileType.hasAI && (
                <motion.div
                  className="p-1 bg-purple-100 rounded-lg"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Bot className="w-3 h-3 text-purple-600" />
                </motion.div>
              )}
            </div>
            <div>
              <p className={`${isExpanded ? 'text-sm' : 'text-xs'} font-semibold text-gray-800 ${!isExpanded && 'truncate'}`}>
                {tileType.name}
              </p>
              <p className={`${isExpanded ? 'text-2xl' : 'text-lg'} font-bold text-gray-900 mt-0.5`}>
                {tileType.miniPreview.value}
              </p>
              <p className={`text-xs text-gray-600 ${!isExpanded && 'truncate'}`}>
                {tileType.miniPreview.label || tileType.miniPreview.role}
              </p>
              
              {/* Additional preview content when expanded */}
              <AnimatePresence>
                {isExpanded && showDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 text-xs text-gray-700"
                  >
                    <p className="line-clamp-2">
                      {tileType.preview?.description || 'Detailed insights and analytics available'}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          // List view layout
          <>
            <motion.div
              className={`p-2 rounded-lg bg-gradient-to-br from-${tileType.color}-500 to-${tileType.color}-600 shadow-md`}
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <Icon className="w-5 h-5 text-white" />
            </motion.div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <p className="font-semibold text-gray-800">{tileType.name}</p>
                {tileType.hasAI && <Bot className="w-4 h-4 text-purple-600" />}
              </div>
              <div className="flex items-center space-x-4 mt-1">
                <p className="text-lg font-bold text-gray-900">{tileType.miniPreview.value}</p>
                <p className="text-sm text-gray-600">{tileType.miniPreview.label || tileType.miniPreview.role}</p>
              </div>
            </div>
          </>
        )}
      </div>
      
      {/* Enhanced Hover Effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/20 rounded-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: showDetails ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
    </motion.div>
  );
};

const TileToolbar: React.FC<TileToolbarProps> = ({
  tileTypes,
  expanded,
  onToggleExpanded,
  onDragStart,
  sidebarWidth = 320
}) => {
  const [isFullyExpanded, setIsFullyExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [toolbarHeight, setToolbarHeight] = useState(320);
  const [isDraggingResize, setIsDraggingResize] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const resizeStartY = useRef(0);
  const resizeStartHeight = useRef(320);
  // Filter tiles based on search and category
  const filteredTiles = tileTypes.filter(tile => {
    const matchesSearch = tile.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tile.type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || tile.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Group filtered tiles by category
  const groupedTileTypes = filteredTiles.reduce((acc, tile) => {
    if (!acc[tile.category]) acc[tile.category] = [];
    acc[tile.category].push(tile);
    return acc;
  }, {} as Record<string, typeof tileTypes>);

  // Category icons for better visual organization
  const categoryIcons: Record<string, any> = {
    Financial: DollarSign,
    People: Users,
    Strategy: Brain,
    Technical: Building2,
    Planning: Calendar,
    Risk: AlertCircle,
    Action: Target
  };

  // Category colors for visual hierarchy
  const categoryColors: Record<string, string> = {
    Financial: 'from-emerald-50 to-green-50 border-emerald-200',
    People: 'from-blue-50 to-indigo-50 border-blue-200',
    Strategy: 'from-purple-50 to-pink-50 border-purple-200',
    Technical: 'from-cyan-50 to-blue-50 border-cyan-200',
    Planning: 'from-violet-50 to-purple-50 border-violet-200',
    Risk: 'from-red-50 to-orange-50 border-red-200',
    Action: 'from-amber-50 to-yellow-50 border-amber-200'
  };

  // Handle resize drag
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDraggingResize(true);
    resizeStartY.current = e.clientY;
    resizeStartHeight.current = toolbarHeight;
    
    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = resizeStartY.current - e.clientY;
      const newHeight = Math.max(200, Math.min(window.innerHeight * 0.8, resizeStartHeight.current + deltaY));
      setToolbarHeight(newHeight);
      
      // Auto-switch to fully expanded mode if dragged high enough
      if (newHeight > 500 && !isFullyExpanded) {
        setIsFullyExpanded(true);
      }
    };
    
    const handleMouseUp = () => {
      setIsDraggingResize(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <motion.div
      ref={toolbarRef}
      className="fixed bottom-0 right-0 bg-white/95 backdrop-blur-2xl border-t border-gray-200 shadow-2xl"
      style={{ left: `${sidebarWidth}px` }}
      initial={{ height: 64 }}
      animate={{
        height: expanded ? (isFullyExpanded ? toolbarHeight : 320) : 64,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Resize Handle */}
      {expanded && (
        <div
          className={`absolute top-0 left-0 right-0 h-3 cursor-ns-resize group ${
            isDraggingResize ? 'bg-purple-100' : 'hover:bg-gray-100'
          } transition-colors`}
          onMouseDown={handleResizeStart}
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className={`w-12 h-1 rounded-full ${
              isDraggingResize ? 'bg-purple-600' : 'bg-gray-400 group-hover:bg-gray-600'
            } transition-colors`} />
          </div>
        </div>
      )}
      {/* Toolbar Header */}
      <div className={`flex items-center justify-between px-8 h-16 border-b border-gray-100 ${expanded ? 'mt-3' : ''}`}>
        <div className="flex items-center space-x-6 flex-1">
          <div
            className="flex items-center space-x-3 cursor-pointer"
            onClick={onToggleExpanded}
          >
            <motion.div
              className="p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl shadow-lg"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Layers className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h3 className="font-semibold text-gray-900">Insight Tiles Library</h3>
              <p className="text-xs text-gray-500">
                {filteredTiles.length} of {tileTypes.length} tiles
              </p>
            </div>
          </div>
          
          {/* Search and Filter Controls */}
          {expanded && (
            <motion.div
              className="flex items-center space-x-4 flex-1 max-w-2xl"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tiles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3x3 className="w-4 h-4" />}
                </button>
                
                <select
                  value={selectedCategory || ''}
                  onChange={(e) => setSelectedCategory(e.target.value || null)}
                  className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">All Categories</option>
                  {Object.keys(categoryIcons).map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
            </motion.div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {expanded && (
            <motion.div
              className="flex items-center space-x-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-xs text-gray-500 mr-2">
                Drag top edge to resize
              </div>
              <motion.button
                onClick={() => setIsFullyExpanded(!isFullyExpanded)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
              >
                <Maximize2 className="w-4 h-4 text-gray-600 group-hover:text-gray-900" />
              </motion.button>
            </motion.div>
          )}
          <button
            onClick={onToggleExpanded}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors group"
          >
            {expanded ? (
              <ChevronDown className="w-5 h-5 text-gray-600 group-hover:text-gray-900" />
            ) : (
              <ChevronUp className="w-5 h-5 text-gray-600 group-hover:text-gray-900" />
            )}
          </button>
        </div>
      </div>

      {/* Toolbar Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            className="flex-1 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className={`h-full ${isFullyExpanded ? 'overflow-y-auto' : 'overflow-x-auto overflow-y-hidden'} px-8 py-6`}>
              {viewMode === 'grid' ? (
                <div className={`flex ${isFullyExpanded ? 'flex-wrap' : ''} ${isFullyExpanded ? 'gap-8' : 'space-x-12'}`}>
                  {Object.entries(groupedTileTypes).map(([category, categoryTiles], index) => {
                    const CategoryIcon = categoryIcons[category];
                    
                    return (
                      <motion.div
                        key={category}
                        className={`${!isFullyExpanded && 'flex-shrink-0'}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        {/* Category Header */}
                        <div className="flex items-center space-x-2 mb-4">
                          <CategoryIcon className="w-4 h-4 text-gray-600" />
                          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                            {category}
                          </h4>
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                            {categoryTiles.length}
                          </span>
                        </div>
                        
                        {/* Category Tiles */}
                        <div className={`grid ${isFullyExpanded ? 'grid-cols-3' : 'grid-cols-2'} gap-3`}>
                          {categoryTiles.map((tileType, tileIndex) => (
                            <motion.div
                              key={tileType.type}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.1 + tileIndex * 0.05 }}
                            >
                              <DraggableTile
                                tileType={tileType}
                                categoryColor={categoryColors[category]}
                                viewMode={viewMode}
                                isExpanded={isFullyExpanded}
                              />
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                // List view
                <div className="space-y-6">
                  {Object.entries(groupedTileTypes).map(([category, categoryTiles], index) => {
                    const CategoryIcon = categoryIcons[category];
                    
                    return (
                      <motion.div
                        key={category}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-center space-x-2 mb-3">
                          <CategoryIcon className="w-4 h-4 text-gray-600" />
                          <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                            {category}
                          </h4>
                        </div>
                        
                        <div className="space-y-2">
                          {categoryTiles.map((tileType) => (
                            <DraggableTile
                              key={tileType.type}
                              tileType={tileType}
                              categoryColor={categoryColors[category]}
                              viewMode={viewMode}
                              isExpanded={isFullyExpanded}
                            />
                          ))}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* Scroll to top button when fully expanded */}
            {isFullyExpanded && (
              <motion.button
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="fixed bottom-8 right-8 p-3 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 transition-colors"
                onClick={() => {
                  toolbarRef.current?.querySelector('.overflow-y-auto')?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <ArrowUp className="w-5 h-5" />
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TileToolbar;