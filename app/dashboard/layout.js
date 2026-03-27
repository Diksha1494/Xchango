'use client';

import DashboardLayout from '../../components/layout/DashboardLayout';
import { useApp } from '../providers/AppProvider';

function DashboardContent({ children }) {
  const { ready } = useApp();

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50 dark:from-slate-950 dark:to-slate-900">
        <div className="rounded-2xl border border-white/40 bg-white/60 px-8 py-6 text-sm text-gray-800 shadow-xl backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-900/60 dark:text-slate-200">
          Connecting your live workspace...
        </div>
      </div>
    );
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}

export default function Layout({ children }) {
  return <DashboardContent>{children}</DashboardContent>;
}
