import User from '../models/User';
import TokenTransaction from '../models/TokenTransaction';
import { calculateLevelFromXp } from './gamification';

export const TOKEN_RULES = {
  SKILL_REQUEST_COST: 10,
  EMERGENCY_BOOST_COST: 20,
  HELP_COMPLETION_REWARD: 25,
  DAILY_LOGIN_REWARD: 1,
  HELP_COMPLETION_XP: 20,
};

export async function deductTokensAtomic({ userId, amount, type, description }) {
  const updatedUser = await User.findOneAndUpdate(
    {
      _id: userId,
      tokens: { $gte: amount },
    },
    {
      $inc: { tokens: -amount },
    },
    { new: true }
  );

  if (!updatedUser) {
    return null;
  }

  await TokenTransaction.create({
    userId,
    type,
    amount: -Math.abs(amount),
    description,
  });

  return updatedUser;
}

export async function rewardTokensAtomic({ userId, amount, type, description, inc = {} }) {
  const updatedUser = await User.findOneAndUpdate(
    { _id: userId },
    {
      $inc: {
        tokens: Math.abs(amount),
        ...inc,
      },
    },
    { new: true }
  );

  if (!updatedUser) {
    return null;
  }

  if (typeof updatedUser.xp === 'number') {
    updatedUser.level = calculateLevelFromXp(updatedUser.xp);
    await updatedUser.save();
  }

  await TokenTransaction.create({
    userId,
    type,
    amount: Math.abs(amount),
    description,
  });

  return updatedUser;
}

export async function applyDailyLoginRewardAtomic(userId) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const updatedUser = await User.findOneAndUpdate(
    {
      _id: userId,
      $or: [
        { lastLoginReward: null },
        { lastLoginReward: { $lte: cutoff } },
        { lastLoginReward: { $exists: false } },
      ],
    },
    {
      $inc: { tokens: TOKEN_RULES.DAILY_LOGIN_REWARD },
      $set: { lastLoginReward: now },
    },
    { new: true }
  );

  if (!updatedUser) {
    return { rewarded: false, user: null };
  }

  await TokenTransaction.create({
    userId,
    type: 'reward',
    amount: TOKEN_RULES.DAILY_LOGIN_REWARD,
    description: 'Daily login reward',
  });

  return { rewarded: true, user: updatedUser };
}
