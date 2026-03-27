'use client';

import { useEffect } from 'react';

const STORAGE_KEY = 'xchango-theme';

export default function ThemeProvider({ children }) {
  useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem(STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    root.classList.toggle('dark', theme === 'dark');
  }, []);

  return children;
}

export function setTheme(nextTheme) {
  const root = document.documentElement;
  root.classList.toggle('dark', nextTheme === 'dark');
  localStorage.setItem(STORAGE_KEY, nextTheme);
}

export function getStoredTheme() {
  if (typeof window === 'undefined') return 'light';
  return localStorage.getItem(STORAGE_KEY) || 'light';
}
