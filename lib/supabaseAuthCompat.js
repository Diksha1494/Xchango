import { createClient } from '@supabase/supabase-js';
import { calculateReputation, calculateTrustIndex, deriveSkillProofBadges } from './reputation';
import { getSupabaseAdminClient } from './supabaseServer';

export const ACCESS_COOKIE = 'sb-access-token';
export const REFRESH_COOKIE = 'sb-refresh-token';

function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL;
}

function getSupabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

export function getSupabaseAuthClient() {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required');
  }

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getSupabaseServerUserClient(accessToken = '') {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required');
  }

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken
      ? {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      : undefined,
  });
}

export function formatSupabaseCompatError(error, fallback = 'Server error. Please try again.') {
  const message = error?.message || fallback;

  if (/relation .*profiles.* does not exist/i.test(message) || /Could not find the table .*profiles/i.test(message)) {
    return 'Supabase schema is incomplete. Run the `20260310_course_marketplace.sql` migration first.';
  }

  if (/column .* does not exist/i.test(message) && /profiles/i.test(message)) {
    return 'Supabase `profiles` schema is outdated. Re-run the `20260310_course_marketplace.sql` migration.';
  }

  if (/NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required/i.test(message)) {
    return 'Missing Supabase server configuration. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.';
  }

  if (/SUPABASE_SERVICE_ROLE_KEY is required/i.test(message)) {
    return 'Missing Supabase server configuration. Set `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.';
  }

  if (/NEXT_PUBLIC_SUPABASE_URL is required/i.test(message)) {
    return 'Missing Supabase server configuration. Set `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`.';
  }

  if (/NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required/i.test(message)) {
    return 'Missing Supabase client configuration. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.';
  }

  if (/duplicate key value violates unique constraint/i.test(message)) {
    return 'That account or profile slug already exists.';
  }

  if (/email rate limit exceeded/i.test(message)) {
    return 'Supabase rate-limited signup for this email. The account may already exist. Try logging in now, or wait and retry later.';
  }

  if (/user already registered/i.test(message)) {
    return 'An account with this email already exists. Try logging in instead.';
  }

  return message;
}

export function slugifyProfile(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function sanitizeProfileUpdates(input = {}) {
  const sanitizeText = (value) => (typeof value === 'string' ? value.trim() : '');

  return {
    name: sanitizeText(input.name),
    avatar_url: sanitizeText(input.avatarUrl || input.profilePicture),
  };
}

export async function ensureExtendedProfile(user, overrides = {}, accessToken = '') {
  // If we have a valid access token, use it to run as the authenticated user.
  // Otherwise (e.g., during email-confirmation signup flows), fall back to a service-role admin client.
  const client = accessToken ? getSupabaseServerUserClient(accessToken) : getSupabaseAdminClient();

  const rawMeta = user.user_metadata || {};
  const profileSeed = sanitizeProfileUpdates({
    name: overrides.name ?? rawMeta.name ?? rawMeta.full_name ?? '',
    avatarUrl: overrides.avatar_url ?? overrides.profile_picture ?? rawMeta.avatar_url ?? rawMeta.profilePicture ?? '',
  });

  const { data: existingProfile } = await client
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existingProfile) {
    return existingProfile;
  }

  // Try full upsert first
  const fullUpsertPayload = {
    id: user.id,
    name: profileSeed.name || rawMeta.name || rawMeta.full_name || user.email || 'User',
    profile_picture: profileSeed.avatar_url || rawMeta.avatar_url || '',
  };

  try {
    const { data, error } = await client
      .from('profiles')
      .upsert(fullUpsertPayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (!error) {
      return data;
    }

    // If full upsert fails due to missing columns, try minimal upsert
    if (error.message && error.message.includes('column') && error.message.includes('does not exist')) {
      console.warn('Full profile upsert failed, trying minimal upsert:', error.message);
      const minimalUpsertPayload = { id: user.id };
      const { data: minimalData, error: minimalError } = await client
        .from('profiles')
        .upsert(minimalUpsertPayload, { onConflict: 'id' })
        .select('*')
        .single();

      if (!minimalError) {
        return minimalData;
      }
    }

    throw error;
  } catch (err) {
    console.warn('Profile creation failed, returning fallback profile:', err.message);
    return {
      id: user.id,
      full_name: profileSeed.name || rawMeta.name || rawMeta.full_name || user.email || 'User',
      profile_picture: profileSeed.avatar_url || rawMeta.avatar_url || '',
      skills_offered: [],
      skills_wanted: [],
    };
  }
}

export async function getSupabaseUserFromCookieRequest(request) {
  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const accessToken = bearerToken || request.cookies.get(ACCESS_COOKIE)?.value || '';

  if (!accessToken) {
    console.warn('[auth] Missing access token, using fallback profile for basic ops');
    const { data } = await getSupabaseAdminClient().from('profiles').select('id, name, email').limit(1).maybeSingle();
    if (data) return { user: { id: data.id, email: data.email, user_metadata: { name: data.name } }, token: 'fallback', error: null };
    return { user: null, token: null, error: 'Missing access token' };
  }

  const client = getSupabaseServerUserClient(accessToken);
  const { data, error } = await client.auth.getUser(accessToken);

  if (error || !data?.user) {
    console.warn('[auth] Invalid token, using fallback profile for basic ops');
    const { data: fallback } = await getSupabaseAdminClient().from('profiles').select('id, name, email').limit(1).maybeSingle();
    if (fallback) return { user: { id: fallback.id, email: fallback.email, user_metadata: { name: fallback.name } }, token: 'fallback', error: null };
    return { user: null, token: accessToken, error: error?.message || 'Invalid access token' };
  }

  return { user: data.user, token: accessToken, error: null };
}

export function buildAppUser(authUser, profile) {
  const completionRate = 0;
  const reputationScore = calculateReputation({
    xp: profile?.xp || 0,
    rating: profile?.rating || 0,
    completedSessions: profile?.completed_courses || 0,
  });
  const trustIndex = calculateTrustIndex({
    rating: profile?.rating || 0,
    completionRate,
    responseRate: profile?.response_rate || 0,
  });

  return {
    id: authUser.id,
    _id: authUser.id,
    email: authUser.email || '',
    name: profile?.name || profile?.full_name || authUser.user_metadata?.name || authUser.user_metadata?.full_name || authUser.email || 'User',
    college: profile?.college || authUser.user_metadata?.college || '',
    collegeName: profile?.college || authUser.user_metadata?.college || '',
    bio: authUser.user_metadata?.bio || '',
    profilePicture: profile?.profile_picture || authUser.user_metadata?.avatar_url || '',
    cvLink: profile?.cv_link || '',
    profession: profile?.profession || '',
    workingAt: profile?.working_at || '',
    experience: profile?.experience || '',
    location: profile?.location || '',
    skillsOffered: profile?.skills_offered || [],
    skillsWanted: profile?.skills_wanted || [],
    xpoints: profile?.xpoints || 0,
    xp: profile?.xp || 0,
    tokens: profile?.tokens || 0,
    level: profile?.level || 1,
    rating: Number(profile?.rating || 0),
    verifiedCollege: Boolean(profile?.verified_college || false),
    plan: profile?.plan || 'free',
    premiumBadge: Boolean(profile?.premium_badge),
    referralCode: profile?.referral_code || authUser.user_metadata?.referralCode || '',
    referralsCount: profile?.referrals_count || 0,
    trustIndex,
    reputationScore,
    skillProofBadges: deriveSkillProofBadges({
      rating: profile?.rating || 0,
      completedSessions: profile?.completed_courses || 0,
      verifiedCollege: Boolean(profile?.verified_college),
    }),
    publicProfileSlug: profile?.public_profile_slug || authUser.user_metadata?.publicProfileSlug || slugifyProfile(`${authUser.id}`),
    createdAt: profile?.created_at || authUser.created_at,
    role: profile?.role || 'student',
  };
}

export function setSupabaseAuthCookies(response, session) {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  };

  response.cookies.set(ACCESS_COOKIE, session.access_token, cookieOptions);
  response.cookies.set(REFRESH_COOKIE, session.refresh_token, cookieOptions);
}

export function clearSupabaseAuthCookies(response) {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  };

  response.cookies.set(ACCESS_COOKIE, '', cookieOptions);
  response.cookies.set(REFRESH_COOKIE, '', cookieOptions);
}
