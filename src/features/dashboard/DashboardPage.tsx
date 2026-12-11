import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Copy,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, StrengthMeter } from '@/components/ui';
import { DEFAULT_GENERATOR_OPTIONS } from '@/constants';
import { evaluatePasswordStrength, generateSecurePassword } from '@/lib/crypto';
import { formatRelativeDate } from '@/lib/utils';
import type { AppPage, VaultActivityItem, VaultEntry, VaultSecuritySummary } from '@/types';

interface DashboardPageProps {
  entries: VaultEntry[];
  activity: VaultActivityItem[];
  security: VaultSecuritySummary;
  onNavigate: (page: AppPage) => void;
  onCopyText: (value: string, label: string) => void;
  onSaveGeneratedToVault: (password: string) => void;
}

export function DashboardPage({
  entries,
  activity,
  security,
  onNavigate,
  onCopyText,
  onSaveGeneratedToVault,
}: DashboardPageProps) {
  const [quickLength, setQuickLength] = useState<number>(16);
  const [quickPassword, setQuickPassword] = useState<string>(() =>
    generateSecurePassword(DEFAULT_GENERATOR_OPTIONS),
  );

  const recentCredentials = entries.slice(0, 4);
  const recentActivity = activity.slice(0, 5);

  const total = Math.max(1, security.totalCount);
  const strongPct = Math.round((security.strongCount / total) * 100);
  const moderatePct = Math.round((security.moderateCount / total) * 100);
  const weakPct = Math.max(0, 100 - strongPct - moderatePct);

  // SVG Donut ring geometry
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const healthStrokeOffset = circumference - (security.healthScore / 100) * circumference;

  const regenerateQuick = (length = quickLength) => {
    setQuickPassword(
      generateSecurePassword({
        ...DEFAULT_GENERATOR_OPTIONS,
        length,
      }),
    );
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <section
        aria-label="Vault statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <Card glass className="relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
              Total Saved Passwords
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7048E8]/15 text-[#7048E8] dark:text-[#C4B5FD]">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold">{security.totalCount}</p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">Protected with AES-256-GCM</p>
        </Card>

        <Card glass>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
              Strong Passwords
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#13C6B1]/15 text-[#13C6B1]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-[#0FA593] dark:text-[#13C6B1]">
            {security.strongCount}
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            High-entropy unique digests
          </p>
        </Card>

        <Card glass>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
              Weak Passwords
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <p
            className={`mt-3 font-mono text-3xl font-bold ${
              security.weakCount > 0 ? 'text-rose-500' : 'text-[var(--cv-text-primary)]'
            }`}
          >
            {security.weakCount}
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            {security.reusedEntriesCount > 0
              ? `${security.reusedEntriesCount} reused credentials`
              : 'Zero reused credentials'}
          </p>
        </Card>

        <Card glass>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--cv-text-secondary)]">
              Vault Security Score
            </span>
            <Badge variant={security.healthScore >= 80 ? 'teal' : 'warning'}>
              {security.healthScore >= 80 ? 'Healthy' : 'Attention'}
            </Badge>
          </div>
          <p className="mt-3 font-mono text-3xl font-bold cv-gradient-text">
            {security.healthScore}%
          </p>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            Local entropy &amp; uniqueness audit
          </p>
        </Card>
      </section>

      {/* Password Security Overview + Quick Generator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Security Overview Chart */}
        <Card glass className="space-y-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold">Password Security Overview</h2>
              <p className="text-xs text-[var(--cv-text-secondary)]">
                Real-time distribution across your vault
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="text-xs font-semibold text-[#367BFA] hover:underline"
            >
              Security Center →
            </button>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="9"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={radius}
                  fill="none"
                  stroke="url(#healthRingGrad)"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={healthStrokeOffset}
                  className="transition-all duration-500"
                />
                <defs>
                  <linearGradient id="healthRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7048E8" />
                    <stop offset="50%" stopColor="#367BFA" />
                    <stop offset="100%" stopColor="#13C6B1" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute font-mono text-lg font-bold">{security.healthScore}%</span>
            </div>

            <div className="w-full flex-1 space-y-3 text-xs">
              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-[var(--cv-text-secondary)]">Strong</span>
                  <span className="font-mono font-semibold text-[#13C6B1]">
                    {security.strongCount} ({security.totalCount ? strongPct : 0}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#13C6B1]"
                    style={{ width: `${security.totalCount ? strongPct : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-[var(--cv-text-secondary)]">Moderate</span>
                  <span className="font-mono font-semibold text-[#367BFA]">
                    {security.moderateCount} ({security.totalCount ? moderatePct : 0}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#367BFA]"
                    style={{ width: `${security.totalCount ? moderatePct : 0}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-[var(--cv-text-secondary)]">Weak</span>
                  <span className="font-mono font-semibold text-rose-500">
                    {security.weakCount} ({security.totalCount ? weakPct : 0}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-rose-500"
                    style={{ width: `${security.totalCount ? weakPct : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Password Generator */}
        <Card glass className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#7048E8] dark:text-[#13C6B1]" aria-hidden="true" />
              <h2 className="text-sm font-bold">Quick Password Generator</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="text-xs font-semibold text-[#367BFA] hover:underline"
            >
              Full Customizer →
            </button>
          </div>

          <div className="cv-card-subtle flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <code className="select-all break-all font-mono text-base font-semibold tracking-wide text-[var(--cv-text-primary)]">
              {quickPassword}
            </code>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => regenerateQuick()}
                aria-label="Regenerate quick password"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
              <Button
                variant="teal"
                onClick={() => onCopyText(quickPassword, 'Generated password')}
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1 space-y-1.5">
              <div className="flex justify-between text-xs">
                <label
                  htmlFor="quick-gen-length"
                  className="font-medium text-[var(--cv-text-secondary)]"
                >
                  Length
                </label>
                <span className="font-mono font-bold text-[#367BFA]">{quickLength} chars</span>
              </div>
              <input
                id="quick-gen-length"
                type="range"
                min={8}
                max={32}
                value={quickLength}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setQuickLength(next);
                  regenerateQuick(next);
                }}
                className="w-full accent-[#7048E8]"
              />
            </div>

            <Button onClick={() => onSaveGeneratedToVault(quickPassword)} className="shrink-0">
              Save to Vault
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>

          <StrengthMeter password={quickPassword} compact />
        </Card>
      </div>

      {/* Recently Added Credentials + Recent Vault Activity + Recommendations */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recently Added Credentials */}
        <Card glass className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Recently Added Credentials</h2>
            <button
              type="button"
              onClick={() => onNavigate('vault')}
              className="text-xs font-semibold text-[#367BFA] hover:underline"
            >
              Open Vault →
            </button>
          </div>

          {recentCredentials.length === 0 ? (
            <div className="cv-card-subtle py-8 text-center">
              <p className="text-xs font-semibold">Your vault is empty</p>
              <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
                Add a credential or save a generated password.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {recentCredentials.map((item) => {
                const strength = evaluatePasswordStrength(item.password);
                return (
                  <li
                    key={item.id}
                    className="cv-card-subtle flex items-center justify-between gap-3 p-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-xs font-bold">{item.title}</p>
                        {item.isDemoExample ? <Badge variant="purple">Example</Badge> : null}
                      </div>
                      <p className="truncate text-[11px] text-[var(--cv-text-secondary)]">
                        {item.username}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge
                        variant={
                          strength.level === 'strong' || strength.level === 'very-strong'
                            ? 'teal'
                            : strength.level === 'good'
                              ? 'blue'
                              : 'danger'
                        }
                      >
                        {strength.label}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => onCopyText(item.password, `${item.title} password`)}
                        aria-label={`Copy password for ${item.title}`}
                        className="rounded-lg border border-[var(--cv-border)] p-1.5 text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface)] hover:text-[var(--cv-text-primary)]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Recent Vault Activity */}
        <Card glass className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Recent Vault Activity</h2>
            <Activity className="h-4 w-4 text-[#13C6B1]" aria-hidden="true" />
          </div>

          {recentActivity.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--cv-text-secondary)]">
              No vault events logged yet.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {recentActivity.map((evt) => (
                <li
                  key={evt.id}
                  className="cv-card-subtle flex items-center justify-between gap-3 p-3 text-xs"
                >
                  <span className="truncate font-medium">{evt.label}</span>
                  <span className="shrink-0 font-mono text-[11px] text-[var(--cv-text-muted)]">
                    {formatRelativeDate(evt.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Security Recommendations */}
        <Card glass className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Security Recommendations</h2>
            <AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>

          <ul className="space-y-2.5">
            {security.recommendations.slice(0, 3).map((rec) => (
              <li key={rec.id} className="cv-card-subtle space-y-1.5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold">{rec.title}</p>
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
                <p className="text-[11px] leading-relaxed text-[var(--cv-text-secondary)]">
                  {rec.description}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
