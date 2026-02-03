import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import useUser from "@/utils/useUser";
import { useMutation } from "@tanstack/react-query";
import { useAudioEngine } from "@/hooks/useAudioEngine";
import { useCanvas } from "@/hooks/useCanvas";
import { useDrawing } from "@/hooks/useDrawing";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useSoundGeneration } from "@/hooks/useSoundGeneration";
import { Header } from "@/components/Header/Header";
import { Sidebar } from "@/components/Sidebar/Sidebar";
import { Canvas } from "@/components/Canvas/Canvas";
import { CanvasControls } from "@/components/Canvas/CanvasControls";
import { OnboardingModal } from "@/components/OnboardingModal/OnboardingModal";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { ThemeProvider, useTheme } from "@/contexts/ThemeContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";

export default function SynestheticaPage() {
  const { data: user, loading: userLoading } = useUser();
  const navigate = useNavigate();
  const { theme } = useTheme();

  // ── Drawing & sound states ───────────────────────────────────────
  const [color, setColor] = useState("#8b5cf6");
  const [brushSize, setBrushSize] = useState(16);
  const [brushType, setBrushType] = useState("round");
  const [instrument, setInstrument] = useState("piano");

  // Sonification mode – initialize from storage to prevent flash
  const [sonificationMode, setSonificationMode] = useState<'timeline' | 'colorfield'>(() => {
    const saved = localStorage.getItem("synesthetica_sonification_mode");
    return saved && ["timeline", "colorfield"].includes(saved)
      ? (saved as 'timeline' | 'colorfield')
      : "timeline";
  });

  // ADSR
  const [attack, setAttack] = useState(0.02);
  const [decay, setDecay] = useState(0.1);
  const [sustain, setSustain] = useState(0.7);
  const [release, setRelease] = useState(0.15);

  // UI states
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Audio engine
  const { playTone, setVolume, toggleMute } = useAudioEngine();

  // Volume + mute (centralized handler)
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    setVolume(v); // from audio engine
  }, [setVolume]);

  const handleToggleMute = useCallback(() => {
    const newMuted = toggleMute();
    setIsMuted(newMuted);
  }, [toggleMute]);

  // Canvas hooks
  const {
    canvasRef,
    ctxRef,
    isDrawing,
    history,
    historyStep,
    saveHistory,
    undo,
    redo,
    clearCanvas,
    getCoords,
    canUndo,
    canRedo,
  } = useCanvas();

  const { startDrawing, draw, stopDrawing } = useDrawing({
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
    sonificationMode,
  });

  const { isGenerating, generateSound } = useSoundGeneration(canvasRef, ctxRef, user);

  // ── Effects ────────────────────────────────────────────────────────
  // Persist sonification mode
  useEffect(() => {
    localStorage.setItem("synesthetica_sonification_mode", sonificationMode);
  }, [sonificationMode]);

  // Onboarding
  useEffect(() => {
    if (localStorage.getItem("synesthetica_onboarding")) {
      setShowOnboarding(false);
    }
  }, []);

  // Keyboard shortcuts
  useKeyboardShortcuts(undo, redo);

  // ── Save mutation (using toBlob + FormData – much better than base64) ──
  const saveToCloud = useMutation({
    mutationFn: async () => {
      if (!user) {
        toast.error("Please sign in to save to cloud");
        return;
      }

      if (!canvasRef.current) return;

      setIsSaving(true);

      return new Promise<void>((resolve, reject) => {
        canvasRef.current!.toBlob(
          async (blob) => {
            if (!blob) {
              reject(new Error("Failed to create blob"));
              return;
            }

            const formData = new FormData();
            formData.append("title", `My Composition ${new Date().toLocaleTimeString()}`);
            formData.append("image", blob, "drawing.png");
            formData.append("content_json", JSON.stringify(history));

            try {
              const res = await fetch("/api/drawings", {
                method: "POST",
                body: formData,
              });

              if (!res.ok) throw new Error(`HTTP ${res.status}`);

              const data = await res.json();
              resolve();
            } catch (err) {
              reject(err);
            }
          },
          "image/png",
          0.92 // ← slight compression; adjust 0.8–0.95
        );
      });
    },

    onSuccess: () => {
      toast.success("Saved to cloud!");
      setIsSaving(false);
    },

    onError: (err) => {
      console.error("Save failed:", err);
      toast.error("Failed to save to cloud");
      setIsSaving(false);
    },
  });

  const handleDismissOnboarding = () => {
    setShowOnboarding(false);
    localStorage.setItem("synesthetica_onboarding", "true");
  };

  // ── Render ─────────────────────────────────────────────────────────
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SubscriptionProvider>
          <div
            className={`
              min-h-screen
              ${theme === "dark" ? "theme-dark" : "theme-light"}
              bg-gradient-to-br
            `}
            style={{ background: theme.colors.background }} // ← if theme.colors.background is gradient
          >
            <div className="flex h-screen flex-col overflow-hidden">
              <Header
                user={user}
                isSaving={isSaving}
                onSave={() => saveToCloud.mutate()}
                volume={volume}
                onVolumeChange={handleVolumeChange}
                isMuted={isMuted}
                onToggleMute={handleToggleMute}
              />

              <main className="relative flex flex-1 overflow-hidden">
                <Sidebar
                  brushType={brushType}
                  onBrushTypeChange={setBrushType}
                  color={color}
                  onColorChange={(e) => setColor(e.target.value)}
                  brushSize={brushSize}
                  onBrushSizeChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                  instrument={instrument}
                  onInstrumentChange={(e) => setInstrument(e.target.value)}
                  attack={attack}
                  onAttackChange={(e) => setAttack(parseFloat(e.target.value))}
                  decay={decay}
                  onDecayChange={(e) => setDecay(parseFloat(e.target.value))}
                  sustain={sustain}
                  onSustainChange={(e) => setSustain(parseFloat(e.target.value))}
                  release={release}
                  onReleaseChange={(e) => setRelease(parseFloat(e.target.value))}
                  canUndo={canUndo}
                  onUndo={undo}
                  canRedo={canRedo}
                  onRedo={redo}
                  onClear={clearCanvas}
                  isMuted={isMuted}
                  onToggleMute={handleToggleMute}
                  volume={volume}
                  onVolumeChange={handleVolumeChange}
                  onSave={() => saveToCloud.mutate()}
                  onGenerate={generateSound}
                  onUpload={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      toast.info("Image upload coming soon – check /upload page!");
                      // Future: URL.createObjectURL → load into canvas
                    }
                  }}
                  onNavigateToUpload={() => navigate("/upload")}
                  onSidebarToggle={setSidebarCollapsed}
                  sonificationMode={sonificationMode}
                  onSonificationModeChange={setSonificationMode}
                />

                <Canvas
                  canvasRef={canvasRef}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseOut={stopDrawing}
                  // onPointerDown / onPointerMove / onPointerUp → for pressure in future
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className={sidebarCollapsed ? "ml-16" : "ml-80"}
                />

                <CanvasControls
                  isGenerating={isGenerating}
                  onGenerate={generateSound}
                />
              </main>

              <OnboardingModal
                show={showOnboarding}
                onDismiss={handleDismissOnboarding}
              />
            </div>
          </div>
        </SubscriptionProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}