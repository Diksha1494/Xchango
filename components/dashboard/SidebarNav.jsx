'use client';

import Link from 'next/link';
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Clapperboard,
  Search,
  PlusCircle,
  Crown,
  Inbox,
  MessageCircle,
  AlertTriangle,
  Wallet,
  User,
  Trophy,
  Users,
  Shield,
} from 'lucide-react';

const iconMap = {
  DB: LayoutDashboard,
  CR: BookOpen,
  RL: Clapperboard,
  XC: Video,
  BR: Search,
  PS: PlusCircle,
  PM: Crown,
  RQ: Inbox,
  CH: MessageCircle,
  EM: AlertTriangle,
  WL: Wallet,
  PR: User,
  LB: Trophy,
  CM: Users,
  AD: Shield,
};

export default function SidebarNav({ navItems, pathname, onNavigate }) {
  return (
    <nav className="space-y-1 p-4">
      {navItems.map((item) => {
        const Icon = iconMap[item.icon] || LayoutDashboard;
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              active
                ? 'bg-black text-white dark:bg-gray-100 dark:text-gray-900'
                : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
            }`}
          >
            <Icon size={19} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
