'use client';

import { useEffect, useState } from 'react';

export default function LeaderboardPage() {
  const [users, setUsers] = useState([]);
  const [collegeFilter, setCollegeFilter] = useState('');

  const fetchLeaderboard = async () => {
    const query = collegeFilter ? `?college=${encodeURIComponent(collegeFilter)}` : '';
    const response = await fetch(`/api/leaderboard/college${query}`, { cache: 'no-store' });
    if (!response.ok) return;
    const data = await response.json();
    setUsers(data.users || []);
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <div className="min-h-screen p-6 md:p-10 space-y-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-display font-bold tracking-tight"><span className="gradient-text">College Leaderboard</span></h1>
        <p className="text-gray-600 leading-relaxed">Top trusted learners and helpers across colleges.</p>
      </div>

      <div className="max-w-5xl mx-auto flex gap-2">
        <input className="input-field" value={collegeFilter} onChange={(e) => setCollegeFilter(e.target.value)} placeholder="Filter by college" />
        <button onClick={fetchLeaderboard} className="btn-primary">Apply</button>
      </div>

      <div className="max-w-5xl mx-auto space-y-3">
        {users.map((user, index) => (
          <div key={user._id} className="glass-effect rounded-xl p-4 shadow-lg flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-800">#{index + 1} {user.name}</p>
              <p className="text-sm text-gray-600 leading-relaxed">{user.college}</p>
              <div className="flex items-center gap-2 mt-1 text-xs">
                {user.verifiedCollege && <span className="rounded-full bg-blue-100 px-2 py-1 text-blue-700 font-semibold">VERIFIED</span>}
                {user.premiumBadge && <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700 font-semibold">PREMIUM</span>}
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-indigo-700">Rep {user.reputationScore || 0}</p>
              <p className="text-sm text-gray-600 leading-relaxed">Trust {user.trustIndex || 0}</p>
              <p className="text-sm text-gray-600 leading-relaxed">Lv {user.level || 1}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

