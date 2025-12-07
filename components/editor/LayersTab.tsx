import React from 'react';
import { Type, ImageIcon, Trash2 } from 'lucide-react';
import { EditableLayer, Asset } from '../../types';

interface LayersTabProps {
  layers: EditableLayer[];
  assets: Asset[];
  onLayerChange: (id: string, val: string) => void;
}

export const LayersTab: React.FC<LayersTabProps> = ({ layers, assets, onLayerChange }) => {
  return (
    <div className="space-y-4">
       <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold uppercase text-slate-500">Editable Properties</h3>
          <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 border border-slate-700">{layers.length} items</span>
       </div>
       
       {layers.length === 0 && <p className="text-xs text-slate-600 text-center py-8 border border-dashed border-slate-800 rounded-lg">No editable layers found.</p>}

       {layers.map(layer => (
         <div key={layer.id} className="bg-black/40 p-3 rounded-lg border border-slate-800 group hover:border-slate-700 transition-colors">
            <div className="flex items-center gap-2 mb-2">
               {/* Type Indicator */}
               {layer.type === 'shape' && (
                   layer.property === 'fill' 
                     ? <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" title="Fill Property"></div>
                     : <div className="w-3 h-3 rounded-full bg-amber-600 shadow-[0_0_5px_rgba(217,119,6,0.5)]" title="Stroke Property"></div>
               )}
               {layer.type === 'text' && <Type size={14} className="text-indigo-400"/>}
               {layer.type === 'image' && <ImageIcon size={14} className="text-purple-400"/>}
               
               <span className="text-xs font-medium text-slate-300 truncate flex-1" title={layer.name}>
                   {layer.name}
               </span>
            </div>

            {/* Controls based on type */}
            {layer.type === 'shape' && (
               <div className="flex gap-2 items-center">
                  <div className="relative flex-1 h-8 rounded overflow-hidden border border-slate-700 cursor-pointer hover:border-slate-500 transition-colors">
                    <input 
                        type="color" 
                        value={layer.value}
                        onChange={(e) => onLayerChange(layer.id, e.target.value)}
                        className="absolute -top-2 -left-2 w-[150%] h-[150%] cursor-pointer border-none p-0 m-0" 
                    />
                  </div>
                  <input 
                    type="text" 
                    value={layer.value}
                    readOnly
                    className="w-20 h-8 bg-slate-950 border border-slate-800 rounded text-xs text-center text-slate-400 font-mono focus:border-teal-500 outline-none"
                  />
               </div>
            )}

            {layer.type === 'text' && (
               <div className="relative">
                   <input 
                     type="text" 
                     value={layer.value}
                     onChange={(e) => onLayerChange(layer.id, e.target.value)}
                     placeholder="Enter text..."
                     autoComplete="off"
                     className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-2 text-xs text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none transition-all placeholder:text-slate-600"
                   />
                   {layer.value && (
                       <button 
                         onClick={() => onLayerChange(layer.id, '')}
                         className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-red-400 transition-colors"
                       >
                         <Trash2 size={10} />
                       </button>
                   )}
               </div>
            )}
            
            {layer.type === 'image' && (
               <div className="flex flex-col gap-2 w-full">
                  {assets.length > 0 ? (
                      <div className="grid grid-cols-4 gap-1">
                          {assets.map(asset => (
                              <button 
                                  key={asset.id}
                                  onClick={() => onLayerChange(layer.id, asset.src)}
                                  className="relative aspect-square rounded-md overflow-hidden border border-slate-700 hover:border-teal-500 hover:scale-105 transition-all group/btn"
                                  title={`Apply ${asset.name}`}
                              >
                                  <img src={asset.src} alt={asset.name} className="w-full h-full object-cover opacity-80 group-hover/btn:opacity-100" />
                              </button>
                          ))}
                      </div>
                  ) : (
                      <div className="text-[10px] text-slate-500 italic p-2 bg-slate-950 rounded border border-slate-800 flex items-center gap-2">
                          <ImageIcon size={12} />
                          <span>Upload images in "Assets" tab to replace</span>
                      </div>
                  )}
               </div>
            )}
         </div>
       ))}
    </div>
  );
};