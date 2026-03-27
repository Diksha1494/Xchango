'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import ReelFeed from '../../../components/reels/ReelFeed';
import ReelGenerator from '../../../components/reels/ReelGenerator';
import { useApp } from '../../providers/AppProvider';

export default function UnifiedStudygramPage() {
  const { reels, loading, generateReel } = useApp();
  const [showGenerator, setShowGenerator] = useState(false);

  if (loading) {
    return (
      <div className="flex h-full min-h-screen flex-1 items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="absolute left-0 right-0 top-0 m-0 flex h-[calc(100vh-80px)] w-full max-w-none justify-center overflow-hidden bg-black p-0 md:h-screen">
      {showGenerator && <ReelGenerator onGenerate={(prompt, style) => generateReel({ prompt, style })} onClose={() => setShowGenerator(false)} />}

      <ReelFeed reels={reels} />

      <button
        onClick={() => setShowGenerator(true)}
        className="fixed right-4 top-20 z-40 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-all hover:bg-white/20 md:right-8 md:top-6"
      >
        <Plus className="h-4 w-4" />
        <span className="hidden md:inline">Create AI Reel</span>
        <span className="md:hidden">Create</span>
      </button>
    </div>
  );
}
