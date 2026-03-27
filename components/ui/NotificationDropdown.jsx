'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bell, AlertTriangle, MessageCircle, BookOpen, CheckCircle, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useOptionalApp } from '../../app/providers/AppProvider';

const TYPE_CONFIG = {
  emergency_response: { icon: AlertTriangle, color: 'bg-rose-50 dark:bg-rose-500/10', iconColor: 'text-rose-500 dark:text-rose-400', link: '/dashboard/emergency' },
  help_accepted: { icon: CheckCircle, color: 'bg-emerald-50 dark:bg-emerald-500/10', iconColor: 'text-emerald-500 dark:text-emerald-400', link: '/dashboard/chats' },
  skill_accepted: { icon: BookOpen, color: 'bg-indigo-50 dark:bg-indigo-500/10', iconColor: 'text-indigo-500 dark:text-indigo-400', link: '/dashboard/browse' },
  message: { icon: MessageCircle, color: 'bg-blue-50 dark:bg-blue-500/10', iconColor: 'text-blue-500 dark:text-blue-400', link: '/dashboard/chats' },
  connection: { icon: UserPlus, color: 'bg-purple-50 dark:bg-purple-500/10', iconColor: 'text-purple-500 dark:text-purple-400', link: '/dashboard/community' },
};

const DEFAULT_CONFIG = { icon: Bell, color: 'bg-gray-50 dark:bg-gray-500/10', iconColor: 'text-gray-500 dark:text-gray-400', link: '/dashboard' };

export default function NotificationDropdown() {
  const app = useOptionalApp();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!app?.currentUser) {
    return null;
  }

  const { notifications, unreadNotificationsCount, markNotificationRead, markAllNotificationsRead } = app;

  const getTimeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-full p-2 text-gray-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
        title="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadNotificationsCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-rose-500 px-1 text-[10px] font-bold leading-none text-white dark:border-slate-900">
            {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-3 w-96 overflow-hidden rounded-2xl border border-gray-200 bg-white/95 shadow-[0_8px_30px_rgb(0,0,0,0.12)] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-5 dark:border-slate-800 dark:bg-slate-800/50">
            <h3 className="text-lg font-bold tracking-tight text-gray-900 dark:text-gray-100">Notifications</h3>
            {unreadNotificationsCount > 0 && (
              <button onClick={markAllNotificationsRead} className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                Read all
              </button>
            )}
          </div>

          <div className="max-h-[26rem] overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notif) => {
                const config = TYPE_CONFIG[notif.type] || DEFAULT_CONFIG;
                const Icon = config.icon;
                const href = notif.link || config.link;

                return (
                  <Link
                    key={notif.id}
                    href={href}
                    onClick={() => {
                      if (!notif.is_read) markNotificationRead(notif.id);
                      setIsOpen(false);
                    }}
                    className={`block border-b border-gray-50 p-5 transition-colors hover:bg-slate-50 dark:border-slate-800/50 dark:hover:bg-slate-800 ${!notif.is_read ? 'bg-indigo-50/30 dark:bg-indigo-500/5' : ''}`}
                  >
                    <div className="flex gap-4">
                      <div className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.color}`}>
                        <Icon className={`h-5 w-5 ${config.iconColor}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm leading-relaxed ${!notif.is_read ? 'font-semibold text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}>
                          {notif.message}
                        </p>
                        <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">{getTimeAgo(notif.created_at)}</p>
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="p-8 text-center text-sm font-medium text-gray-500 dark:text-gray-400">No notifications yet</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
