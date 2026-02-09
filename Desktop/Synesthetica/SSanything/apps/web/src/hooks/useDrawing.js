import { useCallback } from "react";

export const useDrawing = ({
  canvasRef,
  ctxRef,
  isDrawing,
  color,
  brushSize,
  brushType,
  instrument,
  attack,
  decay,
  sustain,
  release,
  playTone,
  saveHistory,
  getCoords,
  sonificationMode = 'timeline',
  onDrawingStart,
  onDrawingActivity,
  onDrawingEnd,
}) => {
  const startDrawing = useCallback(
    (e) => {
      const { x, y } = getCoords(e);
      isDrawing.current = true;
      ctxRef.current.beginPath();
      ctxRef.current.moveTo(x, y);
      
      // Notify drawing start for completion detection
      if (onDrawingStart) {
        onDrawingStart();
      }
      
      draw(e);
    },
    [getCoords, ctxRef, isDrawing, onDrawingStart],
  );

  const draw = useCallback(
    (e) => {
      if (!isDrawing.current) return;
      const { x, y } = getCoords(e);

      const ctx = ctxRef.current;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = brushSize;

      // Handle different brush types
      if (brushType === "spray") {
        for (let i = 0; i < brushSize; i++) {
          const offset = Math.random() * brushSize - brushSize / 2;
          const angle = Math.random() * Math.PI * 2;
          ctx.fillRect(
            x + Math.cos(angle) * offset,
            y + Math.sin(angle) * offset,
            1,
            1,
          );
        }
      } else if (brushType === "square") {
        ctx.lineCap = "butt";
        ctx.lineJoin = "miter";
        ctx.lineTo(x, y);
        ctx.stroke();
      } else if (brushType === "triangle") {
        // Draw triangular brush strokes
        ctx.lineCap = "butt";
        ctx.lineJoin = "miter";
        const size = brushSize / 2;
        ctx.beginPath();
        ctx.moveTo(x - size, y + size);
        ctx.lineTo(x + size, y + size);
        ctx.lineTo(x, y - size);
        ctx.closePath();
        ctx.fill();
      } else if (brushType === "star") {
        // Draw star brush
        const spikes = 5;
        const outerRadius = brushSize / 2;
        const innerRadius = brushSize / 4;
        let rotation = Math.PI / 2 * 3;
        let xPoint = x;
        let yPoint = y;
        const step = Math.PI / spikes;

        ctx.beginPath();
        ctx.moveTo(x, y - outerRadius);
        for (let i = 0; i < spikes; i++) {
          xPoint = x + Math.cos(rotation) * outerRadius;
          yPoint = y + Math.sin(rotation) * outerRadius;
          ctx.lineTo(xPoint, yPoint);
          rotation += step;

          xPoint = x + Math.cos(rotation) * innerRadius;
          yPoint = y + Math.sin(rotation) * innerRadius;
          ctx.lineTo(xPoint, yPoint);
          rotation += step;
        }
        ctx.lineTo(x, y - outerRadius);
        ctx.closePath();
        ctx.fill();
      } else if (brushType === "cross") {
        // Draw cross brush
        const size = brushSize / 2;
        ctx.fillRect(x - 1, y - size, 2, size * 2);
        ctx.fillRect(x - size, y - 1, size * 2, 2);
      } else if (brushType === "sawtooth") {
        // Draw jagged sawtooth pattern
        ctx.lineCap = "butt";
        ctx.lineJoin = "miter";
        const teeth = Math.floor(brushSize / 4);
        const toothSize = brushSize / teeth;
        
        ctx.beginPath();
        for (let i = 0; i < teeth; i++) {
          const offset = i * toothSize;
          ctx.moveTo(x + offset, y + (i % 2 === 0 ? toothSize : -toothSize));
          ctx.lineTo(x + offset + toothSize, y + (i % 2 === 0 ? -toothSize : toothSize));
        }
        ctx.stroke();
      } else if (brushType === "calligraphy") {
        // Draw calligraphy brush with angled stroke
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = brushSize;
        ctx.globalAlpha = 0.8;
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      } else if (brushType === "marker") {
        // Draw marker-like thick stroke
        ctx.lineCap = "square";
        ctx.lineJoin = "miter";
        ctx.lineWidth = brushSize * 1.5;
        ctx.globalAlpha = 0.9;
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      } else if (brushType === "pencil") {
        // Draw pencil with texture
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = brushSize * 0.7;
        ctx.globalAlpha = 0.7;
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      } else {
        // Default round brush
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      // Real-time Sound with selected instrument and ADSR envelope
      let frequency;
      
      if (sonificationMode === 'timeline') {
        // Timeline mode: frequency based on vertical position
        frequency = 220 * Math.pow(2, (1 - y / canvasRef.current.height) * 3); // 3 octaves
      } else if (sonificationMode === 'colorfield') {
        // Color Field mode: spatial frequency mapping
        const imageData = ctxRef.current.getImageData(x - 1, y - 1, 1, 1);
        const r = imageData.data[0];
        const g = imageData.data[1];
        const b = imageData.data[2];
        const brightness = (r + g + b) / 3;
        // Add spatial variation based on position
        const spatialModulation = (x / canvasRef.current.width) * 200; // 0-200Hz spatial variation
        frequency = 200 + (brightness / 255) * 800 + spatialModulation;
      } else if (sonificationMode === 'harmonic') {
        // Harmonic mode: musical frequency mapping
        const imageData = ctxRef.current.getImageData(x - 1, y - 1, 1, 1);
        const r = imageData.data[0];
        const g = imageData.data[1];
        const b = imageData.data[2];
        const brightness = (r + g + b) / 3;
        // Map to musical frequencies (C major scale approximations)
        const baseFreq = 261.63; // C4
        const musicalRatio = 1 + (brightness / 255) * 2; // Up to 3 octaves
        frequency = baseFreq * musicalRatio;
      } else {
        // Simple mode: basic color to frequency mapping
        const imageData = ctxRef.current.getImageData(x - 1, y - 1, 1, 1);
        const r = imageData.data[0];
        const g = imageData.data[1];
        const b = imageData.data[2];
        const brightness = (r + g + b) / 3;
        frequency = 200 + (brightness / 255) * 1000; // 200-1200 Hz range based on color brightness
      }
      
      const noteDuration = attack + decay + release; // Total duration based on ADSR
      
      // In Color Harmony mode, center the panning
      const panPosition = sonificationMode === 'timeline' ? x / canvasRef.current.width : 0.5;
      
      // Notify drawing activity for completion detection
      if (onDrawingActivity) {
        onDrawingActivity();
      }
      
      playTone(frequency, instrument, noteDuration, panPosition, {
        attack,
        decay,
        sustain,
        release,
      });
    },
    [
      isDrawing,
      getCoords,
      ctxRef,
      color,
      brushSize,
      brushType,
      canvasRef,
      instrument,
      attack,
      decay,
      sustain,
      release,
      playTone,
      onDrawingActivity,
    ],
  );

  const stopDrawing = useCallback(() => {
    if (isDrawing.current) {
      isDrawing.current = false;
      saveHistory();
      
      // Notify drawing end for completion detection
      if (onDrawingEnd) {
        onDrawingEnd();
      }
    }
  }, [isDrawing, saveHistory, onDrawingEnd]);

  return {
    startDrawing,
    draw,
    stopDrawing,
  };
};
