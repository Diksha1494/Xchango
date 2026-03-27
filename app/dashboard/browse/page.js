'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../providers/AppProvider';

const CATEGORIES = ['All', 'Programming', 'Design', 'Business', 'Language', 'Music', 'Writing', 'Marketing', 'Photography', 'Video', 'Other'];

export default function BrowseSkillsPage() {
  const router = useRouter();
  const { currentUser, requestSkill, skills, loading } = useApp();
  const [filters, setFilters] = useState({
    category: 'All',
    level: 'All',
    mode: 'All',
    search: '',
    collegeOnly: false,
  });
  const [requestingSkill, setRequestingSkill] = useState(null);
  const [message, setMessage] = useState('');
  const [showInsufficientModal, setShowInsufficientModal] = useState(false);

  const filteredSkills = useMemo(() => {
    let filtered = [...skills];

    if (filters.category !== 'All') filtered = filtered.filter((skill) => skill.category === filters.category);
    if (filters.level !== 'All') filtered = filtered.filter((skill) => skill.level === filters.level);
    if (filters.mode !== 'All') filtered = filtered.filter((skill) => skill.mode === filters.mode || skill.mode === 'Both');
    if (filters.collegeOnly && currentUser?.college) {
      filtered = filtered.filter((skill) => String(skill?.posted_by_profile?.college || '').toLowerCase() === String(currentUser.college).toLowerCase());
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter((skill) => {
        const teacherName = String(skill?.posted_by_profile?.name || '').toLowerCase();
        const teacherCollege = String(skill?.posted_by_profile?.college || '').toLowerCase();
        return (
          String(skill?.title || '').toLowerCase().includes(searchLower) ||
          String(skill?.description || '').toLowerCase().includes(searchLower) ||
          teacherName.includes(searchLower) ||
          teacherCollege.includes(searchLower)
        );
      });
    }

    return filtered;
  }, [skills, filters, currentUser]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleRequestSkill = async (skill) => {
    setRequestingSkill(skill.id);
    setMessage('');

    try {
      const resp = await requestSkill(skill);
      setMessage({ type: 'success', text: `Connected with ${resp.name}. Opening chat...` });
      router.push(`/dashboard/chats?userId=${resp.userId}`);
    } catch (err) {
      if (String(err.message || '').toLowerCase().includes('insufficient')) {
        setShowInsufficientModal(true);
      }
      setMessage({ type: 'error', text: err.message || 'Failed to connect.' });
    } finally {
      setRequestingSkill(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-pulse text-2xl font-bold tracking-wide text-indigo-500">Fetching Skills...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="relative z-10 mx-auto w-full max-w-7xl space-y-6 px-4 py-8 animate-fade-in">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-200 dark:border-gray-800 dark:bg-[#1f2937]">
          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">Browse Skills</h1>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Discover and learn from your peers in real time.</p>
        </div>

        {message && (
          <div className={`${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400' : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400'} rounded-xl border px-4 py-3 text-sm font-medium shadow-sm animate-slide-up`}>
            {message.text}
          </div>
        )}

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-[#1f2937]">
          {currentUser && (
            <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
              XPoints Balance: {currentUser.tokens ?? 0}
            </div>
          )}

          <div className="mb-3 grid grid-cols-1 gap-4 md:grid-cols-4">
            <input
              type="text"
              placeholder="Search titles, skills, or people..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-900 transition-all placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100 dark:placeholder:text-gray-500"
            />
            <button
              type="button"
              onClick={() => handleFilterChange('collegeOnly', !filters.collegeOnly)}
              className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${filters.collegeOnly ? 'bg-gray-900 text-white shadow-sm dark:bg-gray-100 dark:text-gray-900' : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300 dark:hover:bg-gray-800'}`}
            >
              {filters.collegeOnly ? 'My College Only' : 'All Colleges'}
            </button>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              value={filters.level}
              onChange={(e) => handleFilterChange('level', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
            <select
              value={filters.mode}
              onChange={(e) => handleFilterChange('mode', e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300 md:col-span-4 lg:col-span-1"
            >
              <option value="All">All Modes</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Both">Both</option>
            </select>
          </div>

          <div className="px-1 pt-1 text-xs font-semibold uppercase tracking-wider text-gray-500">{filteredSkills.length} matches</div>
        </div>

        {filteredSkills.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredSkills.map((skill) => {
              const isOwnPost = skill?.posted_by_profile?.id === currentUser?.id || skill?.user_id === currentUser?.id;

              return (
                <div key={skill.id} className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-gray-300 dark:border-gray-800 dark:bg-[#1f2937] dark:hover:border-gray-700">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1 pr-4">
                      <h3 className="mb-2 text-base font-semibold leading-snug text-gray-900 dark:text-gray-100">{skill.title}</h3>
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                        {skill.category && <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">{skill.category}</span>}
                        {skill.level && <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">{skill.level}</span>}
                        {isOwnPost && <span className="rounded border border-purple-200 bg-purple-50 px-2 py-0.5 text-purple-600 dark:border-purple-500/20 dark:bg-purple-500/10 dark:text-purple-400">Your Post</span>}
                      </div>
                    </div>
                    <div className="shrink-0 rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-sm font-bold text-gray-900 dark:border-gray-800 dark:bg-[#111827] dark:text-gray-100">
                      {skill?.tokens_offered ?? 0} XP
                    </div>
                  </div>

                  <p className="mb-4 flex-1 line-clamp-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{skill.description}</p>

                  {(skill.mode || skill.availability) && (
                    <div className="mb-5 space-y-1.5 text-xs font-medium text-gray-600 dark:text-gray-400">
                      {skill.mode && (
                        <div className="flex items-center">
                          <span className="w-20 uppercase tracking-widest text-gray-400 dark:text-gray-500">Mode</span>
                          <span>{skill.mode}</span>
                        </div>
                      )}
                      {skill.availability && (
                        <div className="flex items-center">
                          <span className="w-20 uppercase tracking-widest text-gray-400 dark:text-gray-500">Time</span>
                          <span className="truncate">{skill.availability}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mb-5 flex items-center space-x-3 border-t border-gray-100 pt-4 dark:border-gray-800">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-xs font-semibold text-gray-600 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300">
                      {String(skill?.posted_by_profile?.name || '?').charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                      <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">{skill?.posted_by_profile?.name || 'User'}</p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-500">{skill?.posted_by_profile?.college || 'College'}</p>
                    </div>
                  </div>

                  {isOwnPost ? (
                    <button disabled className="w-full cursor-not-allowed rounded-lg border border-gray-300 bg-gray-200 px-4 py-2.5 text-sm font-medium opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
                      Your Post
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRequestSkill(skill)}
                      disabled={requestingSkill === skill.id}
                      className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white"
                    >
                      {requestingSkill === skill.id ? <span className="animate-pulse">Connecting...</span> : 'Connect'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/40 bg-white/50 p-16 text-center shadow-lg backdrop-blur-md">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
              <span className="text-3xl tracking-tight">No matches</span>
            </div>
            <h3 className="mb-2 text-xl font-bold text-gray-900">The Space is Empty</h3>
            <p className="font-medium leading-relaxed text-gray-500">No one has charted this area yet. Try broadening your search.</p>
          </div>
        )}

        {showInsufficientModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-sm animate-slide-up overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-[#1f2937]">
              <h3 className="mb-2 text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">Not Enough XPoints</h3>
              <p className="mb-6 text-sm leading-relaxed text-gray-500 dark:text-gray-400">You need more XPoints to unlock this skill. Start offering your own skills to earn more.</p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowInsufficientModal(false)}
                  className="rounded-lg border border-transparent bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:border-gray-800 dark:bg-[#111827] dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
