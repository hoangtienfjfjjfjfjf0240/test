import React, { useState, useEffect, useRef } from 'react';
import { Upload, Layout, Eye, Tv, PenTool, Shapes, Library, Trash2 } from 'lucide-react';
import lottie, { AnimationItem } from 'lottie-web';
import { Log, Template } from '../types';

interface LibraryPanelProps {
  onUpload: (files: FileList | File, category: string) => void;
  onTemplateSelect: (id: string) => void;
  libraryItems: Template[];
  getPreviewData: (id: string) => any;
  onDeleteItem: (id: string) => void;
  logs: Log[];
}

// --- COMPONENT: MINI LOTTIE PREVIEW ---
const MiniLottiePreview: React.FC<{ id: string, getData: (id: string) => any }> = ({ id, getData }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);

  useEffect(() => {
    if (containerRef.current) {
      if (animRef.current) animRef.current.destroy();

      try {
        // Fetch real data (uploaded or mock template) from provider
        const animationData = getData(id);
        
        if (animationData) {
            animRef.current = lottie.loadAnimation({
              container: containerRef.current,
              renderer: 'svg',
              loop: true,
              autoplay: true,
              animationData: JSON.parse(JSON.stringify(animationData)) // Clone to avoid mutations
            });
        }
      } catch (e) {
        console.error("Preview Error", e);
      }
    }
    return () => animRef.current?.destroy();
  }, [id, getData]);

  return <div ref={containerRef} className="w-full h-full" />;
};

export const LibraryPanel: React.FC<LibraryPanelProps> = ({ onUpload, onTemplateSelect, libraryItems, getPreviewData, onDeleteItem, logs }) => {
  const [activeCategory, setActiveCategory] = useState<'logo' | 'icon' | 'abstract' | 'mylibrary'>('logo');
  const [uploadCategory, setUploadCategory] = useState<string>('logo'); // Default upload target
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const categories = [
    { id: 'logo', label: 'Logo', icon: Tv },
    { id: 'icon', label: 'Icon', icon: PenTool },
    { id: 'abstract', label: 'Abstract', icon: Shapes },
    { id: 'mylibrary', label: 'My Library', icon: Library },
  ];

  const filteredTemplates = libraryItems.filter(t => t.category === activeCategory);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onTemplateSelect(id);
  };

  // --- DRAG & DROP HANDLERS ---
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      // Use the explicitly selected category for upload
      onUpload(e.dataTransfer.files, uploadCategory);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files, uploadCategory);
    }
  };

  return (
    <div className="col-span-3 flex flex-col gap-4 h-full overflow-hidden">
       <div className="bg-slate-900/50 rounded-xl border border-slate-800 flex-1 flex flex-col overflow-hidden shadow-lg">
          
          {/* Header & Upload Area */}
          <div className="p-4 border-b border-slate-800 bg-slate-900/50 space-y-4">
             <div className="flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <Layout size={16} className="text-teal-400"/>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Library</span>
                 </div>
                 {/* Upload Target Selector */}
                 <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500">Import to:</span>
                    <select 
                        value={uploadCategory} 
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10px] text-slate-300 focus:border-teal-500 outline-none"
                    >
                        <option value="logo">Logo</option>
                        <option value="icon">Icon</option>
                        <option value="abstract">Abstract</option>
                        <option value="mylibrary">My Library</option>
                    </select>
                 </div>
             </div>
             
             {/* Drag & Drop Zone */}
             <label 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center w-full h-20 border-2 border-dashed rounded-xl cursor-pointer transition-all group ${
                  isDragging 
                    ? 'border-teal-500 bg-teal-500/10' 
                    : 'border-slate-700 hover:bg-slate-800/50 hover:border-teal-500/50'
                }`}
             >
                <Upload className={`w-5 h-5 mb-2 transition-colors ${isDragging ? 'text-teal-400' : 'text-slate-500 group-hover:text-teal-400'}`} />
                <div className="text-center">
                    <span className={`text-[10px] block font-medium ${isDragging ? 'text-teal-300' : 'text-slate-400'}`}>
                        {isDragging ? 'Drop to Upload' : 'Drag & Drop or Click'}
                    </span>
                    <span className="text-[9px] text-slate-500">
                        Target: <span className="text-teal-400 font-bold uppercase">{uploadCategory}</span>
                    </span>
                </div>
                <input 
                    type="file" 
                    accept=".json,.lottie" 
                    multiple
                    onChange={handleFileInput} 
                    className="hidden" 
                />
             </label>
          </div>
          
          {/* Category Tabs */}
          <div className="flex items-center px-2 pt-3 border-b border-slate-800 overflow-x-auto custom-scrollbar gap-2 bg-slate-900/30">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold whitespace-nowrap rounded-md transition-all border ${
                  activeCategory === cat.id 
                    ? 'bg-white text-slate-900 border-white shadow-sm' 
                    : 'text-slate-500 border-transparent hover:bg-slate-800 hover:text-slate-300'
                }`}
              >
                <cat.icon size={12} />
                {cat.label}
              </button>
            ))}
          </div>

          {/* Template Grid */}
          <div className="p-3 overflow-y-auto custom-scrollbar flex-1 bg-slate-900/20">
             <div className="grid grid-cols-2 gap-3">
                {filteredTemplates.length === 0 ? (
                  <div className="col-span-2 flex flex-col items-center justify-center py-12 text-slate-600 opacity-50">
                    <Library size={32} className="mb-2" />
                    <p className="text-xs font-mono">No items here</p>
                  </div>
                ) : (
                  filteredTemplates.map(t => (
                      <div 
                        key={t.id}
                        onClick={() => handleSelect(t.id)}
                        className={`relative flex flex-col rounded-lg overflow-hidden cursor-pointer transition-all group border bg-slate-900 ${
                          selectedId === t.id 
                            ? 'border-teal-500 ring-1 ring-teal-500 shadow-lg shadow-teal-500/10' 
                            : 'border-slate-800 hover:border-slate-600 hover:shadow-md'
                        }`}
                      >
                        {/* Live Preview */}
                        <div className="aspect-square bg-slate-950 relative">
                           <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-700 via-slate-900 to-black"></div>
                           <div className="p-4 h-full">
                              <MiniLottiePreview id={t.id} getData={getPreviewData} />
                           </div>
                           
                           {/* Type Badge */}
                           <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/60 backdrop-blur rounded text-[8px] text-slate-400 font-mono uppercase border border-slate-800">
                              {t.type}
                           </div>
                        </div>

                        {/* Footer Info */}
                        <div className="p-2 flex items-center justify-between border-t border-slate-800 bg-slate-900">
                           <div className="flex flex-col overflow-hidden">
                               <span className="text-[10px] font-medium text-slate-300 truncate w-20" title={t.name}>
                                  {t.name}
                               </span>
                               <span className="text-[8px] text-slate-600">{t.size}</span>
                           </div>
                           <button 
                              onClick={(e) => { e.stopPropagation(); onDeleteItem(t.id); }}
                              className="text-slate-500 hover:text-red-400 transition-colors p-1.5 hover:bg-slate-800 rounded-md"
                              title="Delete"
                           >
                              <Trash2 size={12} />
                           </button>
                        </div>
                      </div>
                  ))
                )}
             </div>
          </div>
       </div>

       {/* Logs Area */}
       <div className="h-32 bg-black rounded-xl border border-slate-800 flex flex-col shadow-lg">
          <div className="px-3 py-2 border-b border-slate-800 bg-slate-900/30 text-[10px] font-bold text-slate-500 uppercase flex justify-between items-center">
            <span>System Logs</span>
            <div className="flex items-center gap-1.5">
               <div className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></div>
               <span className="text-[8px] text-teal-500">ONLINE</span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 font-mono text-[10px] space-y-1.5 custom-scrollbar">
            {logs.length === 0 && <span className="text-slate-700 italic">System ready...</span>}
            {logs.map((log) => (
              <div key={log.id} className={`flex gap-2 animate-in fade-in slide-in-from-left-1 duration-300 ${
                log.type === 'error' ? 'text-red-400' : 
                log.type === 'success' ? 'text-green-400' : 
                log.type === 'system' ? 'text-teal-400' : 'text-slate-400'
              }`}>
                <span className="opacity-40 select-none w-10">[{log.time}]</span>
                <span className="break-words flex-1">{log.msg}</span>
              </div>
            ))}
          </div>
       </div>
    </div>
  );
};