import { NextResponse } from 'next/server';
import { getClientKey, enforceRateLimit } from '../../../../lib/rateLimit';
import { APP_ENV } from '../../../../lib/env';
import { validateEmail, requiredFields } from '../../../../lib/validate';
import { normalizeCollegeName } from '../../../../lib/community';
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
      key: `signup:${getClientKey(request)}`,
      limit: Math.max(20, APP_ENV.rateLimitMax),
      windowMs: APP_ENV.rateLimitWindowMs,
    });
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 });
    }

    const body = await request.json();
    const {
      name,
      email,
      password,
      college,
      collegeName,
      skillsOffered = [],
      skillsWanted = [],
      location = '',
    } = body;

    const normalizedCollegeName = normalizeCollegeName(collegeName || college);
    const missing = requiredFields(
      { name, email, password, normalizedCollegeName },
      ['name', 'email', 'password', 'normalizedCollegeName']
    );

    if (missing) {
      return NextResponse.json({ error: 'Please provide all required fields' }, { status: 400 });
    }

    if (!validateEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 });
    }

    if (String(password).length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 });
    }

    const lowerEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();
    const trimmedLocation = typeof location === 'string' ? location.trim() : '';
    const authClient = getSupabaseAuthClient();

    const finalizeAuthResponse = async (authUser, authSession, successMessage, status = 200) => {
      const profile = await ensureExtendedProfile(
        authUser,
        {
          name: trimmedName,
          college: normalizedCollegeName,
          location: trimmedLocation,
          skills_offered: skillsOffered,
          skills_wanted: skillsWanted,
          xpoints: 100,
          tokens: 500,
        },
        authSession.access_token
      );

      const response = NextResponse.json(
        {
          success: true,
          message: successMessage,
          user: buildAppUser(authUser, profile),
          session: {
            access_token: authSession.access_token,
            refresh_token: authSession.refresh_token,
          },
        },
        { status }
      );

      setSupabaseAuthCookies(response, authSession);
      return response;
    };

    const { data: signUpData, error: signUpError } = await authClient.auth.signUp({
      email: lowerEmail,
      password,
      options: {
        data: {
          name: trimmedName,
          full_name: trimmedName,
          college: normalizedCollegeName,
          skillsOffered,
          skillsWanted,
          location: trimmedLocation,
        },
      },
    });

    if (signUpError || !signUpData?.user) {
      const rawMessage = signUpError?.message || 'Signup failed';
      const normalizedMessage = formatSupabaseCompatError(signUpError, 'Signup failed');
      const shouldTryLogin =
        /user already registered/i.test(rawMessage) ||
        /email rate limit exceeded/i.test(rawMessage);

      if (shouldTryLogin) {
        const { data: loginData, error: loginError } = await authClient.auth.signInWithPassword({
          email: lowerEmail,
          password,
        });

        if (!loginError && loginData?.user && loginData?.session) {
          return finalizeAuthResponse(
            loginData.user,
            loginData.session,
            'Account already existed. Logged in successfully.'
          );
        }
      }

      return NextResponse.json(
        {
          error: /email rate limit exceeded/i.test(rawMessage)
            ? 'Account may already exist. Try logging in instead.'
            : normalizedMessage,
          shouldLogin: shouldTryLogin,
        },
        { status: 400 }
      );
    }

    if (!signUpData.session) {
      // When email confirmation is enabled, Supabase will not issue a session until the user
      // confirms their email. This is normal and should not be treated as a failure.
      // We still create the baseline profile record (using a service-role admin client) so that
      // the user can be looked up immediately in other parts of the app.
      const profile = await ensureExtendedProfile(
        signUpData.user,
        {
          name: trimmedName,
          college: normalizedCollegeName,
          location: trimmedLocation,
          skills_offered: skillsOffered,
          skills_wanted: skillsWanted,
        },
        ''
      );

      return NextResponse.json(
        {
          success: true,
          message: 'Signup succeeded. Check your email to verify your account before logging in.',
          needsEmailConfirmation: true,
          shouldLogin: true,
          user: buildAppUser(signUpData.user, profile),
        },
        { status: 201 }
      );
    }

    return finalizeAuthResponse(signUpData.user, signUpData.session, 'Account created successfully', 201);
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json({ error: formatSupabaseCompatError(error) }, { status: 500 });
  }
}
