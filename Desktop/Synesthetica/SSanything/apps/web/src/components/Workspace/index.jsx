import React, { useState, useEffect } from 'react';
import { DrawingCanvas } from '../Canvas/DrawingCanvas';
import { DraggablePanel } from '../DraggablePanel';
import { DndContext } from '@dnd-kit/core';
import { SonificationModePanel } from '../Canvas/SonificationModePanel';
import { ColorPanel } from '../ProfessionalToolbar/ColorPanel';
import { BrushPanel } from '../ProfessionalToolbar/BrushPanel';
import { SoundPanel } from '../ProfessionalToolbar/SoundPanel';
import { ToolPanel } from '../ProfessionalToolbar/ToolPanel';
import { Header } from '../Header/Header';
import LeftToolbarStack from '../LeftToolbarStack';
import MobileBottomToolbar from '../MobileBottomToolbar';
import { useToolbarStore } from '../../stores/toolbarStore';
import * as Icons from 'lucide-react';

export const Workspace = () => {
  const {
    panels,
    updatePanelPosition,
    updatePanelSize,
    togglePanelCollapsed,
    bringPanelToFront,
    resetAllPanels,
    currentColor,
    setCurrentColor,
    selectedBrush,
    setSelectedBrush,
    brushSize,
    setBrushSize,
    soundEnabled,
    toggleSoundEnabled,
    setSoundEnabled,
    masterVolume,
    setMasterVolume,
    sonificationMode,
    setSonificationMode,
    currentInstrument,
    setCurrentInstrument,
    adsr,
    setADSR,
    layoutMode,
    setLayoutMode,
  } = useToolbarStore();

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const handlePanelClick = (panelId) => {
    bringPanelToFront(panelId);
  };

  const toggleLayoutMode = () => {
    setLayoutMode(prev => prev === 'stacked' ? 'floating' : 'stacked');
  };

  // Get floating panels (those that have been dragged out)
  const floatingPanels = Object.entries(panels).filter(([id, panel]) => {
    return panel.position.x > 400; // Panels with x > 400 are considered floating
  });

  const renderFloatingPanels = () => {
    return (
      <DndContext>
        {floatingPanels.map(([id, panel]) => (
          <DraggablePanel
            key={id}
            id={id}
            title={id.charAt(0).toUpperCase() + id.slice(1)}
            position={panel.position}
            size={panel.size}
            collapsed={panel.collapsed}
            zIndex={panel.zIndex}
            onPositionChange={(pos) => updatePanelPosition(id, pos)}
            onSizeChange={(size) => updatePanelSize(id, size)}
            onToggleCollapse={() => togglePanelCollapsed(id)}
            onClick={() => handlePanelClick(id)}
          >
            {id === 'color' && <ColorPanel />}
            {id === 'brush' && <BrushPanel />}
            {id === 'sound' && <SoundPanel />}
            {id === 'tools' && <ToolPanel />}
          </DraggablePanel>
        ))}
      </DndContext>
    );
  };

  return (
    <div className="relative w-full h-screen bg-[#0a0a0c] overflow-hidden">
      {/* Header */}
      <Header 
        user={null}
        isSaving={false}
        onSave={() => {}}
        volume={1}
        onVolumeChange={() => {}}
        isMuted={false}
        onToggleMute={() => {}}
      />

      {/* Canvas takes full screen */}
      <div className="absolute inset-0">
        <DrawingCanvas />
      </div>

      {/* Layout Mode Toggle */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={toggleLayoutMode}
          className="p-3 bg-gray-900/80 backdrop-blur-lg border border-white/10 rounded-lg text-gray-300 hover:text-white transition-all duration-200"
          title={`Switch to ${layoutMode === 'stacked' ? 'floating' : 'stacked'} layout`}
        >
          {layoutMode === 'stacked' ? <Icons.LayoutGrid size={20} /> : <Icons.LayoutPanelTop size={20} />}
        </button>
      </div>

      {/* Stacked Layout (Desktop) */}
      {!isMobile && layoutMode === 'stacked' && (
        <LeftToolbarStack />
      )}

      {/* Mobile Bottom Toolbar */}
      {isMobile && (
        <MobileBottomToolbar />
      )}

      {/* Floating Panels (Only in floating mode) */}
      {layoutMode === 'floating' && renderFloatingPanels()}

      {/* Sonification Mode Panel (Always on top) */}
      <div className="fixed top-4 right-4 z-40">
        <SonificationModePanel />
      </div>
    </div>
  );
};
