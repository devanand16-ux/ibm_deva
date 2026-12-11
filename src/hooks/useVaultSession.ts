import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KDF_ITERATIONS, MAX_ACTIVITY_ITEMS, VAULT_VERIFIER_TOKEN } from '@/constants';
import { createEncryptedVault, decryptVaultEnvelope, encryptVaultPayload } from '@/lib/crypto';
import { analyzeVaultSecurity, buildDemoVaultEntries } from '@/lib/security';
import {
  clearEncryptedVault,
  loadEncryptedVault,
  parseEncryptedBackup,
  saveEncryptedVault,
  serializeEncryptedBackup,
} from '@/lib/storage';
import { AppError, sanitizeText } from '@/lib/utils';
import type {
  AuthStage,
  CredentialCategory,
  DecryptedVaultPayload,
  EncryptedVaultEnvelope,
  VaultActivityAction,
  VaultActivityItem,
  VaultEntry,
  VaultSettings,
} from '@/types';

export interface VaultEntryInput {
  title: string;
  url: string;
  username: string;
  password: string;
  notes: string;
  category: CredentialCategory;
}

function createId(): string {
  return typeof globalThis.crypto?.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createActivity(action: VaultActivityAction, label: string): VaultActivityItem {
  return {
    id: createId(),
    action,
    label,
    timestamp: new Date().toISOString(),
  };
}

export function useVaultSession() {
  const initialLookup = useMemo(() => loadEncryptedVault(), []);

  const [vaultExists, setVaultExists] = useState<boolean>(initialLookup.exists);
  const [vaultCorrupted, setVaultCorrupted] = useState<boolean>(initialLookup.corrupted);
  const [corruptedMessage, setCorruptedMessage] = useState<string | null>(
    initialLookup.errorMessage ?? null,
  );
  const [authStage, setAuthStage] = useState<AuthStage>('landing');
  const [payload, setPayload] = useState<DecryptedVaultPayload | null>(null);
  const [lastEncryptedEnvelope, setLastEncryptedEnvelope] = useState<EncryptedVaultEnvelope | null>(
    initialLookup.envelope,
  );
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const keyRef = useRef<CryptoKey | null>(null);
  const saltRef = useRef<string | null>(initialLookup.envelope?.saltBase64 ?? null);
  const iterationsRef = useRef<number>(initialLookup.envelope?.iterations ?? KDF_ITERATIONS);

  const lockVault = useCallback(() => {
    keyRef.current = null;
    setPayload(null);
    const lookup = loadEncryptedVault();
    setVaultExists(lookup.exists);
    setAuthStage(lookup.exists && !lookup.corrupted ? 'unlock' : 'landing');
  }, []);

  const persistPayload = useCallback(async (nextPayload: DecryptedVaultPayload) => {
    const key = keyRef.current;
    const salt = saltRef.current;
    if (!key || !salt) {
      throw new AppError('DECRYPTION_FAILED', 'Vault session is locked. Unlock before saving.');
    }

    const envelope = await encryptVaultPayload(nextPayload, key, salt, iterationsRef.current);
    saveEncryptedVault(envelope);
    setLastEncryptedEnvelope(envelope);
    setPayload(nextPayload);
    setVaultExists(true);
    setVaultCorrupted(false);
    setCorruptedMessage(null);
  }, []);

  const setupVault = useCallback(async (masterPassword: string, includeDemoEntries: boolean) => {
    setIsBusy(true);
    try {
      const entries = includeDemoEntries ? buildDemoVaultEntries() : [];
      const activity: VaultActivityItem[] = [
        createActivity('unlocked', 'Created encrypted AES-256-GCM vault'),
      ];
      if (includeDemoEntries) {
        activity.unshift(createActivity('demo-loaded', 'Loaded 5 labeled example credentials'));
      }

      const initialPayload: DecryptedVaultPayload = {
        version: 1,
        verifier: VAULT_VERIFIER_TOKEN,
        entries,
        activity,
        settings: { autoLockMinutes: 15 },
      };

      const { key, envelope } = await createEncryptedVault(
        masterPassword,
        initialPayload,
        KDF_ITERATIONS,
      );
      saveEncryptedVault(envelope);

      keyRef.current = key;
      saltRef.current = envelope.saltBase64;
      iterationsRef.current = envelope.iterations;
      setLastEncryptedEnvelope(envelope);
      setPayload(initialPayload);
      setVaultExists(true);
      setVaultCorrupted(false);
      setCorruptedMessage(null);
      setAuthStage('authenticated');
    } finally {
      setIsBusy(false);
    }
  }, []);

  const unlockVault = useCallback(async (masterPassword: string) => {
    setIsBusy(true);
    try {
      const lookup = loadEncryptedVault();
      if (!lookup.exists || !lookup.envelope) {
        throw new AppError(
          'CORRUPTED_VAULT',
          lookup.errorMessage ?? 'No encrypted vault found. Create a new vault first.',
        );
      }

      const { key, payload: decrypted } = await decryptVaultEnvelope(
        lookup.envelope,
        masterPassword,
      );

      keyRef.current = key;
      saltRef.current = lookup.envelope.saltBase64;
      iterationsRef.current = lookup.envelope.iterations;

      const updatedPayload: DecryptedVaultPayload = {
        ...decrypted,
        activity: [
          createActivity('unlocked', 'Vault decrypted and unlocked'),
          ...decrypted.activity,
        ].slice(0, MAX_ACTIVITY_ITEMS),
      };

      const updatedEnvelope = await encryptVaultPayload(
        updatedPayload,
        key,
        lookup.envelope.saltBase64,
        lookup.envelope.iterations,
      );
      saveEncryptedVault(updatedEnvelope);
      setLastEncryptedEnvelope(updatedEnvelope);
      setPayload(updatedPayload);
      setVaultExists(true);
      setVaultCorrupted(false);
      setCorruptedMessage(null);
      setAuthStage('authenticated');
    } finally {
      setIsBusy(false);
    }
  }, []);

  const addEntry = useCallback(
    async (input: VaultEntryInput) => {
      if (!payload) {
        return;
      }
      const now = new Date().toISOString();
      const title = sanitizeText(input.title, 120);
      const entry: VaultEntry = {
        id: createId(),
        title,
        url: sanitizeText(input.url, 260),
        username: sanitizeText(input.username, 180),
        password: input.password,
        notes: sanitizeText(input.notes, 600),
        category: input.category,
        createdAt: now,
        updatedAt: now,
      };

      const nextPayload: DecryptedVaultPayload = {
        ...payload,
        entries: [entry, ...payload.entries],
        activity: [
          createActivity('created', `Added credential for ${title}`),
          ...payload.activity,
        ].slice(0, MAX_ACTIVITY_ITEMS),
      };

      await persistPayload(nextPayload);
    },
    [payload, persistPayload],
  );

  const updateEntry = useCallback(
    async (id: string, input: VaultEntryInput) => {
      if (!payload) {
        return;
      }
      const now = new Date().toISOString();
      const title = sanitizeText(input.title, 120);
      const nextEntries = payload.entries.map((item) =>
        item.id === id
          ? {
              ...item,
              title,
              url: sanitizeText(input.url, 260),
              username: sanitizeText(input.username, 180),
              password: input.password,
              notes: sanitizeText(input.notes, 600),
              category: input.category,
              isDemoExample: false,
              updatedAt: now,
            }
          : item,
      );

      const nextPayload: DecryptedVaultPayload = {
        ...payload,
        entries: nextEntries,
        activity: [
          createActivity('updated', `Updated credential for ${title}`),
          ...payload.activity,
        ].slice(0, MAX_ACTIVITY_ITEMS),
      };

      await persistPayload(nextPayload);
    },
    [payload, persistPayload],
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      if (!payload) {
        return;
      }
      const target = payload.entries.find((e) => e.id === id);
      const nextPayload: DecryptedVaultPayload = {
        ...payload,
        entries: payload.entries.filter((e) => e.id !== id),
        activity: [
          createActivity('deleted', `Removed credential ${target?.title ?? 'entry'}`),
          ...payload.activity,
        ].slice(0, MAX_ACTIVITY_ITEMS),
      };

      await persistPayload(nextPayload);
    },
    [payload, persistPayload],
  );

  const loadDemoEntries = useCallback(async () => {
    if (!payload) {
      return;
    }
    const demos = buildDemoVaultEntries();
    const nextPayload: DecryptedVaultPayload = {
      ...payload,
      entries: [...demos, ...payload.entries],
      activity: [
        createActivity('demo-loaded', `Added ${demos.length} labeled example credentials`),
        ...payload.activity,
      ].slice(0, MAX_ACTIVITY_ITEMS),
    };
    await persistPayload(nextPayload);
  }, [payload, persistPayload]);

  const updateSettings = useCallback(
    async (nextSettings: VaultSettings) => {
      if (!payload) {
        return;
      }
      await persistPayload({
        ...payload,
        settings: nextSettings,
      });
    },
    [payload, persistPayload],
  );

  const changeMasterPassword = useCallback(
    async (currentMasterPassword: string, newMasterPassword: string) => {
      if (!payload) {
        throw new AppError('DECRYPTION_FAILED', 'Vault must be unlocked.');
      }
      const lookup = loadEncryptedVault();
      if (!lookup.envelope) {
        throw new AppError('CORRUPTED_VAULT', 'No stored vault found.');
      }

      setIsBusy(true);
      try {
        // Verify current master password via authenticated decryption
        await decryptVaultEnvelope(lookup.envelope, currentMasterPassword);

        const nextPayload: DecryptedVaultPayload = {
          ...payload,
          activity: [
            createActivity('master-changed', 'Rotated master password and re-encrypted vault'),
            ...payload.activity,
          ].slice(0, MAX_ACTIVITY_ITEMS),
        };

        const { key, envelope } = await createEncryptedVault(
          newMasterPassword,
          nextPayload,
          KDF_ITERATIONS,
        );
        saveEncryptedVault(envelope);

        keyRef.current = key;
        saltRef.current = envelope.saltBase64;
        iterationsRef.current = envelope.iterations;
        setLastEncryptedEnvelope(envelope);
        setPayload(nextPayload);
      } finally {
        setIsBusy(false);
      }
    },
    [payload],
  );

  const exportBackupJson = useCallback((): string => {
    const envelope = lastEncryptedEnvelope ?? loadEncryptedVault().envelope;
    if (!envelope) {
      throw new AppError('CORRUPTED_VAULT', 'No encrypted vault available to export.');
    }
    return serializeEncryptedBackup(envelope);
  }, [lastEncryptedEnvelope]);

  const importBackupJson = useCallback(async (rawJson: string, backupMasterPassword: string) => {
    setIsBusy(true);
    try {
      const envelope = parseEncryptedBackup(rawJson);
      const { key, payload: decrypted } = await decryptVaultEnvelope(
        envelope,
        backupMasterPassword,
      );

      const nextPayload: DecryptedVaultPayload = {
        ...decrypted,
        activity: [
          createActivity(
            'imported',
            `Restored encrypted backup (${decrypted.entries.length} items)`,
          ),
          ...decrypted.activity,
        ].slice(0, MAX_ACTIVITY_ITEMS),
      };

      const refreshed = await encryptVaultPayload(
        nextPayload,
        key,
        envelope.saltBase64,
        envelope.iterations,
      );
      saveEncryptedVault(refreshed);

      keyRef.current = key;
      saltRef.current = refreshed.saltBase64;
      iterationsRef.current = refreshed.iterations;
      setLastEncryptedEnvelope(refreshed);
      setPayload(nextPayload);
      setVaultExists(true);
      setVaultCorrupted(false);
      setCorruptedMessage(null);
      setAuthStage('authenticated');
    } finally {
      setIsBusy(false);
    }
  }, []);

  const clearVaultCompletely = useCallback(() => {
    clearEncryptedVault();
    keyRef.current = null;
    saltRef.current = null;
    setLastEncryptedEnvelope(null);
    setPayload(null);
    setVaultExists(false);
    setVaultCorrupted(false);
    setCorruptedMessage(null);
    setAuthStage('landing');
  }, []);

  // Automatic inactivity lock timer when authenticated
  const autoLockMinutes = payload?.settings.autoLockMinutes ?? 0;
  useEffect(() => {
    if (authStage !== 'authenticated' || autoLockMinutes <= 0) {
      return;
    }

    let timerId: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        lockVault();
      }, autoLockMinutes * 60_000);
    };

    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'] as const;
    events.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timerId);
      events.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [authStage, autoLockMinutes, lockVault]);

  const securitySummary = useMemo(() => {
    if (!payload) {
      return null;
    }
    return analyzeVaultSecurity(payload.entries, payload.settings);
  }, [payload]);

  return {
    authStage,
    setAuthStage,
    vaultExists,
    vaultCorrupted,
    corruptedMessage,
    payload,
    securitySummary,
    lastEncryptedEnvelope,
    isBusy,
    setupVault,
    unlockVault,
    lockVault,
    addEntry,
    updateEntry,
    deleteEntry,
    loadDemoEntries,
    updateSettings,
    changeMasterPassword,
    exportBackupJson,
    importBackupJson,
    clearVaultCompletely,
  };
}
