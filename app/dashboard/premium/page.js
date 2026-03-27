'use client';

import { useEffect, useState } from 'react';

export default function PremiumPage() {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    const response = await fetch('/api/subscription', { cache: 'no-store' });
    if (!response.ok) return;
    const payload = await response.json();
    setData(payload);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const upgrade = async (provider) => {
    const response = await fetch('/api/subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, plan: 'premium', paymentReference: `${provider}_placeholder_${Date.now()}` }),
    });

    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error || 'Upgrade failed');
      return;
    }

    setMessage(payload.message || 'Premium activated');
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="glass-effect rounded-2xl p-6 shadow-lg">
        <h1 className="text-3xl font-display font-bold tracking-tight"><span className="gradient-text">Premium</span></h1>
        <p className="text-gray-600 leading-relaxed">Upgrade for unlimited requests, auto-boost emergencies, and advanced matching.</p>
      </div>

      {message && <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-indigo-700">{message}</div>}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-effect rounded-2xl p-6 shadow-lg">
          <h2 className="font-bold text-xl text-gray-800 mb-3">Free Plan</h2>
          <ul className="space-y-2 text-gray-700 text-sm">
            <li>5 tokens per week</li>
            <li>Limited emergency posts</li>
            <li>Basic matching</li>
          </ul>
        </div>

        <div className="glass-effect rounded-2xl p-6 shadow-lg border-2 border-amber-300">
          <h2 className="font-bold text-xl text-gray-800 mb-3">Premium Plan</h2>
          <p className="text-2xl font-bold text-amber-600 mb-3 tracking-tight">INR {data?.plans?.premium?.monthlyPrice || 499}/month</p>
          <ul className="space-y-2 text-gray-700 text-sm mb-4">
            {(data?.plans?.premium?.benefits || []).map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
          <div className="flex gap-2">
            <button onClick={() => upgrade('stripe')} className="btn-primary">Upgrade (Stripe)</button>
            <button onClick={() => upgrade('razorpay')} className="btn-secondary">Upgrade (Razorpay)</button>
          </div>
        </div>
      </div>

      <div className="glass-effect rounded-2xl p-4 shadow-lg">
        <p className="text-sm text-gray-600 leading-relaxed">Current plan: <span className="font-semibold text-gray-800">{data?.plan || 'free'}</span></p>
      </div>
    </div>
  );
}

