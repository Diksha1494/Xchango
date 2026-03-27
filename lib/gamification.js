export const XP_RULES = {
  HELP_SKILL: 20,
  EMERGENCY_COMPLETED: 20,
  LEVEL_UNIT: 100,
  BOOST_COST: 20,
  SKILL_REQUEST_COST: 10,
};

export function calculateLevelFromXp(xp = 0) {
  const safeXp = Number.isFinite(Number(xp)) ? Number(xp) : 0;
  return Math.max(1, Math.floor(safeXp / XP_RULES.LEVEL_UNIT) + 1);
}

export function awardXp(userDoc, xpToAdd) {
  const amount = Number(xpToAdd) || 0;
  userDoc.xp = (Number(userDoc.xp) || 0) + amount;
  userDoc.level = calculateLevelFromXp(userDoc.xp);
  return userDoc;
}
