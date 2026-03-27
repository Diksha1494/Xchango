import { APP_ENV } from './env';

function parseDomainMap() {
  try {
    const parsed = JSON.parse(APP_ENV.collegeDomainMap || '{}');
    if (typeof parsed === 'object' && parsed !== null) {
      return parsed;
    }
    return {};
  } catch {
    return {};
  }
}

const DOMAIN_MAP = parseDomainMap();

export function getEmailDomain(email = '') {
  const safeEmail = String(email || '').toLowerCase().trim();
  const atIndex = safeEmail.lastIndexOf('@');
  if (atIndex < 0) {
    return '';
  }
  return safeEmail.slice(atIndex + 1);
}

export function verifyCollegeByEmail({ email, college }) {
  const domain = getEmailDomain(email);
  if (!domain) {
    return { verified: false, domain: '' };
  }

  const normalizedCollege = String(college || '').toLowerCase().trim();
  const mappedCollege = String(DOMAIN_MAP[domain] || '').toLowerCase().trim();

  const eduBased = domain.endsWith('.edu') || domain.endsWith('.ac.in') || domain.endsWith('.edu.in');
  const mappedMatch = mappedCollege && normalizedCollege ? mappedCollege.includes(normalizedCollege) || normalizedCollege.includes(mappedCollege) : false;

  return {
    verified: Boolean(eduBased || mappedMatch),
    domain,
  };
}

