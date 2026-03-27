'use client';

import { useApp } from '../app/providers/AppProvider';

export function useUser() {
  const { currentUser, users, loading, updateCurrentProfile, uploadAvatar, signOut } = useApp();
  return { currentUser, users, loading, updateCurrentProfile, uploadAvatar, signOut };
}
