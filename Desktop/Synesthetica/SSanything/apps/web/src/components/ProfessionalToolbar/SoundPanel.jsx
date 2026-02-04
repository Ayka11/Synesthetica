import React, { useState } from 'react';
import { Panel } from './Panel';
import * as Icons from 'lucide-react';

export const SoundPanel = ({ 
  soundEnabled, 
  onSoundToggle,
  volume,
  onVolumeChange,
  sonificationMode,
  onSonificationModeChange,
  currentInstrument,
  onInstrumentChange,
  attack,
  onAttackChange,
  decay,
  onDecayChange,
  sustain,
  onSustainChange,
  release,
  onReleaseChange
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const SynthIcon = Icons.AudioWaveform || Icons.Music2 || Icons.Music;
  
  const instruments = [
    { id: 'piano', name: 'Piano', icon: Icons.Piano, description: 'Classic piano sound' },
    { id: 'guitar', name: 'Guitar', icon: Icons.Guitar, description: 'Acoustic guitar' },
    { id: 'violin', name: 'Violin', icon: Icons.Violin, description: 'Classical violin' },
    { id: 'trumpet', name: 'Trumpet', icon: Icons.Trumpet, description: 'Brass trumpet' },
    { id: 'drums', name: 'Drums', icon: Icons.Drum, description: 'Percussion kit' },
    { id: 'synth', name: 'Synth', icon: SynthIcon, description: 'Synthesizer' }
  ];

  const sonificationModes = [
    { id: 'simple', name: 'Simple', description: 'Basic tone mapping' },
    { id: 'timeline', name: 'Timeline', description: 'Time-based playback' },
    { id: 'colorfield', name: 'Color Field', description: 'Spatial audio mapping' },
    { id: 'harmonic', name: 'Harmonic', description: 'Multi-tone harmony' }
  ];

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    // Here you would trigger actual audio playback
  };

  return (
    <Panel title="Sound" defaultWidth={300} minWidth={260} maxWidth={340}>
      {/* Sound Toggle */}
      <div className="mb-4">
        <button
          onClick={onSoundToggle}
          className={`
            w-full p-3 rounded-lg border-2 transition-all flex items-center justify-between
            ${soundEnabled
              ? 'border-green-500/30 bg-green-500/10 hover:bg-green-500/20'
              : 'border-red-500/30 bg-red-500/10 hover:bg-red-500/20'
            }
          `}
        >
          <div className="flex items-center gap-2">
            {soundEnabled ? (
              <Volume2 className="text-green-400" size={18} />
            ) : (
              <VolumeX className="text-red-400" size={18} />
            )}
            <span className={`text-sm font-medium ${soundEnabled ? 'text-green-400' : 'text-red-400'}`}>
              {soundEnabled ? 'Sound Enabled' : 'Sound Disabled'}
            </span>
          </div>
          <div className={`w-12 h-6 rounded-full transition-colors ${
            soundEnabled ? 'bg-green-500' : 'bg-red-500'
          }`}>
            <div
              className={`w-5 h-5 bg-white rounded-full transition-transform ${
                soundEnabled ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </div>
        </button>
      </div>

      {/* Volume Control */}
      {soundEnabled && (
        <div className="mb-4 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-white/70 uppercase tracking-wider">
              Volume
            </label>
            <span className="text-xs text-white/50 font-mono bg-white/10 px-2 py-1 rounded">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-green-500"
          />
        </div>
      )}

      {/* Instrument Selection */}
      {soundEnabled && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">
            Instrument
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {instruments.map((instrument) => (
              <button
                key={instrument.id}
                onClick={() => onInstrumentChange?.(instrument.id)}
                className={`
                  p-2 rounded-lg border-2 transition-all hover:scale-105 active:scale-95 flex flex-col items-center gap-1
                  ${currentInstrument === instrument.id
                    ? 'border-indigo-500 bg-indigo-500/20 shadow-lg shadow-indigo-500/30'
                    : 'border-white/20 hover:border-white/40 bg-white/5'
                  }
                `}
                title={instrument.description}
              >
                <instrument.icon size={16} />
                <span className="text-xs text-white/80">{instrument.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ADSR Envelope */}
      {soundEnabled && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-2">
            ADSR Envelope
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-white/60">Attack</label>
                <span className="text-xs text-white/40 font-mono">{attack.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.01"
                value={attack}
                onChange={(e) => onAttackChange?.(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-white/60">Decay</label>
                <span className="text-xs text-white/40 font-mono">{decay.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0"
                max="2"
                step="0.01"
                value={decay}
                onChange={(e) => onDecayChange?.(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-white/60">Sustain</label>
                <span className="text-xs text-white/40 font-mono">{Math.round(sustain * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={sustain}
                onChange={(e) => onSustainChange?.(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-white/60">Release</label>
                <span className="text-xs text-white/40 font-mono">{release.toFixed(2)}s</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="0.01"
                value={release}
                onChange={(e) => onReleaseChange?.(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Audio Controls */}
      {soundEnabled && (
        <div className="flex gap-2">
          <button
            onClick={handlePlayPause}
            className="flex-1 p-2 rounded-lg border-2 border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 transition-all flex items-center justify-center gap-1 text-xs text-indigo-400"
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          
          <button
            className="p-2 rounded-lg border-2 border-white/20 bg-white/5 hover:bg-white/10 transition-all"
            title="Audio Settings"
          >
            <Settings size={14} className="text-white/60" />
          </button>
          
          <button
            className="p-2 rounded-lg border-2 border-white/20 bg-white/5 hover:bg-white/10 transition-all"
            title="Headphones"
          >
            <Headphones size={14} className="text-white/60" />
          </button>
        </div>
      )}
    </Panel>
  );
};
