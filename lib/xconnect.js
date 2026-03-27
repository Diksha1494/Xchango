export function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function locationScore(source, target) {
  const a = normalizeText(source).toLowerCase();
  const b = normalizeText(target).toLowerCase();

  if (!a || !b) {
    return 0;
  }

  if (a === b) {
    return 3;
  }

  const aParts = a.split(',').map((part) => part.trim()).filter(Boolean);
  const bParts = b.split(',').map((part) => part.trim()).filter(Boolean);

  if (!aParts.length || !bParts.length) {
    return 0;
  }

  if (aParts[0] && bParts[0] && aParts[0] === bParts[0]) {
    return 2;
  }

  const overlap = aParts.some((part) => bParts.includes(part));
  return overlap ? 1 : 0;
}

export function parseDuration(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return 30;
  }

  return Math.max(5, Math.min(240, Math.round(parsed)));
}

export function haversineDistanceKm(a, b) {
  if (!a || !b) {
    return null;
  }

  const lat1 = Number(a.lat);
  const lon1 = Number(a.lng);
  const lat2 = Number(b.lat);
  const lon2 = Number(b.lng);

  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) {
    return null;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const y = 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  return earthRadius * y;
}

export function connectionStrengthLabel(rttMs) {
  if (!Number.isFinite(rttMs)) {
    return 'Unknown';
  }
  if (rttMs < 120) {
    return 'Excellent';
  }
  if (rttMs < 220) {
    return 'Good';
  }
  if (rttMs < 350) {
    return 'Fair';
  }
  return 'Poor';
}
