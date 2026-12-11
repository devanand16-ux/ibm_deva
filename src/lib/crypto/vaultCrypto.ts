import { KDF_ITERATIONS, VAULT_VERIFIER_TOKEN } from '@/constants';
import { AppError } from '@/lib/utils';
import type { DecryptedVaultPayload, EncryptedVaultEnvelope } from '@/types';

function assertWebCryptoReady(): SubtleCrypto {
  if (
    typeof globalThis.crypto === 'undefined' ||
    typeof globalThis.crypto.subtle === 'undefined' ||
    typeof globalThis.crypto.getRandomValues !== 'function'
  ) {
    throw new AppError(
      'CRYPTO_UNAVAILABLE',
      'Browser Web Crypto API is unavailable. Serve over HTTPS or localhost.',
    );
  }
  return globalThis.crypto.subtle;
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function generateRandomSalt(byteLength = 16): Uint8Array {
  assertWebCryptoReady();
  const salt = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(salt);
  return salt;
}

export async function deriveVaultKey(
  masterPassword: string,
  salt: Uint8Array,
  iterations = KDF_ITERATIONS,
): Promise<CryptoKey> {
  const subtle = assertWebCryptoReady();
  if (!masterPassword) {
    throw new AppError('INVALID_MASTER_PASSWORD', 'Master password cannot be empty.');
  }

  const keyMaterial = await subtle.importKey(
    'raw',
    toArrayBuffer(new TextEncoder().encode(masterPassword)),
    'PBKDF2',
    false,
    ['deriveKey'],
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptVaultPayload(
  payload: DecryptedVaultPayload,
  key: CryptoKey,
  saltBase64: string,
  iterations = KDF_ITERATIONS,
): Promise<EncryptedVaultEnvelope> {
  const subtle = assertWebCryptoReady();
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);

  const plaintextBytes = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
    },
    key,
    toArrayBuffer(plaintextBytes),
  );

  return {
    format: 'ciphervault-encrypted-v1',
    version: 1,
    kdf: 'PBKDF2-SHA256',
    iterations,
    saltBase64,
    ivBase64: bytesToBase64(iv),
    ciphertextBase64: bytesToBase64(new Uint8Array(encryptedBuffer)),
    updatedAt: new Date().toISOString(),
  };
}

export async function createEncryptedVault(
  masterPassword: string,
  initialPayload: DecryptedVaultPayload,
  iterations = KDF_ITERATIONS,
): Promise<{ key: CryptoKey; envelope: EncryptedVaultEnvelope }> {
  const salt = generateRandomSalt(16);
  const saltBase64 = bytesToBase64(salt);
  const key = await deriveVaultKey(masterPassword, salt, iterations);
  const envelope = await encryptVaultPayload(initialPayload, key, saltBase64, iterations);
  return { key, envelope };
}

export function isValidEncryptedEnvelope(raw: unknown): raw is EncryptedVaultEnvelope {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  return (
    obj.format === 'ciphervault-encrypted-v1' &&
    obj.version === 1 &&
    obj.kdf === 'PBKDF2-SHA256' &&
    typeof obj.iterations === 'number' &&
    Number.isInteger(obj.iterations) &&
    obj.iterations >= 10000 &&
    typeof obj.saltBase64 === 'string' &&
    obj.saltBase64.length > 0 &&
    typeof obj.ivBase64 === 'string' &&
    obj.ivBase64.length > 0 &&
    typeof obj.ciphertextBase64 === 'string' &&
    obj.ciphertextBase64.length > 0
  );
}

export async function decryptVaultEnvelope(
  envelope: EncryptedVaultEnvelope,
  masterPassword: string,
): Promise<{ key: CryptoKey; payload: DecryptedVaultPayload }> {
  const subtle = assertWebCryptoReady();

  if (!isValidEncryptedEnvelope(envelope)) {
    throw new AppError('CORRUPTED_VAULT', 'Encrypted vault structure is invalid or corrupted.');
  }

  let salt: Uint8Array;
  let iv: Uint8Array;
  let ciphertext: Uint8Array;

  try {
    salt = base64ToBytes(envelope.saltBase64);
    iv = base64ToBytes(envelope.ivBase64);
    ciphertext = base64ToBytes(envelope.ciphertextBase64);
  } catch (err) {
    throw new AppError('CORRUPTED_VAULT', 'Stored vault encoding is corrupted.', err);
  }

  const key = await deriveVaultKey(masterPassword, salt, envelope.iterations);

  let plaintextBuffer: ArrayBuffer;
  try {
    plaintextBuffer = await subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
      },
      key,
      toArrayBuffer(ciphertext),
    );
  } catch (err) {
    throw new AppError(
      'INVALID_MASTER_PASSWORD',
      'Incorrect master password. Unable to decrypt vault.',
      err,
    );
  }

  try {
    const parsed = JSON.parse(new TextDecoder().decode(plaintextBuffer)) as DecryptedVaultPayload;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.verifier !== VAULT_VERIFIER_TOKEN ||
      !Array.isArray(parsed.entries)
    ) {
      throw new AppError(
        'CORRUPTED_VAULT',
        'Decrypted vault payload failed integrity verification.',
      );
    }

    return {
      key,
      payload: {
        version: 1,
        verifier: VAULT_VERIFIER_TOKEN,
        entries: parsed.entries,
        activity: Array.isArray(parsed.activity) ? parsed.activity : [],
        settings:
          parsed.settings && typeof parsed.settings.autoLockMinutes === 'number'
            ? parsed.settings
            : { autoLockMinutes: 15 },
      },
    };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError('CORRUPTED_VAULT', 'Decrypted vault data is malformed.', err);
  }
}
