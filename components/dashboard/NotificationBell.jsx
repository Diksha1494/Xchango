'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications', { cache: 'no-store' });
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error('Notification fetch error:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 15000);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  const markAllRead = async () => {
    await fetch('/api/notifications', { method: 'PATCH' });
    setUnreadCount(0);
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-all duration-200 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 leading-relaxed"
        aria-label="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 min-w-[1rem] rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fade-in absolute right-0 z-50 mt-3 w-80 rounded-2xl border border-gray-100 bg-white p-3 shadow-md dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Notifications</p>
            <button onClick={markAllRead} className="text-xs font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 leading-relaxed">
              Mark all read
            </button>
          </div>

          <div className="max-h-80 space-y-2 overflow-auto">
            {notifications.length === 0 && (
              <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400 leading-relaxed">No notifications yet</p>
            )}
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`rounded-xl border p-3 ${notification.read ? 'border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-800' : 'border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-900'}`}
              >
                <p className="text-sm text-gray-700 dark:text-gray-200">{notification.message}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{new Date(notification.createdAt).toLocaleString()}</p>
                {notification.type === 'accepted' && notification.relatedId && (
                  <Link href={`/chat/${notification.relatedId}`} className="mt-1 inline-block text-xs font-semibold text-black dark:text-white">
                    Open chat
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

