'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Clock, DollarSign } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Badge from '../../../components/ui/Badge';
import Loader from '../../../components/ui/Loader';
import { useApp } from '../../providers/AppProvider';

const CATEGORIES = [
  'Programming', 'Design', 'Business', 'Language', 'Music',
  'Writing', 'Marketing', 'Photography', 'Video', 'Other'
];

export default function PostSkillPage() {
  const router = useRouter();
  const { createSkill } = useApp();
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    level: '',
    mode: '',
    availability: '',
    xpointsRequired: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const tokenCost = Number(formData.xpointsRequired);
      if (!Number.isFinite(tokenCost) || tokenCost <= 0) {
        throw new Error('XPoints Required must be greater than 0');
      }

      await createSkill({
        ...formData,
        skill_type: 'offer',
        tokens_offered: tokenCost,
      });

      // Requirement 6: UI Update (clear form optionally handled by redirect, show success)
      setSuccess(true);
      setFormData({
        title: '',
        category: '',
        description: '',
        level: '',
        mode: '',
        availability: '',
        xpointsRequired: '',
      });

      setTimeout(() => {
        router.push('/dashboard/browse');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !success) {
    return (
      <div className="space-y-6">
        <Loader />
        <div className="max-w-3xl mx-auto">
          <Card className="p-8">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
              <div className="space-y-4">
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
                <div className="h-24 bg-gray-200 rounded"></div>
                <div className="h-12 bg-gray-200 rounded"></div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-fade-in relative z-10 w-full">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2 tracking-tight">
          Post a Skill
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
          Help others learn and earn XPoints in the process
        </p>
      </div>

      {/* Form Card */}
      <Card className="p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937]">
        {success ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-50 dark:bg-emerald-500/10 rounded-full mb-4">
              <BookOpen className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 tracking-tight">Skill Posted Successfully!</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 font-medium">Your skill is now live and ready for learners to discover.</p>
            <p className="text-xs text-gray-500 dark:text-gray-500 font-medium tracking-wide uppercase">Redirecting to dashboard...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-lg">
                <p className="text-sm text-rose-700 dark:text-rose-400 font-medium">{error}</p>
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5 align-top">
                <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Skill Title</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <BookOpen className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g., React.js Frontend Development"
                    className="w-full pl-10 pr-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm"
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Skill Level</label>
                <select
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm"
                >
                  <option value="">Select level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Teaching Mode</label>
                <select
                  name="mode"
                  value={formData.mode}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm"
                >
                  <option value="">Select mode</option>
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Both">Both</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows="4"
                className="w-full px-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm resize-none placeholder:text-gray-400 dark:placeholder:text-gray-500"
                    placeholder="Describe what you&apos;ll teach, your experience, and what learners can expect..."
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5 align-top">
                <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">XPoints Required</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    type="number"
                    name="xpointsRequired"
                    value={formData.xpointsRequired}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="e.g., 20"
                    className="w-full pl-10 pr-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5 align-top">
                <label className="block text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Availability</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Clock className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="availability"
                    value={formData.availability}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Weekends 2-5 PM"
                    className="w-full pl-10 pr-3 py-2 bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <Button type="button" onClick={() => router.back()} className="w-full sm:w-auto px-4 py-2 rounded-lg font-medium text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-all order-2 sm:order-1">
                Cancel
              </Button>
              <Button type="submit" disabled={loading} className="w-full sm:w-auto px-4 py-2 rounded-lg font-medium text-sm bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm hover:from-purple-600 hover:to-indigo-600 transition-all order-1 sm:order-2 ml-auto">
                {loading ? 'Posting...' : 'Post Skill'}
              </Button>
            </div>
          </form>
        )}
      </Card>

      {/* Tips Card */}
      {!success && (
        <Card className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-800 shadow-sm mt-6">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
            Tips for a Great Post
          </h3>
          <ul className="space-y-1.5 text-xs text-gray-600 dark:text-gray-400 font-medium">
            <li>• Be specific about what you&apos;ll teach and your experience level</li>
            <li>• Include your availability and preferred teaching method</li>
            <li>• Set a fair XPoints price based on the value provided</li>
            <li>• Write a compelling description that highlights learning outcomes</li>
          </ul>
        </Card>
      )}
      </div>
    </div>
  );
}

