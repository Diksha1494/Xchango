'use client';

export default function EmergencyConnectPanel({ form, onChange, onSubmit, loading }) {
  return (
    <section className="rounded-2xl border border-red-800 bg-red-950/60 p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-red-200">Emergency Connect</h3>
      <p className="mt-1 text-sm text-red-100">Quickly notify nearby verified helpers and connect first-accept instantly.</p>

      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <select
          name="type"
          value={form.type}
          onChange={onChange}
          className="w-full rounded-xl border border-red-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-red-400"
          required
        >
          <option value="">Select emergency type</option>
          <option value="Medical">Medical</option>
          <option value="Technical">Technical</option>
          <option value="Transport">Transport</option>
          <option value="Safety">Safety</option>
        </select>
        <input
          name="location"
          value={form.location}
          onChange={onChange}
          placeholder="Current location (e.g. Hostel Block A, Campus)"
          className="w-full rounded-xl border border-red-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-red-400"
          required
        />
        <select
          name="mode"
          value={form.mode}
          onChange={onChange}
          className="w-full rounded-xl border border-red-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none focus:border-red-400"
        >
          <option value="audio">Audio call</option>
          <option value="video">Video call</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
        >
          {loading ? 'Alerting helpers...' : 'Emergency Help'}
        </button>
      </form>
    </section>
  );
}
