'use client';

import { useCallback, useEffect, useState } from 'react';
import MarketplaceShell from '../../components/MarketplaceShell';
import { fetchPurchasedCourses, getSupabaseSessionUser, subscribeToMarketplace } from '../../lib/courseMarketplace';
import { supabase } from '../../lib/supabase';

export default function MyCoursesPage() {
  const [user, setUser] = useState(null);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPurchases = useCallback(async (userId) => {
    const data = await fetchPurchasedCourses(userId);
    setPurchases(data);
  }, []);

  useEffect(() => {
    let active = true;
    let channel = null;

    async function initialize() {
      try {
        const sessionUser = await getSupabaseSessionUser();
        if (!sessionUser) {
          setError('Supabase session not found.');
          return;
        }

        setUser(sessionUser);
        await loadPurchases(sessionUser.id);
        channel = subscribeToMarketplace(sessionUser.id, () => {
          loadPurchases(sessionUser.id).catch((nextError) => console.error('Realtime purchases refresh failed:', nextError));
        });
      } catch (nextError) {
        console.error('My courses error:', nextError);
        if (active) {
          setError(nextError.message || 'Failed to load purchased courses.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    initialize();

    return () => {
      active = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [loadPurchases]);

  return (
    <MarketplaceShell
      title="My Courses"
      subtitle="Your purchased courses from the course_purchases table."
      user={user}
    >
      {error ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl bg-gray-200/70" />
      ) : purchases.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white/60 p-10 text-center text-sm text-gray-500 leading-relaxed">
          You have not purchased any courses yet.
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {purchases.map((purchase) => (
            <article key={purchase.id} className="rounded-3xl border border-white/70 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">Purchased course</p>
                  <h2 className="mt-2 text-xl font-semibold text-gray-900">{purchase.course?.title || 'Untitled course'}</h2>
                </div>
                <div className="rounded-2xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white">
                  {purchase.course?.price ?? 0} tokens
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-gray-600">
                {purchase.course?.description || 'No description available.'}
              </p>

              <div className="mt-5 grid gap-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600 sm:grid-cols-2 leading-relaxed">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-gray-500 leading-relaxed">Creator</p>
                  <p className="mt-1 font-medium text-gray-900">{purchase.course?.creator?.name || 'Unknown creator'}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{purchase.course?.creator?.college || ''}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-gray-500 leading-relaxed">Purchased at</p>
                  <p className="mt-1 font-medium text-gray-900">{new Date(purchase.created_at).toLocaleString()}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </MarketplaceShell>
  );
}
