import { useState, useEffect } from 'react';
import type { UserProfile, UserRole } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const DEFAULT_USER: UserProfile = {
  id: 'usr-google-demo',
  name: 'Raghunandhan P',
  email: 'raghunandhan940@gmail.com',
  avatar_url: 'https://lh3.googleusercontent.com/a/default-user',
  role: 'COMMUTER',
  reputation_points: 880,
};

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('pathguard_user');
    return saved ? JSON.parse(saved) : DEFAULT_USER;
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('pathguard_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('pathguard_user');
    }
  }, [user]);

  // Listen to Supabase Auth state changes if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        const metadata = session.user.user_metadata;
        setUser({
          id: session.user.id,
          name: metadata?.full_name || metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar_url: metadata?.avatar_url || metadata?.picture,
          role: (metadata?.role as UserRole) || 'COMMUTER',
          reputation_points: 920,
        });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const metadata = session.user.user_metadata;
        setUser({
          id: session.user.id,
          name: metadata?.full_name || metadata?.name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar_url: metadata?.avatar_url || metadata?.picture,
          role: (metadata?.role as UserRole) || 'COMMUTER',
          reputation_points: 920,
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Action: Sign In with Google
  const signInWithGoogle = async (role: UserRole = 'COMMUTER') => {
    setLoading(true);
    if (isSupabaseConfigured && supabase) {
      // Trigger Supabase Google OAuth Provider
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });
      if (error) {
        console.warn('Supabase OAuth redirected or fallback:', error.message);
      }
    }

    // Instant Google Demo Fallback (ensures working demo even before Google Cloud Console verification)
    const demoGoogleUser: UserProfile = {
      id: 'usr-google-' + Date.now(),
      name: role === 'AUTHORITY' ? 'Inspector R. Sharma (Traffic Police)' : role === 'DATACENTER' ? 'Lead Systems Admin (NOC)' : 'Raghunandhan (Verified Commuter)',
      email: role === 'AUTHORITY' ? 'traffic.control@chennai.gov.in' : 'raghunandhan940@gmail.com',
      avatar_url: 'https://www.gstatic.com/images/branding/product/2x/avatar_square_blue_120dp.png',
      role,
      reputation_points: role === 'AUTHORITY' ? 2500 : 880,
    };

    setUser(demoGoogleUser);
    setLoading(false);
  };

  // Action: Switch User Role on the fly for demonstration
  const switchRole = (newRole: UserRole) => {
    if (user) {
      setUser({
        ...user,
        role: newRole,
        name: newRole === 'AUTHORITY' ? 'Inspector R. Sharma (Traffic Police)' : newRole === 'DATACENTER' ? 'Lead Systems Admin (NOC)' : 'Raghunandhan (Verified Commuter)',
      });
    }
  };

  // Action: Sign Out
  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  return {
    user,
    loading,
    signInWithGoogle,
    switchRole,
    signOut,
  };
}
