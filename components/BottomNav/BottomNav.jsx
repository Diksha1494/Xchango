'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Home,
  MessageCircle,
  Plus,
  AlertCircle,
  User,
  Video,
  GraduationCap
} from 'lucide-react';
import NavItem from './NavItem';
import LiveSessionModal from './LiveSessionModal';

export default function BottomNav({ emergencyBadge = null }) {
  const pathname = usePathname();
  const [liveModalOpen, setLiveModalOpen] = useState(false);
  const hasActiveSession = false;

  const isHome = pathname === '/dashboard' || pathname === '/';
  const isStudygram = pathname === '/dashboard/studygram';
  const isPost = pathname === '/dashboard/post-skill';
  const isChat = pathname?.startsWith('/dashboard/chats');
  const isProfile = pathname === '/dashboard/profile';

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: isHome,
      href: '/dashboard',
      highlight: false,
    },
    {
      id: 'studygram',
      label: 'StudyGram',
      icon: Video,
      active: isStudygram,
      href: '/dashboard/studygram',
      highlight: false,
    },
    {
      id: 'post',
      label: 'Post',
      icon: Plus,
      active: isPost,
      href: '/dashboard/post-skill',
      highlight: true,
      badge: null,
    },
    {
      id: 'chat',
      label: 'Chat',
      icon: MessageCircle,
      active: isChat,
      href: '/dashboard/chats',
      highlight: false,
      badge: emergencyBadge,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      active: isProfile,
      href: '/dashboard/profile',
      highlight: false,
    },
  ];

  const showBottomNav = pathname?.startsWith('/dashboard');
  if (!showBottomNav) return null;

  return (
    <>
      {/* Bottom Navigation - Mobile Only */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
        {/* Spacer to prevent content overlap */}
        <div className="h-0 pointer-events-none" />

        {/* Nav Bar */}
        <div className="border-t border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md">
          <div className="flex items-center justify-around h-16 px-2 py-1">
            {navItems.map((item) => (
              <div key={item.id} className="flex-1 flex justify-center">
                {item.action ? (
                  <NavItem
                    icon={item.icon}
                    label={item.label}
                    active={item.active}
                    highlight={item.highlight}
                    badge={item.badge}
                    onClick={item.action}
                  />
                ) : (
                  <Link
                    href={item.href}
                    className="w-full flex justify-center"
                  >
                    <NavItem
                      icon={item.icon}
                      label={item.label}
                      active={item.active}
                      highlight={item.highlight}
                      badge={item.badge}
                    />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Padding for mobile to prevent content overlap */}
      <div className="h-20 md:h-0" />

      {/* Live Session Modal */}
      <LiveSessionModal
        open={liveModalOpen}
        onClose={() => setLiveModalOpen(false)}
      />
    </>
  );
}
