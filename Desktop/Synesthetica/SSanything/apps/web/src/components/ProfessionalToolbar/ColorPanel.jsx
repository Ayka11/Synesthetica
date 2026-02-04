import React, { useState, useMemo } from 'react';
import { Panel } from './Panel';
import { ColorTooltip } from '../ui/Tooltip/ColorTooltip';
import { useClipboard } from '../../hooks/useClipboard';
import { useNotifications } from '../../hooks/useNotifications.jsx';
import { RAINBOW_PALETTE, SOLAR_FLARE_PALETTE } from '../../constants/palettes';
import * as Icons from 'lucide-react';
import { ColorSelectionToast } from '../ui/Toast/ColorSelectionToast';

export const ColorPanel = ({ onColorChange, currentColor }) => {
  const [activePalette, setActivePalette] = useState('rainbow');
  const [favoriteColors, setFavoriteColors] = useState([]);
  const PaletteIcon = Icons.Palette;
  const StarIcon = Icons.Star;
  const { copyColor } = useClipboard();
  const { showColorSelection } = useNotifications();

  const getSolarSwatchClassName = (hex) => {
    const base = 'relative p-3 rounded-lg border-2 cursor-pointer transition-all hover:scale-105';
    const selected = currentColor === hex;
    return [
      base,
      selected ? 'border-white shadow-lg shadow-white/30' : 'border-white/20 hover:border-white/40',
    ].join(' ');
  };

  // Group rainbow palette by octaves
  const rainbowOctaves = useMemo(() => {
    const octaves = {};
    RAINBOW_PALETTE.data.forEach(note => {
      const octave = note.name.match(/\d+/)[0];
      if (!octaves[octave]) {
        octaves[octave] = [];
      }
      octaves[octave].push(note);
    });
    return octaves;
  }, []);

  const handleColorSelect = async (color) => {
    onColorChange?.(color.hex);
    await copyColor(color);
    showColorSelection(color);
  };

  const toggleFavorite = (colorHex) => {
    setFavoriteColors(prev => {
      if (prev.includes(colorHex)) {
        return prev.filter(hex => hex !== colorHex);
      } else {
        return [...prev, colorHex];
      }
    });
  };

  const isFavorite = (colorHex) => favoriteColors.includes(colorHex);

  return (
    <Panel title="Colors" defaultWidth={380} minWidth={320} maxWidth={450}>
      {/* Palette Selector */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActivePalette('rainbow')}
          className={`
            flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all
            ${activePalette === 'rainbow' 
              ? 'bg-indigo-500 text-white' 
              : 'bg-white/5 text-white/60 hover:bg-white/10'
            }
          `}
        >
          <PaletteIcon size={14} className="inline mr-1" />
          Rainbow
        </button>
        <button
          onClick={() => setActivePalette('solarFlare')}
          className={`
            flex-1 px-3 py-2 text-xs font-medium rounded-lg transition-all
            ${activePalette === 'solarFlare' 
              ? 'bg-indigo-500 text-white' 
              : 'bg-white/5 text-white/60 hover:bg-white/10'
            }
          `}
        >
          ☀️ Solar
        </button>
      </div>

      {/* Current Color Display */}
      <div className="mb-4 p-3 bg-white/5 rounded-lg border border-white/10">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-full border-2 border-white/30 shadow-lg"
            style={{ backgroundColor: currentColor }}
          />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-mono text-white/80">
              {currentColor?.toUpperCase()}
            </div>
            <div className="text-xs text-white/50">
              Click any color to select
            </div>
          </div>
        </div>
      </div>

      {/* Rainbow Palette */}
      {activePalette === 'rainbow' && (
        <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {Object.entries(rainbowOctaves).map(([octave, notes]) => (
            <div key={octave} className="bg-white/3 rounded-lg p-3 border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-white/70">Octave {octave}</h4>
                <span className="text-[10px] text-white/40">{notes.length} notes</span>
              </div>
              <div className="grid grid-cols-4 gap-4 justify-items-center">
                {notes.map((note) => (
                  <ColorTooltip
                    key={note.name}
                    color={note}
                    showNote={true}
                    showFrequency={true}
                    showOctave={false}
                  >
                    <button
                      onClick={() => handleColorSelect(note)}
                      className={`
                        w-12 h-12 rounded-full border-2 transition-all hover:scale-110 active:scale-95 text-xs font-mono flex items-center justify-center
                        ${currentColor === note.hex
                          ? 'border-white shadow-lg shadow-white/30 ring-2 ring-white/50'
                          : 'border-white/20 hover:border-white/40'
                        }
                      `}
                      style={{ backgroundColor: note.hex }}
                      title={note.name}
                    >
                      <span className="text-white drop-shadow-md font-bold">{note.name.replace(/[0-9]/g, '')}</span>
                    </button>
                  </ColorTooltip>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Solar Flare Palette */}
      {activePalette === 'solarFlare' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {SOLAR_FLARE_PALETTE.data.map((color) => (
              <ColorTooltip
                key={color.name}
                color={color}
                showNote={true}
                showFrequency={true}
              >
                <div
                  className={getSolarSwatchClassName(color.hex)}
                  style={{ backgroundColor: color.hex }}
                  onClick={() => handleColorSelect(color)}
                >
                  <div className="absolute top-1 right-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(color.hex);
                      }}
                      className="p-1 rounded-full bg-black/20 hover:bg-black/40 transition-colors"
                    >
                      <StarIcon 
                        size={10} 
                        className={isFavorite(color.hex) ? 'fill-yellow-400 text-yellow-400' : 'text-white/60'}
                      />
                    </button>
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-white drop-shadow-lg">
                      {color.name}
                    </div>
                    <div className="text-[10px] text-white/80 drop-shadow">
                      {color.closestNote}
                    </div>
                  </div>
                </div>
              </ColorTooltip>
            ))}
          </div>
        </div>
      )}
    </Panel>
  );
};
