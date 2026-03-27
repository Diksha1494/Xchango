'use client';

function getId(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return String(value._id || value.id || '');
}

export default function UserMatchList({ matches, sendingTo, onRequest }) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-950 p-5 shadow-sm">
      <h3 className="text-lg font-semibold text-white">Matched Helpers</h3>
      <div className="mt-4 space-y-3">
        {!matches.length && (
          <p className="rounded-xl bg-slate-900 px-3 py-3 text-sm text-slate-300">
            No helpers found yet. Try a broader skill keyword.
          </p>
        )}

        {matches.map((match) => (
          <article key={match._id} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-white">{match.name}</p>
                <p className="text-xs text-slate-300">
                  Rating: {match.rating || 0} | {match.location || 'Unknown location'}
                  {typeof match.distanceKm === 'number' ? ` | ${match.distanceKm}km` : ''}
                </p>
                {!!match.skillProofBadges?.length && (
                  <p className="mt-1 text-xs text-cyan-300">{match.skillProofBadges.slice(0, 2).join(' | ')}</p>
                )}
                <p className="mt-1 text-xs text-slate-300">
                  Skills: {(match.skills || match.skillsOffered || []).slice(0, 4).join(', ') || 'Not listed'}
                </p>
              </div>
              <button
                onClick={() => onRequest(match)}
                disabled={sendingTo === getId(match._id)}
                className="rounded-xl bg-cyan-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
              >
                {sendingTo === getId(match._id) ? 'Sending...' : 'Send Request'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
