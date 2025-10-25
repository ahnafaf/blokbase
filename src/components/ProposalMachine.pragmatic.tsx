import React, { useState, useCallback, useEffect } from 'react';
import {
  Settings, X, Move, Maximize2, Eye, Lock, Send, Sparkles,
  Grid3x3, Plus, Bot, Layers, Calendar, Play, Palette, Volume2,
  VolumeX, Wand2, ArrowRight, ChevronRight, Search, CheckCircle,
  Clock, TrendingUp, FileText
} from 'lucide-react';

// Types
import { TileData, ViewMode, TileComment } from './tiles';
import { Collaborator, ThemeName } from '../types/proposal.types';

// Data
import { mockSessions, proposalTemplates, tileTypes, getTileTypeByType } from '../data';

// Theme
import { themes, getTheme, DEFAULT_THEME } from '../theme/theme.config';

// Constants - removed GRID_SIZE since we're using magnetic tiles

// Components
import TileToolbar from './TileToolbar.pragmatic';
import { DashboardCanvas } from './DashboardCanvas.pragmatic';
import PresentationMode from './PresentationMode';

// Hooks
import {
  useTileManipulation,
  useSidebarResize,
  usePresentationMode,
  useAISuggestions
} from '../hooks';

// Convert TileData to use string IDs
interface DashboardTile extends Omit<TileData, 'id'> {
  id: string;
}

// Initial collaborators data
const initialCollaborators: Collaborator[] = [
  { id: 1, name: 'Alex Chen', avatar: '👤', color: 'blue', active: true },
  { id: 2, name: 'Jordan Smith', avatar: '👥', color: 'green', active: false }
];

import { MagneticPoint } from './DashboardCanvas.pragmatic';

// Calculate magnetic points from tiles
const calculateMagneticPoints = (tiles: DashboardTile[]): MagneticPoint[] => {
  const points: MagneticPoint[] = [];
  
  tiles.forEach(tile => {
    // Add edge points
    points.push(
      { x: tile.x, y: tile.y, type: 'edge' }, // Top-left
      { x: tile.x + tile.width, y: tile.y, type: 'edge' }, // Top-right
      { x: tile.x, y: tile.y + tile.height, type: 'edge' }, // Bottom-left
      { x: tile.x + tile.width, y: tile.y + tile.height, type: 'edge' }, // Bottom-right
      { x: tile.x + tile.width / 2, y: tile.y, type: 'center' }, // Top-center
      { x: tile.x + tile.width / 2, y: tile.y + tile.height, type: 'center' }, // Bottom-center
      { x: tile.x, y: tile.y + tile.height / 2, type: 'center' }, // Left-center
      { x: tile.x + tile.width, y: tile.y + tile.height / 2, type: 'center' } // Right-center
    );
  });
  
  return points;
};

const ProposalMachine: React.FC = () => {
  // State - Convert to string IDs
  const [tiles, setTiles] = useState<DashboardTile[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('customer');
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [toolbarExpanded, setToolbarExpanded] = useState(true);
  const [selectedSession, setSelectedSession] = useState('session-1');
  const [aiSuggestions, setAiSuggestions] = useState(true);
  const [collaborators, setCollaborators] = useState<Collaborator[]>(initialCollaborators);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [tileComments, setTileComments] = useState<Record<string, TileComment[]>>({});
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [theme, setTheme] = useState<ThemeName>(DEFAULT_THEME);
  
  const currentTheme = getTheme(theme);

  // Custom hooks
  const { sidebarWidth, isDraggingSidebar, handleSidebarResizeStart } = useSidebarResize();
  
  const {
    removeTile,
    duplicateTile,
    handleResize,
    handleMove,
    autoArrangeTiles,
    addTile
  } = useTileManipulation({
    tiles: tiles as any[], // Type casting for now
    setTiles: setTiles as any,
    setSelectedTileId: setSelectedTileId as any
  });
  
  const {
    isPresentationMode,
    currentSlide,
    enterPresentationMode,
    exitPresentationMode,
    nextSlide,
    prevSlide
  } = usePresentationMode(tiles.length);
  
  const { getAISuggestions } = useAISuggestions({ 
    tiles: tiles as any[], 
    aiSuggestions, 
    onAddTile: addTile 
  });

  // Calculate magnetic points
  const magneticPoints = calculateMagneticPoints(tiles);

  // Apply template
  const applyTemplate = (template: typeof proposalTemplates[0]) => {
    const newTiles = template.tiles.map((tile, index) => {
      const tileType = getTileTypeByType(tile.type);
      if (!tileType) return null;
      
      return {
        id: `tile-${Date.now()}-${index}`,
        type: tileType.type,
        name: tileType.name,
        icon: tileType.icon,
        color: tileType.color,
        category: tileType.category,
        preview: tileType.preview,
        hasChart: tileType.hasChart,
        hasInteractive: tileType.hasInteractive,
        hasAI: tileType.hasAI,
        x: tile.x,
        y: tile.y,
        width: tile.width,
        height: tile.height
      } as DashboardTile;
    }).filter(Boolean) as DashboardTile[];
    
    setTiles(newTiles);
    setSelectedTemplate(template.id);
  };

  // Add comment to tile
  const addComment = (tileId: string, comment: string) => {
    setTileComments({
      ...tileComments,
      [tileId]: [...(tileComments[tileId] || []), {
        id: Date.now(),
        text: comment,
        author: 'You',
        timestamp: new Date().toISOString()
      }]
    });
  };

  // Handle adding new tile from toolbar
  const handleAddTileFromToolbar = (tileType: string) => {
    const tileInfo = getTileTypeByType(tileType);
    if (!tileInfo) return;
    
    // Find a free position
    const tileWidth = 300;
    const tileHeight = 200;
    let x = 50;
    let y = 100;
    
    // Find a free position using magnetic placement
    if (tiles.length > 0) {
      // Find rightmost tile
      let maxRight = 0;
      tiles.forEach(tile => {
        maxRight = Math.max(maxRight, tile.x + tile.width);
      });
      
      // Try placing to the right of existing tiles
      x = maxRight + 20;
      
      // If too far right, start a new row
      if (x + tileWidth > 1200) {
        x = 50;
        // Find bottommost tile
        let maxBottom = 100;
        tiles.forEach(tile => {
          maxBottom = Math.max(maxBottom, tile.y + tile.height);
        });
        y = maxBottom + 20;
      }
    }
    
    const newTile: DashboardTile = {
      id: `tile-${Date.now()}`,
      type: tileType,
      name: tileInfo.name,
      icon: tileInfo.icon,
      color: tileInfo.color,
      category: tileInfo.category,
      hasChart: tileInfo.hasChart,
      hasInteractive: tileInfo.hasInteractive,
      hasAI: tileInfo.hasAI,
      x,
      y,
      width: tileWidth,
      height: tileHeight,
      preview: tileInfo.preview,
      miniPreview: tileInfo.miniPreview
    };
    
    setTiles([...tiles, newTile]);
    setSelectedTileId(newTile.id);
  };

  // Presentation Mode
  if (isPresentationMode) {
    return (
      <PresentationMode
        tiles={tiles as any[]}
        currentSlide={currentSlide}
        viewMode={viewMode}
        currentTheme={currentTheme}
        onExitPresentation={exitPresentationMode}
        onNextSlide={nextSlide}
        onPrevSlide={prevSlide}
      />
    );
  }

  return (
    <div className={`h-screen flex flex-col ${currentTheme.background} relative`}>
      {/* Full-width Top Bar */}
      <div className="absolute top-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-b border-gray-200/50 shadow-sm z-50">
        <div className="flex items-center justify-between px-6 py-4 max-w-none">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 bg-gradient-to-br ${currentTheme.primary} rounded-xl flex items-center justify-center shadow-lg`}>
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">TechCorp Enterprise Proposal</h2>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">Auto-saving</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">{tiles.length} tiles</span>
              </div>
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-purple-500" />
                <span className="text-sm text-gray-600">AI confidence: 92%</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">Due: Next Tuesday</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            {/* Theme Selector */}
            <div className="relative group">
              <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
                <Palette className="w-5 h-5 text-gray-600" />
              </button>
              <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-xl border border-gray-200 p-2 hidden group-hover:block z-50">
                {(Object.keys(themes) as Array<keyof typeof themes>).map((themeName) => (
                  <button
                    key={themeName}
                    onClick={() => setTheme(themeName)}
                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm capitalize ${
                      theme === themeName ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'
                    }`}
                  >
                    {themeName}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setAnimationsEnabled(!animationsEnabled)}
              className={`p-2 rounded-lg transition-colors ${
                animationsEnabled ? 'bg-gray-200 text-gray-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
              title="Toggle animations"
            >
              {animationsEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>

            <button
              onClick={autoArrangeTiles}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title="Auto-arrange tiles"
            >
              <Wand2 className="w-5 h-5 text-gray-600" />
            </button>


            <div className="flex items-center bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode('customer')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  viewMode === 'customer' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Customer</span>
              </button>
              <button
                onClick={() => setViewMode('internal')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center space-x-2 ${
                  viewMode === 'internal' 
                    ? 'bg-white text-gray-900 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>Internal</span>
              </button>
            </div>

            <button
              onClick={enterPresentationMode}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl"
            >
              <Play className="w-4 h-4" />
              <span>Present</span>
            </button>

            <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105">
              <Send className="w-4 h-4" />
              <span>Generate PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex pt-[73px]">
        {/* Left Sidebar */}
        <div
          className="bg-white/95 backdrop-blur-xl border-r border-gray-200/50 flex flex-col shadow-xl relative"
          style={{ width: `${sidebarWidth}px` }}
        >
          {/* Resize Handle */}
          <div
            className={`absolute top-0 right-0 w-1 h-full cursor-ew-resize group ${
              isDraggingSidebar ? 'bg-blue-500' : 'hover:bg-blue-400'
            } transition-colors`}
            onMouseDown={handleSidebarResizeStart}
          >
            <div className="absolute top-1/2 right-0 transform -translate-y-1/2 translate-x-1/2">
              <div className={`h-12 w-1 rounded-full ${
                isDraggingSidebar ? 'bg-blue-600' : 'bg-gray-400 group-hover:bg-blue-500'
              } transition-colors`} />
            </div>
          </div>
          
          {/* Logo/Header */}
          <div className="p-5 border-b border-gray-200/50">
            <span className="font-bold text-gray-900 text-lg">Proposal Machine</span>
            <span className="text-xs text-gray-500 block">AI-Powered Sales Intelligence</span>
          </div>

          {/* AI Suggestions Panel */}
          {aiSuggestions && (
            <div className="mx-4 mb-4 mt-4">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Bot className="w-5 h-5 text-purple-600" />
                    <h3 className="text-sm font-semibold text-purple-900">AI Suggestions</h3>
                  </div>
                  <button
                    onClick={() => setAiSuggestions(false)}
                    className="text-purple-600 hover:bg-purple-100 p-1 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2">
                  {getAISuggestions().map((suggestion, i) => (
                    <div
                      key={i}
                      className="flex items-start space-x-2 p-2 hover:bg-purple-100/50 rounded-lg cursor-pointer transition-colors"
                      onClick={suggestion.action}
                    >
                      <suggestion.icon className="w-4 h-4 text-purple-600 mt-0.5" />
                      <p className="text-xs text-purple-800 flex-1">{suggestion.text}</p>
                      <ArrowRight className="w-3 h-3 text-purple-500" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Search */}
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search sessions, invoices..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Sessions */}
          <div className="flex-1 overflow-y-auto px-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Recent Sessions</h3>
              <button className="text-blue-600 hover:bg-blue-50 p-1 rounded-lg">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-2">
              {mockSessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => setSelectedSession(session.id)}
                  className={`p-4 rounded-xl cursor-pointer transition-all ${
                    selectedSession === session.id
                      ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 shadow-md'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900">{session.name}</h4>
                        {session.status === 'completed' ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
                        )}
                      </div>
                      <div className="flex items-center space-x-3 mt-2">
                        <span className="text-xs text-gray-500">{session.date}</span>
                        <span className="text-xs font-semibold text-gray-700">{session.value}</span>
                        <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-600">
                          {session.stage}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1">
                            <Bot className="w-3 h-3 text-purple-500" />
                            <span className="text-xs font-medium text-purple-600">{session.aiScore}%</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <TrendingUp className="w-3 h-3 text-green-500" />
                            <span className="text-xs font-medium text-green-600">{session.probability}%</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FileText className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">{session.invoices.length}</span>
                        </div>
                      </div>
                      {selectedSession === session.id && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <div className="flex space-x-2">
                            <button className="flex-1 text-xs bg-blue-600 text-white py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
                              View Details
                            </button>
                            <button className="flex-1 text-xs bg-gray-100 text-gray-700 py-1.5 rounded-lg hover:bg-gray-200 transition-colors">
                              Edit
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Templates Section */}
            <div className="mt-6 mb-4">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Quick Templates</h3>
              <div className="space-y-2">
                {proposalTemplates.map((template) => (
                  <div
                    key={template.id}
                    onClick={() => applyTemplate(template)}
                    className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <template.icon className="w-5 h-5 text-gray-600" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{template.name}</p>
                      <p className="text-xs text-gray-500">{template.tiles.length} pre-configured tiles</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Collaborators */}
          <div className="p-4 border-t border-gray-200/50">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Collaborators</h3>
              <button className="text-blue-600 hover:bg-blue-50 p-1 rounded">
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <div className="flex -space-x-2">
              {collaborators.map((collaborator) => (
                <div
                  key={collaborator.id}
                  className={`w-8 h-8 rounded-full bg-${collaborator.color}-100 border-2 border-white flex items-center justify-center text-sm font-medium relative`}
                  title={collaborator.name}
                >
                  {collaborator.avatar}
                  {collaborator.active && (
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
              ))}
              <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs font-medium text-gray-600">
                +2
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Dashboard Canvas */}
          <DashboardCanvas
            tiles={tiles}
            viewMode={viewMode}
            selectedTileId={selectedTileId}
            comments={tileComments}
            showGrid={false}
            animationsEnabled={animationsEnabled}
            currentTheme={currentTheme}
            collaborators={collaborators as any}
            magneticPoints={magneticPoints}
            onTileSelect={setSelectedTileId}
            onTileRemove={(id) => removeTile(parseInt(id))}
            onTileDuplicate={(id) => duplicateTile(parseInt(id))}
            onTileResize={(id, width, height) => handleResize(parseInt(id), width, height)}
            onTileMove={(id, x, y) => handleMove(parseInt(id), x, y)}
            onAddComment={addComment}
          />
        </div>

        {/* Bottom Toolbar */}
        <TileToolbar
          tileTypes={tileTypes}
          expanded={toolbarExpanded}
          onToggleExpanded={() => setToolbarExpanded(!toolbarExpanded)}
          onAddTile={handleAddTileFromToolbar}
          sidebarWidth={sidebarWidth}
        />
      </div>
    </div>
  );
};

export default ProposalMachine;