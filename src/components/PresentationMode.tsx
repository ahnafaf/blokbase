import React from 'react';
import { X, ChevronUp } from 'lucide-react';
import { TileData, ViewMode } from './tiles/types';
import { ThemeStyles } from '../types/proposal.types';

interface PresentationModeProps {
  tiles: TileData[];
  currentSlide: number;
  viewMode: ViewMode;
  currentTheme: ThemeStyles;
  onExitPresentation: () => void;
  onNextSlide: () => void;
  onPrevSlide: () => void;
}

const PresentationMode: React.FC<PresentationModeProps> = ({
  tiles,
  currentSlide,
  viewMode,
  currentTheme,
  onExitPresentation,
  onNextSlide,
  onPrevSlide
}) => {
  const currentTile = tiles[currentSlide];
  
  if (!currentTile) {
    onExitPresentation();
    return null;
  }

  const Icon = currentTile.icon;
  const preview = viewMode === 'customer' ? currentTile.preview.customer : currentTile.preview.internal;

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      {/* Header */}
      <div className="absolute top-4 right-4 flex items-center space-x-4">
        <span className="text-white text-sm">
          {currentSlide + 1} / {tiles.length}
        </span>
        <button
          onClick={onExitPresentation}
          className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Content */}
      <div className="max-w-4xl w-full mx-auto p-8">
        <div className={`${currentTheme.card} rounded-2xl shadow-2xl p-12 transform transition-all duration-500`}>
          <div className="flex items-center space-x-4 mb-8">
            <div className={`p-4 rounded-xl bg-gradient-to-br from-${currentTile.color}-500 to-${currentTile.color}-600`}>
              <Icon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{currentTile.name}</h2>
              <p className="text-lg text-gray-600 mt-1">{preview.title}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="text-5xl font-bold text-gray-900">{preview.value}</div>
            {preview.trend && (
              <div className="text-2xl text-green-600 font-medium">{preview.trend}</div>
            )}
            {preview.detail && (
              <p className="text-xl text-gray-700">{preview.detail}</p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-4">
        <button
          onClick={onPrevSlide}
          disabled={currentSlide === 0}
          className="text-white hover:bg-white/20 p-3 rounded-lg transition-colors disabled:opacity-50"
        >
          <ChevronUp className="w-6 h-6 rotate-[-90deg]" />
        </button>
        <button
          onClick={onNextSlide}
          disabled={currentSlide === tiles.length - 1}
          className="text-white hover:bg-white/20 p-3 rounded-lg transition-colors disabled:opacity-50"
        >
          <ChevronUp className="w-6 h-6 rotate-90" />
        </button>
      </div>
    </div>
  );
};

export default PresentationMode;