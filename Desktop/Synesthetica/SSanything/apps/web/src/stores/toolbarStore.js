import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Debounce utility
const debounce = (fn, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
};

export const useToolbarStore = create(
  persist(
    (set, get) => ({
      // Layout management
      layoutMode: 'stacked', // 'stacked' | 'floating'
      
      // Panel management with smart default positions
      panels: {
        color: { id: 'color', position: { x: 20, y: 20 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
        brush: { id: 'brush', position: { x: 1000, y: 20 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
        sound: { id: 'sound', position: { x: 1000, y: 300 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
        tools: { id: 'tools', position: { x: 20, y: 300 }, size: { width: 300, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
      },

      setLayoutMode: (mode) => set({ layoutMode: mode }),
      
      updatePanelPosition: debounce((id, pos) => {
        return set((s) => {
          const currentPos = s.panels[id].position;
          if (Math.abs(currentPos.x - pos.x) < 1 && Math.abs(currentPos.y - pos.y) < 1) {
            return s;
          }
          return {
            panels: {
              ...s.panels,
              [id]: { ...s.panels[id], position: pos },
            },
          };
        });
      }, 16),

      updatePanelSize: debounce((id, size) => {
        return set((s) => {
          const currentSize = s.panels[id].size;
          if (Math.abs(currentSize.width - size.width) < 1 && Math.abs(currentSize.height - size.height) < 1) {
            return s;
          }
          return {
            panels: {
              ...s.panels,
              [id]: { ...s.panels[id], size },
            },
          };
        });
      }, 16),

      togglePanelCollapsed: debounce((id) => {
        return set((s) => ({
          panels: {
            ...s.panels,
            [id]: { ...s.panels[id], collapsed: !s.panels[id].collapsed },
          },
        }));
      }, 16),

      setPanelVisible: (id, visible) =>
        set((s) => ({
          panels: {
            ...s.panels,
            [id]: { ...s.panels[id], visible },
          },
        })),

      bringPanelToFront: (id) =>
        set((s) => ({
          panels: {
            ...s.panels,
            [id]: { ...s.panels[id], zIndex: Math.max(...Object.values(s.panels).map(p => p.zIndex || 0)) + 1 },
          },
        })),

      // Creative state
      currentColor: '#FF6B6B',
      setCurrentColor: (hex) => set({ currentColor: hex }),
      favoriteColors: [],
      toggleFavoriteColor: (hex) =>
        set((s) => ({
          favoriteColors: s.favoriteColors.includes(hex)
            ? s.favoriteColors.filter((c) => c !== hex)
            : [...s.favoriteColors, hex],
        })),

      selectedBrush: 'round',
      setSelectedBrush: (brush) => set({ selectedBrush: brush }),
      favoriteBrushes: [],
      toggleFavoriteBrush: (brushId) =>
        set((s) => ({
          favoriteBrushes: s.favoriteBrushes.includes(brushId)
            ? s.favoriteBrushes.filter((id) => id !== brushId)
            : [...s.favoriteBrushes, brushId],
        })),

      brushSize: 16,
      setBrushSize: (size) => set({ brushSize: Math.max(1, Math.min(128, size)) }),

      soundEnabled: false,
      toggleSoundEnabled: () => set({ soundEnabled: !get().soundEnabled }),

      masterVolume: 0.5,
      setMasterVolume: (volume) => set({ masterVolume: Math.max(0, Math.min(1, volume)) }),

      sonificationMode: 'off',
      setSonificationMode: (mode) => set({ sonificationMode: mode }),

      currentInstrument: 'piano',
      setCurrentInstrument: (instrument) => set({ currentInstrument: instrument }),

      adsr: {
        attack: 0.1,
        decay: 0.2,
        sustain: 0.7,
        release: 0.3,
      },
      setADSR: (adsr) => set({ adsr }),

      // UI state
      favoritePalettes: [],
      activePalette: null,
      expandedSections: {
        color: true,
        palettes: true,
        brushes: true,
        actions: true,
      },
      setExpandedSections: (sections) => set({ expandedSections: sections }),

      // Actions
      autoArrangePanels: () => {
        // Safe window access with fallback
        const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1920;
        const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 1080;
        
        set({
          panels: {
            color: { id: 'color', position: { x: 20, y: 20 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
            brush: { id: 'brush', position: { x: screenWidth - 360, y: 20 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
            sound: { id: 'sound', position: { x: screenWidth - 360, y: 300 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
            tools: { id: 'tools', position: { x: 20, y: 300 }, size: { width: 300, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true, docked: true },
          },
        });
      },

      resetAllPanels: () =>
        set({
          panels: {
            color: { id: 'color', position: { x: 20, y: 80 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true },
            brush: { id: 'brush', position: { x: 380, y: 80 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true },
            sound: { id: 'sound', position: { x: 740, y: 80 }, size: { width: 340, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true },
            tools: { id: 'tools', position: { x: 1100, y: 80 }, size: { width: 300, height: 'auto' }, collapsed: false, zIndex: 1000, visible: true },
          },
        }),
    }),
    {
      name: 'toolbar-store',
      partialize: (state) => ({
        layoutMode: state.layoutMode,
        panels: state.panels,
        currentColor: state.currentColor,
        selectedBrush: state.selectedBrush,
        brushSize: state.brushSize,
        soundEnabled: state.soundEnabled,
        masterVolume: state.masterVolume,
        sonificationMode: state.sonificationMode,
        currentInstrument: state.currentInstrument,
        adsr: state.adsr,
        favoriteColors: state.favoriteColors,
        favoriteBrushes: state.favoriteBrushes,
      }),
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
