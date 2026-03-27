'use client';

import React, { useState, useEffect, useRef } from 'react';
import { User, LogOut, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { useOptionalApp } from '../../app/providers/AppProvider';

export default function ProfileDropdown({ currentUser }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const app = useOptionalApp();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    setIsOpen(false);
    await app?.signOut?.();
  };

  if (!currentUser) return null;

  return (
    <div className="relative ml-1" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="transition-transform hover:scale-105 active:scale-95 focus:outline-none block"
        title="Profile"
      >
        <div className="h-10 w-10 rounded-full overflow-hidden ring-2 ring-indigo-50 dark:ring-slate-800 ring-offset-2 dark:ring-offset-slate-900 hover:ring-indigo-200 transition-all shadow-sm relative">
          {currentUser.avatar_url || currentUser.profilePicture ? (
            <img
              src={currentUser.avatar_url || currentUser.profilePicture}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
              {currentUser.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
          )}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-200 dark:border-slate-800 z-50 overflow-hidden transform origin-top-right animate-in fade-in scale-95 duration-200">
          <div className="p-5 border-b border-gray-100 dark:border-slate-800 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-500/10 dark:to-purple-500/10">
            <p className="font-bold text-lg text-gray-900 dark:text-gray-100 truncate tracking-tight">{currentUser.name}</p>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate mt-1">{currentUser.email}</p>
          </div>
          
          <div className="p-3 space-y-1">
            <Link 
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-base font-semibold text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </Link>
            <Link 
              href="/dashboard/profile"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-3 text-base font-semibold text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <User className="w-5 h-5" />
              Profile Settings
            </Link>
          </div>
          
          <div className="p-3 border-t border-gray-100 dark:border-slate-800">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-base font-semibold text-rose-600 dark:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
