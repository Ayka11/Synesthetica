import React, { useId } from 'react';
import { useToolbarStore } from '../../stores/toolbarStore';
import * as Icons from 'lucide-react';
import { Tooltip } from '../ui/Tooltip';

interface Tool {
  id: string;
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  description: string;
}

interface ToolPanelProps {
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onClear?: () => void;
  onSave?: () => void;
  onUpload?: () => void;
  onDownload?: () => void;
  onSettingsChange?: (settings: { opacity: number; flow: number; smoothing: number }) => void;
}

const ToolButton = ({
  tool,
  isActive,
  onClick,
}: {
  tool: Tool;
  isActive: boolean;
  onClick: () => void;
}) => (
  <Tooltip content={tool.description}>
    <button
      type="button"
      onClick={onClick}
      className={`
        group flex flex-col items-center gap-1.5 p-3.5 rounded-xl border transition-all duration-150
        focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-2 focus:ring-offset-gray-900
        ${isActive
          ? 'border-indigo-400 bg-indigo-600/20 shadow-md shadow-indigo-500/25'
          : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10 active:scale-[0.97]'
        }
      `}
      aria-pressed={isActive}
      title={tool.description}
    >
      <tool.icon
        size={18}
        className={`text-white/90 transition-colors ${isActive ? 'text-indigo-300' : 'group-hover:text-white'}`}
      />
      <span className="text-sm text-white/90 font-medium">{tool.name}</span>
    </button>
  </Tooltip>
);

const SliderSetting = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) => {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5 text-xs">
        <label htmlFor={id} className="text-white/80 capitalize">
          {label}
        </label>
        <span className="text-white/60 font-mono">{value}%</span>
      </div>
      <Tooltip content={`Adjust ${label.toLowerCase()}`}>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="
            w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer
            accent-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40
          "
        />
      </Tooltip>
    </div>
  );
};

export const ToolPanel = ({
  canUndo = false,
  canRedo = false,
  onUndo = () => {},
  onRedo = () => {},
  onClear = () => {},
  onSave = () => {},
  onUpload = () => {},
  onDownload = () => {},
  onSettingsChange = () => {},
}: ToolPanelProps) => {
  const { selectedBrush, setSelectedBrush } = useToolbarStore();

  const [settings, setSettings] = React.useState({
    opacity: 100,
    flow: 100,
    smoothing: 50,
  });

  const updateSetting = (key: keyof typeof settings, value: number) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      onSettingsChange(next);
      return next;
    });
  };

  const tools = {
    drawing: [
      { id: 'pen', name: 'Pen', icon: Icons.Pen, description: 'Freehand drawing' },
      { id: 'brush', name: 'Brush', icon: Icons.Brush ?? Icons.PenTool ?? Icons.Pen, description: 'Soft brush strokes' },
      { id: 'eraser', name: 'Eraser', icon: Icons.Eraser, description: 'Erase content' },
      { id: 'text', name: 'Text', icon: Icons.Type, description: 'Add text' },
    ],
    shapes: [
      { id: 'rectangle', name: 'Rectangle', icon: Icons.Square, description: 'Draw rectangles' },
      { id: 'circle', name: 'Circle', icon: Icons.Circle, description: 'Draw circles' },
      { id: 'triangle', name: 'Triangle', icon: Icons.Triangle, description: 'Draw triangles' },
    ],
    transform: [
      { id: 'move', name: 'Move', icon: Icons.Move, description: 'Move objects' },
      { id: 'rotate', name: 'Rotate', icon: Icons.RotateCw, description: 'Rotate objects' },
      { id: 'hand', name: 'Hand', icon: Icons.Hand, description: 'Pan canvas' },
    ],
  } as const;

  const isActive = (id: string) => selectedBrush === id;

  return (
    <div className="space-y-6 p-4">
      {/* Drawing Tools */}
      <section>
        <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide mb-3">Drawing Tools</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {tools.drawing.map((tool) => (
            <ToolButton
              key={tool.id}
              tool={tool}
              isActive={isActive(tool.id)}
              onClick={() => setSelectedBrush(tool.id)}
            />
          ))}
        </div>
      </section>

      {/* Shapes */}
      <section>
        <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide mb-3">Shapes</h3>
        <div className="grid grid-cols-3 gap-3">
          {tools.shapes.map((tool) => (
            <ToolButton
              key={tool.id}
              tool={tool}
              isActive={isActive(tool.id)}
              onClick={() => setSelectedBrush(tool.id)}
            />
          ))}
        </div>
      </section>

      {/* Transform */}
      <section>
        <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide mb-3">Transform</h3>
        <div className="grid grid-cols-3 gap-3">
          {tools.transform.map((tool) => (
            <ToolButton
              key={tool.id}
              tool={tool}
              isActive={isActive(tool.id)}
              onClick={() => setSelectedBrush(tool.id)}
            />
          ))}
        </div>
      </section>

      {/* Tool Settings + Preview */}
      <section className="space-y-5 pt-4 border-t border-white/10">
        <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Tool Settings</h3>

        <div className="flex items-center gap-6">
          <div className="flex-1 space-y-4">
            <SliderSetting
              label="Opacity"
              value={settings.opacity}
              onChange={(v) => updateSetting('opacity', v)}
            />
            <SliderSetting
              label="Flow"
              value={settings.flow}
              onChange={(v) => updateSetting('flow', v)}
            />
            <SliderSetting
              label="Smoothing"
              value={settings.smoothing}
              onChange={(v) => updateSetting('smoothing', v)}
            />
          </div>

          {/* Simple live preview */}
          <div className="flex-shrink-0">
            <div className="text-xs text-white/60 mb-1.5 text-center">Preview</div>
            <div
              className="w-16 h-16 rounded-full border border-white/20 bg-indigo-500/40 flex items-center justify-center"
              style={{
                opacity: settings.opacity / 100,
                filter: `blur(${Math.max(0, (100 - settings.smoothing) / 20)}px)`,
              }}
            >
              <span className="text-xs text-white/80 font-medium">Flow {settings.flow}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Actions */}
      <section className="grid grid-cols-2 gap-3 pt-4 border-t border-white/10">
        <Tooltip content="Undo last action (Ctrl+Z)">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`
              flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium transition-all
              ${canUndo
                ? 'bg-white/8 hover:bg-white/12 border border-white/20 text-white'
                : 'opacity-40 cursor-not-allowed bg-white/4 border border-white/10 text-white/50'
              }
              focus:outline-none focus:ring-2 focus:ring-indigo-500/50
            `}
          >
            <Icons.Undo size={16} />
            Undo
          </button>
        </Tooltip>

        <Tooltip content="Redo last action (Ctrl+Y)">
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`
              flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium transition-all
              ${canRedo
                ? 'bg-white/8 hover:bg-white/12 border border-white/20 text-white'
                : 'opacity-40 cursor-not-allowed bg-white/4 border border-white/10 text-white/50'
              }
              focus:outline-none focus:ring-2 focus:ring-indigo-500/50
            `}
          >
            <Icons.Redo size={16} />
            Redo
          </button>
        </Tooltip>
        <button
          onClick={onClear}
          className="
            col-span-2 flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium
            bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300
            transition-all focus:outline-none focus:ring-2 focus:ring-red-500/50
          "
        >
          <Icons.Trash2 size={16} />
          Clear Canvas
        </button>
        <button
          onClick={onSave}
          className="
            flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium
            bg-green-600/20 hover:bg-green-600/30 border border-green-500/40 text-green-300
            transition-all focus:outline-none focus:ring-2 focus:ring-green-500/50
          "
        >
          <Icons.Save size={16} />
          Save
        </button>
        <button
          onClick={onDownload}
          className="
            flex items-center justify-center gap-2 p-3 rounded-xl text-sm font-medium
            bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300
            transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50
          "
        >
          <Icons.Download size={16} />
          Export
        </button>
      </section>
    </div>
  );
};
