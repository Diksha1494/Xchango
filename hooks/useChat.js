'use client';

import { useApp } from '../app/providers/AppProvider';

export function useChat() {
  const { conversations, unreadMessagesCount, sendDirectMessage, getOrCreateChat, onlineUserIds } = useApp();
  return { conversations, unreadMessagesCount, sendDirectMessage, getOrCreateChat, onlineUserIds };
}
