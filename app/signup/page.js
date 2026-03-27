'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Navbar from '../../components/Navbar.jsx';

const SKILL_CATEGORIES = [
  'Programming', 'Design', 'Business', 'Language', 'Music',
  'Writing', 'Marketing', 'Photography', 'Video', 'Other'
];

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    skillsOffered: [],
    skillsWanted: [],
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [shouldShowLoginAction, setShouldShowLoginAction] = useState(false);

  useEffect(() => {
    async function checkExistingSession() {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session) {
        router.push('/dashboard');
      }
    }

    checkExistingSession().catch((err) => {
      console.error('Signup session check failed:', err);
    });
  }, [router]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    });

    if (error) {
      console.error('Google signup error:', error);
      setError(error.message);
      setGoogleLoading(false);
    }
  };

  const toggleSkill = (skill, type) => {
    setFormData((prev) => {
      const skills = prev[type];
      if (skills.includes(skill)) {
        return { ...prev, [type]: skills.filter((s) => s !== skill) };
      }
      return { ...prev, [type]: [...skills, skill] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');

    try {
      // 1. Sign up the user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            college: formData.college
          }
        }
      });

      if (authError) throw authError;

      console.log('Signup auth success:', authData);

      // 2. Insert into profiles table
      if (authData?.user) {
        const { error: profileError } = await supabase.from('profiles').upsert([{
          id: authData.user.id,
          name: formData.name,
          email: formData.email,
          username: String(formData.name || formData.email).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24),
          college: formData.college,
          skills_offered: formData.skillsOffered,
          skills_wanted: formData.skillsWanted,
          tokens: 100,
        }]);

        if (profileError) {
          console.error('Profile creation error:', profileError);
        } else {
          console.log('Profile created successfully');
        }
      }

      setInfo('Account created! Re-check email for verification if enabled, or wait to be redirected...');
      setTimeout(() => {
        const params = new URLSearchParams(window.location.search);
        router.push(params.get('next') || '/dashboard');
      }, 1500);
      
    } catch (err) {
      console.error('Signup error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8 pb-12">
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
            Create your account
          </h2>
          <p className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400">
            Join the community and start exchanging skills
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 p-3 border border-rose-200 dark:border-rose-500/20">
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
              </div>
            )}

            {info && (
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-500/10 p-3 border border-emerald-200 dark:border-emerald-500/20">
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{info}</p>
              </div>
            )}

            <Input
              label="Full name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter your full name"
            />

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
              placeholder="Create a password"
            />

            <Input
              label="College/University"
              type="text"
              name="college"
              value={formData.college}
              onChange={handleChange}
              required
              placeholder="Enter your college name"
            />

            <div className="space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-wide font-semibold text-gray-500 dark:text-gray-400 mb-2.5">
                  Skills you can offer
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {SKILL_CATEGORIES.map((skill) => (
                    <button
                      key={`offer-${skill}`}
                      type="button"
                      onClick={() => toggleSkill(skill, 'skillsOffered')}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all ${
                        formData.skillsOffered.includes(skill)
                          ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-white dark:bg-[#111827] border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide font-semibold text-gray-500 dark:text-gray-400 mb-2.5">
                  Skills you want to learn
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {SKILL_CATEGORIES.map((skill) => (
                    <button
                      key={`want-${skill}`}
                      type="button"
                      onClick={() => toggleSkill(skill, 'skillsWanted')}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all ${
                        formData.skillsWanted.includes(skill)
                          ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400'
                          : 'bg-white dark:bg-[#111827] border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full">
              {loading ? 'Creating account...' : 'Create account'}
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
              onClick={handleGoogleSignup}
              loading={googleLoading}
              className="mt-4 w-full"
            >
              {googleLoading ? 'Redirecting...' : 'Continue with Google'}
            </Button>
          </div>
        </Card>

        <p className="text-center text-sm font-medium text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link
            href="/login"
            className="text-gray-900 dark:text-white hover:underline transition-colors"
          >
            Sign in
          </Link>
        </p>

        {shouldShowLoginAction && (
          <div className="text-center">
            <Button variant="secondary" asChild>
              <Link href="/login">Go to login</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}
