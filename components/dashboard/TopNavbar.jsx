'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AlertTriangle, Coins, LogOut, Menu, Moon, Sun, User } from 'lucide-react';
import NotificationBell from './NotificationBell';
import SidebarNav from './SidebarNav';

export default function TopNavbar({
  user,
  isDark,
  toggleTheme,
  openEmergencyCount,
  handleLogout,
  mobileMenuOpen,
  setMobileMenuOpen,
  navItems,
  pathname,
}) {
  const [tokenPulse, setTokenPulse] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const previousTokenRef = useRef(user?.tokens ?? null);

  useEffect(() => {
    const currentTokens = user?.tokens;
    if (previousTokenRef.current !== null && currentTokens !== undefined && currentTokens !== previousTokenRef.current) {
      setTokenPulse(true);
      const timeoutId = setTimeout(() => setTokenPulse(false), 700);
      previousTokenRef.current = currentTokens;
      return () => clearTimeout(timeoutId);
    }

    previousTokenRef.current = currentTokens ?? null;
    return undefined;
  }, [user?.tokens]);

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <Image src="/logo.png" alt="XCHANGO" width={34} height={34} priority />
          <span className="text-base font-semibold tracking-wide text-gray-900 dark:text-gray-100">XCHANGO</span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          <div className={`flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 transition-all duration-200 dark:bg-gray-800 dark:text-gray-200 ${tokenPulse ? 'scale-105' : 'scale-100'}`}>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-300 text-yellow-900">
              <Coins size={14} />
            </span>
            {user?.tokens ?? 0}
          </div>

          <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-600 transition-all duration-200 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 leading-relaxed"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <NotificationBell />

          <Link
            href="/dashboard/emergency"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-red-200 text-red-500 transition-all duration-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
            aria-label="Emergency alerts"
          >
            <AlertTriangle size={18} />
            {openEmergencyCount > 0 && (
              <span className="absolute -right-1 -top-1 min-w-[1rem] rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {openEmergencyCount > 99 ? '99+' : openEmergencyCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-100 text-gray-600 transition-all duration-200 hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 leading-relaxed"
            >
              {user?.avatar_url || user?.profilePicture ? (
                <img src={user.avatar_url || user.profilePicture} alt="User" className="h-full w-full object-cover" />
              ) : (
                <User size={18} />
              )}
            </button>
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-gray-100 bg-white p-3 shadow-md fade-in dark:border-gray-800 dark:bg-gray-900">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{user?.name}</p>
                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{user?.college}</p>
                <div className="mt-3 flex gap-2">
                  {user?.verifiedCollege && <span className="rounded-full bg-blue-100 px-2 py-1 text-[10px] font-semibold text-blue-700">Verified</span>}
                  {user?.premiumBadge && <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-700">Premium</span>}
                </div>
                <button
                  onClick={handleLogout}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 px-3 py-2 text-sm font-medium text-white transition-all duration-200 hover:bg-red-600"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-xl border border-gray-200 p-2 text-gray-600 transition-all duration-200 hover:bg-gray-100 md:hidden dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 leading-relaxed"
          aria-label="Toggle mobile menu"
        >
          <Menu size={20} />
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden dark:border-gray-800 dark:bg-gray-900">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-200">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-300 text-yellow-900">
                <Coins size={14} />
              </span>
              {user?.tokens ?? 0}
            </div>
            <button
              onClick={toggleTheme}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm dark:border-gray-700"
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>

          <div className="space-y-3">
            <SidebarNav navItems={navItems} pathname={pathname} onNavigate={() => setMobileMenuOpen(false)} />
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-red-600"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
