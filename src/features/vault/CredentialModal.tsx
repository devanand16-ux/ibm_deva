import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, RefreshCw, X } from 'lucide-react';
import { Button, StrengthMeter } from '@/components/ui';
import { CREDENTIAL_CATEGORIES, DEFAULT_GENERATOR_OPTIONS } from '@/constants';
import type { VaultEntryInput } from '@/hooks';
import { generateSecurePassword } from '@/lib/crypto';
import type { CredentialCategory, VaultEntry } from '@/types';

interface CredentialModalProps {
  open: boolean;
  editingEntry: VaultEntry | null;
  initialPassword?: string;
  onClose: () => void;
  onSubmit: (input: VaultEntryInput) => Promise<void>;
}

export function CredentialModal({
  open,
  editingEntry,
  initialPassword = '',
  onClose,
  onSubmit,
}: CredentialModalProps) {
  const [title, setTitle] = useState(editingEntry?.title ?? '');
  const [url, setUrl] = useState(editingEntry?.url ?? '');
  const [username, setUsername] = useState(editingEntry?.username ?? '');
  const [password, setPassword] = useState(editingEntry?.password ?? initialPassword);
  const [category, setCategory] = useState<CredentialCategory>(editingEntry?.category ?? 'Work');
  const [notes, setNotes] = useState(editingEntry?.notes ?? '');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('Website or application name is required.');
      return;
    }
    if (!username.trim()) {
      setErrorMessage('Username or email is required.');
      return;
    }
    if (!password) {
      setErrorMessage('Password is required.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: title.trim(),
        url: url.trim(),
        username: username.trim(),
        password,
        notes: notes.trim(),
        category,
      });
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to save credential.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10172A]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="credential-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="cv-glass-card cv-animate-in max-h-[92vh] w-full max-w-lg overflow-y-auto p-6">
        <div className="flex items-center justify-between border-b border-[var(--cv-border)] pb-3">
          <h2 id="credential-modal-title" className="text-base font-bold">
            {editingEntry ? 'Edit Credential' : 'Add New Credential'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close credential dialog"
            className="rounded-lg p-1.5 text-[var(--cv-text-muted)] hover:bg-[var(--cv-surface-alt)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cred-title" className="mb-1 block text-xs font-semibold">
                Website / App Name *
              </label>
              <input
                id="cred-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., GitHub, Stripe"
                className="cv-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="cred-category" className="mb-1 block text-xs font-semibold">
                Category
              </label>
              <select
                id="cred-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CredentialCategory)}
                className="cv-input w-full px-3 py-2 text-sm"
              >
                {CREDENTIAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cred-url" className="mb-1 block text-xs font-semibold">
              Website URL
            </label>
            <input
              id="cred-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="cv-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cred-username" className="mb-1 block text-xs font-semibold">
              Username / Email *
            </label>
            <input
              id="cred-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="alex@example.com"
              className="cv-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="cred-password" className="text-xs font-semibold">
                Password *
              </label>
              <button
                type="button"
                onClick={() =>
                  setPassword(generateSecurePassword({ ...DEFAULT_GENERATOR_OPTIONS, length: 18 }))
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#13C6B1] hover:underline"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Generate Strong Password
              </button>
            </div>
            <div className="relative">
              <input
                id="cred-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter or generate a strong password"
                className="cv-input w-full py-2 pr-10 pl-3 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide credential password' : 'Show credential password'}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[var(--cv-text-muted)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="mt-2">
              <StrengthMeter password={password} compact />
            </div>
          </div>

          <div>
            <label htmlFor="cred-notes" className="mb-1 block text-xs font-semibold">
              Optional Notes
            </label>
            <textarea
              id="cred-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Recovery hints, MFA device notes..."
              className="cv-input w-full px-3 py-2 text-sm"
            />
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <div className="flex justify-end gap-2.5 border-t border-[var(--cv-border)] pt-4">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Encrypting...' : editingEntry ? 'Save Changes' : 'Save to Vault'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
