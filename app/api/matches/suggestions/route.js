import { NextResponse } from 'next/server';
import { calculateMatchScore } from '../../../../lib/matching';
import { calculateAdvancedMatchScore } from '../../../../lib/advancedMatching';
import { getSupabaseServerUserClient, getSupabaseUserFromCookieRequest } from '../../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

function toMatchUser(profile) {
  return {
    _id: profile.id,
    name: profile.name || 'User',
    college: profile.college || '',
    profilePicture: profile.profile_picture || '',
    skillsOffered: profile.skills_offered || [],
    skillsWanted: profile.skills_wanted || [],
    rating: Number(profile.rating || 0),
    level: profile.level || 1,
    responseRate: Number(profile.response_rate || 0),
    completedRequests: profile.completed_courses || 0,
    totalRequests: profile.completed_courses || 0,
    location: profile.location || '',
    plan: profile.plan || 'free',
  };
}

export async function GET(request) {
  try {
    const { user, token, error } = await getSupabaseUserFromCookieRequest(request);
    if (error || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const client = getSupabaseServerUserClient(token);
    const { data: meProfile, error: meError } = await client.from('profiles').select('*').eq('id', user.id).single();

    if (meError) throw meError;

    const me = toMatchUser(meProfile);
    const advancedMode = me.plan === 'premium';
    const { data: profiles, error: profilesError } = await client.from('profiles').select('*').neq('id', user.id).limit(50);

    if (profilesError) {
      return NextResponse.json({ success: true, suggestions: [], advancedMode });
    }

    const suggestions = (profiles || [])
      .map((profile) => {
        const candidate = toMatchUser(profile);
        const match = advancedMode
          ? calculateAdvancedMatchScore(me, candidate)
          : calculateMatchScore(me, candidate);
        return {
          user: candidate,
          ...match,
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);

    return NextResponse.json({ success: true, suggestions, advancedMode });
  } catch (error) {
    console.error('Match suggestion error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
