'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/Card';
import { Badge } from '../../../../components/ui/Badge';
import { Avatar, AvatarFallback, AvatarImage } from '../../../../components/ui/Avatar';
import { Star, Award, Briefcase, FileText, Link, GraduationCap, Wallet } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { useApp } from '../../../providers/AppProvider';
import { supabase } from '../../../../lib/supabaseClient';

export default function PublicProfilePage({ params }) {
  const { id } = params;
  const { users, currentUser } = useApp();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const fallbackUsers = [currentUser, ...users].filter(Boolean);
        let match = fallbackUsers.find((item) => item.id === id);
        if (!match) {
          const { data, error: profileError } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
          if (profileError) throw profileError;
          if (data) {
            match = {
              ...data,
              profile_picture: data.avatar_url,
              xpoints: data.tokens ?? 0,
            };
          }
        }
        if (!match) throw new Error('Profile not found.');
        setProfile(match);
      } catch (err) {
        console.error('Error fetching public profile:', err);
        setError('Profile not found.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProfile();
    }
  }, [currentUser, id, users]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-xl font-bold text-indigo-500 animate-pulse tracking-widest uppercase">Loading Profile...</div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <span className="text-5xl">📭</span>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Profile Not Found</h2>
        <p className="text-gray-500 font-medium">This user might not exist or the profile is private.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-6xl mx-auto px-4 py-6 pt-16 md:pt-6 space-y-8 animate-fade-in pb-12 relative z-10 w-full">
        <div className="flex flex-col gap-8 relative z-10">
          {/* Profile Header Card */}
          <Card className="rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#111827] overflow-hidden relative">
            <CardContent className="p-8 relative z-10 flex flex-col items-center md:items-start md:flex-row gap-6">
              <Avatar className="w-20 h-20 sm:w-24 sm:h-24 ring-2 ring-gray-100 dark:ring-gray-800 rounded-full flex-shrink-0">
                <AvatarImage src={profile.profile_picture} alt="Profile" className="object-cover" />
                <AvatarFallback className="text-2xl font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  {profile.name?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 text-center md:text-left space-y-3 w-full flex flex-col justify-center">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight mb-3">
                    {profile.name}
                  </h2>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                    {profile.college && (
                      <Badge variant="secondary" className="bg-gray-100 dark:bg-[#1f2937] text-gray-700 dark:text-gray-300 border border-transparent dark:border-gray-700 px-3 py-1 font-medium rounded-lg text-xs">
                        {profile.college}
                      </Badge>
                    )}
                    {profile.profession && (
                      <Badge variant="secondary" className="bg-gray-100 dark:bg-[#1f2937] text-gray-700 dark:text-gray-300 border border-transparent dark:border-gray-700 px-3 py-1 font-medium rounded-lg text-xs">
                        {profile.profession}
                        {profile.working_at ? ` @ ${profile.working_at}` : ''}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Card className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] p-6 flex flex-col items-start shadow-sm transition duration-200 hover:bg-gray-50 dark:hover:bg-gray-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-gray-800 flex items-center justify-center text-purple-600 dark:text-gray-400">
                  <Wallet className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">XPoints</div>
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">{profile.xpoints ?? 0}</div>
            </Card>

            <Card className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] p-6 flex flex-col items-start shadow-sm transition duration-200 hover:bg-gray-50 dark:hover:bg-gray-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-gray-800 flex items-center justify-center text-amber-600 dark:text-gray-400">
                  <Star className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Rating</div>
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">{(profile.rating ?? 4.8).toFixed(1)}</div>
            </Card>

            <Card className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] p-6 flex flex-col items-start shadow-sm transition duration-200 hover:bg-gray-50 dark:hover:bg-gray-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-gray-800 flex items-center justify-center text-emerald-600 dark:text-gray-400">
                  <Award className="w-4 h-4" />
                </div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Trust Score</div>
              </div>
              <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100 tracking-tight">{profile.trust_score ?? 98}</div>
            </Card>
          </div>

          {/* Main Content Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-2">
            
            {/* Left Column - Bio & CV */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] h-full transition duration-200">
                <CardHeader className="p-6 border-b border-gray-100 dark:border-gray-800/80 mb-2">
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                    <FileText className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    Bio & Experience
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                  {profile.experience ? (
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line font-medium">
                      {profile.experience}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">This user hasn&apos;t added a bio yet.</p>
                  )}

                  {/* Web CV Section */}
                  <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-4">
                       Web CV / Resume
                    </h3>
                    {profile.cv_link ? (
                      <a
                        href={profile.cv_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group"
                      >
                        <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-[#111827] transition duration-200">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-lg shadow-sm flex items-center justify-center font-bold text-sm border border-gray-200 dark:border-gray-700">
                              CV
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">Public Resume</p>
                            </div>
                          </div>
                          <Button variant="secondary" className="rounded-lg shadow-sm bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors border border-gray-200 dark:border-gray-700 text-sm font-medium px-4 py-2">
                            Open
                          </Button>
                        </div>
                      </a>
                    ) : (
                      <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest">No CV attached</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Skills Taxonomy */}
            <div className="space-y-4">
              <Card className="rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1f2937] transition duration-200">
                <CardHeader className="p-6 border-b border-gray-100 dark:border-gray-800 mb-2">
                  <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100 tracking-tight">
                    Skills Map
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                  {/* Offered Skills */}
                  <div className="mb-8">
                    <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                       Offers
                    </h4>
                    {profile.skills_offered && profile.skills_offered.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills_offered.map((skill, index) => (
                          <Badge key={index} variant="secondary" className="bg-gray-100 dark:bg-[#111827] text-gray-700 dark:text-gray-300 font-medium px-3 py-1 border border-transparent dark:border-gray-700 text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 dark:text-gray-500 font-medium text-sm">No skills listed.</p>
                    )}
                  </div>
                  
                  {/* Wanted Skills */}
                  <div className="pt-6 border-t border-gray-100 dark:border-gray-800">
                    <h4 className="text-xs font-semibold uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3 flex items-center gap-2">
                       Wants to learn
                    </h4>
                    {profile.skills_wanted && profile.skills_wanted.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills_wanted.map((skill, index) => (
                          <Badge key={index} variant="secondary" className="bg-gray-100 dark:bg-[#111827] text-gray-700 dark:text-gray-300 font-medium px-3 py-1 border border-transparent dark:border-gray-700 text-xs">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-400 dark:text-gray-500 font-medium text-sm">No learning goals mapped.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
