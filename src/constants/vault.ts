import type {
  AppPage,
  AutoLockMinutes,
  CredentialCategory,
  PasswordGeneratorOptions,
} from '@/types';

export const CREDENTIAL_CATEGORIES: readonly CredentialCategory[] = [
  'Work',
  'Personal',
  'Finance',
  'Social',
  'Developer',
  'Other',
] as const;

export const DEFAULT_GENERATOR_OPTIONS: PasswordGeneratorOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeSimilar: false,
};

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 64;
export const MIN_MASTER_PASSWORD_LENGTH = 8;

export const KDF_ITERATIONS = Number(import.meta.env.VITE_KDF_ITERATIONS) || 310000;
export const VAULT_VERIFIER_TOKEN = 'CIPHERVAULT_OK_V1' as const;
export const MAX_ACTIVITY_ITEMS = 60;

export const STORAGE_KEYS = {
  ENCRYPTED_VAULT: 'ciphervault.encrypted.v1',
  THEME: 'ciphervault.theme.v1',
} as const;

export const AUTOLOCK_OPTIONS: readonly { value: AutoLockMinutes; label: string }[] = [
  { value: 1, label: '1 minute' },
  { value: 5, label: '5 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 0, label: 'Never (Manual Lock Only)' },
] as const;

export interface PageDefinition {
  id: AppPage;
  label: string;
  subtitle: string;
}

export const APP_PAGES: readonly PageDefinition[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    subtitle: 'Vault metrics, password health & quick generator',
  },
  {
    id: 'generator',
    label: 'Password Generator',
    subtitle: 'CSPRNG customizable credential synthesis',
  },
  {
    id: 'vault',
    label: 'Password Vault',
    subtitle: 'AES-256-GCM encrypted credential storage',
  },
  {
    id: 'security',
    label: 'Security Center',
    subtitle: 'Strength audit, duplicate detection & hardening',
  },
  {
    id: 'settings',
    label: 'Settings',
    subtitle: 'Master key rotation, auto-lock & encrypted backups',
  },
] as const;
