import React, { useState } from 'react';
import { Panel } from './Panel';
import { useToolbarStore } from '../../stores/toolbarStore';
import * as Icons from 'lucide-react';

export const BrushPanel = ({ currentBrush, onBrushChange, brushSize, onBrushSizeChange }) => {
  const [favoriteBrushes, setFavoriteBrushes] = useState([]);
  
  // Brush definitions with icons and descriptions
  const brushes = [
    { id: 'round', name: 'Round', icon: '●', description: 'Soft circular brush', timbre: 'smooth' },
    { id: 'square', name: 'Square', icon: '■', description: 'Hard edged square', timbre: 'sharp' },
    { id: 'sawtooth', name: 'Sawtooth', icon: '⚡', description: 'Jagged textured stroke', timbre: 'bright' },
    { id: 'triangle', name: 'Triangle', icon: '▲', description: 'Angular triangular brush', timbre: 'hollow' },
    { id: 'star', name: 'Star', icon: '★', description: 'Five-pointed star shape', timbre: 'sparkling' },
    { id: 'cross', name: 'Cross', icon: '✚', description: 'Cross-shaped brush', timbre: 'percussive' },
    { id: 'spray', name: 'Spray', icon: '◈', description: 'Spray paint effect', timbre: 'airy' },
    { id: 'calligraphy', name: 'Calligraphy', icon: '✒', description: 'Elegant calligraphy stroke', timbre: 'expressive' },
    { id: 'marker', name: 'Marker', icon: '▬', description: 'Marker-like stroke', timbre: 'bold' },
    { id: 'pencil', name: 'Pencil', icon: '✏', description: 'Soft pencil texture', timbre: 'subtle' }
  ];

  const toggleFavoriteBrush = (brushId) => {
    setFavoriteBrushes(prev => {
      if (prev.includes(brushId)) {
        return prev.filter(id => id !== brushId);
      } else {
        return [...prev, brushId];
      }
    });
  };

  const isFavorite = (brushId) => favoriteBrushes.includes(brushId);

  return (
    <Panel title="Brushes" defaultWidth={280} minWidth={240} maxWidth={320}>
      {/* Brush Grid */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {brushes.map((brush) => (
          <button
            key={brush.id}
            onClick={() => onBrushChange?.(brush.id)}
            className={`
              relative p-3 rounded-lg border-2 transition-all hover:scale-105 active:scale-95
              ${currentBrush === brush.id
                ? 'border-indigo-500 bg-indigo-500/20 shadow-lg shadow-indigo-500/30'
                : 'border-white/20 hover:border-white/40 bg-white/5'
              }
            `}
            title={`${brush.name} - ${brush.description}`}
          >
            <div className="text-2xl mb-1">{brush.icon}</div>
            <div className="text-xs font-medium text-white/80 truncate">{brush.name}</div>
            <div className="text-[10px] text-white/50 truncate">{brush.timbre}</div>
            
            {/* Favorite Button */}
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                toggleFavoriteBrush(brush.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleFavoriteBrush(brush.id);
                }
              }}
              className="absolute top-1 right-1 p-1 rounded-full bg-black/20 hover:bg-black/40 transition-colors cursor-pointer"
              aria-label={isFavorite(brush.id) ? 'Unfavorite brush' : 'Favorite brush'}
            >
              <Icons.Star 
                size={10} 
                className={isFavorite(brush.id) ? 'fill-yellow-400 text-yellow-400' : 'text-white/60'}
              />
            </span>
          </button>
        ))}
      </div>

      {/* Brush Size Control */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
            Brush Size
          </label>
          <span className="text-xs text-white/50 font-mono bg-white/10 px-2 py-1 rounded">
            {brushSize}px
          </span>
        </div>
        
        <input
          type="range"
          min="1"
          max="64"
          value={brushSize}
          onChange={(e) => onBrushSizeChange?.(parseInt(e.target.value))}
          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
        />
        
        {/* Size Presets */}
        <div className="flex gap-2">
          {[1, 5, 10, 20, 40].map((size) => (
            <button
              key={size}
              onClick={() => onBrushSizeChange?.(size)}
              className={`
                flex-1 py-1 text-xs rounded transition-all
                ${brushSize === size
                  ? 'bg-indigo-500 text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
                }
              `}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Brush Preview */}
      <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10">
        <div className="text-xs font-semibold text-white/70 mb-2">Preview</div>
        <div className="flex items-center justify-center h-16 bg-black/20 rounded">
          <div 
            className="rounded-full bg-indigo-500"
            style={{ 
              width: `${brushSize}px`, 
              height: `${brushSize}px`,
              maxWidth: '60px',
              maxHeight: '60px'
            }}
          />
        </div>
      </div>
    </Panel>
  );
};
