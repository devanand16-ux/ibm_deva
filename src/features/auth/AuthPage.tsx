import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Shield,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Button, Card, ConfirmModal, StrengthMeter } from '@/components/ui';
import { MIN_MASTER_PASSWORD_LENGTH } from '@/constants';
import { getUserErrorMessage } from '@/lib/utils';

interface AuthPageProps {
  mode: 'setup' | 'unlock';
  vaultCorrupted: boolean;
  corruptedMessage: string | null;
  isBusy: boolean;
  onBackToLanding: () => void;
  onSwitchMode: (mode: 'setup' | 'unlock') => void;
  onSetupVault: (masterPassword: string, includeDemoEntries: boolean) => Promise<void>;
  onUnlockVault: (masterPassword: string) => Promise<void>;
  onResetVault: () => void;
}

export function AuthPage({
  mode,
  vaultCorrupted,
  corruptedMessage,
  isBusy,
  onBackToLanding,
  onSwitchMode,
  onSetupVault,
  onUnlockVault,
  onResetVault,
}: AuthPageProps) {
  const [masterPassword, setMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showMaster, setShowMaster] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [includeDemo, setIncludeDemo] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (mode === 'setup') {
      if (masterPassword.length < MIN_MASTER_PASSWORD_LENGTH) {
        setErrorMessage(
          `Master password must be at least ${MIN_MASTER_PASSWORD_LENGTH} characters long.`,
        );
        return;
      }
      if (masterPassword !== confirmPassword) {
        setErrorMessage('Master password and confirmation do not match.');
        return;
      }

      try {
        await onSetupVault(masterPassword, includeDemo);
        setMasterPassword('');
        setConfirmPassword('');
      } catch (err) {
        setErrorMessage(getUserErrorMessage(err, 'Failed to create encrypted vault.'));
      }
      return;
    }

    if (!masterPassword) {
      setErrorMessage('Enter your master password to unlock the vault.');
      return;
    }

    try {
      await onUnlockVault(masterPassword);
      setMasterPassword('');
    } catch (err) {
      setErrorMessage(getUserErrorMessage(err, 'Incorrect master password.'));
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--cv-bg)] px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cv-text-secondary)] hover:text-[var(--cv-text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Welcome
        </button>

        <Card glass className="cv-animate-in space-y-6 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7048E8] via-[#367BFA] to-[#13C6B1] text-white shadow-lg shadow-[#7048E8]/35">
              {mode === 'setup' ? (
                <Shield className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Lock className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <h1 className="mt-4 text-xl font-bold tracking-tight">
              {mode === 'setup' ? 'Create Master Password' : 'Unlock Your Encrypted Vault'}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-[var(--cv-text-secondary)]">
              {mode === 'setup'
                ? 'Your master password derives your AES-256-GCM encryption key. It is never stored.'
                : 'Enter your master password to derive the decryption key locally in memory.'}
            </p>
          </div>

          {vaultCorrupted && corruptedMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-700 dark:text-amber-300"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">Corrupted Vault Detected</p>
                <p className="mt-0.5">{corruptedMessage}</p>
              </div>
            </div>
          ) : null}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label
                htmlFor="master-password-input"
                className="mb-1.5 block text-xs font-semibold text-[var(--cv-text-primary)]"
              >
                Master Password
              </label>
              <div className="relative">
                <input
                  id="master-password-input"
                  type={showMaster ? 'text' : 'password'}
                  value={masterPassword}
                  disabled={isBusy}
                  onChange={(e) => {
                    setMasterPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={
                    mode === 'setup'
                      ? 'Minimum 8 characters (12+ recommended)'
                      : 'Enter your master password'
                  }
                  autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                  className="cv-input w-full py-2.5 pr-10 pl-3.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowMaster((prev) => !prev)}
                  aria-label={showMaster ? 'Hide master password' : 'Show master password'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-[var(--cv-text-muted)] hover:text-[var(--cv-text-primary)]"
                >
                  {showMaster ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {mode === 'setup' ? (
              <>
                <StrengthMeter password={masterPassword} showFeedback />

                <div>
                  <label
                    htmlFor="confirm-master-password-input"
                    className="mb-1.5 block text-xs font-semibold text-[var(--cv-text-primary)]"
                  >
                    Confirm Master Password
                  </label>
                  <div className="relative">
                    <input
                      id="confirm-master-password-input"
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      disabled={isBusy}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder="Re-enter master password"
                      autoComplete="new-password"
                      className="cv-input w-full py-2.5 pr-10 pl-3.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={
                        showConfirm ? 'Hide confirmation password' : 'Show confirmation password'
                      }
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-[var(--cv-text-muted)] hover:text-[var(--cv-text-primary)]"
                    >
                      {showConfirm ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] p-3 text-xs">
                  <input
                    type="checkbox"
                    checked={includeDemo}
                    onChange={(e) => setIncludeDemo(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#7048E8]"
                  />
                  <span className="text-[var(--cv-text-secondary)]">
                    <strong className="text-[var(--cv-text-primary)]">
                      Include 5 labeled example credentials
                    </strong>{' '}
                    (uses safe demo domains and fresh CSPRNG passwords)
                  </span>
                </label>
              </>
            ) : null}

            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <Button type="submit" disabled={isBusy} className="w-full py-3">
              {isBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              )}
              {isBusy
                ? mode === 'setup'
                  ? 'Deriving Key & Encrypting...'
                  : 'Deriving Key & Decrypting...'
                : mode === 'setup'
                  ? 'Create Encrypted Vault'
                  : 'Unlock Vault'}
            </Button>
          </form>

          {mode === 'unlock' ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cv-border)] pt-4 text-xs">
              <button
                type="button"
                onClick={() => onSwitchMode('setup')}
                className="font-semibold text-[#367BFA] hover:underline"
              >
                Create new vault
              </button>
              <button
                type="button"
                onClick={() => setResetModalOpen(true)}
                className="inline-flex items-center gap-1 font-semibold text-rose-500 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Reset local vault
              </button>
            </div>
          ) : null}
        </Card>
      </div>

      <ConfirmModal
        open={resetModalOpen}
        title="Reset Encrypted Local Vault?"
        description="This permanently erases the encrypted vault from LocalStorage. Because there is no password recovery backdoor, any stored credentials cannot be recovered without an exported backup."
        confirmLabel="Erase Vault"
        destructive
        onCancel={() => setResetModalOpen(false)}
        onConfirm={() => {
          onResetVault();
          setResetModalOpen(false);
          onSwitchMode('setup');
        }}
      />
    </div>
  );
}
