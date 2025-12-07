import React from 'react';
import { ImageIcon, CheckCircle2, Trash2 } from 'lucide-react';
import { Asset } from '../../types';

interface AssetsTabProps {
  assets: Asset[];
  onAssetUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onLayerChange: (id: string, val: string) => void;
}

export const AssetsTab: React.FC<AssetsTabProps> = ({ assets, onAssetUpload, onLayerChange }) => {
  return (
    <div className="space-y-4">
       <label className="block w-full py-3 bg-teal-500/10 border border-teal-500/30 rounded-lg text-center text-xs text-teal-400 font-bold cursor-pointer hover:bg-teal-500/20 transition-colors border-dashed hover:border-solid">
          <ImageIcon size={14} className="inline mr-2" /> Upload Asset (Multiple)
          <input type="file" accept="image/*" multiple onChange={onAssetUpload} className="hidden"/>
       </label>

       <div className="grid grid-cols-2 gap-2">
          {assets.map(asset => (
             <div key={asset.id} className="relative aspect-square bg-black/40 rounded-lg border border-slate-800 overflow-hidden group">
                <img src={asset.src} alt={asset.name} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-2">
                   <button className="p-1.5 bg-slate-200 hover:bg-white rounded text-black transition-colors"><CheckCircle2 size={14}/></button>
                   <button className="p-1.5 bg-red-500 hover:bg-red-400 rounded text-white transition-colors"><Trash2 size={14}/></button>
                </div>
                <div className="absolute bottom-0 left-0 w-full p-1 bg-black/70 text-[8px] text-slate-300 truncate px-2">
                    {asset.name}
                </div>
             </div>
          ))}
          {assets.length === 0 && <p className="col-span-2 text-center text-[10px] text-slate-600 italic mt-4">No assets available.</p>}
       </div>
    </div>
  );
};