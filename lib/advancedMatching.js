import { calculateMatchScore } from './matching';

export function calculateAdvancedMatchScore(userA, userB) {
  const base = calculateMatchScore(userA, userB);

  const sameLocation = String(userA?.location || '').toLowerCase() && String(userA?.location || '').toLowerCase() === String(userB?.location || '').toLowerCase();
  const locationBonus = sameLocation ? 10 : 0;

  const responseRate = Math.max(0, Math.min(1, Number(userB?.responseRate || 0)));
  const responseWeight = Math.round(responseRate * 15);

  const completionRate = Number(userB?.totalRequests || 0) > 0
    ? Number(userB?.completedRequests || 0) / Number(userB?.totalRequests || 1)
    : 0;
  const completionWeight = Math.round(Math.max(0, Math.min(1, completionRate)) * 15);

  const score = Math.min(100, base.score + locationBonus + responseWeight + completionWeight);

  return {
    ...base,
    score,
    locationBonus,
    responseWeight,
    completionWeight,
  };
}

