export type CredentialCategory = 'Work' | 'Personal' | 'Finance' | 'Social' | 'Developer' | 'Other';

export interface VaultEntry {
  id: string;
  title: string;
  url: string;
  username: string;
  password: string;
  notes: string;
  category: CredentialCategory;
  isDemoExample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type VaultActivityAction =
  'created' | 'updated' | 'deleted' | 'unlocked' | 'master-changed' | 'imported' | 'demo-loaded';

export interface VaultActivityItem {
  id: string;
  action: VaultActivityAction;
  label: string;
  timestamp: string;
}

export type AutoLockMinutes = 1 | 5 | 15 | 30 | 0;

export interface VaultSettings {
  autoLockMinutes: AutoLockMinutes;
}

export interface DecryptedVaultPayload {
  version: 1;
  verifier: 'CIPHERVAULT_OK_V1';
  entries: VaultEntry[];
  activity: VaultActivityItem[];
  settings: VaultSettings;
}

export interface EncryptedVaultEnvelope {
  format: 'ciphervault-encrypted-v1';
  version: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  updatedAt: string;
}

export interface DuplicateGroup {
  password: string;
  entries: VaultEntry[];
}

export interface VaultSecuritySummary {
  totalCount: number;
  strongCount: number;
  moderateCount: number;
  weakCount: number;
  reusedEntriesCount: number;
  duplicateGroups: DuplicateGroup[];
  healthScore: number;
  recommendations: SecurityRecommendation[];
}

export interface SecurityRecommendation {
  id: string;
  severity: 'high' | 'medium' | 'info';
  title: string;
  description: string;
  targetEntryId?: string;
  actionLabel?: string;
}
