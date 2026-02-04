import React, { useRef, useState, useEffect, useCallback } from 'react';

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
  width = 800,
  height = 600
}) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [audioContext, setAudioContext] = useState(null);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

  // Initialize audio context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      setAudioContext(new AudioContext());
    }
  }, []);

  // Play sound when color changes
  const playColorSound = useCallback((color) => {
    if (!soundEnabled || !audioContext) return;
    
    try {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      // Map color to frequency (simple implementation)
      const hex = color.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      const brightness = (r + g + b) / 3;
      const frequency = 200 + (brightness / 255) * 800; // 200-1000Hz range
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.type = currentInstrument === 'piano' ? 'sine' : 'square';
      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }, [soundEnabled, audioContext, currentInstrument, volume]);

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
    startDrawing(e);
    playColorSound(currentColor);
  };

  const handleMouseMove = (e) => {
    draw(e);
  };

  const handleMouseUp = () => {
    stopDrawing();
  };

  // Handle touch events for mobile
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY
    });
    startDrawing(mouseEvent);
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
      {/* Canvas */}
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
      
      {/* Canvas Controls */}
      <div className="absolute top-4 left-4 bg-gray-800/90 backdrop-blur-sm rounded-lg p-3 border border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="text-sm text-white">
            <span className="font-medium">Canvas:</span> {width}x{height}
          </div>
          <button
            onClick={clearCanvas}
            className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-xs rounded transition-colors"
          >
            Clear
          </button>
        </div>
        
        <div className="text-xs text-gray-400 space-y-1">
          <div>Current Color: <span className="text-white font-mono">{currentColor}</span></div>
          <div>Brush: <span className="text-white">{selectedBrush}</span></div>
          <div>Size: <span className="text-white">{brushSize}px</span></div>
          <div>Sound: <span className={soundEnabled ? 'text-green-400' : 'text-gray-500'}>{soundEnabled ? 'ON' : 'OFF'}</span></div>
          <div>Mode: <span className="text-blue-400">{sonificationMode}</span></div>
        </div>
      </div>
    </div>
  );
};
