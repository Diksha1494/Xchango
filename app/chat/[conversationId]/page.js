'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ChatConversationRedirect({ params }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/dashboard/chats?userId=${params.conversationId}`);
  }, [params.conversationId, router]);

  return null;
}
