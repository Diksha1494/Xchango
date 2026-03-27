'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import MarketplaceShell from '../../components/MarketplaceShell';
import CourseCard from '../../components/CourseCard';
import { createMarketplaceCourse, fetchMarketplaceSnapshot, getSupabaseSessionUser, subscribeToMarketplace } from '../../lib/courseMarketplace';
import { supabase } from '../../lib/supabase';

export default function CreatorPage() {
  const [user, setUser] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', price: '25' });

  const loadSnapshot = useCallback(async (userId) => {
    const data = await fetchMarketplaceSnapshot(userId);
    setSnapshot(data);
  }, []);

  useEffect(() => {
    let active = true;
    let channel = null;

    async function initialize() {
      try {
        const sessionUser = await getSupabaseSessionUser();
        if (!sessionUser) {
          setMessage({ type: 'error', text: 'Supabase session not found.' });
          return;
        }

        setUser(sessionUser);
        await loadSnapshot(sessionUser.id);
        channel = subscribeToMarketplace(sessionUser.id, () => {
          loadSnapshot(sessionUser.id).catch((error) => console.error('Realtime creator refresh failed:', error));
        });
      } catch (error) {
        console.error('Creator page error:', error);
        if (active) {
          setMessage({ type: 'error', text: error.message || 'Failed to load creator data.' });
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
  }, [loadSnapshot]);

  const myCourses = useMemo(
    () => (snapshot?.courses ?? []).filter((course) => course.creator_id === user?.id),
    [snapshot?.courses, user?.id]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user) {
      setMessage({ type: 'error', text: 'Sign in before creating a course.' });
      return;
    }

    const price = Number(form.price);
    if (!form.title.trim() || Number.isNaN(price) || price < 0) {
      setMessage({ type: 'error', text: 'Enter a valid title and price.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);
    try {
      await createMarketplaceCourse({
        title: form.title,
        description: form.description,
        price,
        creatorId: user.id,
      });
      await loadSnapshot(user.id);
      setForm({ title: '', description: '', price: '25' });
      setMessage({ type: 'success', text: 'Course created successfully.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Course creation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MarketplaceShell
      title="Creator Panel"
      subtitle="Publish new courses directly into the courses table."
      user={user}
    >
      {message ? (
        <div className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      ) : null}

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl bg-gray-200/70" />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <form onSubmit={handleSubmit} className="rounded-3xl border border-white/70 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">Create course</p>
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Title</label>
                <input
                  className="input-field"
                  value={form.title}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                  placeholder="Advanced Flutter State Management"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  className="input-field min-h-36"
                  value={form.description}
                  onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                  placeholder="What students will learn from this course."
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Price</label>
                <input
                  className="input-field"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Publish course'}
              </button>
            </div>
          </form>

          <section className="space-y-5">
            <div className="rounded-3xl border border-white/70 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">Creator stats</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500 leading-relaxed">Published courses</p>
                  <p className="mt-2 text-2xl font-semibold text-gray-900 tracking-tight">{myCourses.length}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500 leading-relaxed">Trust score</p>
                  <p className="mt-2 text-2xl font-semibold text-gray-900 tracking-tight">{snapshot?.profile?.trust_score ?? 0}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                  <p className="text-sm text-gray-500 leading-relaxed">Completed courses</p>
                  <p className="mt-2 text-2xl font-semibold text-gray-900 tracking-tight">{snapshot?.profile?.completed_courses ?? 0}</p>
                </div>
              </div>
            </div>

            {myCourses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-gray-300 bg-white/60 p-10 text-center text-sm text-gray-500 leading-relaxed">
                You have not published any courses yet.
              </div>
            ) : (
              myCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  commissionPercent={snapshot?.settings?.commission_percent ?? 10}
                  mine
                />
              ))
            )}
          </section>
        </div>
      )}
    </MarketplaceShell>
  );
}
