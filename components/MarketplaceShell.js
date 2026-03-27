'use client';

import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function MarketplaceShell({ title, subtitle, user, children }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.18),_transparent_32%),linear-gradient(180deg,_#fffdf8_0%,_#f6f7fb_100%)]">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Navbar title={title} subtitle={subtitle} user={user} />
          <main className="px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
