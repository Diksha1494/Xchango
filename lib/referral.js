import { APP_ENV } from './env';

export function generateReferralCode(name = '', userId = '') {
  const base = String(name || 'USER').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
  const tail = String(userId || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-4);
  return `${base}${tail || '0000'}`;
}

export function getReferralRewardTokens() {
  return APP_ENV.referralRewardTokens;
}

