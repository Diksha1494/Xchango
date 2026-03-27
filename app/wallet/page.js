'use client';

import { useCallback, useEffect, useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, CreditCard, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Loader from '../../components/ui/Loader';
import { fetchMarketplaceSnapshot, fetchWalletTransactions, getSupabaseSessionUser, subscribeToMarketplace } from '../../lib/courseMarketplace';
import { supabase } from '../../lib/supabase';

export default function WalletPage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async (userId) => {
    const [snapshot, walletRows] = await Promise.all([
      fetchMarketplaceSnapshot(userId),
      fetchWalletTransactions(userId),
    ]);
    setProfile(snapshot.profile);
    setTransactions(walletRows);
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
          loadData(sessionUser.id).catch((nextError) => console.error('Realtime wallet refresh failed:', nextError));
        });
      } catch (nextError) {
        console.error('Wallet page error:', nextError);
        if (active) {
          setError(nextError.message || 'Failed to load wallet.');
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

  const totalEarned = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
  const totalSpent = Math.abs(transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0));

  if (loading) {
    return (
      <div className="space-y-6">
        <Loader />
        <div className="grid gap-6 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <Badge variant="secondary" className="mb-4">Wallet Dashboard</Badge>
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          Your <span className="bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">XPoints</span> Wallet
        </h1>
        <p className="text-xl text-gray-600 leading-relaxed">
          Track your earnings, spending, and transaction history
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 border-red-200">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      )}

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6 text-center bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-100 rounded-xl mb-4">
            <DollarSign className="h-6 w-6 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{profile?.tokens ?? 0}</h3>
          <p className="text-gray-600 leading-relaxed">Current Balance</p>
        </Card>

        <Card className="p-6 text-center bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-4">
            <TrendingUp className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">+{totalEarned}</h3>
          <p className="text-gray-600 leading-relaxed">Total Earned</p>
        </Card>

        <Card className="p-6 text-center bg-gradient-to-r from-orange-50 to-red-50 border-orange-200">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 rounded-xl mb-4">
            <TrendingDown className="h-6 w-6 text-orange-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">-{totalSpent}</h3>
          <p className="text-gray-600 leading-relaxed">Total Spent</p>
        </Card>
      </div>

      {/* Transaction History */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Transaction History</h3>
            <p className="text-sm text-gray-600 leading-relaxed">Your complete XPoints transaction log</p>
          </div>
          <Badge variant="secondary">{transactions.length} transactions</Badge>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Transactions Yet</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Start earning XPoints by teaching skills or purchase courses to begin your learning journey.
            </p>
            <div className="flex gap-3 justify-center">
              <Button asChild>
                <a href="/dashboard/post-skill">Post a Skill</a>
              </Button>
              <Button variant="secondary" asChild>
                <a href="/courses">Browse Courses</a>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${entry.amount > 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                    {entry.amount > 0 ? (
                      <ArrowUpRight className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <ArrowDownRight className="h-5 w-5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{entry.reason}</p>
                    <div className="flex items-center gap-2 text-sm text-gray-500 leading-relaxed">
                      <Calendar className="h-4 w-4" />
                      {new Date(entry.created_at).toLocaleDateString()} at {new Date(entry.created_at).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${entry.amount > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {entry.amount > 0 ? '+' : ''}{entry.amount}
                  </p>
                  <Badge variant={entry.amount > 0 ? 'success' : 'destructive'} className="text-xs">
                    {entry.amount > 0 ? 'Earned' : 'Spent'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Actions */}
      <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">💰 Ways to Earn More XPoints</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Post Skills</p>
              <p className="text-sm text-gray-600 leading-relaxed">Share your expertise and earn from teaching</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CreditCard className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Complete Courses</p>
              <p className="text-sm text-gray-600 leading-relaxed">Finish learning and earn completion rewards</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
