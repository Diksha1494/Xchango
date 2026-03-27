import { NextResponse } from 'next/server';

const PROTECTED_PREFIXES = ['/dashboard', '/chat', '/profile'];

export function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasSession = request.cookies.get('sb-access-token')?.value;
  if (hasSession) {
    return NextResponse.next();
  }

  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ['/dashboard/:path*', '/chat/:path*', '/profile/:path*'],
};
