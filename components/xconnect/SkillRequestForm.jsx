'use client';

export default function SkillRequestForm({ form, onChange, onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-slate-700 bg-slate-950 p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-white">Skill Exchange / Live Class</h2>
      <p className="mt-1 text-sm text-slate-300">Find helpers and connect instantly on audio or video.</p>

      <div className="mt-4 space-y-3">
        <input
          name="skill"
          value={form.skill}
          onChange={onChange}
          placeholder="Skill needed (e.g. React, UI Design)"
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
          required
        />
        <select
          name="sessionType"
          value={form.sessionType || 'skill'}
          onChange={onChange}
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
        >
          <option value="skill">1:1 Skill Session</option>
          <option value="live_class">Live Class</option>
        </select>
        <input
          name="duration"
          type="number"
          min={5}
          max={240}
          value={form.duration}
          onChange={onChange}
          placeholder="Duration in minutes"
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
          required
        />
        <select
          name="mode"
          value={form.mode}
          onChange={onChange}
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
        >
          <option value="video">Video Call</option>
          <option value="audio">Audio Call</option>
        </select>
        <textarea
          name="description"
          value={form.description}
          onChange={onChange}
          rows={3}
          placeholder="Short description of what you need help with"
          className="w-full rounded-xl border border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
      >
        {loading ? 'Finding matches...' : 'Find Matches'}
      </button>
    </form>
  );
}
