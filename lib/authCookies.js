'use client';

export function syncSupabaseAccessTokenCookie(session) {
  if (typeof document === 'undefined') return;

  if (session?.access_token) {
    document.cookie = `sb-access-token=${session.access_token}; path=/; max-age=3600; samesite=lax`;
    return;
  }

  document.cookie = 'sb-access-token=; path=/; max-age=0; samesite=lax';
}
