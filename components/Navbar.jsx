'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Video, Copy, X, Check, Wallet, Menu } from 'lucide-react';
import { useOptionalApp } from '../app/providers/AppProvider';
import NotificationDropdown from './ui/NotificationDropdown';
import ProfileDropdown from './ui/ProfileDropdown';
import ThemeToggle from './theme/ThemeToggle';

export default function Navbar({ onMenuClick, isSidebarOpen }) {
  const pathname = usePathname();
  const app = useOptionalApp();
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const currentUser = app?.currentUser || { avatar_url: null, tokens: 0 };

  // User ID for notification dropdown (fetches its own data from Supabase)
  const userId = currentUser?.id;
  
  const dummyLink = "https://xchango.com/session/meet-x8f2-9k1";

  const handleCopy = () => {
    navigator.clipboard.writeText(dummyLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <header className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled 
          ? 'bg-white/80 dark:bg-gray-900/70 backdrop-blur dark:border-b dark:border-gray-800 shadow-sm border-b border-gray-200' 
          : 'bg-white/80 dark:bg-[#0f172a]/90 backdrop-blur dark:border-b dark:border-transparent border-b border-gray-200'
      }`}>
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center gap-3">
              {onMenuClick && pathname.startsWith('/dashboard') && (
                <button 
                  onClick={onMenuClick}
                  className="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                  {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              )}
              <Link href="/" className="flex items-center gap-2.5">
                <span className="font-bold text-xs text-gray-900 dark:text-white">XCHANGO</span>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              {pathname.startsWith('/dashboard') && (
                <>
                  <button
                    onClick={() => setShowSessionModal(true)}
                    className="hidden md:flex items-center gap-1.5 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-colors"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Live Session
                  </button>

                  {/* Tokens Indicator */}
                  <Link href="/dashboard/wallet" className="hidden sm:flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-800 transition-colors hover:border-gray-300 dark:hover:border-gray-700" title="Tokens">
                    <Wallet className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                    <span className="font-semibold text-xs text-gray-900 dark:text-gray-100">{currentUser.tokens} <span className="text-[10px] text-gray-500 dark:text-gray-500 ml-0.5">XP</span></span>
                  </Link>

                <ThemeToggle />

                <NotificationDropdown />

                <div className="h-4 w-px bg-gray-200 dark:bg-gray-800 mx-1 hidden sm:block"></div>

                <ProfileDropdown currentUser={currentUser} />
              </>
            )}
            
            {pathname !== '/login' && !pathname.startsWith('/dashboard') && (
              <Link href="/login" className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors">Login</Link>
            )}
            {pathname !== '/signup' && !pathname.startsWith('/dashboard') && (
              <Link href="/signup" className="rounded-lg bg-gray-900 dark:bg-gray-100 px-3 py-1.5 text-xs font-semibold text-white dark:text-gray-900 shadow-sm hover:bg-gray-800 dark:hover:bg-white transition-colors">Sign Up</Link>
            )}
            </div>
          </div>
        </div>
      </header>

      {/* Live Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 dark:bg-gray-900/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#1f2937] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-slide-up relative">
            <button 
              onClick={() => setShowSessionModal(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 relative z-10 text-center mt-2">
              <div className="w-12 h-12 bg-gray-100 dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Video className="w-6 h-6 text-gray-900 dark:text-white" />
              </div>
              
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1.5 tracking-tight">Google Meet Session</h2>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-6">Start a secure video call for your skill exchange.</p>

              <div className="bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-lg p-2.5 flex items-center justify-between mb-6 overflow-hidden">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 font-mono truncate mr-3">meet.google.com/new</span>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText('https://meet.google.com/new');
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className={`p-1.5 rounded-md transition-colors flex-shrink-0 ${copied ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-white dark:bg-[#1f2937] text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white shadow-sm border border-gray-200 dark:border-gray-700'}`}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setShowSessionModal(false)}
                  className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-white dark:bg-[#1f2937] border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors shadow-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    window.open('https://meet.google.com/new', '_blank');
                    setShowSessionModal(false);
                  }}
                  className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 shadow-sm hover:bg-gray-800 dark:hover:bg-white transition-colors"
                >
                  Start Google Meet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
