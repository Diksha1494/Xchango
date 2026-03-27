import { NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearSupabaseAuthCookies,
  setSupabaseAuthCookies,
} from '../../../../lib/supabaseAuthCompat';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  if (!accessToken || !refreshToken) {
    return NextResponse.json({ error: 'No active session' }, { status: 401 });
  }

  return NextResponse.json({ session: { access_token: accessToken, refresh_token: refreshToken } }, { status: 200 });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const session = body?.session;

    if (!session?.access_token || !session?.refresh_token) {
      return NextResponse.json({ error: 'Missing session tokens' }, { status: 400 });
    }

    const response = NextResponse.json({ success: true });
    setSupabaseAuthCookies(response, session);
    return response;
  } catch (error) {
    return NextResponse.json({ error: error?.message || 'Failed to sync session' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  clearSupabaseAuthCookies(response);
  return response;
}
