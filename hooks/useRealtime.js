'use client';

import { useApp } from '../app/providers/AppProvider';

export function useRealtime() {
  const { notifications, unreadNotificationsCount, emergencies, skills, reels, onlineUserIds } = useApp();
  return { notifications, unreadNotificationsCount, emergencies, skills, reels, onlineUserIds };
}
