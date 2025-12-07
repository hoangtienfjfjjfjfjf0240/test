import React from 'react';
import { Layout, Download, Undo2, Redo2, Cloud, LogOut, Save } from 'lucide-react';
import { UserProfile } from '../types';

interface HeaderProps {
  onDownload: () => void;
  canDownload: boolean;
  onUndo: () => void;
  onRedo: () => void;
  user: UserProfile | null;
  onLogoutClick: () => void;
  onSaveCloud: () => void;
  isSaving: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onDownload, canDownload, onUndo, onRedo, user, onLogoutClick, onSaveCloud, isSaving 
}) => {
  return (
    <div className="col-span-12 h-16 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-950/80 backdrop-blur-sm z-10">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-teal-500/10 rounded-lg text-teal-400 border border-teal-500/20">
          <Layout size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-400">
            Lottie Studio AI
          </h1>
          <p className="text-[10px] text-slate-500 font-mono">v2.1 • Pro Edition</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
         {/* Edit History Controls */}
         <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
            <button onClick={onUndo} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors" title="Undo"><Undo2 size={16}/></button>
            <button onClick={onRedo} className="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors" title="Redo"><Redo2 size={16}/></button>
         </div>

         <div className="h-6 w-px bg-slate-800 mx-2"></div>

         {/* Cloud Controls */}
         {user && (
            <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 hidden md:inline">
                    {user.email}
                </span>
                <button 
                    onClick={onSaveCloud}
                    disabled={!canDownload || isSaving}
                    className="flex items-center gap-2 text-xs font-bold text-teal-400 hover:text-teal-300 bg-teal-950/30 border border-teal-900 px-3 py-2 rounded-lg transition-all disabled:opacity-50"
                >
                    {isSaving ? <Cloud className="animate-bounce" size={14} /> : <Save size={14} />}
                    {isSaving ? 'Saving...' : 'Save Work'}
                </button>
                <button 
                    onClick={onLogoutClick}
                    className="p-2 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors"
                    title="Logout"
                >
                    <LogOut size={16} />
                </button>
            </div>
         )}

         <div className="h-6 w-px bg-slate-800 mx-2"></div>

         {/* Export Button */}
         <button 
          onClick={onDownload}
          disabled={!canDownload}
          className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_15px_rgba(20,184,166,0.3)] hover:shadow-[0_0_25px_rgba(20,184,166,0.5)]"
         >
           <Download size={16} /> Export JSON
         </button>
      </div>
    </div>
  );
};