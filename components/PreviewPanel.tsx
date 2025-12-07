import React, { useEffect, useRef } from 'react';
import { MousePointer2, Sparkles, RefreshCcw, Play, Pause } from 'lucide-react';
import lottie, { AnimationItem } from 'lottie-web';

interface PreviewPanelProps {
  data: any;
}

export const PreviewPanel: React.FC<PreviewPanelProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(true);

  useEffect(() => {
    if (containerRef.current && data) {
      // Destroy previous instance
      if (animRef.current) {
        animRef.current.destroy();
      }

      // Load new animation
      try {
        animRef.current = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: JSON.parse(JSON.stringify(data)) // Deep clone to prevent lottie-web from mutating the state reference directly during render
        });
        setIsPlaying(true);
      } catch (e) {
        console.error("Failed to load Lottie animation", e);
      }
    }

    return () => {
      animRef.current?.destroy();
    };
  }, [data]);

  const togglePlay = () => {
    if (animRef.current) {
      if (isPlaying) animRef.current.pause();
      else animRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="col-span-6 flex flex-col h-full">
       <div className="bg-slate-900 rounded-xl border border-slate-800 flex-1 relative overflow-hidden flex items-center justify-center shadow-2xl shadow-black/50 group">
          {/* Background Noise/Texture */}
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`}}></div>
          
          <div className="absolute top-4 left-4 flex gap-2 z-10">
             <span className="bg-black/50 backdrop-blur px-2 py-1 rounded text-[10px] text-slate-400 border border-slate-700">1920 x 1080</span>
             <span className="bg-black/50 backdrop-blur px-2 py-1 rounded text-[10px] text-teal-400 border border-teal-900/50 flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full bg-teal-400 ${isPlaying ? 'animate-pulse' : 'opacity-50'}`}></span>
                60 FPS
             </span>
          </div>

          {/* Lottie Player Container */}
          <div className="w-full h-full flex items-center justify-center relative z-0 p-8">
              {data ? (
                 <div ref={containerRef} className="w-full h-full max-w-[500px] max-h-[500px]" />
              ) : (
                 <div className="text-slate-600 flex flex-col items-center z-0">
                    <MousePointer2 className="w-12 h-12 mb-4 opacity-20" />
                    <p className="text-sm font-mono">Select a template or upload a file</p>
                 </div>
              )}
          </div>

          {/* Controls Overlay */}
          {data && (
            <div className="absolute bottom-6 flex items-center gap-3 bg-slate-900/90 backdrop-blur px-4 py-2 rounded-full border border-slate-700 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
               <button onClick={togglePlay} className="text-white hover:text-teal-400 transition-colors">
                  {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
               </button>
               <div className="h-3 w-px bg-slate-700"></div>
               <span className="text-[10px] font-mono text-teal-500">Lottie Engine Active</span>
            </div>
          )}
       </div>
    </div>
  );
};