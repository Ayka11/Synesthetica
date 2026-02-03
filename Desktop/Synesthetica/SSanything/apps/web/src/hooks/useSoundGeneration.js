import { useState } from "react";
import { toast } from "sonner";

export const useSoundGeneration = (canvasRef, ctxRef, user) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSound = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    const canvas = canvasRef.current;
    const imageData = ctxRef.current.getImageData(
      0,
      0,
      canvas.width,
      canvas.height,
    );

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({
          imageData: Array.from(imageData.data),
          width: canvas.width,
          height: canvas.height,
          isPro: user?.tier === "pro",
        }),
      });
      const data = await res.json();

      // Download WAV
      const blob = await (
        await fetch(`data:audio/wav;base64,${data.audio}`)
      ).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `synesthetica_${Date.now()}.wav`;
      a.click();

      if (data.midi) {
        const midiBlob = await (
          await fetch(`data:audio/midi;base64,${data.midi}`)
        ).blob();
        const midiUrl = URL.createObjectURL(midiBlob);
        const ma = document.createElement("a");
        ma.href = midiUrl;
        ma.download = `synesthetica_${Date.now()}.mid`;
        ma.click();
      }

      toast.success("Soundscape generated!");
    } catch (err) {
      toast.error("Failed to generate soundscape");
    } finally {
      setIsGenerating(false);
    }
  };

  return { isGenerating, generateSound };
};
