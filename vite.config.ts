import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    // Load env vars with VITE_ prefix (for Vercel) and without prefix (for local dev)
    const env = loadEnv(mode, '.', '');
    const viteEnv = loadEnv(mode, '.', 'VITE_');
    
    // Priority: VITE_ prefix first, then fallback to no prefix
    const getEnv = (key: string, viteKey?: string) => {
        return viteEnv[viteKey || `VITE_${key}`] || env[key] || '';
    };
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(getEnv('GEMINI_API_KEY', 'VITE_GOOGLE_API_KEY')),
        'process.env.GEMINI_API_KEY': JSON.stringify(getEnv('GEMINI_API_KEY', 'VITE_GOOGLE_API_KEY')),
        'process.env.SUPABASE_URL': JSON.stringify(getEnv('SUPABASE_URL', 'VITE_SUPABASE_URL')),
        'process.env.SUPABASE_ANON_KEY': JSON.stringify(getEnv('SUPABASE_ANON_KEY', 'VITE_SUPABASE_ANON_KEY'))
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
