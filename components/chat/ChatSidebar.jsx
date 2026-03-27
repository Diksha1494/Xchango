'use client';

import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';

export default function ChatSidebar({ chats, activeChatId, onSelectChat }) {
  return (
    <div className="w-full md:w-80 h-full border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] flex flex-col shrink-0">
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Messages</h2>
        <input 
          type="text" 
          placeholder="Search..." 
          className="w-full bg-gray-100 dark:bg-gray-900 border-none rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-500 outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        {chats.map(chat => {
          const isActive = chat.userId === activeChatId;
          const lastMsg = chat.messages[chat.messages.length - 1];

          return (
            <button
              key={chat.userId}
              onClick={() => onSelectChat(chat.userId)}
              className={`w-full text-left p-4 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-[#111827] transition-colors border-b border-gray-100 dark:border-gray-800/50 ${isActive ? 'bg-indigo-50/50 dark:bg-[#111827]' : ''}`}
            >
              <div className="relative shrink-0">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={chat.avatar} />
                  <AvatarFallback>{chat.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#1f2937] ${chat.isOnline ? 'bg-emerald-500' : 'bg-gray-400'}`}></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{chat.name}</h3>
                  <span className="text-xs text-gray-400 font-medium">{lastMsg?.time}</span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                  {lastMsg?.sender === 'me' ? 'You: ' : ''}{lastMsg?.text}
                </p>
              </div>
            </button>
          );
        })}
        {chats.length === 0 && (
          <div className="p-8 text-center text-gray-500 font-medium text-sm">No chats found.</div>
        )}
      </div>
    </div>
  );
}
