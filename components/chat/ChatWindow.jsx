'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, ArrowLeft, Phone, Video, Info } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';

export default function ChatWindow({ chat, onBack, onSendMessage }) {
  const [text, setText] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages]);

  if (!chat) {
    return (
      <div className="hidden md:flex flex-1 h-full items-center justify-center bg-gray-50 dark:bg-[#111827]">
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="bg-gray-200 dark:bg-gray-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send className="w-8 h-8 text-gray-400 dark:text-gray-500 rotate-45" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Your Messages</h3>
          <p className="text-sm mt-1">Select a chat to start messaging.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(chat.userId, text);
    setText('');
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-80px)] md:h-full bg-white dark:bg-[#111827] relative">
      {/* Header */}
      <div className="flex-none p-4 pt-16 md:pt-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] flex items-center justify-between z-10 w-full">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Avatar className="w-10 h-10">
            <AvatarImage src={chat.avatar} />
            <AvatarFallback>{chat.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100">{chat.name}</h3>
            <p className={`text-xs font-medium ${chat.isOnline ? 'text-emerald-500' : 'text-gray-400'}`}>{chat.isOnline ? 'Online' : 'Offline'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-2">
          <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full hidden sm:block">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
            <Info className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chat.messages.map(msg => {
          const isMe = msg.sender === 'me';
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] lg:max-w-[60%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div 
                  className={`px-4 py-2 rounded-2xl ${
                    isMe 
                      ? 'bg-blue-500 text-white rounded-br-sm' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-sm border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <p className="text-[15px] leading-relaxed break-words">{msg.text}</p>
                </div>
                <span className="text-[11px] text-gray-400 mt-1 px-1 font-medium">{msg.time}</span>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex-none p-3 sm:p-4 bg-white dark:bg-[#1f2937] border-t border-gray-200 dark:border-gray-800 flex items-center gap-2">
        <input 
          type="text" 
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Message..." 
          className="flex-1 bg-gray-100 dark:bg-gray-900 text-[15px] text-gray-900 dark:text-gray-100 rounded-full px-4 py-3 border-none focus:ring-1 focus:ring-blue-500 outline-none placeholder:text-gray-500"
        />
        <button 
          type="submit" 
          disabled={!text.trim()}
          className="w-12 h-12 flex-none bg-blue-500 text-white rounded-full flex justify-center items-center hover:bg-blue-600 disabled:opacity-50 transition-colors shrink-0"
        >
          <Send className="w-5 h-5 -ml-0.5" />
        </button>
      </form>
    </div>
  );
}
