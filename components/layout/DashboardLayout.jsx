'use client';

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from '../Navbar.jsx';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex min-h-screen bg-white dark:bg-[#0f172a]">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col w-full min-w-0">
        <Navbar isSidebarOpen={sidebarOpen} onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto">
            {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;