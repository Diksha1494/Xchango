'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, ArrowLeft, MoreVertical, Phone, Video, Image as ImageIcon, Smile, Paperclip } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../../../../components/ui/Avatar';

const MOCK_MESSAGES = [
  { id: '1', text: 'Hey, are we still meeting at the library at 4?', sender: 'other', time: '10:30 AM' },
  { id: '2', text: 'Yes! I booked a study room on the 2nd floor.', sender: 'me', time: '10:35 AM' },
  { id: '3', text: 'Awesome, see you there. Did you get the notes for chapter 5?', sender: 'other', time: '10:36 AM' },
  { id: '4', text: 'Yeah, I will bring them along.', sender: 'me', time: '10:40 AM' },
  { id: '5', text: 'Perfect.', sender: 'other', time: '10:45 AM' },
];

export default function ChatRoomPage({ params }) {
  const { id } = params;
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage = {
      id: Date.now().toString(),
      text: inputText,
      sender: 'me',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);
    setInputText('');

    // Simulate reply
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: 'Got it. Thanks!',
        sender: 'other',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-[var(--header-height,0px)])] md:h-screen bg-gray-50 dark:bg-[#111827]">
      {/* Header */}
      <div className="flex-none bg-white dark:bg-[#1f2937] border-b border-gray-200 dark:border-gray-800 p-4 pt-16 md:pt-4 flex items-center justify-between shadow-sm z-10 w-full relative">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/chats" className="p-2 -rotate-0 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors hidden md:block">
            <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Avatar className="w-10 h-10 ring-2 ring-transparent rounded-full">
                <AvatarImage src={`https://i.pravatar.cc/150?u=${id}`} className="object-cover" />
                <AvatarFallback className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-bold">A</AvatarFallback>
              </Avatar>
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#1f2937]" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Alex Johnson</h2>
              <p className="text-xs text-emerald-500 font-medium tracking-wide">Online</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <button className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full transition-colors">
            <Phone className="w-5 h-5" />
          </button>
          <button className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full transition-colors hidden sm:block">
            <Video className="w-5 h-5" />
          </button>
          <button className="p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full transition-colors">
            <MoreVertical className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto w-full p-4 space-y-4">
        {/* Date Divider */}
        <div className="flex items-center justify-center my-6">
          <span className="text-xs font-semibold bg-gray-200 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400 px-3 py-1 rounded-full uppercase tracking-widest">
            Today
          </span>
        </div>

        {messages.map((message) => {
          const isMe = message.sender === 'me';
          return (
            <div key={message.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-4`}>
              <div className={`flex max-w-[75%] lg:max-w-[50%] ${isMe ? 'flex-row-reverse' : 'flex-row'} items-end gap-2`}>
                
                {/* Avatar for 'other' */}
                {!isMe && (
                   <Avatar className="w-8 h-8 rounded-full mb-1 shrink-0">
                     <AvatarImage src={`https://i.pravatar.cc/150?u=${id}`} className="object-cover" />
                     <AvatarFallback className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs">A</AvatarFallback>
                   </Avatar>
                )}

                {/* Bubble */}
                <div className="flex flex-col gap-1">
                  <div 
                    className={`px-4 py-2.5 rounded-2xl ${
                      isMe 
                        ? 'bg-indigo-600 text-white rounded-br-sm shadow-sm' 
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-sm border border-gray-100 dark:border-gray-700 shadow-sm'
                    }`}
                  >
                    <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium">{message.text}</p>
                  </div>
                  <span className={`text-[10px] font-semibold text-gray-400 dark:text-gray-500 ${isMe ? 'text-right' : 'text-left'} px-1`}>
                    {message.time} {isMe && '• Read'}
                  </span>
                </div>

              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex-none bg-white w-full dark:bg-[#1f2937] border-t border-gray-200 dark:border-gray-800 p-3 sm:p-4 relative bottom-0">
        <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-end gap-2">
          <div className="flex-1 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-700 flex items-center pr-2 pl-4 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
            <button type="button" className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <Smile className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Message..."
              className="flex-1 bg-transparent border-none focus:ring-0 py-3 px-2 text-[15px] text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 w-full outline-none font-medium"
            />
            <button type="button" className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors hidden sm:block">
              <Paperclip className="w-5 h-5" />
            </button>
            <button type="button" className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <ImageIcon className="w-5 h-5" />
            </button>
          </div>
          
          <button 
            type="submit" 
            disabled={!inputText.trim()}
            className="w-12 h-12 flex-none rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shrink-0"
          >
            <Send className="w-5 h-5 -ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
