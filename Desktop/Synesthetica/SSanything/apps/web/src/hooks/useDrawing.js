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
  sonificationMode = 'timeline', // Add sonification mode parameter
}) => {
  const startDrawing = useCallback(
    (e) => {
      const { x, y } = getCoords(e);
      isDrawing.current = true;
      ctxRef.current.beginPath();
      ctxRef.current.moveTo(x, y);
      draw(e);
    },
    [getCoords, ctxRef, isDrawing],
  );

  const draw = useCallback(
    (e) => {
      if (!isDrawing.current) return;
      const { x, y } = getCoords(e);

      const ctx = ctxRef.current;
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = brushType === "square" ? "butt" : "round";

      if (brushType === "spray") {
        for (let i = 0; i < brushSize; i++) {
          const offset = Math.random() * brushSize - brushSize / 2;
          const angle = Math.random() * Math.PI * 2;
          ctx.fillStyle = color;
          ctx.fillRect(
            x + Math.cos(angle) * offset,
            y + Math.sin(angle) * offset,
            1,
            1,
          );
        }
      } else {
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      // Real-time Sound with selected instrument and ADSR envelope
      let frequency;
      
      if (sonificationMode === 'timeline') {
        // Timeline mode: frequency based on vertical position
        frequency = 220 * Math.pow(2, (1 - y / canvasRef.current.height) * 3); // 3 octaves
      } else {
        // Color Harmony mode: frequency based on color only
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
    ],
  );

  const stopDrawing = useCallback(() => {
    if (isDrawing.current) {
      isDrawing.current = false;
      saveHistory();
    }
  }, [isDrawing, saveHistory]);

  return {
    startDrawing,
    draw,
    stopDrawing,
  };
};
