import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import {
  Settings, X, MessageSquare, Copy, Bot,
  TrendingUp, TrendingDown
} from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { TileProps, TileComment } from './types';
import { DragData } from '../../utils/dndHelpers';

interface BaseTileProps extends TileProps {
  children: React.ReactNode;
  gradient?: string;
  className?: string;
}

// Memoized comment dropdown component
const CommentDropdown = memo<{
  comments: TileComment[];
  onAddComment: (comment: string) => void;
  onClose: () => void;
}>(({ comments, onAddComment, onClose }) => {
  const [newComment, setNewComment] = useState('');
  
  const handleAddComment = useCallback(() => {
    if (newComment.trim()) {
      onAddComment(newComment);
      setNewComment('');
    }
  }, [newComment, onAddComment]);
  
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newComment.trim()) {
      handleAddComment();
    }
  }, [newComment, handleAddComment]);
  
  return (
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
            onKeyPress={handleKeyPress}
            placeholder="Add comment..."
            className="flex-1 px-2 py-1 text-sm border rounded"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleAddComment();
            }}
            className="px-2 py-1 bg-blue-500 text-white rounded text-sm"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
});

CommentDropdown.displayName = 'CommentDropdown';

// Memoized tile header component
const TileHeader = memo<{
  tile: any;
  colorGradient: string;
  comments: TileComment[];
  onRemove: () => void;
  onDuplicate: () => void;
  onAddComment: (comment: string) => void;
  dragAttributes: any;
  dragListeners: any;
}>(({ tile, colorGradient, comments, onRemove, onDuplicate, onAddComment, dragAttributes, dragListeners }) => {
  const [showComments, setShowComments] = useState(false);
  const Icon = tile.icon;
  
  const handleToggleComments = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setShowComments(!showComments);
  }, [showComments]);
  
  const handleDuplicate = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onDuplicate();
  }, [onDuplicate]);
  
  const handleRemove = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove();
  }, [onRemove]);
  
  return (
    <div
      className="flex items-center justify-between p-3 border-b border-gray-100/50 cursor-move"
      {...dragAttributes}
      {...dragListeners}
    >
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
            onClick={handleToggleComments}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors relative"
          >
            <MessageSquare className="w-4 h-4 text-gray-500" />
            {comments.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
                {comments.length}
              </span>
            )}
          </button>
          
          {showComments && (
            <CommentDropdown
              comments={comments}
              onAddComment={onAddComment}
              onClose={() => setShowComments(false)}
            />
          )}
        </div>
        
        <button 
          onClick={handleDuplicate}
          className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Copy className="w-4 h-4 text-gray-500" />
        </button>
        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <Settings className="w-4 h-4 text-gray-500" />
        </button>
        <button 
          onClick={handleRemove}
          className="p-1.5 hover:bg-red-50 rounded-lg transition-colors group"
        >
          <X className="w-4 h-4 text-gray-500 group-hover:text-red-500" />
        </button>
      </div>
    </div>
  );
});

TileHeader.displayName = 'TileHeader';

// Optimized BaseTile component
export const BaseTile = memo<BaseTileProps>(({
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
  const tileRef = useRef<HTMLDivElement>(null);
  const resizeStartRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null);
  
  // Color utilities - memoized
  const colorGradient = React.useMemo(() => {
    if (gradient) return gradient;
    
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
    return colors[tile.color] || colors.blue;
  }, [tile.color, gradient]);

  // Track drag start position for offset calculation
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  // @dnd-kit draggable setup
  const dragData: DragData = {
    id: tile.id,
    type: tile.type,
    isNewTile: false,
    width: tile.width,
    height: tile.height,
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: tile.id.toString(),
    data: dragData,
    disabled: isResizing,
  });

  // Custom drag listeners to track initial position
  const customListeners = React.useMemo(() => {
    if (!listeners) return {};
    
    return {
      ...listeners,
      onMouseDown: (e: React.MouseEvent) => {
        // Store the initial mouse position
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        
        // Call the original onMouseDown
        if (listeners.onMouseDown) {
          listeners.onMouseDown(e);
        }
        
        // Notify parent of drag start with initial position
        if (onMove) {
          onMove(tile.x, tile.y, e.clientX, e.clientY);
        }
      },
      onPointerDown: (e: React.PointerEvent) => {
        // Store the initial pointer position
        dragStartRef.current = { x: e.clientX, y: e.clientY };
        
        // Call the original onPointerDown
        if (listeners.onPointerDown) {
          listeners.onPointerDown(e);
        }
        
        // Notify parent of drag start with initial position
        if (onMove) {
          onMove(tile.x, tile.y, e.clientX, e.clientY);
        }
      }
    };
  }, [listeners, onMove, tile.x, tile.y]);

  // Combine refs
  const setRefs = useCallback((element: HTMLDivElement | null) => {
    tileRef.current = element;
    setNodeRef(element);
  }, [setNodeRef]);

  // Handle resize with optimized event handling
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    
    resizeStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      width: tile.width,
      height: tile.height
    };
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!resizeStartRef.current) return;
      
      const deltaX = e.clientX - resizeStartRef.current.x;
      const deltaY = e.clientY - resizeStartRef.current.y;
      
      let newWidth = resizeStartRef.current.width + deltaX;
      let newHeight = resizeStartRef.current.height + deltaY;
      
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
      resizeStartRef.current = null;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [tile.width, tile.height, onResize]);

  // Memoized style calculations
  const tileStyle = React.useMemo(() => ({
    left: tile.x,
    top: Math.max(20, tile.y),
    width: tile.width,
    height: tile.height,
    opacity: isDragging ? 0.3 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
    transform: isDragging ? undefined : CSS.Translate.toString(transform),
    transition: isDragging ? 'opacity 0.2s' : undefined,
  }), [tile.x, tile.y, tile.width, tile.height, isDragging, transform]);

  // Memoized class names
  const tileClassName = React.useMemo(() => {
    const baseClasses = `absolute ${currentTheme.card} rounded-xl shadow-lg border transition-all`;
    const selectedClasses = isSelected
      ? 'border-blue-500 ring-4 ring-blue-200/50 shadow-blue-200/50 z-50'
      : `${currentTheme.border} hover:border-gray-300 hover:shadow-xl`;
    const draggingClasses = isDragging ? 'cursor-move z-50' : 'cursor-move';
    const animationClasses = animationsEnabled && !isResizing && !isDragging ? 'transition-transform duration-200' : '';
    
    return `${baseClasses} ${selectedClasses} ${draggingClasses} ${animationClasses} ${className}`;
  }, [currentTheme, isSelected, isDragging, animationsEnabled, isResizing, className]);

  const handleClick = useCallback(() => {
    if (!isResizing) {
      onSelect();
    }
  }, [isResizing, onSelect]);

  return (
    <div
      ref={setRefs}
      className={tileClassName}
      style={tileStyle}
      onClick={handleClick}
    >
      {/* Header */}
      <TileHeader
        tile={tile}
        colorGradient={colorGradient}
        comments={comments}
        onRemove={onRemove}
        onDuplicate={onDuplicate}
        onAddComment={onAddComment}
        dragAttributes={attributes}
        dragListeners={customListeners}
      />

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
}, (prevProps, nextProps) => {
  // Custom comparison function for memo
  return (
    prevProps.tile.x === nextProps.tile.x &&
    prevProps.tile.y === nextProps.tile.y &&
    prevProps.tile.width === nextProps.tile.width &&
    prevProps.tile.height === nextProps.tile.height &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.viewMode === nextProps.viewMode &&
    prevProps.comments.length === nextProps.comments.length &&
    prevProps.animationsEnabled === nextProps.animationsEnabled &&
    prevProps.showGrid === nextProps.showGrid
  );
});

BaseTile.displayName = 'BaseTile';