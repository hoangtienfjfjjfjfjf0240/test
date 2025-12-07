import { createClient } from '@supabase/supabase-js';
import { LottieService } from './lottieService';
import { MOCK_TEMPLATES } from '../constants';

// --- CONFIGURATION ---
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://placeholder.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'placeholder-key'; 

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Check if correctly configured
export const isConfigured = SUPABASE_URL !== 'https://placeholder.supabase.co' && SUPABASE_ANON_KEY !== 'placeholder-key';

// --- TYPES ---
export interface LottieFileDB {
    id: string;
    user_id: string;
    name: string;
    content: any; // JSONB
    category: string;
    size: string;
    created_at: string;
    updated_at: string;
}

// --- LOGGER UTILITY ---
const logDB = (action: string, status: 'START' | 'SUCCESS' | 'ERROR', details?: any) => {
    const timestamp = new Date().toISOString().split('T')[1].slice(0, -1);
    const color = status === 'SUCCESS' ? '#4ade80' : status === 'ERROR' ? '#f87171' : '#60a5fa';
    console.log(
        `%c[DB][${timestamp}] ${action} [${status}]`, 
        `color: ${color}; font-weight: bold;`, 
        details || ''
    );
};

export const DBService = {
  // 1. Get all files for the current user
  getUserFiles: async (userId: string): Promise<LottieFileDB[]> => {
    if (!isConfigured) {
        logDB('getUserFiles', 'ERROR', 'Supabase not configured');
        return [];
    }

    logDB('getUserFiles', 'START', { userId });
    
    // We select '*' including content. 
    // In a production app with huge lists, we might exclude 'content' here 
    // and fetch it on demand, but for simplicity of syncing, we load it all.
    const { data, error } = await supabase
      .from('lottie_files')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    
    if (error) {
        logDB('getUserFiles', 'ERROR', error.message);
        throw error;
    }
    
    logDB('getUserFiles', 'SUCCESS', `${data?.length || 0} files retrieved`);
    return data as LottieFileDB[] || [];
  },

  // 2. Save a new file
  uploadFile: async (userId: string, name: string, content: any, category: string, size: string) => {
    if (!isConfigured) throw new Error("Supabase not configured");
    
    logDB('uploadFile', 'START', { name, category });

    const { data, error } = await supabase
      .from('lottie_files')
      .insert([
        { user_id: userId, name, content, category, size }
      ])
      .select()
      .single();

    if (error) {
        logDB('uploadFile', 'ERROR', error.message);
        throw error;
    }

    logDB('uploadFile', 'SUCCESS', `File ID: ${data.id}`);
    return data;
  },

  // 3. Update an existing file
  updateFile: async (fileId: string, content: any) => {
    if (!isConfigured) throw new Error("Supabase not configured");

    logDB('updateFile', 'START', { fileId });

    // We only update content and updated_at (handled by trigger usually, but explicit here doesn't hurt)
    const { data, error } = await supabase
      .from('lottie_files')
      .update({ content })
      .eq('id', fileId)
      .select()
      .single();

    if (error) {
        logDB('updateFile', 'ERROR', error.message);
        throw error;
    }

    logDB('updateFile', 'SUCCESS', 'Update complete');
    return data;
  },

  // 4. Delete a file
  deleteFile: async (fileId: string) => {
    if (!isConfigured) throw new Error("Supabase not configured");

    logDB('deleteFile', 'START', { fileId });

    const { error } = await supabase
      .from('lottie_files')
      .delete()
      .eq('id', fileId);
    
    if (error) {
        logDB('deleteFile', 'ERROR', error.message);
        throw error;
    }

    logDB('deleteFile', 'SUCCESS', 'Deleted');
  },

  /**
   * 5. SEED SAMPLE DATA
   * This function is crucial for "Connecting FE to DB".
   * It checks if a new user has an empty library. 
   * If so, it takes the Frontend MOCK_TEMPLATES, generates real Lottie JSON for them,
   * and saves them to the Backend Database.
   */
  seedDatabase: async (userId: string) => {
      if (!isConfigured) return;
      
      logDB('seedDatabase', 'START', { userId });

      // Check existing files to avoid duplicates
      const { count, error } = await supabase
        .from('lottie_files')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      if (error) {
          logDB('seedDatabase', 'ERROR', `Check failed: ${error.message}`);
          return;
      }

      if (count !== null && count > 0) {
          logDB('seedDatabase', 'SUCCESS', 'Skipped: User already has data.');
          return;
      }

      logDB('seedDatabase', 'START', 'Library empty. Seeding initial templates...');

      // Generate promises for insertion
      const seedPromises = MOCK_TEMPLATES.map(async (template) => {
          // IMPORTANT: Convert the dynamic mock generator into static JSON to store in DB
          const jsonContent = LottieService.getTemplateData(template.id);
          
          return supabase.from('lottie_files').insert({
              user_id: userId,
              name: template.name,
              content: jsonContent, // Stored as JSONB
              category: template.category,
              size: template.size
          });
      });

      try {
          await Promise.all(seedPromises);
          logDB('seedDatabase', 'SUCCESS', `Seeded ${MOCK_TEMPLATES.length} templates.`);
      } catch (err: any) {
          logDB('seedDatabase', 'ERROR', err.message);
      }
  }
};