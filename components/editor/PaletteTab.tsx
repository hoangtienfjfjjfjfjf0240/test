import React, { useState } from 'react';
import { PaintBucket, Plus, Trash2, MoveRight } from 'lucide-react';
import { PRESET_PALETTES } from '../../constants';

interface PaletteTabProps {
  onApplyPalette: (colors: string[]) => void;
  onGlobalColorChange: (property: 'fill' | 'stroke', color: string) => void;
  onGradientRamp?: (property: 'fill' | 'stroke', startColor: string, endColor: string) => void;
}

export const PaletteTab: React.FC<PaletteTabProps> = ({ onApplyPalette, onGlobalColorChange, onGradientRamp }) => {
  const [customPalette, setCustomPalette] = useState<string[]>(['#3B82F6', '#22C55E', '#EF4444', '#A855F7']);
  const [gradStart, setGradStart] = useState('#FF0000');
  const [gradEnd, setGradEnd] = useState('#0000FF');
  const [globalFill, setGlobalFill] = useState('#000000');
  const [globalStroke, setGlobalStroke] = useState('#000000');

  const addCustomColor = () => {
    if (customPalette.length < 8) {
        setCustomPalette([...customPalette, '#000000']);
    }
  };

  const removeCustomPalette = () => {
    setCustomPalette([]);
  };

  const updateCustomColor = (index: number, color: string) => {
    const newPal = [...customPalette];
    newPal[index] = color;
    setCustomPalette(newPal);
  };

  return (
    <div className="space-y-6">
       {/* 1. Global Colors Section */}
       <div className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-2">
              <PaintBucket size={12} /> Global Colors
          </h3>
          <div className="bg-black/20 p-3 rounded-lg border border-slate-800 grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-400">Fill All</label>
                  <div className="flex gap-1">
                      <div className="h-7 flex-1 relative rounded overflow-hidden border border-slate-600">
                          <input type="color" value={globalFill} onChange={e => setGlobalFill(e.target.value)} className="absolute -top-1 -left-1 w-[150%] h-[150%] cursor-pointer p-0 border-none"/>
                      </div>
                      <button onClick={() => onGlobalColorChange('fill', globalFill)} className="bg-teal-600 hover:bg-teal-500 text-white text-[9px] px-2 rounded font-bold">Apply</button>
                  </div>
              </div>
              <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-400">Stroke All</label>
                  <div className="flex gap-1">
                      <div className="h-7 flex-1 relative rounded overflow-hidden border border-slate-600">
                          <input type="color" value={globalStroke} onChange={e => setGlobalStroke(e.target.value)} className="absolute -top-1 -left-1 w-[150%] h-[150%] cursor-pointer p-0 border-none"/>
                      </div>
                      <button onClick={() => onGlobalColorChange('stroke', globalStroke)} className="bg-amber-600 hover:bg-amber-500 text-white text-[9px] px-2 rounded font-bold">Apply</button>
                  </div>
              </div>
          </div>
       </div>

       {/* 2. Custom Palette Section */}
       <div className="space-y-2">
           <div className="flex items-center justify-between">
               <h3 className="text-sm font-medium text-slate-300">Custom palette</h3>
               <button onClick={addCustomColor} className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700" title="Add Color"><Plus size={14}/></button>
           </div>
           
           <div className="p-3 bg-white rounded-lg border border-slate-200 shadow-sm flex items-center justify-between gap-2">
               <button onClick={addCustomColor} className="w-8 h-8 rounded bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors">
                   <Plus size={16} />
               </button>
               
               <div className="flex flex-1 gap-2 flex-wrap">
                   {customPalette.map((color, idx) => (
                       <div key={idx} className="w-8 h-8 rounded relative overflow-hidden ring-1 ring-slate-200 shadow-sm cursor-pointer hover:scale-105 transition-transform">
                           <input 
                             type="color" 
                             value={color} 
                             onChange={(e) => updateCustomColor(idx, e.target.value)}
                             className="absolute -top-2 -left-2 w-[180%] h-[180%] cursor-pointer border-none p-0"
                           />
                       </div>
                   ))}
               </div>

               <button onClick={removeCustomPalette} className="text-red-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded transition-colors">
                   <Trash2 size={16} />
               </button>
           </div>
           {customPalette.length > 0 && (
               <button onClick={() => onApplyPalette(customPalette)} className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-[10px] rounded text-slate-300 font-medium transition-colors">
                   Apply Custom Palette
               </button>
           )}
       </div>

       {/* 3. Preset Palettes (Grid Layout) */}
       <div className="space-y-2">
           <h3 className="text-sm font-medium text-slate-300">Preset palettes</h3>
           <div className="grid grid-cols-3 gap-2">
               {PRESET_PALETTES.map((p, idx) => (
                   <button 
                     key={idx}
                     onClick={() => onApplyPalette(p.colors)}
                     className="h-8 w-full rounded-md overflow-hidden flex border border-slate-700 hover:border-teal-500 hover:scale-105 transition-all shadow-sm"
                     title={p.name}
                   >
                       {p.colors.map((c, i) => (
                           <div key={i} className="h-full flex-1" style={{ backgroundColor: c }}></div>
                       ))}
                   </button>
               ))}
           </div>
       </div>

       {/* 4. Gradient Ramp Generator */}
       {onGradientRamp && (
           <div className="pt-4 border-t border-slate-800 space-y-2">
                <h3 className="text-[10px] font-bold uppercase text-slate-500">Gradient Ramp</h3>
                <div className="bg-black/20 p-3 rounded-lg border border-slate-800 flex items-center gap-2">
                     <div className="flex flex-col items-center gap-1">
                        <span className="text-[8px] text-slate-500">Start</span>
                        <div className="h-6 w-8 relative rounded overflow-hidden border border-slate-600">
                            <input type="color" value={gradStart} onChange={(e) => setGradStart(e.target.value)} className="absolute -top-1 -left-1 w-[150%] h-[150%] cursor-pointer p-0 border-none"/>
                        </div>
                     </div>
                     
                     <div className="h-px flex-1 bg-gradient-to-r from-slate-700 to-slate-700 relative flex items-center justify-center">
                         <MoveRight size={12} className="text-slate-500" />
                     </div>

                     <div className="flex flex-col items-center gap-1">
                        <span className="text-[8px] text-slate-500">End</span>
                        <div className="h-6 w-8 relative rounded overflow-hidden border border-slate-600">
                            <input type="color" value={gradEnd} onChange={(e) => setGradEnd(e.target.value)} className="absolute -top-1 -left-1 w-[150%] h-[150%] cursor-pointer p-0 border-none"/>
                        </div>
                     </div>

                     <button 
                        onClick={() => onGradientRamp('fill', gradStart, gradEnd)}
                        className="ml-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] px-3 py-1.5 rounded-md font-bold transition-colors"
                     >
                        Ramp
                     </button>
                </div>
           </div>
       )}
    </div>
  );
};