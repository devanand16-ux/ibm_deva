import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@/constants';
import { AppError } from '@/lib/utils';
import type { PasswordGeneratorOptions } from '@/types';

const UPPERCASE_ALL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_ALL = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS_ALL = '0123456789';
const SYMBOLS_ALL = '!@#$%^&*()-_=+[]{}:;,.?~|';

const SIMILAR_CHARS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);

function filterSimilar(charset: string, excludeSimilar: boolean): string {
  if (!excludeSimilar) {
    return charset;
  }
  return [...charset].filter((ch) => !SIMILAR_CHARS.has(ch)).join('');
}

/**
 * Unbiased cryptographically secure random integer in [0, maxExclusive).
 * Uses rejection sampling over 32-bit unsigned ints from crypto.getRandomValues.
 */
export function secureRandomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new AppError('INVALID_INPUT', 'Random bound must be a positive integer.');
  }
  if (typeof globalThis.crypto?.getRandomValues !== 'function') {
    throw new AppError(
      'CRYPTO_UNAVAILABLE',
      'Cryptographically secure RNG (crypto.getRandomValues) is unavailable.',
    );
  }
  if (maxExclusive === 1) {
    return 0;
  }

  const range = 0x1_0000_0000;
  const limit = range - (range % maxExclusive);
  const buffer = new Uint32Array(1);

  while (true) {
    globalThis.crypto.getRandomValues(buffer);
    const candidate = buffer[0] ?? 0;
    if (candidate < limit) {
      return candidate % maxExclusive;
    }
  }
}

export function generateSecurePassword(options: PasswordGeneratorOptions): string {
  const length = Math.trunc(options.length);
  if (Number.isNaN(length) || length < MIN_PASSWORD_LENGTH || length > MAX_PASSWORD_LENGTH) {
    throw new AppError(
      'INVALID_INPUT',
      `Password length must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`,
    );
  }

  const activeGroups: string[] = [];
  if (options.uppercase) {
    activeGroups.push(filterSimilar(UPPERCASE_ALL, options.excludeSimilar));
  }
  if (options.lowercase) {
    activeGroups.push(filterSimilar(LOWERCASE_ALL, options.excludeSimilar));
  }
  if (options.numbers) {
    activeGroups.push(filterSimilar(NUMBERS_ALL, options.excludeSimilar));
  }
  if (options.symbols) {
    activeGroups.push(filterSimilar(SYMBOLS_ALL, options.excludeSimilar));
  }

  if (activeGroups.length === 0) {
    throw new AppError(
      'INVALID_INPUT',
      'Select at least one character type (uppercase, lowercase, numbers, or symbols).',
    );
  }

  const combinedPool = activeGroups.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each enabled character class
  for (const group of activeGroups) {
    if (chars.length < length && group.length > 0) {
      chars.push(group[secureRandomInt(group.length)]!);
    }
  }

  while (chars.length < length) {
    chars.push(combinedPool[secureRandomInt(combinedPool.length)]!);
  }

  // Cryptographic Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1);
    const temp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = temp;
  }

  return chars.join('');
}
