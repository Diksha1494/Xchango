'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Navbar from '../components/Navbar.jsx';

export default function HomePage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const features = [
    { label: 'Post Skills', desc: 'List your sessions with availability, price and skill levels.', icon: '📘' },
    { label: 'Earn Rewards', desc: 'Gain reputation and bonus XPoints when sessions complete.', icon: '💎' },
    { label: 'Help Fast', desc: 'Respond quickly to emergency requests and earn prominence.', icon: '⚡' },
  ];

  const stats = [
    { number: '100+', label: 'Active Skills' },
    { number: '60+', label: 'Colleges' },
    { number: '20k+', label: 'XPoints Earned' },
    { number: '24/7', label: 'Support' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 sm:py-32 flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className={`transition-all duration-1000 ease-out ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="mb-8 inline-flex items-center rounded-full bg-gray-100 dark:bg-[#1f2937] px-3 py-1 text-xs font-semibold text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-800 shadow-sm">
                XCHANGO Premium Platform
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl lg:text-7xl mb-6">
                Exchange skills. <br/>
                Earn reputation.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                The secure peer-to-peer marketplace for verified students. Collaborate in real-time and build your transaction block.
              </p>
              <div className="mt-10 flex items-center justify-center gap-4">
                <Link href="/signup">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className={`mt-20 transition-all duration-1000 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <Card className="mx-auto max-w-4xl p-8">
              <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="text-center">
                    <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{stat.number}</div>
                    <div className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#111827]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl lg:text-4xl">
              Engineered for speed
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              A modern marketplace experience with trust, token economics, and fast peer matching.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <div className="grid max-w-xl grid-cols-1 gap-6 lg:max-w-none lg:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={feature.label} className={`p-8 transition-all duration-700 delay-${index * 100} ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                  <div className="flex flex-col gap-4">
                    <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-[#111827] border border-gray-200 dark:border-gray-800 text-2xl shadow-sm">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{feature.label}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
