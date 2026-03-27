export function getEnv(name, fallback = '') {
  const value = process.env[name];
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return value;
}

export function getNumericEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

export const APP_ENV = {
  premiumMonthlyPrice: getNumericEnv('PREMIUM_MONTHLY_PRICE', 499),
  weeklyFreeTokens: getNumericEnv('WEEKLY_FREE_TOKENS', 5),
  weeklyFreeEmergencyLimit: getNumericEnv('FREE_WEEKLY_EMERGENCY_LIMIT', 3),
  referralRewardTokens: getNumericEnv('REFERRAL_REWARD_TOKENS', 2),
  rateLimitWindowMs: getNumericEnv('RATE_LIMIT_WINDOW_MS', 60000),
  rateLimitMax: getNumericEnv('RATE_LIMIT_MAX_REQUESTS', 120),
  collegeDomainMap: getEnv('COLLEGE_DOMAIN_MAP', '{}'),
};

