'use client';

export default function DashboardError({ error, reset }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <h2 className="text-xl font-bold text-red-700 mb-2">Something went wrong</h2>
      <p className="text-sm text-red-600 mb-3">{error?.message || 'Unexpected dashboard error.'}</p>
      <button onClick={() => reset()} className="rounded-lg bg-red-600 px-4 py-2 text-white">Try again</button>
    </div>
  );
}

