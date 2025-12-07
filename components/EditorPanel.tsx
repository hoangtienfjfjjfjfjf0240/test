import React, { useState } from 'react';
import { Layers, Palette, Image as ImageIcon, Sparkles } from 'lucide-react';
import { EditableLayer, Asset } from '../types';
import { AIPanel } from './AIPanel';
import { LayersTab } from './editor/LayersTab';
import { PaletteTab } from './editor/PaletteTab';
import { AssetsTab } from './editor/AssetsTab';

interface EditorPanelProps {
  layers: EditableLayer[];
  assets: Asset[];
  onLayerChange: (id: string, val: string) => void;
  onAssetUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onApplyPalette: (colors: string[]) => void;
  onGlobalColorChange: (property: 'fill' | 'stroke', color: string) => void;
  onGradientRamp?: (property: 'fill' | 'stroke', startColor: string, endColor: string) => void; 
  addLog: (msg: string, type: any) => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({ 
  layers, assets, onLayerChange, onAssetUpload, onApplyPalette, onGlobalColorChange, onGradientRamp, addLog 
}) => {
  const [activeTab, setActiveTab] = useState<'layers' | 'palette' | 'assets' | 'ai'>('layers');

  return (
    <div className="col-span-3 bg-slate-900 rounded-xl border border-slate-800 flex flex-col h-full overflow-hidden shadow-lg">
       {/* Editor Tabs */}
       <div className="flex border-b border-slate-800">
          {[
            { id: 'layers', icon: Layers, label: 'Layers' },
            { id: 'palette', icon: Palette, label: 'Colors' },
            { id: 'ai', icon: Sparkles, label: 'AI Magic' },
            { id: 'assets', icon: ImageIcon, label: 'Assets' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 flex items-center justify-center gap-1.5 text-[10px] lg:text-xs font-bold transition-colors relative ${
                activeTab === tab.id 
                ? 'text-teal-400 bg-slate-800/50' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
              }`}
            >
              <tab.icon size={14} />
              <span className="hidden lg:inline">{tab.label}</span>
              {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-teal-500 shadow-[0_-2px_8px_rgba(20,184,166,0.5)]"></div>
              )}
            </button>
          ))}
       </div>

       <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          
          {activeTab === 'layers' && (
            <LayersTab layers={layers} assets={assets} onLayerChange={onLayerChange} />
          )}

          {activeTab === 'palette' && (
            <PaletteTab 
                onApplyPalette={onApplyPalette} 
                onGlobalColorChange={onGlobalColorChange}
                onGradientRamp={onGradientRamp}
            />
          )}

          {activeTab === 'ai' && (
              <AIPanel onApplyPalette={onApplyPalette} addLog={addLog} />
          )}

          {activeTab === 'assets' && (
            <AssetsTab 
                assets={assets} 
                onAssetUpload={onAssetUpload} 
                onLayerChange={onLayerChange}
            />
          )}

       </div>
    </div>
  );
};