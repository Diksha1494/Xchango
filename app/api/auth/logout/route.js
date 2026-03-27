import { NextResponse } from 'next/server';
import { clearSupabaseAuthCookies } from '../../../../lib/supabaseAuthCompat';

export async function POST() {
  const response = NextResponse.json(
    { success: true, message: 'Logged out successfully' },
    { status: 200 }
  );

  response.cookies.set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });

  clearSupabaseAuthCookies(response);
  return response;
}
