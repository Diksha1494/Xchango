'use client';

export default function GlobalError({ error, reset }) {
  return (
    <div className="min-h-screen p-8 bg-slate-50 flex flex-col justify-center items-center">
      <div className="max-w-xl w-full rounded-xl border border-red-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-red-700 mb-2 tracking-tight">Application Error</h1>
        <p className="text-sm text-gray-600 mb-4 leading-relaxed">{error?.message || 'Unexpected error occurred.'}</p>
        <button onClick={() => reset()} className="rounded-lg bg-indigo-600 px-4 py-2 text-white font-semibold transition hover:bg-indigo-700 shadow-sm">
          Retry
        </button>
      </div>
    </div>
  );
}

