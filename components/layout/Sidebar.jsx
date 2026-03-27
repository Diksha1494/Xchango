'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Search,
  Plus,
  AlertTriangle,
  Wallet,
  User,
  X,
  Video,
  ChevronRight,
  GraduationCap,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../../app/providers/AppProvider';

const Sidebar = ({ isOpen, onToggle }) => {
  const pathname = usePathname();
  const { currentUser, unreadMessagesCount, signOut } = useApp();

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/dashboard/studygram', label: 'StudyGram', icon: Video },
    { href: '/dashboard/community', label: 'Community', icon: GraduationCap },
    { href: '/dashboard/chats', label: 'Chat', icon: MessageCircle, badge: unreadMessagesCount },
    { href: '/dashboard/browse', label: 'Browse Skills', icon: Search },
    { href: '/dashboard/post-skill', label: 'Post Skill', icon: Plus },
    { href: '/dashboard/emergency', label: 'Emergency Hub', icon: AlertTriangle },
    { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 z-40 bg-gray-900/60 backdrop-blur-sm md:hidden animate-fade-in" onClick={onToggle} />}

      <div
        className={`fixed left-0 top-0 z-50 flex h-full w-64 shrink-0 transform flex-col border-r border-gray-200 bg-gray-50 shadow-xl transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] dark:border-gray-800 dark:bg-[#111827] md:relative md:shadow-none ${
          isOpen ? 'translate-x-0 md:ml-0' : '-translate-x-full md:-ml-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-transparent px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="text-lg font-semibold tracking-tight text-gray-900 transition-colors dark:text-gray-100">XCHANGO</span>
          </Link>
          <button
            onClick={onToggle}
            className="rounded-full bg-gray-100 p-2 text-gray-600 transition-colors hover:bg-gray-200 hover:text-gray-900 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 select-none overflow-y-auto overflow-x-hidden px-4 pb-4 pt-6 scrollbar-hide">
          <h3 className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">Main Menu</h3>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gray-200/50 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                  }`}
                  onClick={() => onToggle?.()}
                >
                  <div className="flex items-center">
                    <Icon
                      className={`mr-3 h-4 w-4 flex-shrink-0 transition-colors ${
                        isActive ? 'text-gray-900 dark:text-white' : 'text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300'
                      }`}
                    />
                    {item.label}
                  </div>
                  {item.badge > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold leading-none text-white">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-10 px-4">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-400">Quick Actions</h3>
            <button
              onClick={() => window.open('https://meet.google.com/new', '_blank')}
              className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-emerald-500/40"
            >
              <div className="relative z-10 flex items-center">
                <div className="mr-3 rounded-xl bg-white/20 p-2 shadow-inner backdrop-blur-sm transition-transform group-hover:scale-110">
                  <Video className="h-5 w-5 text-white" />
                </div>
                <div className="text-left">
                  <span className="block font-bold tracking-wide text-white">Google Meet</span>
                  <span className="block text-xs font-medium text-emerald-100">Start Live Session</span>
                </div>
              </div>
              <ChevronRight className="relative z-10 h-5 w-5 text-white/70 transition-colors group-hover:text-white" />
            </button>
          </div>
        </div>

        {currentUser && (
          <div className="shrink-0 border-t border-gray-100 bg-gray-50/50 p-4">
            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 rounded-xl p-2 ring-1 ring-transparent transition-all duration-300 hover:bg-white hover:shadow-sm hover:ring-gray-200"
            >
              <div className="relative">
                <img
                  src={currentUser.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || 'U')}&background=111827&color=fff`}
                  alt={currentUser.name}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-sm"
                />
                <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white"></div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-gray-900">{currentUser.name}</p>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-indigo-600">{currentUser.tokens} Tokens</span>
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-gray-800 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default Sidebar;
