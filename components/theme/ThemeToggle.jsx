'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { getStoredTheme, setTheme } from './ThemeProvider';

export default function ThemeToggle() {
  const [theme, setThemeState] = useState('light');

  useEffect(() => {
    setThemeState(getStoredTheme());
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setThemeState(next);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="relative p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-[#1f2937] group border border-transparent hover:border-gray-200 dark:hover:border-gray-800"
      aria-label="Toggle theme"
      title="Toggle Dark Mode"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
