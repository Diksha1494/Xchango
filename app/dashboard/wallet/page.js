'use client';

import { useApp } from '../../providers/AppProvider';

export default function WalletPage() {
  const { currentUser, walletTransactions, loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-2xl font-display text-emerald-500 animate-pulse font-bold tracking-wide">Loading Wallet...</div>
      </div>
    );
  }

  const tokenEarned = walletTransactions
    .filter((item) => item.type === 'Credit')
    .reduce((sum, item) => sum + item.amount, 0);

  const tokenSpent = walletTransactions
    .filter((item) => item.type === 'Debit')
    .reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6 animate-fade-in relative z-10 w-full">
      <div className="rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] transition-all duration-200">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2 tracking-tight">
          XPoints Wallet
        </h1>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Track your token balance and exact transaction history.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] relative flex flex-col justify-between hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">Total Balance</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
              {currentUser?.tokens || 0}
            </p>
            <span className="text-gray-500 dark:text-gray-400 font-medium text-sm">XP</span>
          </div>
        </div>
        
        <div className="rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] relative flex flex-col justify-between hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">Lifetime Earned</p>
          <p className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tracking-tight">+{tokenEarned}</p>
        </div>
        
        <div className="rounded-2xl p-5 shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] relative flex flex-col justify-between hover:border-gray-300 dark:hover:border-gray-700 transition-colors">
          <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">Lifetime Spent</p>
          <p className="text-2xl font-semibold text-rose-600 dark:text-rose-400 tracking-tight">-{tokenSpent}</p>
        </div>
      </div>

      <div className="rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937]">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight">Transaction History</h2>
          <span className="bg-gray-100 dark:bg-[#111827] text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider shadow-sm">
            {walletTransactions.length} Entries
          </span>
        </div>

        {walletTransactions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-[#111827] rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
            <div className="w-12 h-12 bg-white dark:bg-[#1f2937] border border-gray-200 dark:border-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-gray-400 dark:text-gray-500">📝</span>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">No token transactions yet. Start exchanging skills!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {walletTransactions.map((tx) => (
              <div 
                key={tx.id} 
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] hover:border-gray-300 dark:hover:border-gray-700 transition-colors duration-200"
              >
                <div className="flex items-start gap-4 mb-3 sm:mb-0">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${tx.type === 'Credit' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'}`}>
                    <span className="text-lg font-bold">{tx.type === 'Credit' ? '+' : '-'}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm leading-tight mb-1.5">{tx.description || tx.reason || 'Transaction'}</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${tx.type === 'Credit' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20'}`}>
                        {tx.type}
                      </span>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                        <span className="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></span>
                        {new Date(tx.date || tx.created_at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="sm:text-right flex items-center justify-between sm:block border-t sm:border-t-0 border-gray-100 dark:border-gray-800 pt-3 sm:pt-0 mt-2 sm:mt-0">
                  <span className="sm:hidden text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Amount:</span>
                  <p className={`text-lg font-semibold tracking-tight ${tx.type === 'Credit' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    {tx.type === 'Credit' ? '+' : '-'}{tx.amount} XP
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
