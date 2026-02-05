import React, { useState, useEffect } from 'react';
import { DrawingCanvas } from '../Canvas/DrawingCanvas';
import { DndContext } from '@dnd-kit/core';
import { SonificationModePanel } from '../Canvas/SonificationModePanel';
import { Header } from '../Header/Header';
import { TopToolbar } from '../TopToolbar';
import { LeftToolbar } from '../LeftToolbar';
import { RightPanel } from '../RightPanel';
import { BottomBar } from '../BottomBar';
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
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(100);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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

  const handlePlayPause = () => setIsPlaying(!isPlaying);
  const handleSeek = (e) => setCurrentTime(Number(e.target.value));
  const handleVolumeChange = (e) => setVolume(Number(e.target.value));
  const handleToggleMute = () => setIsMuted(!isMuted);
  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 2000);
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
    <div className="h-screen flex flex-col bg-[#0a0a0c]">
      {/* Top Toolbar */}
      <TopToolbar 
        user={null}
        isSaving={isSaving}
        onSave={handleSave}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />
      
      <div className="flex-1 flex">
        {/* Left Toolbar */}
        <LeftToolbar />
        
        {/* Center Canvas */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg shadow-2xl">
            <DrawingCanvas />
          </div>
        </div>
        
        {/* Right Panels */}
        <RightPanel />
      </div>
      
      {/* Bottom Status Bar */}
      <BottomBar 
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        volume={volume}
        onVolumeChange={handleVolumeChange}
      />

      {/* Floating Sonification Panel */}
      <div className="fixed top-4 right-4 z-40">
        <SonificationModePanel />
      </div>
    </div>
  );
};
