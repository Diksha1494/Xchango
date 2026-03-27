import { NextResponse } from 'next/server';
import { getClientKey, enforceRateLimit } from '../../../../lib/rateLimit';
import { APP_ENV } from '../../../../lib/env';
import {
  buildAppUser,
  ensureExtendedProfile,
  formatSupabaseCompatError,
  getSupabaseAuthClient,
  setSupabaseAuthCookies,
} from '../../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    const rate = enforceRateLimit({
      key: `login:${getClientKey(request)}`,
      limit: Math.max(30, APP_ENV.rateLimitMax),
      windowMs: APP_ENV.rateLimitWindowMs,
    });
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Please provide email and password' }, { status: 400 });
    }

    const supabase = getSupabaseAuthClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email).trim().toLowerCase(),
      password,
    });

    if (error || !data?.user || !data?.session) {
      return NextResponse.json({ error: error?.message || 'Invalid credentials' }, { status: 401 });
    }

    const profile = await ensureExtendedProfile(data.user, {}, data.session.access_token);
    const appUser = buildAppUser(data.user, profile);

    const response = NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        user: appUser,
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        },
      },
      { status: 200 }
    );

    setSupabaseAuthCookies(response, data.session);
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: formatSupabaseCompatError(error) }, { status: 500 });
  }
}
