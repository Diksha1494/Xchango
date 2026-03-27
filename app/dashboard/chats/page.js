'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import ChatSidebar from '../../../components/chat/ChatSidebar';
import ChatWindow from '../../../components/chat/ChatWindow';
import { useApp } from '../../providers/AppProvider';

function ChatPageInner() {
  const { conversations, sendDirectMessage, loading } = useApp();
  const searchParams = useSearchParams();
  const [activeChatId, setActiveChatId] = useState(null);

  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId) {
      setActiveChatId(userId);
      return;
    }

    if (!activeChatId && conversations.length > 0) {
      setActiveChatId(conversations[0].userId);
    }
  }, [activeChatId, conversations, searchParams]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-1 items-center justify-center bg-gray-50 dark:bg-[#0f172a]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  const activeChat = conversations.find((chat) => chat.userId === activeChatId);

  return (
    <div className="absolute left-0 right-0 top-0 z-10 flex h-[calc(100vh-80px)] w-full overflow-hidden bg-white pt-[60px] dark:bg-[#0f172a] md:h-screen md:pt-0">
      <div className={`${activeChatId ? 'hidden md:flex' : 'flex'} h-full w-full md:w-auto`}>
        <ChatSidebar chats={conversations} activeChatId={activeChatId} onSelectChat={setActiveChatId} />
      </div>

      <div className={`${!activeChatId ? 'hidden md:flex' : 'flex'} h-full flex-1`}>
        <ChatWindow chat={activeChat} onBack={() => setActiveChatId(null)} onSendMessage={sendDirectMessage} />
      </div>
    </div>
  );
}

export default function UnifiedChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
