import React, { useState, useMemo } from 'react';
import { useToolbarStore } from '../../stores/toolbarStore';
import { ColorTooltip } from '../ui/Tooltip/ColorTooltip';
import { useClipboard } from '../../hooks/useClipboard';
import { useNotifications } from '../../hooks/useNotifications.jsx';
import { RAINBOW_PALETTE, SOLAR_FLARE_PALETTE } from '../../constants/palettes';
import * as Icons from 'lucide-react';
import { ColorSelectionToast } from '../ui/Toast/ColorSelectionToast';

export const ColorPanel = () => {
  const {
    currentColor,
    setCurrentColor,
    favoriteColors,
    toggleFavoriteColor,
  } = useToolbarStore();
  const [activePalette, setActivePalette] = useState('rainbow');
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
    setCurrentColor(color.hex);
    await copyColor(color);
    showColorSelection(color);
  };

  const isFavorite = (colorHex) => favoriteColors.includes(colorHex);

  return (
    <div className="space-y-4">
      {/* Palette Tabs */}
      <div className="flex gap-1 p-1 bg-gray-700 rounded-lg">
        <button
          onClick={() => setActivePalette('rainbow')}
          className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors ${
            activePalette === 'rainbow'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:text-white hover:bg-gray-600'
          }`}
        >
          Rainbow
        </button>
        <button
          onClick={() => setActivePalette('solar')}
          className={`flex-1 px-2 py-1 text-xs font-medium rounded transition-colors ${
            activePalette === 'solar'
              ? 'bg-orange-600 text-white'
              : 'text-gray-300 hover:text-white hover:bg-gray-600'
          }`}
        >
          Solar
        </button>
      </div>

      {/* Current Color Display */}
      <div className="flex items-center gap-3 p-3 bg-gray-700 rounded-lg">
        <div
          className="w-12 h-12 rounded-lg border-2 border-white/20 shadow-inner"
          style={{ backgroundColor: currentColor }}
        />
        <div className="flex-1">
          <div className="text-xs font-mono text-gray-300 uppercase tracking-wide">{currentColor}</div>
          <div className="text-xs text-gray-400">Current</div>
        </div>
        <button
          onClick={() => toggleFavoriteColor(currentColor)}
          className="p-1.5 text-gray-400 hover:text-yellow-400 transition-colors"
          title={isFavorite(currentColor) ? 'Remove from favorites' : 'Add to favorites'}
        >
          <StarIcon size={16} fill={isFavorite(currentColor) ? 'currentColor' : 'none'} />
        </button>
      </div>

      {/* Favorites */}
      {favoriteColors.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">Favorites</h3>
          <div className="grid grid-cols-4 gap-2">
            {favoriteColors.map((hex) => (
              <button
                key={hex}
                className={`aspect-square rounded-lg border-2 transition-all hover:scale-105 ${
                  currentColor === hex
                    ? 'border-white shadow-lg shadow-white/30'
                    : 'border-white/20 hover:border-white/40'
                }`}
                style={{ backgroundColor: hex }}
                onClick={() => setCurrentColor(hex)}
                title={hex}
              >
                <div className="relative w-full h-full">
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleFavoriteColor(hex); }}
                    className="absolute -top-1 -right-1 p-0.5 bg-gray-800 rounded-full text-gray-400 hover:text-yellow-400"
                          />
                        </ColorTooltip>
                      );
                    })}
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
                            toggleFavoriteColor(color.hex);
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

          {/* Monochrome Palette */}
          {activePalette === 'monochrome' && (
            <div className="grid grid-cols-6 gap-2">
              {[
                { name: 'Black', hex: '#000000' },
                { name: 'Charcoal', hex: '#1f2937' },
                { name: 'Slate', hex: '#374151' },
                { name: 'Gray', hex: '#6b7280' },
                { name: 'Silver', hex: '#d1d5db' },
                { name: 'White', hex: '#ffffff' },
              ].map((color) => (
                <ColorTooltip key={color.name} color={color}>
                  <div
                    className={getSolarSwatchClassName(color.hex)}
                    style={{ backgroundColor: color.hex }}
                    onClick={() => handleColorSelect(color)}
                    title={color.name}
                  />
                </ColorTooltip>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
