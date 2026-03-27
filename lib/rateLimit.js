const stores = new Map();

export function getClientKey(request) {
  const forwardedFor = request.headers.get('x-forwarded-for') || '';
  const firstIp = forwardedFor.split(',')[0].trim();
  return firstIp || request.headers.get('x-real-ip') || 'unknown';
}

export function enforceRateLimit({
  key,
  limit,
  windowMs,
}) {
  const now = Date.now();
  const current = stores.get(key);

  if (!current || current.expiresAt <= now) {
    stores.set(key, {
      count: 1,
      expiresAt: now + windowMs,
    });
    return { allowed: true, remaining: limit - 1 };
  }

  if (current.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: current.expiresAt - now };
  }

  current.count += 1;
  stores.set(key, current);
  return { allowed: true, remaining: Math.max(0, limit - current.count) };
}

