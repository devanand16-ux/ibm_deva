import { STORAGE_KEYS } from '@/constants';
import { isValidEncryptedEnvelope } from '@/lib/crypto';
import { AppError } from '@/lib/utils';
import type { EncryptedVaultEnvelope } from '@/types';
import { safeReadStorage, safeRemoveStorage, safeWriteStorage } from './localStorageAdapter';

export interface StoredVaultLookup {
  exists: boolean;
  corrupted: boolean;
  envelope: EncryptedVaultEnvelope | null;
  errorMessage?: string;
}

export function loadEncryptedVault(
  storage: Storage | undefined = globalThis.localStorage,
): StoredVaultLookup {
  let raw: string | null;
  try {
    raw = safeReadStorage(STORAGE_KEYS.ENCRYPTED_VAULT, storage);
  } catch (err) {
    return {
      exists: false,
      corrupted: false,
      envelope: null,
      errorMessage: err instanceof Error ? err.message : 'Unable to access LocalStorage.',
    };
  }

  if (!raw || !raw.trim()) {
    return { exists: false, corrupted: false, envelope: null };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isValidEncryptedEnvelope(parsed)) {
      return {
        exists: true,
        corrupted: true,
        envelope: null,
        errorMessage: 'Stored vault envelope failed format validation and appears corrupted.',
      };
    }
    return { exists: true, corrupted: false, envelope: parsed };
  } catch {
    return {
      exists: true,
      corrupted: true,
      envelope: null,
      errorMessage: 'Stored vault JSON is corrupted and could not be parsed.',
    };
  }
}

export function saveEncryptedVault(
  envelope: EncryptedVaultEnvelope,
  storage: Storage | undefined = globalThis.localStorage,
): void {
  safeWriteStorage(STORAGE_KEYS.ENCRYPTED_VAULT, JSON.stringify(envelope), storage);
}

export function clearEncryptedVault(
  storage: Storage | undefined = globalThis.localStorage,
): boolean {
  return safeRemoveStorage(STORAGE_KEYS.ENCRYPTED_VAULT, storage);
}

export function serializeEncryptedBackup(envelope: EncryptedVaultEnvelope): string {
  return JSON.stringify(
    {
      application: 'Secure Password Generator and Vault',
      exportedAt: new Date().toISOString(),
      ...envelope,
    },
    null,
    2,
  );
}

export function parseEncryptedBackup(rawJson: string): EncryptedVaultEnvelope {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    throw new AppError('INVALID_BACKUP', 'Selected backup file is not valid JSON.', err);
  }

  if (!isValidEncryptedEnvelope(parsed)) {
    throw new AppError(
      'INVALID_BACKUP',
      'Selected file is not a valid encrypted CipherVault backup.',
    );
  }

  return {
    format: parsed.format,
    version: parsed.version,
    kdf: parsed.kdf,
    iterations: parsed.iterations,
    saltBase64: parsed.saltBase64,
    ivBase64: parsed.ivBase64,
    ciphertextBase64: parsed.ciphertextBase64,
    updatedAt: parsed.updatedAt || new Date().toISOString(),
  };
}
