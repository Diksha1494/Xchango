import Subscription from '../models/Subscription';
import { APP_ENV } from './env';

export function getPlanConfig(plan = 'free') {
  if (plan === 'premium') {
    return {
      weeklyTokens: Number.MAX_SAFE_INTEGER,
      emergencyLimitWeekly: Number.MAX_SAFE_INTEGER,
      advancedMatching: true,
      autoBoostEmergency: true,
    };
  }

  return {
    weeklyTokens: APP_ENV.weeklyFreeTokens,
    emergencyLimitWeekly: APP_ENV.weeklyFreeEmergencyLimit,
    advancedMatching: false,
    autoBoostEmergency: false,
  };
}

export async function ensureSubscriptionForUser(userId) {
  let subscription = await Subscription.findOne({ userId });
  if (!subscription) {
    subscription = await Subscription.create({
      userId,
      plan: 'free',
      status: 'active',
      amountMonthly: 0,
    });
  }
  return subscription;
}

export function isPremiumActive(subscription) {
  if (!subscription) {
    return false;
  }

  return subscription.plan === 'premium' && subscription.status === 'active' && (!subscription.currentPeriodEnd || subscription.currentPeriodEnd > new Date());
}

