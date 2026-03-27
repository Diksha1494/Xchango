'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { getProfile } from '../services/profiles';

/**
 * Custom hook to manage Supabase authentication state and fetch the associated user profile.
 */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        setLoading(true);
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) throw sessionError;
        
        if (session?.user) {
          if (mounted) setUser(session.user);
          // Fetch the profile
          const userProfile = await getProfile(session.user.id);
          if (mounted) setProfile(userProfile);
        } else {
          if (mounted) {
            setUser(null);
            setProfile(null);
          }
        }
      } catch (err) {
        if (mounted) setError(err.message || 'Error loading session');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSession();

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      
      setLoading(true);
      if (session?.user) {
        setUser(session.user);
        try {
          const userProfile = await getProfile(session.user.id);
          if (mounted) setProfile(userProfile);
        } catch (err) {
          if (mounted) setError('Error loading profile');
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  return { user, profile, loading, error };
}
