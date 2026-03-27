export function calculateReputation({ xp = 0, rating = 0, completedSessions = 0 }) {
  const xpScore = Math.min(50, Math.floor(Number(xp || 0) / 20));
  const ratingScore = Math.min(30, Math.round(Number(rating || 0) * 6));
  const completionScore = Math.min(20, Math.floor(Number(completedSessions || 0) / 2));
  return xpScore + ratingScore + completionScore;
}

export function calculateTrustIndex({ rating = 0, completionRate = 0, responseRate = 0 }) {
  const safeCompletion = Math.max(0, Math.min(1, Number(completionRate || 0)));
  const safeResponse = Math.max(0, Math.min(1, Number(responseRate || 0)));
  const ratingPart = (Number(rating || 0) / 5) * 50;
  const completionPart = safeCompletion * 30;
  const responsePart = safeResponse * 20;
  return Math.round(ratingPart + completionPart + responsePart);
}

export function deriveSkillProofBadges({ rating = 0, completedSessions = 0, verifiedCollege = false }) {
  const badges = [];
  const safeRating = Number(rating || 0);
  const safeSessions = Number(completedSessions || 0);

  if (verifiedCollege) {
    badges.push('Verified College');
  }
  if (safeSessions >= 3) {
    badges.push('Skill Swapper');
  }
  if (safeSessions >= 10) {
    badges.push('Reliable Helper');
  }
  if (safeSessions >= 25) {
    badges.push('Expert Mentor');
  }
  if (safeSessions >= 10 && safeRating >= 4.5) {
    badges.push('Top Rated');
  }

  return badges;
}

