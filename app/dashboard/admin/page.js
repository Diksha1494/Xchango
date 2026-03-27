'use client';

import { useEffect, useState } from 'react';

export default function AdminPage() {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');
  const [economyForm, setEconomyForm] = useState({ userId: '', tokenDelta: 0, xpDelta: 0, reason: 'Manual admin adjustment' });
  const [moderationForm, setModerationForm] = useState({ targetUserId: '', action: 'ban', adminNotes: '' });

  const fetchData = async () => {
    const response = await fetch('/api/admin/analytics', { cache: 'no-store' });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || 'Failed to load analytics');
      return;
    }
    setData(payload);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateEconomy = async () => {
    const response = await fetch('/api/admin/economy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(economyForm),
    });
    const payload = await response.json();
    setMessage(response.ok ? 'Economy updated' : payload.error || 'Failed to update economy');
  };

  const moderate = async () => {
    const response = await fetch('/api/admin/moderation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(moderationForm),
    });
    const payload = await response.json();
    setMessage(response.ok ? 'Moderation action applied' : payload.error || 'Failed moderation');
  };

  return (
    <div className="space-y-6">
      <div className="glass-effect rounded-2xl p-6 shadow-lg">
        <h1 className="text-3xl font-display font-bold tracking-tight"><span className="gradient-text">Admin Dashboard</span></h1>
        <p className="text-gray-600 leading-relaxed">Startup operations: analytics, economy controls, moderation.</p>
      </div>

      {message && <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-indigo-700">{message}</div>}

      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass-effect rounded-xl p-4"><p>Total Users</p><p className="text-2xl font-bold tracking-tight">{data?.metrics?.totalUsers ?? '-'}</p></div>
        <div className="glass-effect rounded-xl p-4"><p>Verified Users</p><p className="text-2xl font-bold tracking-tight">{data?.metrics?.verifiedUsers ?? '-'}</p></div>
        <div className="glass-effect rounded-xl p-4"><p>Premium Users</p><p className="text-2xl font-bold tracking-tight">{data?.metrics?.premiumUsers ?? '-'}</p></div>
        <div className="glass-effect rounded-xl p-4"><p>Open Emergencies</p><p className="text-2xl font-bold tracking-tight">{data?.metrics?.emergencyOpen ?? '-'}</p></div>
        <div className="glass-effect rounded-xl p-4"><p>Total Revenue</p><p className="text-2xl font-bold tracking-tight">{data?.metrics?.totalRevenue ?? '-'}</p></div>
        <div className="glass-effect rounded-xl p-4"><p>Open Reports</p><p className="text-2xl font-bold tracking-tight">{data?.metrics?.reportsOpen ?? '-'}</p></div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-effect rounded-xl p-5 space-y-2">
          <p className="font-semibold">Admin Economy Control</p>
          <input className="input-field" placeholder="User ID" value={economyForm.userId} onChange={(e) => setEconomyForm((p) => ({ ...p, userId: e.target.value }))} />
          <input className="input-field" type="number" placeholder="Token delta" value={economyForm.tokenDelta} onChange={(e) => setEconomyForm((p) => ({ ...p, tokenDelta: Number(e.target.value) }))} />
          <input className="input-field" type="number" placeholder="XP delta" value={economyForm.xpDelta} onChange={(e) => setEconomyForm((p) => ({ ...p, xpDelta: Number(e.target.value) }))} />
          <input className="input-field" placeholder="Reason" value={economyForm.reason} onChange={(e) => setEconomyForm((p) => ({ ...p, reason: e.target.value }))} />
          <button className="btn-primary" onClick={updateEconomy}>Apply Economy Update</button>
        </div>

        <div className="glass-effect rounded-xl p-5 space-y-2">
          <p className="font-semibold">Moderation</p>
          <input className="input-field" placeholder="Target User ID" value={moderationForm.targetUserId} onChange={(e) => setModerationForm((p) => ({ ...p, targetUserId: e.target.value }))} />
          <select className="input-field" value={moderationForm.action} onChange={(e) => setModerationForm((p) => ({ ...p, action: e.target.value }))}>
            <option value="ban">Ban</option>
            <option value="unban">Unban</option>
            <option value="dismiss">Dismiss Report</option>
          </select>
          <textarea className="input-field" placeholder="Admin notes" value={moderationForm.adminNotes} onChange={(e) => setModerationForm((p) => ({ ...p, adminNotes: e.target.value }))} />
          <button className="btn-primary" onClick={moderate}>Apply Moderation</button>
        </div>
      </div>
    </div>
  );
}

