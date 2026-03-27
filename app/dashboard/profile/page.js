"use client";

import { useEffect, useState, useRef } from "react";
import { useApp } from "../../providers/AppProvider";
import { supabase } from "../../../lib/supabaseClient";
import { Pencil, Save, X, Camera, Plus, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

// Fallback avatar using initials
function AvatarFallback({ name, size = "w-20 h-20" }) {
  const initials = (name || "U").charAt(0).toUpperCase();
  return (
    <div className={`${size} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl`}>
      {initials}
    </div>
  );
}

export default function ProfilePage() {
  const { currentUser, authUser, updateCurrentProfile, uploadAvatar } = useApp();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [formData, setFormData] = useState({});
  const [skillInput, setSkillInput] = useState({ offered: "", wanted: "" });
  const fileInputRef = useRef(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (currentUser) {
        setProfile(currentUser);
        setLoading(false);
        return;
      }

      if (!authUser?.id) {
        if (active) {
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
      if (!active) return;

      if (error) {
        console.error('Profile load failed:', error);
        setProfile(null);
      } else if (data) {
        setProfile({
          ...data,
          email: data.email || authUser.email || '',
          username: data.username || authUser.email?.split('@')[0] || 'user',
        });
      } else {
        setProfile({
          id: authUser.id,
          email: authUser.email || '',
          name: authUser.user_metadata?.name || authUser.email || 'User',
          username: authUser.email?.split('@')[0] || 'user',
          avatar_url: authUser.user_metadata?.avatar_url || '',
          bio: '',
          college: '',
          profession: '',
          working_at: '',
          skills_offered: [],
          skills_wanted: [],
          tokens: 500,
          trust_score: 0,
        });
      }

      setLoading(false);
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [authUser, currentUser]);

  function startEditing() {
    setFormData({
      name: profile.name || "",
      bio: profile.bio || "",
      college: profile.college || "",
      profession: profile.profession || "",
      working_at: profile.working_at || "",
      avatar_url: profile.avatar_url || "",
      skills_offered: profile.skills_offered ? [...profile.skills_offered] : [],
      skills_wanted: profile.skills_wanted ? [...profile.skills_wanted] : [],
    });
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setFormData({});
    setSkillInput({ offered: "", wanted: "" });
  }

  function showToast(type, text) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await updateCurrentProfile(formData);

      setProfile(updated || { ...profile, ...formData });
      setEditing(false);
      setSkillInput({ offered: "", wanted: "" });
      showToast("success", "Profile updated live across the app.");
    } catch (err) {
      console.error("Save error:", err);
      showToast("error", err.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSaving(true);
    try {
      const publicUrl = await uploadAvatar(file);
      setFormData(prev => ({ ...prev, avatar_url: publicUrl }));
      showToast("success", "Avatar uploaded and ready to save.");
    } catch (err) {
      showToast("error", "Avatar upload failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  function addSkill(type) {
    const key = type === "offered" ? "skills_offered" : "skills_wanted";
    const val = skillInput[type]?.trim();
    if (!val) return;
    setFormData(prev => ({ ...prev, [key]: [...(prev[key] || []), val] }));
    setSkillInput(prev => ({ ...prev, [type]: "" }));
  }

  function removeSkill(type, idx) {
    const key = type === "offered" ? "skills_offered" : "skills_wanted";
    setFormData(prev => ({ ...prev, [key]: prev[key].filter((_, i) => i !== idx) }));
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
    </div>
  );

  if (!profile) return (
    <div className="p-6 text-red-500 font-medium">Profile not found. Please log in.</div>
  );

  const avatarSrc = editing ? formData.avatar_url : profile.avatar_url;

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg border text-sm font-semibold animate-slide-up ${
          toast.type === "success"
            ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300"
            : "bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20 text-red-800 dark:text-red-300"
        }`}>
          {toast.type === "success" ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          {toast.text}
        </div>
      )}

      {/* Header Card */}
      <div className="bg-white dark:bg-[#1f2937] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt="avatar"
                className="w-20 h-20 rounded-full object-cover ring-4 ring-white dark:ring-gray-900 shadow-md"
                onError={e => { e.target.style.display = 'none'; }}
              />
            ) : (
              <AvatarFallback name={profile.name} />
            )}
            {editing && (
              <>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity"
                >
                  <Camera className="w-5 h-5" />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
              </>
            )}
          </div>

          {/* Name + Meta */}
          <div className="flex-1 min-w-0">
            {editing ? (
              <input
                value={formData.name}
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                className="text-xl font-bold w-full bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none mb-1"
                placeholder="Full name"
              />
            ) : (
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{profile.name}</h1>
            )}
            <p className="text-sm text-gray-500 dark:text-gray-400">@{profile.username}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{profile.email}</p>

            <div className="flex items-center gap-4 mt-3">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/20">
                🪙 {profile.tokens ?? 0} Tokens
              </span>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/20">
                ⭐ Trust {profile.trust_score ?? 0}
              </span>
            </div>
          </div>

          {/* Edit / Save / Cancel */}
          <div className="flex gap-2 shrink-0">
            {editing ? (
              <>
                <button
                  onClick={cancelEditing}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111827] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 shadow-sm"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  {saving ? "Saving..." : "Save"}
                </button>
              </>
            ) : (
              <button
                onClick={startEditing}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#111827] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors shadow-sm"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Profile
              </button>
            )}
          </div>
        </div>

        {/* Bio */}
        <div className="mt-5">
          <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 block">Bio</label>
          {editing ? (
            <textarea
              value={formData.bio}
              onChange={e => setFormData(p => ({ ...p, bio: e.target.value }))}
              rows={3}
              placeholder="Tell the community about yourself..."
              className="w-full bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
            />
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {profile.bio || <span className="text-gray-400 dark:text-gray-500 italic">No bio added yet.</span>}
            </p>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="bg-white dark:bg-[#1f2937] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "College", key: "college", placeholder: "Your college name" },
            { label: "Profession", key: "profession", placeholder: "e.g. Student, Developer" },
            { label: "Working At", key: "working_at", placeholder: "Company or institution" },
          ].map(({ label, key, placeholder }) => (
            <div key={key} className="bg-gray-50 dark:bg-[#111827] rounded-xl p-4 border border-gray-100 dark:border-gray-800">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">{label}</p>
              {editing ? (
                <input
                  value={formData[key] || ""}
                  onChange={e => setFormData(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full mt-1 bg-white dark:bg-[#1f2937] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              ) : (
                <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  {profile[key] || <span className="text-gray-400 italic">—</span>}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Skills */}
      {["offered", "wanted"].map(type => {
        const key = type === "offered" ? "skills_offered" : "skills_wanted";
        const label = type === "offered" ? "Skills Offered" : "Skills Wanted";
        const color = type === "offered"
          ? "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20"
          : "bg-blue-100 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20";
        const skills = editing ? (formData[key] || []) : (profile[key] || []);

        return (
          <div key={type} className="bg-white dark:bg-[#1f2937] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">{label}</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.length > 0 ? skills.map((skill, i) => (
                <span key={i} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${color}`}>
                  {skill}
                  {editing && (
                    <button onClick={() => removeSkill(type, i)} className="ml-0.5 hover:opacity-70 transition-opacity">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              )) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">No skills added.</p>
              )}
            </div>
            {editing && (
              <div className="flex gap-2 mt-2">
                <input
                  value={skillInput[type]}
                  onChange={e => setSkillInput(p => ({ ...p, [type]: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill(type))}
                  placeholder="Type a skill and press Enter"
                  className="flex-1 bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-gray-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                />
                <button
                  onClick={() => addSkill(type)}
                  className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* CV / Resume */}
      {profile.cv_link && (
        <div className="bg-white dark:bg-[#1f2937] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Resume</h2>
          <a
            href={profile.cv_link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            View Resume
          </a>
        </div>
      )}
    </div>
  );
}
