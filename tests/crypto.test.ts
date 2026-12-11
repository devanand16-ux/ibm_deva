import { describe, expect, it } from 'vitest';
import { VAULT_VERIFIER_TOKEN } from '@/constants';
import {
  createEncryptedVault,
  decryptVaultEnvelope,
  evaluatePasswordStrength,
  generateSecurePassword,
} from '@/lib/crypto';
import { AppError } from '@/lib/utils';
import type { DecryptedVaultPayload } from '@/types';

describe('CSPRNG Password Generator & Strength Analyzer', () => {
  it('generates passwords respecting length and character options', () => {
    const pw = generateSecurePassword({
      length: 24,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
      excludeSimilar: false,
    });
    expect(pw).toHaveLength(24);
    expect(/[A-Z]/.test(pw)).toBe(true);
    expect(/[a-z]/.test(pw)).toBe(true);
    expect(/[0-9]/.test(pw)).toBe(true);
    expect(/[^a-zA-Z0-9]/.test(pw)).toBe(true);
  });

  it('excludes ambiguous similar characters when requested', () => {
    for (let i = 0; i < 15; i += 1) {
      const pw = generateSecurePassword({
        length: 32,
        uppercase: true,
        lowercase: true,
        numbers: true,
        symbols: true,
        excludeSimilar: true,
      });
      expect(pw).not.toMatch(/[0Oo1lI|]/);
    }
  });

  it('supports single-class subsets and rejects invalid configurations', () => {
    const digitsOnly = generateSecurePassword({
      length: 12,
      uppercase: false,
      lowercase: false,
      numbers: true,
      symbols: false,
      excludeSimilar: false,
    });
    expect(digitsOnly).toMatch(/^[0-9]{12}$/);

    expect(() =>
      generateSecurePassword({
        length: 12,
        uppercase: false,
        lowercase: false,
        numbers: false,
        symbols: false,
        excludeSimilar: false,
      }),
    ).toThrow(AppError);

    expect(() =>
      generateSecurePassword({
        length: 4,
        uppercase: true,
        lowercase: true,
        numbers: false,
        symbols: false,
        excludeSimilar: false,
      }),
    ).toThrow(AppError);
  });

  it('evaluates weak vs strong passwords accurately', () => {
    const weak = evaluatePasswordStrength('password123');
    expect(weak.level).toBe('weak');
    expect(weak.score).toBeLessThan(35);

    const strong = evaluatePasswordStrength('k9#T!v4Qm2@zL8$pX6^nW');
    expect(['strong', 'very-strong']).toContain(strong.level);
    expect(strong.score).toBeGreaterThanOrEqual(72);
  });
});

describe('Vault PBKDF2 + AES-256-GCM Encryption & Decryption', () => {
  it('encrypts vault data without plaintext leakage and rejects wrong master passwords', async () => {
    const payload: DecryptedVaultPayload = {
      version: 1,
      verifier: VAULT_VERIFIER_TOKEN,
      entries: [
        {
          id: 'e1',
          title: 'GitHub',
          url: 'https://github.com',
          username: 'alex@example.com',
          password: 'UltraSecret!Vault#Password99',
          notes: 'Private SSH token note',
          category: 'Developer',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      activity: [],
      settings: { autoLockMinutes: 15 },
    };

    const masterPassword = 'Correct!Master#Password2026';
    const { envelope } = await createEncryptedVault(masterPassword, payload, 20000);

    // Ensure zero plaintext credentials appear in ciphertext envelope
    const serialized = JSON.stringify(envelope);
    expect(serialized).not.toContain('UltraSecret!Vault#Password99');
    expect(serialized).not.toContain('alex@example.com');
    expect(serialized).not.toContain(masterPassword);

    // Correct decryption
    const decrypted = await decryptVaultEnvelope(envelope, masterPassword);
    expect(decrypted.payload.entries[0]?.password).toBe('UltraSecret!Vault#Password99');

    // Incorrect master password rejected cleanly
    await expect(decryptVaultEnvelope(envelope, 'WrongPassword!')).rejects.toMatchObject({
      code: 'INVALID_MASTER_PASSWORD',
    });
  });
});
