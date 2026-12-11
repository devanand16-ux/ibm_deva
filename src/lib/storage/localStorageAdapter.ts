import { AppError, toAppError } from '@/lib/utils';

export function isLocalStorageAvailable(): boolean {
  try {
    if (typeof globalThis.localStorage === 'undefined') {
      return false;
    }
    const probeKey = '__ciphervault_probe__';
    globalThis.localStorage.setItem(probeKey, '1');
    globalThis.localStorage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

export function safeReadStorage(
  key: string,
  storage: Storage | undefined = globalThis.localStorage,
): string | null {
  if (!storage) {
    return null;
  }
  try {
    return storage.getItem(key);
  } catch (err) {
    throw new AppError('STORAGE_UNAVAILABLE', 'Unable to read from browser LocalStorage.', err);
  }
}

export function safeWriteStorage(
  key: string,
  value: string,
  storage: Storage | undefined = globalThis.localStorage,
): void {
  if (!storage) {
    throw new AppError('STORAGE_UNAVAILABLE', 'LocalStorage is unavailable in this environment.');
  }
  try {
    storage.setItem(key, value);
  } catch (err) {
    throw toAppError(err, 'Unable to save encrypted vault to LocalStorage.');
  }
}

export function safeRemoveStorage(
  key: string,
  storage: Storage | undefined = globalThis.localStorage,
): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
