import Transaction from '../models/Transaction';
import { APP_ENV } from './env';

function isSameUtcDay(a, b) {
  return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate();
}

function weekStartUtc(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay();
  d.setUTCDate(d.getUTCDate() - day);
  return d;
}

export async function applyDailyLoginReward(user) {
  const now = new Date();
  const last = user.dailyRewardAt ? new Date(user.dailyRewardAt) : null;

  if (last && isSameUtcDay(last, now)) {
    return { granted: false, amount: 0 };
  }

  user.tokens = (user.tokens || 0) + 1;
  user.dailyRewardAt = now;
  await user.save();

  await Transaction.create({
    userId: user._id,
    type: 'Earn',
    unit: 'tokens',
    amount: 1,
    reason: 'Daily login reward',
    relatedTo: 'DailyReward',
  });

  return { granted: true, amount: 1 };
}

export async function applyWeeklyFreePlanGrant(user) {
  if (user.plan === 'premium') {
    return { granted: false, amount: 0 };
  }

  const now = new Date();
  const currentWeekStart = weekStartUtc(now);
  const previousWeekStart = user.weeklyTokenGrantAt ? weekStartUtc(new Date(user.weeklyTokenGrantAt)) : null;

  if (previousWeekStart && previousWeekStart.getTime() === currentWeekStart.getTime()) {
    return { granted: false, amount: 0 };
  }

  const amount = APP_ENV.weeklyFreeTokens;
  user.tokens = (user.tokens || 0) + amount;
  user.weeklyTokenGrantAt = now;
  user.emergencyPostCountWeekStart = currentWeekStart;
  user.emergencyPostCountWeekly = 0;
  await user.save();

  await Transaction.create({
    userId: user._id,
    type: 'Earn',
    unit: 'tokens',
    amount,
    reason: 'Weekly free plan token grant',
    relatedTo: 'Bonus',
  });

  return { granted: true, amount };
}

export function canCreateEmergencyPost(user) {
  if (user.plan === 'premium') {
    return { allowed: true };
  }

  const now = new Date();
  const currentWeekStart = weekStartUtc(now);
  const storedWeekStart = user.emergencyPostCountWeekStart ? weekStartUtc(new Date(user.emergencyPostCountWeekStart)) : null;

  if (!storedWeekStart || storedWeekStart.getTime() !== currentWeekStart.getTime()) {
    return { allowed: true, reset: true, currentWeekStart };
  }

  if ((user.emergencyPostCountWeekly || 0) >= APP_ENV.weeklyFreeEmergencyLimit) {
    return {
      allowed: false,
      reason: `Free plan allows ${APP_ENV.weeklyFreeEmergencyLimit} emergency posts per week. Upgrade to premium.`,
    };
  }

  return { allowed: true };
}

export function incrementEmergencyPostCounter(user) {
  if (user.plan === 'premium') {
    return;
  }

  const now = new Date();
  user.emergencyPostCountWeekly = (user.emergencyPostCountWeekly || 0) + 1;
  user.emergencyPostCountWeekStart = weekStartUtc(now);
}

