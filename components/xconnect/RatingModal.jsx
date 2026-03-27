'use client';

import { useState } from 'react';

export default function RatingModal({ open, loading, onSubmit, onClose }) {
  const [rating, setRating] = useState(5);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl dark:bg-gray-900">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Rate Your Session</h4>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">Your feedback updates trust and matching quality.</p>

        <div className="mt-4">
          <input
            type="range"
            min={1}
            max={5}
            step={1}
            value={rating}
            onChange={(event) => setRating(Number(event.target.value))}
            className="w-full accent-emerald-600"
          />
          <p className="mt-2 text-center text-sm font-semibold text-emerald-600">{rating} / 5</p>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={onClose}
            className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm dark:border-gray-700"
          >
            Later
          </button>
          <button
            onClick={() => onSubmit(rating)}
            disabled={loading}
            className="w-full rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? 'Saving...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
}
