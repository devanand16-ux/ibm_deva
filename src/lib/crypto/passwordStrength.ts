import type { PasswordStrengthReport, StrengthLevel } from '@/types';

const COMMON_WEAK_TOKENS = [
  'password',
  '123456',
  'qwerty',
  'admin',
  'letmein',
  'welcome',
  'passw0rd',
  'iloveyou',
  'abcdef',
];

function hasSequentialRun(password: string): boolean {
  const lower = password.toLowerCase();
  for (let i = 0; i <= lower.length - 4; i += 1) {
    const c0 = lower.charCodeAt(i);
    const c1 = lower.charCodeAt(i + 1);
    const c2 = lower.charCodeAt(i + 2);
    const c3 = lower.charCodeAt(i + 3);
    const ascending = c1 === c0 + 1 && c2 === c1 + 1 && c3 === c2 + 1;
    const descending = c1 === c0 - 1 && c2 === c1 - 1 && c3 === c2 - 1;
    if (ascending || descending) {
      return true;
    }
  }
  return false;
}

function estimateCrackTime(entropyBits: number): string {
  if (entropyBits < 28) {
    return 'Instant (< 1 sec)';
  }
  if (entropyBits < 40) {
    return 'Minutes to hours';
  }
  if (entropyBits < 56) {
    return 'Days to months';
  }
  if (entropyBits < 72) {
    return 'Decades';
  }
  if (entropyBits < 96) {
    return 'Centuries';
  }
  return 'Millennia+';
}

export function evaluatePasswordStrength(password: string): PasswordStrengthReport {
  if (!password) {
    return {
      score: 0,
      level: 'weak',
      label: 'Empty',
      entropyBits: 0,
      crackTimeLabel: 'Instant',
      feedback: ['Enter a password to evaluate its strength.'],
    };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSymbol) poolSize += 32;
  if (poolSize === 0) poolSize = 26;

  const uniqueChars = new Set(password).size;
  const effectiveLength = Math.min(password.length, uniqueChars * 1.45);
  const rawEntropy = Math.round(effectiveLength * Math.log2(poolSize));

  let score = Math.min(100, Math.round((rawEntropy / 96) * 100));
  const feedback: string[] = [];

  if (password.length < 12) {
    score = Math.min(score, password.length < 8 ? 24 : 52);
    feedback.push('Increase length to at least 12–16 characters.');
  }

  const classCount = [hasLower, hasUpper, hasNumber, hasSymbol].filter(Boolean).length;
  if (classCount < 3) {
    score = Math.max(8, score - 18);
    feedback.push('Mix uppercase, lowercase, numbers, and symbols.');
  }

  const lower = password.toLowerCase();
  if (COMMON_WEAK_TOKENS.some((token) => lower.includes(token))) {
    score = Math.min(score, 22);
    feedback.push('Avoid common dictionary words or keyboard patterns.');
  }

  if (/(.)\1{2,}/.test(password)) {
    score = Math.max(10, score - 15);
    feedback.push('Avoid repeating the same character 3+ times in a row.');
  }

  if (hasSequentialRun(password)) {
    score = Math.max(12, score - 12);
    feedback.push('Avoid sequential runs like "1234" or "abcd".');
  }

  score = Math.max(0, Math.min(100, score));

  let level: StrengthLevel;
  let label: string;
  if (score < 35) {
    level = 'weak';
    label = 'Weak';
  } else if (score < 55) {
    level = 'fair';
    label = 'Fair';
  } else if (score < 72) {
    level = 'good';
    label = 'Good';
  } else if (score < 88) {
    level = 'strong';
    label = 'Strong';
  } else {
    level = 'very-strong';
    label = 'Very Strong';
  }

  if (feedback.length === 0) {
    feedback.push('Excellent length and character entropy.');
  }

  return {
    score,
    level,
    label,
    entropyBits: rawEntropy,
    crackTimeLabel: estimateCrackTime(rawEntropy),
    feedback,
  };
}
