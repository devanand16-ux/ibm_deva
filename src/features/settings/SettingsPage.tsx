import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { Button, Card, ConfirmModal, StrengthMeter } from '@/components/ui';
import { AUTOLOCK_OPTIONS, MIN_MASTER_PASSWORD_LENGTH } from '@/constants';
import { getUserErrorMessage, triggerFileDownload } from '@/lib/utils';
import type { AutoLockMinutes, ThemeMode, ToastVariant, VaultSettings } from '@/types';

interface SettingsPageProps {
  settings: VaultSettings;
  theme: ThemeMode;
  isBusy: boolean;
  onSetTheme: (theme: ThemeMode) => void;
  onUpdateSettings: (settings: VaultSettings) => Promise<void>;
  onChangeMasterPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  onExportBackup: () => string;
  onImportBackup: (rawJson: string, backupPassword: string) => Promise<void>;
  onClearVault: () => void;
  onLockVault: () => void;
  onNotify: (variant: ToastVariant, title: string, description?: string) => void;
}

export function SettingsPage({
  settings,
  theme,
  isBusy,
  onSetTheme,
  onUpdateSettings,
  onChangeMasterPassword,
  onExportBackup,
  onImportBackup,
  onClearVault,
  onLockVault,
  onNotify,
}: SettingsPageProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  const [backupJson, setBackupJson] = useState('');
  const [backupFilename, setBackupFilename] = useState('');
  const [backupPassword, setBackupPassword] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [clearModalOpen, setClearModalOpen] = useState(false);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwError(null);

    if (!currentPassword) {
      setPwError('Enter your current master password.');
      return;
    }
    if (newPassword.length < MIN_MASTER_PASSWORD_LENGTH) {
      setPwError(`New master password must be at least ${MIN_MASTER_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    try {
      await onChangeMasterPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onNotify(
        'success',
        'Master password updated',
        'Vault re-encrypted with a fresh salt and IV.',
      );
    } catch (err) {
      setPwError(getUserErrorMessage(err, 'Failed to change master password.'));
    }
  };

  const handleExport = () => {
    try {
      const json = onExportBackup();
      const filename = `ciphervault-backup-${new Date().toISOString().slice(0, 10)}.json`;
      triggerFileDownload(json, filename, 'application/json;charset=utf-8');
      onNotify('success', 'Encrypted backup exported', filename);
    } catch (err) {
      onNotify('error', 'Export failed', getUserErrorMessage(err));
    }
  };

  const handleImportSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setImportError(null);

    if (!backupJson) {
      setImportError('Select an encrypted CipherVault JSON backup file first.');
      return;
    }
    if (!backupPassword) {
      setImportError('Enter the master password that protects this backup.');
      return;
    }

    try {
      await onImportBackup(backupJson, backupPassword);
      setBackupJson('');
      setBackupFilename('');
      setBackupPassword('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onNotify('success', 'Encrypted backup restored', 'Vault unlocked with restored credentials.');
    } catch (err) {
      setImportError(getUserErrorMessage(err, 'Unable to decrypt or import backup.'));
    }
  };

  return (
    <div className="space-y-6">
      {/* Preferences + Auto-Lock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card glass className="space-y-4">
          <h2 className="text-sm font-bold">Automatic Vault Locking &amp; Session</h2>
          <div>
            <label htmlFor="autolock-select" className="mb-1.5 block text-xs font-semibold">
              Lock vault after inactivity
            </label>
            <select
              id="autolock-select"
              value={settings.autoLockMinutes}
              onChange={(e) => {
                const autoLockMinutes = Number(e.target.value) as AutoLockMinutes;
                void onUpdateSettings({ ...settings, autoLockMinutes }).then(() => {
                  onNotify('info', 'Auto-lock preference saved');
                });
              }}
              className="cv-input w-full px-3 py-2.5 text-sm"
            >
              {AUTOLOCK_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cv-border)] pt-4">
            <span className="text-xs text-[var(--cv-text-secondary)]">
              Immediately clear decrypted keys from memory.
            </span>
            <Button variant="secondary" onClick={onLockVault}>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Lock &amp; Logout
            </Button>
          </div>
        </Card>

        <Card glass className="space-y-4">
          <h2 className="text-sm font-bold">Theme Preferences</h2>
          <p className="text-xs text-[var(--cv-text-secondary)]">
            Choose between Deep Navy cybersecurity dark mode and Soft Lavender light mode.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSetTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
                theme === 'dark'
                  ? 'border-[#7048E8] bg-[#7048E8]/15 text-[var(--cv-text-primary)]'
                  : 'border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] text-[var(--cv-text-secondary)]'
              }`}
            >
              <Moon className="h-4 w-4 text-[#7048E8] dark:text-[#C4B5FD]" aria-hidden="true" />
              Deep Navy Dark
            </button>

            <button
              type="button"
              onClick={() => onSetTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
                theme === 'light'
                  ? 'border-[#367BFA] bg-[#F0EDFF] text-[#10172A]'
                  : 'border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] text-[var(--cv-text-secondary)]'
              }`}
            >
              <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
              Soft Lavender Light
            </button>
          </div>
        </Card>
      </div>

      {/* Change Master Password */}
      <Card glass className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">Change Master Password</h2>
            <p className="text-xs text-[var(--cv-text-secondary)]">
              Verifies your current password, generates a new salt, and re-encrypts all records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#367BFA] hover:underline"
          >
            {showPasswords ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {showPasswords ? 'Hide fields' : 'Show fields'}
          </button>
        </div>

        <form onSubmit={(e) => void handlePasswordChange(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="current-master-pw" className="mb-1 block text-xs font-semibold">
                Current Master Password
              </label>
              <input
                id="current-master-pw"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                disabled={isBusy}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="cv-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="new-master-pw" className="mb-1 block text-xs font-semibold">
                New Master Password
              </label>
              <input
                id="new-master-pw"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                disabled={isBusy}
                onChange={(e) => setNewPassword(e.target.value)}
                className="cv-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="confirm-new-master-pw" className="mb-1 block text-xs font-semibold">
                Confirm New Password
              </label>
              <input
                id="confirm-new-master-pw"
                type={showPasswords ? 'text' : 'password'}
                value={confirmNewPassword}
                disabled={isBusy}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="cv-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          {newPassword ? <StrengthMeter password={newPassword} compact /> : null}

          {pwError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{pwError}</span>
            </div>
          ) : null}

          <Button type="submit" disabled={isBusy}>
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Update Master Password
          </Button>
        </form>
      </Card>

      {/* Encrypted Backup Export / Import + Danger Zone */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card glass className="space-y-4">
          <h2 className="text-sm font-bold">Encrypted Backup Export &amp; Restore</h2>
          <p className="text-xs text-[var(--cv-text-secondary)]">
            Backups remain encrypted with AES-256-GCM and require their master password to restore.
          </p>

          <Button variant="teal" onClick={handleExport}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export Encrypted Vault Backup
          </Button>

          <form
            onSubmit={(e) => void handleImportSubmit(e)}
            className="space-y-3 border-t border-[var(--cv-border)] pt-4"
          >
            <div>
              <label htmlFor="import-backup-file" className="mb-1 block text-xs font-semibold">
                Import Encrypted Backup (.json)
              </label>
              <input
                ref={fileInputRef}
                id="import-backup-file"
                type="file"
                accept=".json,application/json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setImportError(null);
                  if (!file) {
                    setBackupJson('');
                    setBackupFilename('');
                    return;
                  }
                  setBackupFilename(file.name);
                  void file.text().then((txt) => setBackupJson(txt));
                }}
                className="cv-input w-full px-3 py-2 text-xs"
              />
              {backupFilename ? (
                <p className="mt-1 font-mono text-[11px] text-[#13C6B1]">
                  Loaded: {backupFilename}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="import-backup-password" className="mb-1 block text-xs font-semibold">
                Backup Master Password
              </label>
              <input
                id="import-backup-password"
                type="password"
                value={backupPassword}
                disabled={isBusy}
                onChange={(e) => setBackupPassword(e.target.value)}
                placeholder="Enter backup decryption password"
                className="cv-input w-full px-3 py-2 text-sm"
              />
            </div>

            {importError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{importError}</span>
              </div>
            ) : null}

            <Button type="submit" variant="secondary" disabled={isBusy}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import &amp; Decrypt Backup
            </Button>
          </form>
        </Card>

        <Card glass className="flex flex-col justify-between space-y-4 border-rose-500/30">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-rose-500">Danger Zone — Clear Vault</h2>
            <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
              Permanently deletes the encrypted vault from LocalStorage and signs you out. Export an
              encrypted backup first if you wish to keep your saved credentials.
            </p>
          </div>

          <Button variant="danger" onClick={() => setClearModalOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear Vault &amp; Erase Local Data
          </Button>
        </Card>
      </div>

      <ConfirmModal
        open={clearModalOpen}
        title="Clear Entire Encrypted Vault?"
        description="This permanently erases all encrypted credentials and settings stored in this browser's LocalStorage."
        confirmLabel="Erase Everything"
        destructive
        onCancel={() => setClearModalOpen(false)}
        onConfirm={() => {
          onClearVault();
          setClearModalOpen(false);
          onNotify('info', 'Encrypted vault erased');
        }}
      />
    </div>
  );
}
