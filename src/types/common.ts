export type AppPage = 'dashboard' | 'generator' | 'vault' | 'security' | 'settings';

export type AuthStage = 'landing' | 'setup' | 'unlock' | 'authenticated';

export type ThemeMode = 'dark' | 'light';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

export type AppErrorCode =
  | 'CRYPTO_UNAVAILABLE'
  | 'INVALID_INPUT'
  | 'INVALID_MASTER_PASSWORD'
  | 'DECRYPTION_FAILED'
  | 'CORRUPTED_VAULT'
  | 'INVALID_BACKUP'
  | 'STORAGE_QUOTA_EXCEEDED'
  | 'STORAGE_UNAVAILABLE'
  | 'UNEXPECTED_ERROR';
