'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Navbar from '../../components/Navbar.jsx';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function checkSessionAndSeedEmail() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        router.push('/dashboard');
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const email = params.get('email') || '';
      if (email) {
        setFormData((prev) => ({ ...prev, email }));
      }
    }

    checkSessionAndSeedEmail().catch((err) => {
      console.error('Login session check failed:', err);
    });
  }, [router]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    });

    if (error) {
      console.error('Google login error:', error);
      setError(error.message);
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: formData.email,
      password: formData.password
    });

    if (error) {
      console.error('Login error:', error);
      setError(error.message);
      setLoading(false);
    } else {
      console.log('Login successful:', data);
      const params = new URLSearchParams(window.location.search);
      router.push(params.get('next') || '/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gray-900 dark:bg-gray-100 flex items-center justify-center text-white dark:text-gray-900 font-bold text-xl shadow-sm">
              X
            </div>
            <span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              XCHANGO
            </span>
          </Link>
          <h2 className="mt-8 text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            Welcome back
          </h2>
          <p className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
            Sign in to your account to continue
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 p-3 border border-rose-200 dark:border-rose-500/20">
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
              </div>
            )}

            <Input
              label="Email address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />

            <Button type="submit" loading={loading} className="w-full">
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200 dark:border-gray-800" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest text-gray-400">
                <span className="px-3 bg-white dark:bg-[#1f2937]">Or continue with</span>
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={handleGoogleLogin}
              loading={googleLoading}
              className="mt-4 w-full"
            >
              {googleLoading ? 'Redirecting...' : 'Continue with Google'}
            </Button>
          </div>

          <div className="mt-6 text-center text-sm">
            <Link
              href="/forgot-password"
              className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium transition-colors"
            >
              Forgot your password?
            </Link>
          </div>
        </Card>

        <p className="text-center text-sm font-medium text-gray-500 dark:text-gray-400 pb-12">
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="text-gray-900 dark:text-white hover:underline transition-colors"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
    </div>
  );
}
