'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  createMarketplaceCourse,
  fetchMarketplaceSnapshot,
  getSupabaseSessionUser,
  purchaseMarketplaceCourse,
  requestMarketplaceRefund,
  subscribeToMarketplace,
} from '../../../lib/courseMarketplace';
import { supabase } from '../../../lib/supabase';

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function shortId(value) {
  return `${value.slice(0, 8)}...`;
}

export default function CoursesPage() {
  const [sessionUser, setSessionUser] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [purchasingId, setPurchasingId] = useState(null);
  const [refundingId, setRefundingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '25',
  });

  const loadSnapshot = useCallback(async (userId) => {
    const data = await fetchMarketplaceSnapshot(userId);
    setSnapshot(data);
  }, []);

  useEffect(() => {
    let active = true;
    let realtimeChannel = null;

    async function initialize() {
      try {
        const user = await getSupabaseSessionUser();
        if (!active) {
          return;
        }

        setSessionUser(user);

        if (!user) {
          setLoading(false);
          return;
        }

        await loadSnapshot(user.id);

        realtimeChannel = subscribeToMarketplace(user.id, () => {
          loadSnapshot(user.id).catch((error) => {
            console.error('Realtime refresh error:', error);
          });
        });
      } catch (error) {
        console.error('Marketplace load error:', error);
        if (active) {
          setMessage({ type: 'error', text: error.message || 'Failed to load marketplace data.' });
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
      if (realtimeChannel) {
        supabase.removeChannel(realtimeChannel);
      }
    };
  }, [loadSnapshot]);

  const purchasedCourseIds = useMemo(() => {
    return new Set((snapshot?.purchases ?? []).map((purchase) => purchase.course_id));
  }, [snapshot?.purchases]);

  const handleCreateCourse = async (event) => {
    event.preventDefault();

    if (!sessionUser) {
      setMessage({ type: 'error', text: 'Log in with Supabase auth before creating a course.' });
      return;
    }

    const price = Number(form.price);
    if (!form.title.trim() || Number.isNaN(price) || price < 0) {
      setMessage({ type: 'error', text: 'Enter a title and a valid non-negative price.' });
      return;
    }

    setSubmitting(true);
    setMessage(null);

    try {
      await createMarketplaceCourse({
        title: form.title,
        description: form.description,
        price,
        creatorId: sessionUser.id,
      });
      await loadSnapshot(sessionUser.id);
      setForm({ title: '', description: '', price: '25' });
      setMessage({ type: 'success', text: 'Course created.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Course creation failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePurchase = async (courseId) => {
    if (!sessionUser) {
      setMessage({ type: 'error', text: 'Log in with Supabase auth before purchasing.' });
      return;
    }

    setPurchasingId(courseId);
    setMessage(null);

    try {
      const ok = await purchaseMarketplaceCourse(courseId);
      if (!ok) {
        setMessage({ type: 'error', text: 'Insufficient tokens for this purchase.' });
        return;
      }

      await loadSnapshot(sessionUser.id);
      setMessage({ type: 'success', text: 'Course purchased. Funds are now held in escrow.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Purchase failed.' });
    } finally {
      setPurchasingId(null);
    }
  };

  const handleRefund = async (escrowId) => {
    if (!sessionUser) {
      setMessage({ type: 'error', text: 'Log in with Supabase auth before requesting a refund.' });
      return;
    }

    setRefundingId(escrowId);
    setMessage(null);

    try {
      await requestMarketplaceRefund(escrowId, 'Not satisfied');
      await loadSnapshot(sessionUser.id);
      setMessage({ type: 'success', text: 'Refund request submitted.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Refund request failed.' });
    } finally {
      setRefundingId(null);
    }
  };

  if (loading) {
    return <div className="h-72 animate-pulse rounded-2xl bg-gray-200/60" />;
  }

  if (!sessionUser) {
    return (
      <div className="space-y-6">
        <div className="glass-effect rounded-2xl p-6 shadow-lg">
          <h1 className="text-3xl font-display font-bold text-gray-800 tracking-tight">Courses Marketplace</h1>
          <p className="mt-2 text-gray-600 leading-relaxed">
            This section uses your Supabase session. Sign in with Supabase auth to load `profiles`, buy courses, and request refunds.
          </p>
        </div>
      </div>
    );
  }

  const commissionPercent = snapshot?.settings?.commission_percent ?? 10;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-effect rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-800 tracking-tight">Courses Marketplace</h1>
            <p className="mt-2 text-gray-600 leading-relaxed">Connected to Supabase `profiles`, `courses`, purchases, escrow, refunds, and wallet ledger.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:min-w-[320px]">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-700">Tokens</p>
              <p className="text-2xl font-bold text-amber-900 tracking-tight">{snapshot?.profile?.tokens ?? 0}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm text-slate-600">Commission</p>
              <p className="text-2xl font-bold text-slate-900 tracking-tight">{commissionPercent}%</p>
            </div>
          </div>
        </div>
      </div>

      {message && (
        <div className={`${message.type === 'success' ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-700'} rounded-2xl border px-4 py-3`}>
          {message.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1.95fr]">
        <form onSubmit={handleCreateCourse} className="glass-effect rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-display font-bold text-gray-800">Create Course</h2>
          <p className="mt-1 text-sm text-gray-600 leading-relaxed">Insert directly into `public.courses` under RLS using your Supabase user ID.</p>

          <div className="mt-5 space-y-4">
            <input
              className="input-field"
              placeholder="Course title"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
            <textarea
              className="input-field min-h-32"
              placeholder="Course description"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
            <input
              className="input-field"
              type="number"
              min="0"
              value={form.price}
              onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
            />
            <button type="submit" className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Course'}
            </button>
          </div>
        </form>

        <div className="glass-effect rounded-2xl p-6 shadow-lg">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-display font-bold text-gray-800">Available Courses</h2>
              <p className="mt-1 text-sm text-gray-600 leading-relaxed">{snapshot?.courses?.length ?? 0} published courses</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {(snapshot?.courses ?? []).map((course) => {
              const owned = purchasedCourseIds.has(course.id);
              const mine = course.creator_id === sessionUser.id;
              const creatorShare = course.price - Math.floor((course.price * commissionPercent) / 100);

              return (
                <div key={course.id} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                      <p className="mt-2 text-sm text-gray-600 leading-relaxed">{course.description || 'No description provided.'}</p>
                    </div>
                    <div className="rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
                      {course.price} tokens
                    </div>
                  </div>

                  <div className="mt-4 space-y-1 text-xs text-gray-500 leading-relaxed">
                    <p>Creator: {mine ? 'You' : shortId(course.creator_id)}</p>
                    <p>Creator payout after commission: {creatorShare} tokens</p>
                    <p>Published: {formatDate(course.created_at)}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePurchase(course.id)}
                    disabled={mine || owned || purchasingId === course.id}
                    className="mt-5 w-full rounded-xl bg-black px-4 py-2 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {mine ? 'Your Course' : owned ? 'Purchased' : purchasingId === course.id ? 'Purchasing...' : 'Buy via RPC'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="glass-effect rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-display font-bold text-gray-800">Escrow Wallet</h2>
          <div className="mt-4 space-y-3">
            {(snapshot?.escrows ?? []).length === 0 ? (
              <p className="text-sm text-gray-500 leading-relaxed">No escrow records yet.</p>
            ) : (
              snapshot.escrows.map((escrow) => {
                const refundPending = (snapshot?.refunds ?? []).some((refund) => refund.escrow_id === escrow.id && refund.status === 'pending');
                const canRefund = escrow.buyer_id === sessionUser.id && escrow.status === 'held' && !refundPending;

                return (
                  <div key={escrow.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold text-gray-900">Course {shortId(escrow.course_id)}</p>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          Gross {escrow.gross_amount} / Commission {escrow.commission_amount} / Creator {escrow.creator_amount}
                        </p>
                        <p className="text-xs uppercase tracking-wide text-gray-500 leading-relaxed">Status: {escrow.status}</p>
                        <p className="text-xs text-gray-500 leading-relaxed">Created: {formatDate(escrow.created_at)}</p>
                      </div>
                      {canRefund && (
                        <button
                          type="button"
                          onClick={() => handleRefund(escrow.id)}
                          disabled={refundingId === escrow.id}
                          className="btn-secondary disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {refundingId === escrow.id ? 'Requesting...' : 'Request Refund'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="glass-effect rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-display font-bold text-gray-800">Refund Requests</h2>
          <div className="mt-4 space-y-3">
            {(snapshot?.refunds ?? []).length === 0 ? (
              <p className="text-sm text-gray-500 leading-relaxed">No refund requests yet.</p>
            ) : (
              snapshot.refunds.map((refund) => (
                <div key={refund.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                  <p className="font-semibold text-gray-900">Escrow {shortId(refund.escrow_id)}</p>
                  <p className="mt-1 text-sm text-gray-600 leading-relaxed">{refund.reason}</p>
                  <p className="mt-2 text-xs uppercase tracking-wide text-gray-500 leading-relaxed">Status: {refund.status}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">Created: {formatDate(refund.created_at)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
