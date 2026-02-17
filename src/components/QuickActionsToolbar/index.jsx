import React, { useState } from 'react';

import { 

  Save, Undo, Redo, Trash2, Download, Upload, 

  Grid, LayoutGrid, AudioWaveform, Settings 

} from 'lucide-react';



/**
 * @typedef {Object} QuickActionsToolbarProps
 * @property {boolean} [canUndo]
 * @property {boolean} [canRedo]
 * @property {boolean} [canClear]
 * @property {() => void} [onSave]
 * @property {() => void} [onUndo]
 * @property {() => void} [onRedo]
 * @property {() => void} [onClear]
 * @property {() => void} [onUpload]
 * @property {() => void} [onDownload]
 */

export const QuickActionsToolbar = ({

  canUndo = false,

  canRedo = false,

  canClear = true,

  onSave,

  onUndo,

  onRedo,

  onClear,

  onUpload,

  onDownload,

  onAutoArrange,

  onGenerateSound,

  onToggleLayout,

  onSettings,

}) => {

  const [isExpanded, setIsExpanded] = useState(false);



  const handleClick = (callback) => (e) => {

    e.stopPropagation(); // prevent canvas events if needed

    callback?.();

  };



  return (

    <div className="fixed top-4 right-6 z-50 pointer-events-auto">

      <div 

        className={`

          bg-gray-900/85 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl

          transition-all duration-300 ease-out

          ${isExpanded ? 'px-3 py-2.5' : 'p-2'}

        `}

      >

        <div className="flex items-center gap-1.5">

          {/* Always visible core actions */}

          <button

            onClick={handleClick(onSave)}

            className={`

              p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center

              text-white/80 hover:text-white hover:bg-white/10 transition-colors

              focus:outline-none focus:ring-2 focus:ring-indigo-500/50

            `}

            title="Save (Ctrl+S)"

            aria-label="Save project"

          >

            <Save size={18} />

          </button>



          <button

            onClick={handleClick(onUndo)}

            disabled={!canUndo}

            className={`

              p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center

              transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50

              ${canUndo 

                ? 'text-white/80 hover:text-white hover:bg-white/10' 

                : 'text-white/30 cursor-not-allowed opacity-50'

              }

            `}

            title={canUndo ? "Undo (Ctrl+Z)" : "Nothing to undo"}

            aria-label="Undo last action"

            aria-disabled={!canUndo}

          >

            <Undo size={18} />

          </button>



          <button

            onClick={handleClick(onRedo)}

            disabled={!canRedo}

            className={`

              p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center

              transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50

              ${canRedo 

                ? 'text-white/80 hover:text-white hover:bg-white/10' 

                : 'text-white/30 cursor-not-allowed opacity-50'

              }

            `}

            title={canRedo ? "Redo (Ctrl+Y)" : "Nothing to redo"}

            aria-label="Redo last action"

            aria-disabled={!canRedo}

          >

            <Redo size={18} />

          </button>



          {/* Toggle more actions */}

          <button

            onClick={() => setIsExpanded(!isExpanded)}

            className={`

              p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center

              text-white/80 hover:text-white hover:bg-white/10 transition-colors

              focus:outline-none focus:ring-2 focus:ring-indigo-500/50

            `}

            title={isExpanded ? "Collapse toolbar" : "Show more actions"}

            aria-expanded={isExpanded}

            aria-label={isExpanded ? "Collapse quick actions" : "Expand quick actions"}

          >

            <Grid size={18} className={`transition-transform ${isExpanded ? 'rotate-45' : ''}`} />

          </button>



          {/* Expanded actions */}

          {isExpanded && (

            <>

              <div className="w-px h-7 bg-white/15 mx-2" />



              <button

                onClick={handleClick(onClear)}

                disabled={!canClear}

                className={`

                  p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center

                  transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/40

                  ${canClear 

                    ? 'text-red-300 hover:text-red-200 hover:bg-red-950/30' 

                    : 'text-red-300/40 cursor-not-allowed opacity-50'

                  }

                `}

                title="Clear canvas"

                aria-label="Clear entire canvas"

                aria-disabled={!canClear}

              >

                <Trash2 size={18} />

              </button>



              <button

                onClick={handleClick(onUpload)}

                className="p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50"

                title="Upload image"

                aria-label="Upload image to canvas"

              >

                <Upload size={18} />

              </button>



              <button

                onClick={handleClick(onDownload)}

                className="p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50"

                title="Download / Export"

                aria-label="Download current artwork"

              >

                <Download size={18} />

              </button>



              {onAutoArrange && (

                <button

                  onClick={handleClick(onAutoArrange)}

                  className="p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50"

                  title="Auto-arrange panels"

                  aria-label="Auto arrange floating panels"

                >

                  <LayoutGrid size={18} />

                </button>

              )}



              {onGenerateSound && (

                <button

                  onClick={handleClick(onGenerateSound)}

                  className="p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center text-cyan-300 hover:text-cyan-200 hover:bg-cyan-950/30 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500/50"

                  title="Generate / Play sound"

                  aria-label="Generate sound from current canvas"

                >

                  <AudioWaveform size={18} />

                </button>

              )}



              {onToggleLayout && (

                <button

                  onClick={handleClick(onToggleLayout)}

                  className="p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50"

                  title="Toggle layout mode"

                  aria-label="Switch layout style"

                >

                  <LayoutGrid size={18} />

                </button>

              )}



              {onSettings && (

                <>

                  <div className="w-px h-7 bg-white/15 mx-2" />

                  <button

                    onClick={handleClick(onSettings)}

                    className="p-3 rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50"

                    title="Settings"

                    aria-label="Open settings"

                  >

                    <Settings size={18} />

                  </button>

                </>

              )}

            </>

          )}

        </div>

      </div>

    </div>

  );

};