import React, { useState, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { LibraryPanel } from './components/LibraryPanel';
import { PreviewPanel } from './components/PreviewPanel';
import { EditorPanel } from './components/EditorPanel';
import { LandingPage } from './components/LandingPage';
import { LottieService } from './services/lottieService';
import { DBService, isConfigured } from './services/supabaseClient';
import { EditableLayer, Asset, Log, Template } from './types';
import { MOCK_TEMPLATES } from './constants';
import { Loader2 } from 'lucide-react';
import { useAuth } from './hooks/useAuth';

export default function App() {
  // Core Data State
  const [file, setFile] = useState<File | null>(null);
  const [lottieData, setLottieData] = useState<any>(null);
  const [layers, setLayers] = useState<EditableLayer[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  
  // Library State
  const [libraryItems, setLibraryItems] = useState<Template[]>(MOCK_TEMPLATES);
  const [fileMap, setFileMap] = useState<Record<string, any>>({});
  const [currentDbId, setCurrentDbId] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  
  // Debounce ref
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const addLog = useCallback((msg: string, type: Log['type'] = 'info') => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false });
    setLogs(prev => [{ id: Date.now().toString(), time, msg, type }, ...prev]);
  }, []);

  // --- HOOKS ---
  const { user, loadingSession, handleDevLogin, handleLogout: authLogout } = useAuth(addLog);

  // --- STATE RESETTER ---
  const resetState = () => {
    setLibraryItems(MOCK_TEMPLATES);
    setCurrentDbId(null);
    setLottieData(null);
    setLayers([]);
    setFileMap({});
  };

  const handleLogout = () => {
      authLogout(resetState);
  };

  // --- SUPABASE LIBRARY ACTIONS ---
  const loadUserLibrary = async (userId: string) => {
    if (!isConfigured) return;

    try {
      addLog('☁️ Syncing library from Supabase...', 'system');
      
      // 1. Attempt to seed if empty (First time user experience)
      await DBService.seedDatabase(userId);

      // 2. Fetch fresh data
      const files = await DBService.getUserFiles(userId);
      
      // 3. Map DB rows to Frontend Types
      const templates: Template[] = files.map((f: any) => ({
        id: f.id,
        name: f.name,
        type: 'json',
        size: f.size || 'Unknown',
        category: (f.category as any) || 'mylibrary',
        db_id: f.id
      }));

      // 4. Cache content locally for preview
      const newFileMap: Record<string, any> = {};
      files.forEach((f: any) => {
        newFileMap[f.id] = f.content;
      });

      if (files.length > 0) {
          setLibraryItems(templates);
          addLog(`✅ Synced ${files.length} files from cloud.`, 'success');
      } else {
          setLibraryItems(MOCK_TEMPLATES);
          addLog(`ℹ️ Cloud library empty. Using fallback.`, 'info');
      }

      setFileMap(prev => ({ ...prev, ...newFileMap }));
      
    } catch (error) {
      console.error(error);
      addLog('❌ Failed to load user library. Check DB connection.', 'error');
    }
  };

  // Trigger library load when user changes
  React.useEffect(() => {
    if (user && isConfigured && user.id !== 'guest_dev') {
        loadUserLibrary(user.id);
    } else if (user?.id === 'guest_dev') {
        // In guest mode, ensure mocks are loaded
        setLibraryItems(MOCK_TEMPLATES);
    }
  }, [user]);

  const handleSaveToCloud = async () => {
    if (!user || !lottieData) return;
    
    // Fallback for dev mode
    if (!isConfigured || user.id === 'guest_dev') {
        const name = file ? file.name : `Draft_${Date.now()}`;
        const newId = `local_${Date.now()}`;
        
        // Save to local state memory
        setFileMap(prev => ({ ...prev, [newId]: lottieData }));
        
        const newTemplate: Template = {
            id: newId,
            name: name,
            type: 'json',
            size: 'Local',
            category: 'mylibrary'
        };
        
        setLibraryItems(prev => [newTemplate, ...prev]);
        addLog('⚠️ Saved to local browser memory only (Guest Mode).', 'info');
        return;
    }

    setIsSaving(true);
    try {
      if (currentDbId) {
        await DBService.updateFile(currentDbId, lottieData);
        addLog('💾 Version saved to cloud history.', 'success');
        setFileMap(prev => ({ ...prev, [currentDbId]: lottieData }));
      } else {
        const name = file ? file.name : `Design ${new Date().toISOString().slice(0,10)}`;
        const res = await DBService.uploadFile(user.id, name, lottieData, 'mylibrary', '10KB');
        setCurrentDbId(res.id);
        await loadUserLibrary(user.id);
        addLog('☁️ Saved to cloud library.', 'success');
      }
    } catch (err: any) {
      addLog(`❌ Save failed: ${err.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // --- HANDLERS ---
  const getPreviewData = useCallback((id: string) => {
    // If we have the file in memory (from DB load or local upload), use it
    if (fileMap[id]) return fileMap[id];
    // Fallback to generating mock data on the fly if needed
    return LottieService.getTemplateData(id);
  }, [fileMap]);

  const handleFileUpload = async (fileOrList: File | FileList, category: string) => {
    const files: File[] = fileOrList instanceof FileList ? Array.from(fileOrList) : [fileOrList];
    
    for (const file of files) {
        setFile(file);
        addLog(`📂 Processing: ${file.name}...`, 'system');
        
        try {
          const { layers: extracted, json } = await LottieService.parseLottieJSON(file);
          
          setLottieData(json);
          setLayers(extracted);
          
          if (user && isConfigured && user.id !== 'guest_dev') {
             addLog(`☁️ Auto-uploading to [${category}]...`, 'system');
             const sizeStr = `${(file.size / 1024).toFixed(1)}KB`;
             
             try {
                 const dbFile = await DBService.uploadFile(user.id, file.name, json, category, sizeStr);
                 setCurrentDbId(dbFile.id);
                 await loadUserLibrary(user.id); 
                 addLog(`✅ Saved to Cloud: ${file.name}`, 'success');
             } catch (e: any) {
                 addLog(`❌ Upload failed: ${e.message}`, 'error');
             }

          } else {
             const newId = `upload_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
             setFileMap(prev => ({ ...prev, [newId]: json }));
             
             const newTemplate: Template = {
                id: newId,
                name: file.name,
                type: 'json',
                size: `${(file.size / 1024).toFixed(1)}KB`,
                category: category as any
             };
             
             setLibraryItems(prev => [newTemplate, ...prev]);
             setCurrentDbId(null); 
             addLog(`⚠️ Saved locally (Guest Mode).`, 'info');
          }

        } catch (err) {
          console.error(err);
          addLog(`❌ Error parsing ${file.name}`, 'error');
        }
    }
  };

  const handleDeleteItem = async (id: string) => {
    // Cloud Delete Condition
    if (user && isConfigured && user.id !== 'guest_dev' && !id.startsWith('upload_') && !id.startsWith('local_') && !id.startsWith('i') && !id.startsWith('l') && !id.startsWith('a') && !id.startsWith('m')) {
        try {
            await DBService.deleteFile(id);
            setLibraryItems(prev => prev.filter(item => item.id !== id));
            
            const newMap = { ...fileMap };
            delete newMap[id];
            setFileMap(newMap);

            if (currentDbId === id) {
                setLottieData(null);
                setLayers([]);
                setCurrentDbId(null);
            }
            addLog('🗑️ Deleted from Cloud.', 'success');
        } catch (e) {
            addLog('❌ Failed to delete from DB.', 'error');
        }
    } else {
        // Local Delete
        setLibraryItems(prev => prev.filter(item => item.id !== id));
        if (fileMap[id]) {
            const newMap = { ...fileMap };
            delete newMap[id];
            setFileMap(newMap);
        }
        addLog(`Removed local item.`, 'info');
    }
  };

  const handleTemplateSelect = async (id: string) => {
      addLog(`🎨 Loading [${id}]...`, 'system');
      
      if (fileMap[id]) {
          const { layers: extracted, json } = await LottieService.parseLottieJSON(fileMap[id] as any);
          setLottieData(json);
          setLayers(extracted);
          
          if (!id.startsWith('upload_') && !id.startsWith('local_') && !id.startsWith('i') && !id.startsWith('l') && !id.startsWith('a') && !id.startsWith('m')) {
              setCurrentDbId(id);
          } else {
              setCurrentDbId(null);
          }
      } 
      else {
          const { layers: extracted, json } = await LottieService.loadTemplate(id);
          setLottieData(json);
          setLayers(extracted);
          setCurrentDbId(null); 
      }
      addLog('✅ Loaded.', 'success');
  };

  const handleLayerChange = (id: string, newVal: string) => {
    const newLayers = layers.map(l => l.id === id ? { ...l, value: newVal } : l);
    setLayers(newLayers);
    
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    
    debounceTimer.current = setTimeout(() => {
        setLottieData((prev: any) => LottieService.updateLayer(prev, id, newVal, newLayers));
    }, 300);
  };

  const handleGlobalColorChange = (property: 'fill' | 'stroke', color: string) => {
      if (!lottieData) return;
      const { json, updatedLayers } = LottieService.updateAllLayerColors(lottieData, layers, property, color);
      setLottieData(json);
      setLayers(updatedLayers);
      addLog(`🎨 Global ${property} updated.`, 'success');
  };

  const handleGradientRamp = (property: 'fill' | 'stroke', startColor: string, endColor: string) => {
      if (!lottieData) return;
      const { json, updatedLayers } = LottieService.applyGradientRamp(lottieData, layers, property, startColor, endColor);
      setLottieData(json);
      setLayers(updatedLayers);
      addLog(`🌈 Gradient applied.`, 'success');
  };

  const handleAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      for (const f of files) {
          const base64 = await LottieService.replaceImage(f);
          const newAsset: Asset = { 
            id: `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, 
            name: f.name, 
            src: base64, 
            type: 'png' 
          };
          setAssets(prev => [...prev, newAsset]);
          addLog(`🖼️ Asset added: ${f.name}`, 'success');
      }
    }
  };

  const handleApplyPalette = (colors: string[]) => {
    addLog(`🎨 Applying palette...`, 'system');
    const shapeLayers = layers.filter(l => l.type === 'shape' && l.property === 'fill');
    const newLayers = [...layers];
    
    shapeLayers.forEach((layer, idx) => {
      const color = colors[idx % colors.length];
      const layerIdx = newLayers.findIndex(l => l.id === layer.id);
      if (layerIdx > -1) {
        newLayers[layerIdx] = { ...newLayers[layerIdx], value: color };
      }
    });
    setLayers(newLayers);
    const newJson = LottieService.applyPaletteToJSON(lottieData, newLayers, colors);
    setLottieData(newJson);
    addLog(`✅ Palette applied.`, 'success');
  };

  const handleDownload = () => {
    if (!lottieData) return;
    const blob = LottieService.generateJSONBlob(lottieData);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lottie_${Date.now()}.json`;
    a.click();
    addLog(`📥 Exported.`, 'success');
  };

  if (loadingSession) {
    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-teal-500 w-10 h-10" />
            <span className="text-slate-500 text-sm font-mono animate-pulse">Initializing Studio...</span>
        </div>
    );
  }

  if (!user) {
      return <LandingPage onDevLogin={handleDevLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-teal-500/30">
      <div className="max-w-[1600px] mx-auto h-screen flex flex-col">
        
        <Header 
            onDownload={handleDownload} 
            canDownload={!!lottieData}
            onUndo={() => {}}
            onRedo={() => {}}
            user={user}
            onLogoutClick={handleLogout}
            onSaveCloud={handleSaveToCloud}
            isSaving={isSaving}
        />

        <div className="flex-1 grid grid-cols-12 gap-6 p-6 min-h-0">
            <LibraryPanel 
                onUpload={handleFileUpload} 
                onTemplateSelect={handleTemplateSelect}
                libraryItems={libraryItems}
                getPreviewData={getPreviewData}
                onDeleteItem={handleDeleteItem}
                logs={logs}
            />
            
            <PreviewPanel data={lottieData} />
            
            <EditorPanel 
                layers={layers}
                assets={assets}
                onLayerChange={handleLayerChange}
                onAssetUpload={handleAssetUpload}
                onApplyPalette={handleApplyPalette}
                onGlobalColorChange={handleGlobalColorChange}
                onGradientRamp={handleGradientRamp}
                addLog={addLog}
            />
        </div>
      </div>
    </div>
  );
}