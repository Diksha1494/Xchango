'use client';

import { useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function AuthSessionSync() {
  useEffect(() => {
    let active = true;

    async function syncCurrentSession() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      if (data.session?.access_token && data.session?.refresh_token) {
        await fetch('/api/auth/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session: {
              access_token: data.session.access_token,
              refresh_token: data.session.refresh_token,
            },
          }),
        }).catch(() => {});
      }
    }

    syncCurrentSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.access_token || !session?.refresh_token) {
        await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
        return;
      }

      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session: {
            access_token: session.access_token,
            refresh_token: session.refresh_token,
          },
        }),
      }).catch(() => {});
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return null;
}
