import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Settings, X, MessageSquare, Copy, Bot,
  TrendingUp, TrendingDown
} from 'lucide-react';
import { draggable } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import { TileProps, TileComment } from './types';

interface BaseTileProps extends TileProps {
  children: React.ReactNode;
  gradient?: string;
  className?: string;
}

export const BaseTile: React.FC<BaseTileProps> = ({
  tile,
  viewMode,
  isSelected,
  comments,
  onSelect,
  onRemove,
  onDuplicate,
  onResize,
  onMove,
  onAddComment,
  showGrid,
  animationsEnabled,
  currentTheme,
  collaborators,
  children,
  gradient,
  className = ''
}) => {
  const [isResizing, setIsResizing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const tileRef = useRef<HTMLDivElement | null>(null);
  
  const Icon = tile.icon;
  const tilePreview = viewMode === 'customer' ? tile.preview.customer : tile.preview.internal;

  // Set up draggable behavior with Pragmatic Drag and Drop
  useEffect(() => {
    const element = tileRef.current;
    if (!element || isResizing) return;

    // Store the initial drag offset
    let dragStartOffset = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      // Store the offset where the user clicked on the tile
      dragStartOffset = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    // Capture mouse down to get accurate offset at drag start
    element.addEventListener('mousedown', handleMouseDown, true);

    const cleanup = draggable({
      element,
      getInitialData: () => {
        console.log('Drag start with offset:', dragStartOffset);
        
        return {
          tileId: tile.id,
          type: tile.type,
          tileData: tile,
          startX: tile.x,
          startY: tile.y,
          width: tile.width,
          height: tile.height,
          offsetX: dragStartOffset.x,
          offsetY: dragStartOffset.y
        };
      },
      onDragStart: () => {
        setIsDragging(true);
        onSelect();
      },
      onDrop: () => {
        setIsDragging(false);
      }
    });

    return () => {
      cleanup();
      element.removeEventListener('mousedown', handleMouseDown, true);
    };
  }, [tile, isResizing, onSelect]);

  // Handle resize
  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = tile.width;
    const startHeight = tile.height;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      
      let newWidth = startWidth + deltaX;
      let newHeight = startHeight + deltaY;
      
      // Snap to grid while resizing
      const gridSize = 20;
      newWidth = Math.round(newWidth / gridSize) * gridSize;
      newHeight = Math.round(newHeight / gridSize) * gridSize;
      
      // Apply constraints
      const minWidth = 300;
      const minHeight = 200;
      const maxWidth = 600;
      const maxHeight = 500;
      
      newWidth = Math.min(maxWidth, Math.max(minWidth, newWidth));
      newHeight = Math.min(maxHeight, Math.max(minHeight, newHeight));
      
      onResize(newWidth, newHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Color utilities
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

  const colorGradient = gradient || getColorClasses(tile.color);

  return (
    <div
      ref={tileRef}
      className={`absolute ${currentTheme.card} rounded-xl shadow-lg border transition-all ${
        isSelected
          ? 'border-blue-500 ring-4 ring-blue-200/50 shadow-blue-200/50 z-50'
          : `${currentTheme.border} hover:border-gray-300 hover:shadow-xl`
      } cursor-move ${
        animationsEnabled && !isResizing && !isDragging ? 'transition-transform duration-200' : ''
      } ${className}`}
      style={{
        left: tile.x,
        top: Math.max(20, tile.y),
        width: tile.width,
        height: tile.height,
        opacity: isDragging ? 0.5 : 1,
        transform: isDragging ? 'scale(1.02)' : 'scale(1)',
      }}
      onClick={() => {
        if (!isResizing) {
          onSelect();
        }
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100/50">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-lg bg-gradient-to-br ${colorGradient}`}>
            <Icon className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold text-gray-800">{tile.name}</span>
            {tile.hasAI && (
              <div className="flex items-center space-x-1 mt-0.5">
                <Bot className="w-3 h-3 text-purple-500" />
                <span className="text-xs text-purple-600">AI Powered</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <div className="relative">
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowComments(!showComments);
              }}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors relative"
            >
              <MessageSquare className="w-4 h-4 text-gray-500" />
              {comments.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
                  {comments.length}
                </span>
              )}
            </button>
            
            {/* Comments dropdown */}
            {showComments && (
              <div className="absolute top-8 right-0 w-64 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-80 overflow-y-auto">
                <div className="p-3 border-b border-gray-100">
                  <h4 className="text-sm font-semibold">Comments</h4>
                </div>
                <div className="p-3 space-y-2">
                  {comments.map(comment => (
                    <div key={comment.id} className="text-sm">
                      <div className="font-medium text-gray-700">{comment.author}</div>
                      <div className="text-gray-600">{comment.text}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(comment.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  <div className="flex space-x-2 pt-2 border-t">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && newComment.trim()) {
                          onAddComment(newComment);
                          setNewComment('');
                        }
                      }}
                      placeholder="Add comment..."
                      className="flex-1 px-2 py-1 text-sm border rounded"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (newComment.trim()) {
                          onAddComment(newComment);
                          setNewComment('');
                        }
                      }}
                      className="px-2 py-1 bg-blue-500 text-white rounded text-sm"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Copy className="w-4 h-4 text-gray-500" />
          </button>
          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <Settings className="w-4 h-4 text-gray-500" />
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors group"
          >
            <X className="w-4 h-4 text-gray-500 group-hover:text-red-500" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 h-[calc(100%-56px)] overflow-hidden">
        {children}
      </div>

      {/* Resize Handle */}
      <div
        className={`absolute bottom-0 right-0 w-6 h-6 cursor-se-resize group rounded-tl-lg ${
          isResizing ? 'bg-blue-500' : 'hover:bg-gray-200'
        } transition-colors`}
        onMouseDown={handleResizeStart}
      >
        <div className="absolute bottom-0.5 right-0.5">
          <svg width="12" height="12" viewBox="0 0 12 12" className={isResizing ? 'text-white' : 'text-gray-400'}>
            <path d="M1,11 L11,1 M6,11 L11,6 M11,11 L11,11" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      </div>

      {/* Size indicator when resizing */}
      {isResizing && (
        <div className="absolute -top-8 left-0 bg-blue-600 text-white text-xs px-2 py-1 rounded shadow-lg">
          {tile.width} × {tile.height}
        </div>
      )}

      {/* Collaborator cursor */}
      {isSelected && collaborators?.filter(c => c.active).map((collaborator) => (
        <div
          key={collaborator.id}
          className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-1 bg-white px-2 py-1 rounded-full shadow-lg text-xs"
          style={{ borderColor: collaborator.color, borderWidth: 2 }}
        >
          <span>{collaborator.avatar}</span>
          <span>{collaborator.name} is viewing</span>
        </div>
      ))}
    </div>
  );
};