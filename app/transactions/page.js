'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import MarketplaceShell from '../../components/MarketplaceShell';
import { fetchEscrowTransactions, fetchMarketplaceSnapshot, getSupabaseSessionUser, requestMarketplaceRefund, subscribeToMarketplace } from '../../lib/courseMarketplace';
import { supabase } from '../../lib/supabase';

export default function TransactionsPage() {
  const [user, setUser] = useState(null);
  const [escrows, setEscrows] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(null);
  const [requestingId, setRequestingId] = useState(null);

  const loadData = useCallback(async (userId) => {
    const [escrowRows, snapshot] = await Promise.all([
      fetchEscrowTransactions(userId),
      fetchMarketplaceSnapshot(userId),
    ]);
    setEscrows(escrowRows);
    setRefunds(snapshot.refunds ?? []);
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
        await loadData(sessionUser.id);
        channel = subscribeToMarketplace(sessionUser.id, () => {
          loadData(sessionUser.id).catch((nextError) => console.error('Realtime transactions refresh failed:', nextError));
        });
      } catch (nextError) {
        console.error('Transactions page error:', nextError);
        if (active) {
          setError(nextError.message || 'Failed to load transactions.');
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
  }, [loadData]);

  const pendingRefunds = useMemo(
    () => new Set(refunds.filter((refund) => refund.status === 'pending').map((refund) => refund.escrow_id)),
    [refunds]
  );

  const handleRefund = async (escrowId) => {
    if (!user) {
      setMessage({ type: 'error', text: 'Sign in before requesting a refund.' });
      return;
    }

    setRequestingId(escrowId);
    setMessage(null);
    try {
      await requestMarketplaceRefund(escrowId, 'Course not helpful');
      await loadData(user.id);
      setMessage({ type: 'success', text: 'Refund request submitted.' });
    } catch (nextError) {
      setMessage({ type: 'error', text: nextError.message || 'Refund request failed.' });
    } finally {
      setRequestingId(null);
    }
  };

  return (
    <MarketplaceShell
      title="Transactions"
      subtitle="Escrow records, creator earnings, commission, and refund requests."
      user={user}
    >
      {error ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      ) : null}

      {loading ? (
        <div className="h-72 animate-pulse rounded-3xl bg-gray-200/70" />
      ) : (
        <div className="space-y-6">
          <section className="rounded-3xl border border-white/70 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">Escrow wallet</p>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-[0.16em] text-gray-500 leading-relaxed">
                    <th className="pb-3 pr-4">Course</th>
                    <th className="pb-3 pr-4">Gross</th>
                    <th className="pb-3 pr-4">Commission</th>
                    <th className="pb-3 pr-4">Creator payout</th>
                    <th className="pb-3 pr-4">Status</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {escrows.map((escrow) => {
                    const canRefund =
                      escrow.buyer_id === user?.id &&
                      escrow.status === 'held' &&
                      !pendingRefunds.has(escrow.id);

                    return (
                      <tr key={escrow.id}>
                        <td className="py-4 pr-4">
                          <p className="font-semibold text-gray-900">{escrow.course?.title || 'Course'}</p>
                          <p className="text-xs text-gray-500 leading-relaxed">{new Date(escrow.created_at).toLocaleString()}</p>
                        </td>
                        <td className="py-4 pr-4 font-medium text-gray-900">{escrow.gross_amount}</td>
                        <td className="py-4 pr-4 text-gray-600 leading-relaxed">{escrow.commission_amount}</td>
                        <td className="py-4 pr-4 text-gray-600 leading-relaxed">{escrow.creator_amount}</td>
                        <td className="py-4 pr-4">
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-gray-700">
                            {escrow.status}
                          </span>
                        </td>
                        <td className="py-4">
                          {canRefund ? (
                            <button
                              type="button"
                              onClick={() => handleRefund(escrow.id)}
                              disabled={requestingId === escrow.id}
                              className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                            >
                              {requestingId === escrow.id ? 'Requesting...' : 'Request refund'}
                            </button>
                          ) : pendingRefunds.has(escrow.id) ? (
                            <span className="text-xs font-semibold text-amber-700">Pending refund</span>
                          ) : (
                            <span className="text-xs text-gray-400">No action</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {escrows.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-500 leading-relaxed">
                No escrow transactions yet.
              </div>
            ) : null}
          </section>

          <section className="rounded-3xl border border-white/70 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">Refund requests</p>
            <div className="mt-4 space-y-3">
              {refunds.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center text-sm text-gray-500 leading-relaxed">
                  No refund requests submitted.
                </div>
              ) : (
                refunds.map((refund) => (
                  <div key={refund.id} className="rounded-2xl bg-gray-50 px-4 py-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-gray-900">{refund.reason}</p>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-gray-700">
                        {refund.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-gray-500 leading-relaxed">{new Date(refund.created_at).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </MarketplaceShell>
  );
}
