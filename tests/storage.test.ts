import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS, VAULT_VERIFIER_TOKEN } from '@/constants';
import { createEncryptedVault, decryptVaultEnvelope } from '@/lib/crypto';
import { analyzeVaultSecurity, buildDemoVaultEntries } from '@/lib/security';
import {
  clearEncryptedVault,
  loadEncryptedVault,
  parseEncryptedBackup,
  saveEncryptedVault,
  serializeEncryptedBackup,
} from '@/lib/storage';
import { AppError } from '@/lib/utils';
import type { DecryptedVaultPayload } from '@/types';

describe('Encrypted Storage, Backups & Security Audit', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists encrypted vault, exports/imports backups, and detects corrupted LocalStorage', async () => {
    const payload: DecryptedVaultPayload = {
      version: 1,
      verifier: VAULT_VERIFIER_TOKEN,
      entries: buildDemoVaultEntries(),
      activity: [],
      settings: { autoLockMinutes: 15 },
    };

    const { envelope } = await createEncryptedVault('Master!Key#2026', payload, 20000);
    saveEncryptedVault(envelope);

    const loaded = loadEncryptedVault();
    expect(loaded.exists).toBe(true);
    expect(loaded.corrupted).toBe(false);

    // Export and re-parse backup
    const backupText = serializeEncryptedBackup(envelope);
    const parsedBackup = parseEncryptedBackup(backupText);
    const restored = await decryptVaultEnvelope(parsedBackup, 'Master!Key#2026');
    expect(restored.payload.entries).toHaveLength(5);
    expect(restored.payload.entries[0]?.isDemoExample).toBe(true);

    // Corrupted backup rejection
    expect(() => parseEncryptedBackup('{invalid-json')).toThrow(AppError);

    // Corrupted LocalStorage handling
    localStorage.setItem(STORAGE_KEYS.ENCRYPTED_VAULT, '{corrupted');
    expect(loadEncryptedVault()).toMatchObject({ exists: true, corrupted: true });

    clearEncryptedVault();
    expect(loadEncryptedVault()).toMatchObject({ exists: false, corrupted: false });
  });

  it('audits weak and duplicate passwords in Security Center analyzer', () => {
    const summary = analyzeVaultSecurity(
      [
        {
          id: '1',
          title: 'Site A',
          url: '',
          username: 'a@example.com',
          password: 'password123',
          notes: '',
          category: 'Social',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: '2',
          title: 'Site B',
          url: '',
          username: 'b@example.com',
          password: 'password123',
          notes: '',
          category: 'Work',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
        {
          id: '3',
          title: 'Site C',
          url: '',
          username: 'c@example.com',
          password: 'R9#kL2!pQ7@vM4$xN8^wZ',
          notes: '',
          category: 'Finance',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      { autoLockMinutes: 0 },
    );

    expect(summary.totalCount).toBe(3);
    expect(summary.strongCount).toBe(1);
    expect(summary.weakCount).toBe(2);
    expect(summary.duplicateGroups).toHaveLength(1);
    expect(summary.reusedEntriesCount).toBe(2);
    expect(summary.recommendations.some((r) => r.id === 'autolock-disabled')).toBe(true);
  });
});
