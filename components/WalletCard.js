'use client';

export default function WalletCard({ label, value, hint, tone = 'default' }) {
  const toneClasses = {
    default: 'border-white/70 bg-white',
    accent: 'border-amber-200 bg-amber-50',
    muted: 'border-slate-200 bg-slate-50',
    success: 'border-emerald-200 bg-emerald-50',
  };

  return (
    <div className={`rounded-3xl border p-6 shadow-sm ${toneClasses[tone] || toneClasses.default}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-gray-900 tracking-tight">{value}</p>
      {hint ? <p className="mt-2 text-sm text-gray-500 leading-relaxed">{hint}</p> : null}
    </div>
  );
}
