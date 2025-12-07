import React, { useState } from 'react';
import { supabase, isConfigured } from '../services/supabaseClient';
import { Layout, Loader2, Lock, Mail, AlertCircle, ArrowRight, ShieldAlert } from 'lucide-react';

interface LandingPageProps {
  onDevLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onDevLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured) {
        setError("Supabase credentials missing. Please use Guest Mode.");
        return;
    }
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans text-slate-200">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-teal-900/20 via-slate-950 to-slate-950 pointer-events-none"></div>
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`}}></div>

        <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-500">
            
            <div className="text-center mb-8">
                <div className="inline-flex p-4 bg-teal-500/10 rounded-2xl text-teal-400 border border-teal-500/20 mb-4 shadow-[0_0_15px_rgba(20,184,166,0.2)]">
                    <Layout size={32} />
                </div>
                <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Lottie Studio AI</h1>
                <p className="text-slate-400 text-sm">
                   {isLogin ? 'Sign in to access your professional workspace' : 'Create a secure account to get started'}
                </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Email Address</label>
                    <div className="relative group">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={16} />
                        <input 
                            type="email" 
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full bg-black/40 border border-slate-700 rounded-lg py-3 pl-10 pr-4 text-sm text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="name@company.com"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider ml-1">Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-400 transition-colors" size={16} />
                        <input 
                            type="password" 
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full bg-black/40 border border-slate-700 rounded-lg py-3 pl-10 pr-4 text-sm text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500/50 outline-none transition-all placeholder:text-slate-600"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-xs flex items-center gap-2 animate-in slide-in-from-top-2">
                        <AlertCircle size={14} /> {error}
                    </div>
                )}

                <button 
                    type="submit"
                    disabled={loading}
                    className="w-full bg-teal-600 hover:bg-teal-500 text-white py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-900/20 hover:shadow-teal-500/30"
                >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : (
                        <>
                           {isLogin ? 'Sign In' : 'Create Account'} <ArrowRight size={16} />
                        </>
                    )}
                </button>
            </form>
            
            {/* Dev Mode Bypass */}
            {!isConfigured && (
                <div className="mt-6 pt-4 border-t border-slate-800">
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-500 text-center space-y-2">
                        <div className="flex items-center justify-center gap-2 text-xs font-bold">
                            <ShieldAlert size={14} /> Development Mode
                        </div>
                        <p className="text-[10px] text-amber-500/80">
                            Supabase credentials are missing. Cloud features will be disabled.
                        </p>
                        <button 
                            onClick={onDevLogin}
                            className="w-full py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 rounded text-xs font-bold transition-colors uppercase tracking-wide"
                        >
                            Enter as Guest
                        </button>
                    </div>
                </div>
            )}

            <div className="mt-6 text-center">
                <p className="text-xs text-slate-500 mb-2">
                    {isLogin ? "New to Lottie Studio?" : "Already have an account?"}
                </p>
                <button 
                    onClick={() => { setIsLogin(!isLogin); setError(null); }}
                    className="text-teal-400 hover:text-teal-300 font-bold text-xs uppercase tracking-wider hover:underline transition-all"
                >
                    {isLogin ? 'Create an account' : 'Sign in instead'}
                </button>
            </div>
        </div>
    </div>
  );
};