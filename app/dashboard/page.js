'use client';

import Link from 'next/link';
import { TrendingUp, BookOpen, DollarSign, Shield, Users, Star, Activity, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useApp } from '../providers/AppProvider';

export default function DashboardPage() {
  const { currentUser, emergencies, skills, walletTransactions, loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-2xl font-display text-indigo-500 animate-pulse font-bold tracking-wide">Loading Dashboard...</div>
      </div>
    );
  }

  // Calculate synthetic stats
  const activeEmergencies = emergencies.filter((e) => ['pending', 'accepted'].includes(String(e.status || '').toLowerCase())).length;
  const recentTransactions = walletTransactions.slice(0, 5);
  const myListedSkills = skills.filter(s => s.user_id === currentUser?.id).length;
  const collegeMap = new Map();
  skills.forEach((skill) => {
    const college = skill?.posted_by_profile?.college;
    if (!college) return;
    collegeMap.set(college, (collegeMap.get(college) || 0) + 1);
  });
  const communities = [...collegeMap.entries()].map(([college, membersCount], index) => ({ id: `${college}-${index}`, college, membersCount }));

  return (
    <div className="space-y-6 animate-fade-in w-full">
      {/* Welcome Section */}
      <Card className="rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] p-8 lg:p-10 relative overflow-hidden transition-all duration-200">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900 dark:text-gray-100 mb-2 tracking-tight">
              Welcome back{currentUser?.name ? `, ${currentUser.name.split(' ')[0]}` : ''}!
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-2xl font-medium">
              Manage your community skills, track your interactions, and grow your presence across campus.
            </p>
          </div>
          
          <div className="flex-shrink-0">
            <div className="bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl p-5 text-white shadow-sm transition-all border border-indigo-400 dark:border-indigo-600 relative overflow-hidden">
              <div className="flex items-center gap-4 relative z-10 pr-4">
                <div className="bg-white/20 p-3 rounded-lg shadow-inner flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-indigo-100 uppercase tracking-wider mb-0.5">XPoints Balance</p>
                  <div className="flex items-baseline gap-1.5">
                    <p className="text-2xl font-bold tracking-tight">{currentUser?.tokens ?? 0}</p>
                    <span className="text-sm font-medium text-indigo-100">XP</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <Shield />, label: 'Trust Score', value: currentUser?.trust_score ?? 98 },
          { icon: <BookOpen />, label: 'Skills Listed', value: myListedSkills },
          { icon: <Activity />, label: 'Active SOS', value: activeEmergencies },
          { icon: <Star />, label: 'Avg Rating', value: (currentUser?.rating || 4.8).toFixed(1) },
        ].map((stat, i) => (
          <Card key={i} className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] shadow-sm transition-all duration-200 flex items-center gap-4">
            <div className={`p-3 bg-gray-50 dark:bg-[#111827] rounded-xl text-gray-600 dark:text-gray-400 border border-transparent dark:border-gray-800`}>
              <div className="w-5 h-5">{stat.icon}</div>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">{stat.label}</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937]">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-5 flex items-center gap-2">
              Quick Actions
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Button asChild className="h-auto p-4 justify-start bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 text-gray-800 dark:text-gray-200 rounded-xl shadow-sm transition-all">
                <Link href="/dashboard/browse">
                  <div className="bg-indigo-50 dark:bg-indigo-500/10 p-2 rounded-lg mr-3 text-indigo-600 dark:text-indigo-400">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-sm">Browse Skills</span>
                </Link>
              </Button>
              <Button asChild className="h-auto p-4 justify-start bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-500/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/10 text-gray-800 dark:text-gray-200 rounded-xl shadow-sm transition-all">
                <Link href="/dashboard/post-skill">
                  <div className="bg-emerald-50 dark:bg-emerald-500/10 p-2 rounded-lg mr-3 text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-sm">Post a Skill</span>
                </Link>
              </Button>
              <Button asChild className="h-auto p-4 justify-start bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 hover:border-rose-300 dark:hover:border-rose-500/50 hover:bg-rose-50/50 dark:hover:bg-rose-500/10 text-gray-800 dark:text-gray-200 rounded-xl shadow-sm transition-all">
                <Link href="/dashboard/emergency">
                  <div className="bg-rose-50 dark:bg-rose-500/10 p-2 rounded-lg mr-3 text-rose-600 dark:text-rose-400">
                    <Activity className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-sm">Emergency Hub</span>
                </Link>
              </Button>
              <Button asChild className="h-auto p-4 justify-start bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 hover:border-amber-300 dark:hover:border-amber-500/50 hover:bg-amber-50/50 dark:hover:bg-amber-500/10 text-gray-800 dark:text-gray-200 rounded-xl shadow-sm transition-all">
                <Link href="/dashboard/wallet">
                  <div className="bg-amber-50 dark:bg-amber-500/10 p-2 rounded-lg mr-3 text-amber-600 dark:text-amber-400">
                    <DollarSign className="h-4 w-4" />
                  </div>
                  <span className="font-medium text-sm">Wallet History</span>
                </Link>
              </Button>
            </div>
          </Card>

          {/* NEW: Your Community Widget */}
          <Card className="p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937]">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-5 flex items-center gap-2">
              Your Communities
            </h3>
            
            <div className="space-y-3">
              {(() => {
                const myCommunities = communities.filter(c => c.college === currentUser?.college);
                if (myCommunities.length === 0) {
                  return (
                    <div className="text-center py-6 bg-gray-50 dark:bg-[#111827] rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                      <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">Not enough members yet</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 px-4">Get 50 peers from {currentUser?.college || 'your college'} to unlock!</p>
                    </div>
                  );
                }
                return myCommunities.map(comm => (
                  <div key={comm.id} className="bg-gray-50 dark:bg-[#111827] rounded-xl p-4 border border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 transition-all relative overflow-hidden flex items-center justify-between">
                    {comm.isNew && (
                      <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-bl-lg uppercase tracking-wider">New</div>
                    )}
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 dark:text-gray-100">{comm.college}</h4>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                        <Users className="w-3 h-3 text-emerald-500" />
                        {comm.membersCount} Members
                      </p>
                    </div>
                    <Link href="/dashboard/community" className="bg-white dark:bg-[#1f2937] border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 p-2 rounded-lg transition-colors shadow-sm">
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ));
              })()}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] h-full flex flex-col">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-5 flex items-center gap-2">
              Recent Transactions
            </h3>
            
            <div className="space-y-3 flex-1">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 dark:bg-[#111827] rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                  <DollarSign className="h-6 w-6 text-gray-400 dark:text-gray-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No recent transactions</p>
                </div>
              ) : (
                recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3.5 bg-gray-50 dark:bg-[#111827] rounded-xl border border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm ${tx.type === 'Credit' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>
                        {tx.type === 'Credit' ? '+' : '-'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{tx.description?.substring(0,25)}...</p>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                          {new Date(tx.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className={`font-semibold tracking-tight text-sm ${tx.type === 'Credit' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {tx.type === 'Credit' ? '+' : '-'}{tx.amount}
                    </span>
                  </div>
                ))
              )}
            </div>
            
            {recentTransactions.length > 0 && (
              <Button asChild variant="secondary" className="w-full mt-6 bg-gray-100 dark:bg-[#111827] hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium rounded-lg text-sm border border-transparent dark:border-gray-800">
                <Link href="/dashboard/wallet">View All Transactions</Link>
              </Button>
            )}
          </Card>
        </div>
        </div>
      </div>
  );
}
