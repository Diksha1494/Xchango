'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, MapPin, Clock, Video, MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../providers/AppProvider';

const CATEGORIES = ['Programming', 'Design', 'Business', 'Language', 'Music', 'Writing', 'Marketing', 'Photography', 'Video', 'Other', 'Academic'];

export default function EmergencyPage() {
  const router = useRouter();
  const { emergencies, currentUser, createEmergency, respondToEmergency, resolveEmergency, loading } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    urgency: 'High',
    location: '',
    mode: 'audio',
    category: '',
    deadline: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      if (!formData.title?.trim() || !formData.description?.trim()) {
        throw new Error('Please completely fill out the title and description.');
      }

      await createEmergency({
        title: formData.title.trim(),
        description: formData.description.trim(),
        urgency_level: formData.urgency,
        location: formData.location || '',
        mode: formData.mode,
        category: formData.category,
        deadline: formData.deadline || null,
      });

      setMessage({ type: 'success', text: 'Emergency request posted and shared live.' });
      setShowForm(false);
      setFormData({ title: '', description: '', urgency: 'High', location: '', mode: 'audio', category: '', deadline: '' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to post emergency.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleHelp = async (emergency) => {
    setMessage(null);
    try {
      await respondToEmergency(emergency);
      const params = new URLSearchParams({
        userId: emergency.user_id || '',
        name: emergency.requester?.name || 'User',
        avatar: emergency.requester?.avatar_url || '',
      });
      router.push(`/dashboard/chats?${params.toString()}`);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to respond.' });
    }
  };

  const activeEmergencies = useMemo(
    () => emergencies.filter((item) => !['resolved', 'completed', 'closed'].includes(String(item?.status || '').toLowerCase())),
    [emergencies]
  );

  const isRequester = (emergency) => currentUser && (emergency.requester?.id || emergency.user_id) === currentUser.id;
  const getUrgencyStyles = (urgency) => {
    const norm = String(urgency || '').toLowerCase();
    if (norm === 'high') return 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20';
    if (norm === 'medium') return 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20';
    return 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="animate-pulse text-xl font-bold uppercase tracking-widest text-red-500">Loading Emergencies...</div>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full space-y-8 animate-fade-in">
      <div className="flex flex-col justify-between gap-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-200 dark:border-gray-800 dark:bg-[#1f2937] md:flex-row md:items-end">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-red-600 shadow-sm dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500"></span>
            </span>
            Active Emergency Hub
          </div>
          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 lg:text-3xl">Urgent Assistance</h1>
          <p className="max-w-xl text-sm font-medium text-gray-500 dark:text-gray-400">Real-time SOS requests from your campus community. Help peers fast and move into chat instantly.</p>
        </div>

        <div className="mt-4 flex w-full flex-col gap-3 sm:flex-row md:mt-0 md:w-auto">
          <a
            href="https://meet.google.com/new"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-all hover:border-gray-300 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300 dark:hover:border-gray-600 sm:flex-none"
          >
            <Video className="h-4 w-4" />
            Google Meet
          </a>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:from-red-700 hover:to-rose-700 sm:flex-none"
          >
            <AlertTriangle className="h-4 w-4" />
            {showForm ? 'Cancel Request' : 'Post Emergency'}
          </button>
        </div>
      </div>

      {message && (
        <div className={`flex items-center gap-3 rounded-xl border p-4 ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400' : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400'}`}>
          <AlertTriangle className="h-4 w-4" />
          <p className="text-sm font-medium tracking-wide">{message.text}</p>
        </div>
      )}

      {showForm && (
        <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-sm animate-slide-up dark:border-gray-800 dark:bg-[#1f2937]">
          <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-red-500 to-rose-500"></div>
          <h3 className="mb-5 pl-2 text-lg font-semibold text-gray-900 dark:text-gray-100">Create an SOS Request</h3>

          <form onSubmit={handleSubmit} className="space-y-5 pl-2">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Title</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100"
                >
                  <option value="">Select category...</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Detailed Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={3}
                className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Urgency</label>
                <select
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Format</label>
                <select
                  name="mode"
                  value={formData.mode}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100"
                >
                  <option value="audio">Audio Call</option>
                  <option value="video">Video Call</option>
                  <option value="offline">In-person</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400">Critical Deadline</label>
              <input
                type="datetime-local"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 outline-none transition-all focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100 md:w-1/3"
              />
            </div>

            <button type="submit" disabled={submitting} className="mt-4 flex w-full items-center justify-center rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-gray-800 disabled:opacity-50 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-white sm:w-auto">
              {submitting ? 'Broadcasting...' : 'Broadcast Emergency'}
            </button>
          </form>
        </div>
      )}

      {activeEmergencies.length === 0 ? (
        <div className="col-span-full flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-gray-50 py-24 text-center dark:border-gray-700/50 dark:bg-gray-800/20">
          <h3 className="mb-1 text-lg font-semibold text-gray-900 dark:text-gray-100">All Clear</h3>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">There are no active emergencies right now.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {activeEmergencies.map((em) => (
            <div key={em.id} className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-red-500/70 bg-white p-5 shadow-[0_0_15px_rgba(239,68,68,0.15)] transition-all duration-200 hover:border-red-500 dark:border-red-500/70 dark:bg-[#1f2937] dark:shadow-[0_0_15px_rgba(239,68,68,0.25)]">
              <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-red-500 to-pink-500"></div>
              <div className="flex flex-1 flex-col pl-3">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm">Urgent</span>
                  <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${getUrgencyStyles(em.urgency_level || em.urgency)}`}>{em.urgency_level || em.urgency}</span>
                  {em.category && <span className="rounded border border-gray-200 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">{em.category}</span>}
                  {isRequester(em) && <span className="rounded border border-purple-200 bg-purple-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:border-purple-500/20 dark:bg-purple-500/10 dark:text-purple-400">Your Post</span>}
                </div>

                <h3 className="mb-2 line-clamp-2 text-base font-semibold leading-snug text-gray-900 transition-colors group-hover:text-red-600 dark:text-gray-100 dark:group-hover:text-red-400">{em.title}</h3>
                <p className="mb-5 flex-1 line-clamp-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{em.description}</p>

                <div className="mb-5 mt-auto space-y-1.5 text-xs font-medium text-gray-600 dark:text-gray-400">
                  {em.deadline && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-red-500 dark:text-red-400" />
                      <span>{new Date(em.deadline).toLocaleString()}</span>
                    </div>
                  )}
                  {em.location && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
                      <span className="truncate">{em.location}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-gray-100 text-xs font-semibold text-gray-700 dark:border-gray-700 dark:bg-[#111827] dark:text-gray-300">
                      {em.requester?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="overflow-hidden">
                      <p className="max-w-[100px] truncate text-sm font-medium text-gray-900 dark:text-gray-100">{em.requester?.name || 'Anonymous'}</p>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">{em.requester?.college}</p>
                    </div>
                  </div>

                  {!isRequester(em) ? (
                    <button onClick={() => handleHelp(em)} className="flex items-center gap-1.5 rounded-lg bg-gray-900 px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-red-600 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-red-500 dark:hover:text-white">
                      <MessageCircle className="h-3.5 w-3.5" />
                      Help &amp; Chat
                    </button>
                  ) : (
                    <button onClick={() => resolveEmergency(em.id)} className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-[#1f2937] dark:text-gray-300 dark:hover:bg-gray-800">
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
