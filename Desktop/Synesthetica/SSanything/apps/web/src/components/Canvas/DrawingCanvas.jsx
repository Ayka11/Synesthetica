import React, { useRef, useState, useEffect, useCallback } from 'react';
import { TimeScale } from './TimeScale';

export const DrawingCanvas = ({ 
  currentColor = '#ff0000',
  brushSize = 5,
  selectedBrush = 'round',
  onColorChange,
  onBrushSizeChange,
  onBrushChange,
  soundEnabled = true,
  volume = 0.5,
  sonificationMode = 'simple',
  currentInstrument = 'piano',
  adsr = { attack: 0.1, decay: 0.2, sustain: 0.7, release: 0.3 },
  externalCanvasRef,
  externalCtxRef,
  width = 800,
  height = 600,
  visualZoom = 1,
  duration = 180, // Default 3 minutes
  currentTime = 0,
  onTimeSeek
}) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [audioContext, setAudioContext] = useState(null);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!externalCanvasRef) return;
    externalCanvasRef.current = canvasRef.current;
  }, [externalCanvasRef]);

  useEffect(() => {
    if (!externalCtxRef) return;
    const ctx = canvasRef.current?.getContext?.('2d') ?? null;
    externalCtxRef.current = ctx;
  }, [externalCtxRef]);

  // Initialize audio context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log('Initializing audio context...');
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      console.log('Audio context created:', ctx.state);
      setAudioContext(ctx);
      
      // Test audio context with a simple beep
      const testOsc = ctx.createOscillator();
      const testGain = ctx.createGain();
      testOsc.connect(testGain);
      testGain.connect(ctx.destination);
      testOsc.frequency.setValueAtTime(440, ctx.currentTime);
      testGain.gain.setValueAtTime(0.1, ctx.currentTime);
      testGain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      testOsc.start(ctx.currentTime);
      testOsc.stop(ctx.currentTime + 0.1);
      console.log('Test beep played');
    }
  }, []);

  // Play sound when color changes
  const playColorSound = useCallback((color, x, y) => {
    console.log('playColorSound called:', { soundEnabled, audioContext: !!audioContext, sonificationMode, color, x, y });
    
    if (!soundEnabled || !audioContext) {
      console.log('Sound disabled or no audio context');
      return;
    }
    if (sonificationMode === 'off') {
      console.log('Sonification mode is off');
      return;
    }
    
    try {
      if (audioContext.state === 'suspended') {
        console.log('Resuming suspended audio context');
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      let frequency;
      
      // Generate frequency based on sonification mode
      if (sonificationMode === 'timeline') {
        // Timeline mode: frequency based on vertical position
        frequency = 220 * Math.pow(2, (1 - y / height) * 3); // 3 octaves
      } else if (sonificationMode === 'colorfield') {
        // Color Field mode: spatial frequency mapping
        const hex = color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        const brightness = (r + g + b) / 3;
        // Add spatial variation based on position
        const spatialModulation = (x / width) * 200; // 0-200Hz spatial variation
        frequency = 200 + (brightness / 255) * 800 + spatialModulation;
      } else if (sonificationMode === 'harmonic') {
        // Harmonic mode: multi-tone frequency based on color harmony
        const hex = color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        const brightness = (r + g + b) / 3;
        // Map to musical frequencies (C major scale approximations)
        const baseFreq = 261.63; // C4
        const musicalRatio = 1 + (brightness / 255) * 2; // Up to 3 octaves
        frequency = baseFreq * musicalRatio;
      } else {
        // Simple mode: basic color to frequency mapping
        const hex = color.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        const brightness = (r + g + b) / 3;
        frequency = 200 + (brightness / 255) * 800; // 200-1000Hz range
      }
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      const instrumentToType = (instrument) => {
        switch (instrument) {
          case 'piano':
          case 'violin':
            return 'sine';
          case 'guitar':
            return 'triangle';
          case 'trumpet':
            return 'sawtooth';
          case 'drums':
            return 'square';
          case 'synth':
          default:
            return 'sawtooth';
        }
      };

      oscillator.type = instrumentToType(currentInstrument);
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);

      const now = audioContext.currentTime;
      const attack = Math.max(0, adsr?.attack ?? 0);
      const decay = Math.max(0, adsr?.decay ?? 0);
      const sustain = Math.max(0, Math.min(1, adsr?.sustain ?? 0.7));
      const release = Math.max(0, adsr?.release ?? 0);

      const peak = Math.max(0, Math.min(1, volume));
      const sustainLevel = peak * sustain;
      const noteLength = 0.2;
      const hold = Math.max(0, noteLength - attack - decay);
      const stopAt = now + attack + decay + hold + release;

      // Add panning for timeline mode
      let panNode;
      if (sonificationMode === 'timeline' && x !== undefined && y !== undefined) {
        panNode = audioContext.createStereoPanner();
        panNode.pan.setValueAtTime((x / width) * 2 - 1, now); // -1 to 1
        oscillator.connect(gainNode);
        gainNode.connect(panNode);
        panNode.connect(audioContext.destination);
      } else {
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
      }

      gainNode.gain.cancelScheduledValues(now);
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(peak, now + attack);
      gainNode.gain.linearRampToValueAtTime(sustainLevel, now + attack + decay);
      gainNode.gain.setValueAtTime(sustainLevel, now + attack + decay + hold);
      gainNode.gain.linearRampToValueAtTime(0.0001, stopAt);
      
      oscillator.start(now);
      oscillator.stop(stopAt);
      
      console.log('Sound played successfully:', { frequency, duration: noteLength, instrument: currentInstrument });
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }, [soundEnabled, audioContext, sonificationMode, currentInstrument, volume, adsr, width, height]);

  // Get mouse position relative to canvas
  const getMousePos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  // Start drawing
  const startDrawing = (e) => {
    const pos = getMousePos(e);
    setIsDrawing(true);
    setLastPosition(pos);
    
    const ctx = canvasRef.current.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  // Draw on canvas
  const draw = (e) => {
    if (!isDrawing || !canvasRef.current) return;
    
    const ctx = canvasRef.current.getContext('2d');
    const pos = getMousePos(e);
    
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    
    // Apply brush type
    switch (selectedBrush) {
      case 'round':
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        break;
      case 'square':
        ctx.lineCap = 'square';
        ctx.lineJoin = 'miter';
        break;
      case 'spray':
        ctx.globalAlpha = 0.1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        break;
      default:
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
    }
    
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setLastPosition(pos);
  };

  // Stop drawing
  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Handle mouse events
  const handleMouseDown = (e) => {
    console.log('Mouse down event');
    startDrawing(e);
    const pos = getMousePos(e);
    console.log('Playing sound on mouse down:', pos);
    playColorSound(currentColor, pos.x, pos.y);
  };

  const handleMouseMove = (e) => {
    draw(e);
  };

  const handleMouseUp = () => {
    stopDrawing();
  };

  // Handle touch events for mobile
  const handleTouchStart = (e) => {
    console.log('Touch start event');
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    startDrawing(mouseEvent);
    const pos = getMousePos(mouseEvent);
    console.log('Playing sound on touch start:', pos);
    playColorSound(currentColor, pos.x, pos.y);
  };

  const handleTouchMove = (e) => {
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    draw(mouseEvent);
  };

  const handleTouchEnd = () => {
    stopDrawing();
  };

  // Clear canvas
  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext('2d');
    ctx.clearRect(0, 0, width, height);
  };

  return (
    <div className="relative bg-gray-900 rounded-lg shadow-2xl overflow-hidden">
      {/* Canvas with Visual Zoom */}
      <div 
        style={{ 
          transform: `scale(${visualZoom})`,
          transformOrigin: 'center',
          transition: 'transform 0.2s ease'
        }}
      >
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="border border-gray-700 cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={stopDrawing}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      </div>
      
      {/* Time Scale */}
      <TimeScale
        sonificationMode={sonificationMode}
        duration={duration}
        currentTime={currentTime}
        visualZoom={visualZoom}
        onSeek={onTimeSeek}
      />
    </div>
  );
};
