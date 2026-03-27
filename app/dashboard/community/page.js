'use client';

import React from 'react';
import { useApp } from '../../providers/AppProvider';
import { Users, GraduationCap, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function CommunityPage() {
  const { communities, currentUser } = useApp();

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-5xl mx-auto px-4 py-6 pt-16 md:pt-6 animate-fade-in relative z-10 w-full">
      <div className="mb-8 p-6 rounded-2xl bg-white dark:bg-[#1f2937] border border-gray-200 dark:border-gray-800 shadow-sm transition-all duration-200">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            {currentUser && communities.some(c => c.college === currentUser.college && c.isNew) && (
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 mb-3 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold tracking-widest uppercase shadow-sm">
                <Sparkles className="w-3 h-3" />
                New Community for {currentUser.college}!
              </div>
            )}
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 mb-2">
              College Communities
            </h1>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 max-w-xl">
              Groups are created automatically when 50+ members from the same college join XCHANGO.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {communities.map((comm) => (
          <div key={comm.id} className={`group relative overflow-hidden rounded-2xl bg-white dark:bg-[#1f2937] p-5 shadow-sm hover:border-gray-300 dark:hover:border-gray-700 transition-all duration-200 border ${comm.isNew ? 'border-emerald-200 dark:border-emerald-500/30' : 'border-gray-200 dark:border-gray-800'}`}>
            {comm.isNew && (
              <div className="absolute right-4 top-4 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20 text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                New
              </div>
            )}
            
            <div className="mb-4 h-10 w-10 rounded-xl bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-700 dark:text-gray-300 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-5 w-5" />
            </div>

            <h3 className="mb-2 text-base font-semibold text-gray-900 dark:text-gray-100 tracking-tight leading-snug min-h-[44px]">
              {comm.college}
            </h3>
            
            <div className="flex items-center gap-2 mb-5 text-sm font-medium text-gray-500 dark:text-gray-400">
              <Users className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              <span>{comm.membersCount} Active Members</span>
            </div>

            <button className="flex w-full items-center justify-center gap-2 rounded-lg bg-gray-50 dark:bg-[#111827] px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-all duration-200">
              Join / View 
              <ArrowRight className="h-4 w-4" />
            </button>
            
            {comm.isNew && comm.college === currentUser?.college && (
              <div className="absolute inset-0 border border-emerald-500/50 rounded-2xl pointer-events-none opacity-50"></div>
            )}
          </div>
        ))}

        {communities.length === 0 && (
          <div className="col-span-full py-16 text-center flex flex-col items-center bg-gray-50 dark:bg-gray-800/20 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700/50">
            <Sparkles className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-3" />
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">No communities yet</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 font-medium max-w-sm">Created automatically when 50+ members join.</p>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
