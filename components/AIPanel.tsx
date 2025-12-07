import React, { useState } from 'react';
import { BrainCircuit, Search, Wand2, Loader2, ExternalLink, Info } from 'lucide-react';
import { GeminiService } from '../services/geminiService';

interface AIPanelProps {
  onApplyPalette: (colors: string[]) => void;
  addLog: (msg: string, type: 'info' | 'success' | 'error' | 'system') => void;
}

export const AIPanel: React.FC<AIPanelProps> = ({ onApplyPalette, addLog }) => {
  const [mode, setMode] = useState<'thinking' | 'search'>('thinking');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  
  // State for results
  const [searchResult, setSearchResult] = useState<{ content: string, sources: Array<{title: string, uri: string}> } | null>(null);
  const [thinkingResult, setThinkingResult] = useState<{ name: string, reasoning: string } | null>(null);

  const handleThinkingPalette = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setThinkingResult(null);
    addLog(`🧠 Gemini 3.0 Pro Thinking (Budget: 32k tokens) about: "${prompt}"...`, 'system');
    
    try {
      const result = await GeminiService.generateThinkingPalette(prompt);
      setThinkingResult({ name: result.name, reasoning: result.reasoning });
      addLog(`✨ Generated "${result.name}" palette.`, 'success');
      onApplyPalette(result.colors);
    } catch (e) {
      addLog('❌ Failed to generate palette.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchTrends = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setSearchResult(null);
    addLog(`🔍 Gemini 2.5 Flash searching Google for: "${prompt}"...`, 'system');

    try {
      const result = await GeminiService.searchDesignTrends(prompt);
      setSearchResult(result);
      addLog('✅ Search complete. Insights retrieved.', 'success');
    } catch (e) {
      addLog('❌ Failed to search trends.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Toggle Mode */}
      <div className="flex p-1 bg-slate-950 rounded-lg border border-slate-800">
        <button
          onClick={() => setMode('thinking')}
          className={`flex-1 py-2 px-2 rounded text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            mode === 'thinking' ? 'bg-teal-600/20 text-teal-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <BrainCircuit size={14} /> Smart Palette
        </button>
        <button
          onClick={() => setMode('search')}
          className={`flex-1 py-2 px-2 rounded text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            mode === 'search' ? 'bg-blue-600/20 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          <Search size={14} /> Trend Search
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-1">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={mode === 'thinking' 
            ? "Describe a mood (e.g., 'Cyberpunk neon rainy night'). Gemini will think deeply about contrast and color theory." 
            : "Ask about trends (e.g., 'Trending UI colors for 2025'). Gemini will search the web for real-time data."}
          className="w-full h-24 bg-black/40 border border-slate-800 rounded-lg p-3 text-xs text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none resize-none placeholder:text-slate-600 mb-4"
        />

        <button
          onClick={mode === 'thinking' ? handleThinkingPalette : handleSearchTrends}
          disabled={loading || !prompt}
          className={`w-full py-2.5 rounded-lg text-sm font-bold text-white flex items-center justify-center gap-2 transition-all ${
            loading ? 'opacity-70 cursor-wait' : 'hover:opacity-90'
          } ${mode === 'thinking' ? 'bg-teal-600 hover:bg-teal-500' : 'bg-blue-600 hover:bg-blue-500'}`}
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
          {loading ? 'Processing...' : (mode === 'thinking' ? 'Generate & Apply' : 'Search Trends')}
        </button>

        {/* Thinking Results Display */}
        {mode === 'thinking' && thinkingResult && (
          <div className="mt-6 animate-in fade-in slide-in-from-bottom-2 bg-teal-900/10 border border-teal-900/30 rounded-lg p-3">
             <h3 className="text-xs font-bold text-teal-400 mb-2 flex items-center gap-2">
                <BrainCircuit size={12} />
                Reasoning ({thinkingResult.name})
             </h3>
             <p className="text-[11px] text-slate-300 leading-relaxed italic">
                "{thinkingResult.reasoning}"
             </p>
          </div>
        )}

        {/* Search Results Display */}
        {mode === 'search' && searchResult && (
          <div className="mt-6 animate-in fade-in slide-in-from-bottom-2">
            <h3 className="text-xs font-bold uppercase text-blue-400 mb-2 flex items-center gap-2">
               <Search size={12} /> Insights
            </h3>
            <div className="p-3 bg-slate-800/50 border border-slate-700 rounded-lg text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
              {searchResult.content}
            </div>
            
            {searchResult.sources.length > 0 && (
              <div className="mt-4">
                <h4 className="text-[10px] font-bold uppercase text-slate-500 mb-2">Sources</h4>
                <ul className="space-y-1">
                  {searchResult.sources.map((src, i) => (
                    <li key={i}>
                      <a 
                        href={src.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-[10px] text-blue-400 hover:underline truncate"
                      >
                        <ExternalLink size={10} />
                        {src.title || src.uri}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Capability Badges / Info */}
        {!loading && !thinkingResult && !searchResult && (
          <div className="mt-6 p-4 bg-slate-900/50 border border-slate-800 rounded-lg">
            <div className="flex items-start gap-2 mb-3">
                <Info size={14} className={mode === 'thinking' ? "text-teal-400" : "text-blue-400"} />
                <div>
                    <h4 className={`text-xs font-bold mb-1 ${mode === 'thinking' ? "text-teal-400" : "text-blue-400"}`}>
                        {mode === 'thinking' ? 'Gemini 3.0 Pro Thinking' : 'Gemini 2.5 Flash Grounding'}
                    </h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                        {mode === 'thinking' 
                         ? "Uses an extended thinking budget (32k) to reason about complex color theory and emotional impact before generating results."
                         : "Connects to Google Search to retrieve up-to-date design trends, providing citations and grounded answers."}
                    </p>
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};