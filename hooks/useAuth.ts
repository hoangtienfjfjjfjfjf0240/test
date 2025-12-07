import { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../services/supabaseClient';
import { UserProfile, Log } from '../types';
import { MOCK_TEMPLATES } from '../constants';

export const useAuth = (addLog: (msg: string, type: Log['type']) => void) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Initial Session Check
  useEffect(() => {
    const checkSession = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                setUser({ id: session.user.id, email: session.user.email });
            }
        } catch (error) {
            console.error("Session check failed", error);
        } finally {
            setLoadingSession(false);
        }
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        if (!user || user.id !== session.user.id) {
            setUser({ id: session.user.id, email: session.user.email });
        }
      } else {
        // Only clear if we are not in dev mode (user id guest_dev)
        if (user?.id !== 'guest_dev') {
            setUser(null);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [user]);

  const handleDevLogin = () => {
    setUser({ id: 'guest_dev', email: 'guest@local.dev' });
    addLog('👋 Entered as Guest. Cloud features disabled.', 'info');
  };

  const handleLogout = async (resetCallback: () => void) => {
      if (user?.id === 'guest_dev') {
          setUser(null);
          resetCallback();
          addLog('👋 Guest logged out.', 'info');
      } else {
          await supabase.auth.signOut();
          resetCallback();
      }
  };

  return {
    user,
    loadingSession,
    handleDevLogin,
    handleLogout
  };
};