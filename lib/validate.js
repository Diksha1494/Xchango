export function validateEmail(value = '') {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

export function cleanString(value = '') {
  return typeof value === 'string' ? value.trim() : '';
}

export function requiredFields(payload, fields) {
  for (const field of fields) {
    const value = payload[field];
    if (typeof value === 'string') {
      if (!value.trim()) {
        return field;
      }
      continue;
    }

    if (value === undefined || value === null) {
      return field;
    }
  }

  return null;
}

