import {
  AlertTriangle,
  CheckCircle2,
  CopyCheck,
  Info,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { KDF_ITERATIONS } from '@/constants';
import { evaluatePasswordStrength } from '@/lib/crypto';
import type { VaultEntry, VaultSecuritySummary } from '@/types';

interface SecurityCenterPageProps {
  entries: VaultEntry[];
  security: VaultSecuritySummary;
  onInspectEntryInVault: (entryId: string) => void;
}

export function SecurityCenterPage({
  entries,
  security,
  onInspectEntryInVault,
}: SecurityCenterPageProps) {
  const weakEntries = entries.filter((entry) => {
    const report = evaluatePasswordStrength(entry.password);
    return report.level === 'weak' || report.level === 'fair';
  });

  return (
    <div className="space-y-6">
      {/* Top Security Metrics */}
      <section
        aria-label="Security audit summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card glass>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
            Overall Health Score
          </span>
          <p className="mt-2 font-mono text-3xl font-bold cv-gradient-text">
            {security.healthScore}%
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            Across {security.totalCount} stored entries
          </p>
        </Card>

        <Card glass>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
            Strong Passwords
          </span>
          <p className="mt-2 font-mono text-3xl font-bold text-[#0FA593] dark:text-[#13C6B1]">
            {security.strongCount}
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            Strong or Very Strong rating
          </p>
        </Card>

        <Card glass>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
            Weak Passwords
          </span>
          <p
            className={`mt-2 font-mono text-3xl font-bold ${
              security.weakCount > 0 ? 'text-rose-500' : 'text-[var(--cv-text-primary)]'
            }`}
          >
            {security.weakCount}
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">Need stronger entropy</p>
        </Card>

        <Card glass>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
            Duplicate Warnings
          </span>
          <p
            className={`mt-2 font-mono text-3xl font-bold ${
              security.duplicateGroups.length > 0
                ? 'text-amber-500'
                : 'text-[var(--cv-text-primary)]'
            }`}
          >
            {security.duplicateGroups.length}
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            {security.reusedEntriesCount} accounts sharing passwords
          </p>
        </Card>
      </section>

      {/* Duplicate Password Warnings + Weak Passwords */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card glass className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CopyCheck className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <h2 className="text-sm font-bold">Duplicate Password Detection</h2>
            </div>
            <Badge variant={security.duplicateGroups.length > 0 ? 'warning' : 'teal'}>
              {security.duplicateGroups.length === 0
                ? 'All Unique'
                : `${security.duplicateGroups.length} Groups`}
            </Badge>
          </div>

          {security.duplicateGroups.length === 0 ? (
            <div className="cv-card-subtle flex items-center gap-3 p-4 text-xs text-[var(--cv-text-secondary)]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#13C6B1]" aria-hidden="true" />
              <span>Every stored credential uses a distinct password.</span>
            </div>
          ) : (
            <ul className="space-y-3">
              {security.duplicateGroups.map((group) => (
                <li key={group.entries[0]!.id} className="cv-card-subtle space-y-2 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-500">
                      Shared across {group.entries.length} accounts
                    </span>
                    <Button
                      variant="secondary"
                      onClick={() => onInspectEntryInVault(group.entries[0]!.id)}
                      className="px-2.5 py-1 text-xs"
                    >
                      Fix in Vault
                    </Button>
                  </div>
                  <p className="text-xs text-[var(--cv-text-secondary)]">
                    Accounts: {group.entries.map((e) => e.title).join(', ')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card glass className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-500" aria-hidden="true" />
              <h2 className="text-sm font-bold">Weak Passwords</h2>
            </div>
            <Badge variant={weakEntries.length > 0 ? 'danger' : 'teal'}>
              {weakEntries.length === 0 ? 'None Found' : `${weakEntries.length} Flagged`}
            </Badge>
          </div>

          {weakEntries.length === 0 ? (
            <div className="cv-card-subtle flex items-center gap-3 p-4 text-xs text-[var(--cv-text-secondary)]">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#13C6B1]" aria-hidden="true" />
              <span>All saved credentials pass local password strength checks.</span>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {weakEntries.map((entry) => {
                const report = evaluatePasswordStrength(entry.password);
                return (
                  <li
                    key={entry.id}
                    className="cv-card-subtle flex items-center justify-between gap-3 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{entry.title}</p>
                      <p className="text-[11px] text-[var(--cv-text-secondary)]">
                        {report.label} ({report.entropyBits} bits)
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => onInspectEntryInVault(entry.id)}
                      className="shrink-0 px-2.5 py-1 text-xs"
                    >
                      Update
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {/* Recommendations & Master Password Protection */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card glass className="space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#367BFA]" aria-hidden="true" />
            <h2 className="text-sm font-bold">Security Recommendations</h2>
          </div>

          <ul className="space-y-2.5">
            {security.recommendations.map((rec) => (
              <li key={rec.id} className="cv-card-subtle space-y-1 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{rec.title}</span>
                  <Badge
                    variant={
                      rec.severity === 'high'
                        ? 'danger'
                        : rec.severity === 'medium'
                          ? 'warning'
                          : 'teal'
                    }
                  >
                    {rec.severity.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--cv-text-secondary)]">{rec.description}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card glass className="space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#13C6B1]" aria-hidden="true" />
            <h2 className="text-sm font-bold">Vault &amp; Master Password Protection</h2>
          </div>

          <div className="cv-card-subtle space-y-2.5 p-4 text-xs leading-relaxed text-[var(--cv-text-secondary)]">
            <p>
              <strong className="text-[var(--cv-text-primary)]">Encryption Standard:</strong>{' '}
              Authenticated AES-256-GCM with a unique 96-bit random IV per write.
            </p>
            <p>
              <strong className="text-[var(--cv-text-primary)]">Key Derivation:</strong>{' '}
              PBKDF2-HMAC-SHA256 ({KDF_ITERATIONS.toLocaleString()} iterations) with a random
              128-bit salt. Your master password is never stored or transmitted.
            </p>
            <p>
              <strong className="text-[var(--cv-text-primary)]">Local-Only Scope:</strong> All
              strength and duplicate checks run locally in your browser. External online breach
              databases are not queried.
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[#367BFA]/30 bg-[#367BFA]/10 p-3 text-xs text-[var(--cv-text-secondary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#367BFA]" aria-hidden="true" />
            <span>Export an encrypted backup from Settings before clearing browser site data.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
