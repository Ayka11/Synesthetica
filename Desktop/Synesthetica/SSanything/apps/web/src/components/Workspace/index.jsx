import React, { useState } from 'react';
import { DrawingCanvas } from '../Canvas/DrawingCanvas';
import { ProfessionalToolbar, ToolToolbar } from '../ProfessionalToolbar';
import { SonificationModePanel } from '../Canvas/SonificationModePanel';

export const Workspace = () => {
  // State management
  const [currentColor, setCurrentColor] = useState('#ff0000');
  const [selectedBrush, setSelectedBrush] = useState('round');
  const [brushSize, setBrushSize] = useState(5);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [sonificationMode, setSonificationMode] = useState('simple');
  const [currentInstrument, setCurrentInstrument] = useState('piano');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toolSidebarOpen, setToolSidebarOpen] = useState(true);

  // Sound settings
  const [attack, setAttack] = useState(0.1);
  const [decay, setDecay] = useState(0.2);
  const [sustain, setSustain] = useState(0.7);
  const [release, setRelease] = useState(0.3);

  // Tool settings
  const [selectedTool, setSelectedTool] = useState('pen');
  const [canUndo, setCanUndo] = useState(true);
  const [canRedo, setCanRedo] = useState(false);

  // Canvas settings
  const [canvasScale, setCanvasScale] = useState(1);
  const [canvasPosition, setCanvasPosition] = useState({ x: 0, y: 0 });

  // Actions
  const handleClearCanvas = () => {
    // This would clear the actual canvas
    console.log('Canvas cleared');
  };

  const handleSave = () => {
    console.log('Save functionality');
  };

  const handleUpload = () => {
    console.log('Upload functionality');
  };

  const handleDownload = () => {
    console.log('Download functionality');
  };

  const handleUndo = () => {
    console.log('Undo action');
    setCanUndo(false);
    setTimeout(() => setCanUndo(true), 1000);
  };

  const handleRedo = () => {
    console.log('Redo action');
    setCanRedo(false);
    setTimeout(() => setCanRedo(true), 1000);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Professional Toolbar */}
      <ProfessionalToolbar
        onColorChange={setCurrentColor}
        currentColor={currentColor}
        selectedBrush={selectedBrush}
        onBrushChange={setSelectedBrush}
        brushSize={brushSize}
        onBrushSizeChange={setBrushSize}
        soundEnabled={soundEnabled}
        onSoundToggle={setSoundEnabled}
        volume={volume}
        onVolumeChange={setVolume}
        sonificationMode={sonificationMode}
        onSonificationModeChange={setSonificationMode}
        currentInstrument={currentInstrument}
        onInstrumentChange={setCurrentInstrument}
        attack={attack}
        onAttackChange={setAttack}
        decay={decay}
        onDecayChange={setDecay}
        sustain={sustain}
        onSustainChange={setSustain}
        release={release}
        onReleaseChange={setRelease}
        isCollapsed={!sidebarOpen}
        onToggleCollapse={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Tool Toolbar (Right) */}
      <ToolToolbar
        canUndo={canUndo}
        onUndo={handleUndo}
        canRedo={canRedo}
        onRedo={handleRedo}
        onClear={handleClearCanvas}
        onSave={handleSave}
        onUpload={handleUpload}
        onDownload={handleDownload}
        selectedTool={selectedTool}
        onToolChange={setSelectedTool}
        isCollapsed={!toolSidebarOpen}
        onToggleCollapse={() => setToolSidebarOpen(!toolSidebarOpen)}
      />

      {/* Main Content Area */}
      <div 
        className="flex-1 p-8"
        style={{ 
          marginLeft: sidebarOpen ? '396px' : '64px',
          marginRight: toolSidebarOpen ? '276px' : '64px',
          transition: 'margin-left 0.3s ease-in-out, margin-right 0.3s ease-in-out'
        }}
      >
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">
            Synesthetica Studio
          </h1>
          <p className="text-gray-400">
            Professional Color-to-Sound Synesthesia Application
          </p>
        </div>

        {/* Canvas Area */}
        <div className="relative bg-gray-800 rounded-xl p-6 shadow-2xl">
          {/* Sonification Mode Panel */}
          <SonificationModePanel
            sonificationMode={sonificationMode}
            onSonificationModeChange={setSonificationMode}
            className="absolute top-4 right-4 z-10"
          />

          {/* Drawing Canvas */}
          <div className="flex justify-center">
            <DrawingCanvas
              currentColor={currentColor}
              brushSize={brushSize}
              selectedBrush={selectedBrush}
              onColorChange={setCurrentColor}
              onBrushChange={setSelectedBrush}
              onBrushSizeChange={setBrushSize}
              soundEnabled={soundEnabled}
              volume={volume}
              sonificationMode={sonificationMode}
              currentInstrument={currentInstrument}
              width={800}
              height={600}
            />
          </div>

          {/* Canvas Info */}
          <div className="mt-4 p-4 bg-gray-700/50 rounded-lg">
            <h3 className="text-white font-semibold mb-2">Canvas Information</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Current Color:</span>
                <div 
                  className="w-6 h-6 rounded border-2 border-gray-600"
                  style={{ backgroundColor: currentColor }}
                />
              </div>
              <div>
                <span className="text-gray-400">Brush:</span>
                <span className="text-white ml-2">{selectedBrush}</span>
              </div>
              <div>
                <span className="text-gray-400">Size:</span>
                <span className="text-white ml-2">{brushSize}px</span>
              </div>
              <div>
                <span className="text-gray-400">Sound:</span>
                <span className={`ml-2 ${soundEnabled ? 'text-green-400' : 'text-gray-500'}`}>
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <div>
                <span className="text-gray-400">Mode:</span>
                <span className="text-blue-400 ml-2">{sonificationMode}</span>
              </div>
              <div>
                <span className="text-gray-400">Instrument:</span>
                <span className="text-purple-400 ml-2">{currentInstrument}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <button
            onClick={() => setCanvasScale(prev => Math.min(prev * 1.2, 3))}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Zoom In
          </button>
          <button
            onClick={() => setCanvasScale(prev => Math.max(prev / 1.2, 0.5))}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            Zoom Out
          </button>
          <button
            onClick={() => setCanvasScale(1)}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
          >
            Reset Zoom
          </button>
          <button
            onClick={handleClearCanvas}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Clear Canvas
          </button>
        </div>

        {/* Status Bar */}
        <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">
              Status: <span className="text-green-400 ml-2">Ready</span>
            </span>
            <span className="text-gray-400">
              Scale: <span className="text-white ml-2">{Math.round(canvasScale * 100)}%</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
