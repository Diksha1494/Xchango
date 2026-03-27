import { verifyToken } from './auth';

function decodeJwtPayload(token) {
  try {
    const parts = String(token || '').split('.');
    if (parts.length < 2) return null;
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payload + '='.repeat((4 - (payload.length % 4)) % 4);
    const json = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getUserIdFromRequest(request) {
  const token = request.cookies.get('token')?.value;

  if (token) {
    const decoded = verifyToken(token);
    if (decoded?.userId) {
      return decoded.userId;
    }
  }

  // Backward-compatible auth bridge for routes still expecting legacy JWT cookie.
  const supabaseAccessToken = request.cookies.get('sb-access-token')?.value;
  if (!supabaseAccessToken) {
    return null;
  }

  const payload = decodeJwtPayload(supabaseAccessToken);
  return payload?.sub || null;
}

export function requireNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

