import {
  ArrowRight,
  Cpu,
  KeyRound,
  Lock,
  Moon,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import type { ThemeMode } from '@/types';

interface LandingPageProps {
  vaultExists: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onGetStarted: () => void;
  onGoToSetup: () => void;
}

export function LandingPage({
  vaultExists,
  theme,
  onToggleTheme,
  onGetStarted,
  onGoToSetup,
}: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[var(--cv-bg)] text-[var(--cv-text-primary)]">
      {/* Top Navbar */}
      <header className="border-b border-[var(--cv-border)] bg-[var(--cv-surface-glass)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7048E8] via-[#367BFA] to-[#13C6B1] text-white shadow-lg shadow-[#7048E8]/30">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight">CipherVault</span>
              <span className="block text-[11px] font-medium text-[var(--cv-text-secondary)]">
                Secure Password Generator and Vault
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-2 text-xs font-semibold hover:bg-[var(--cv-surface-alt)]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#7048E8]" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <Button onClick={onGetStarted}>
              {vaultExists ? 'Unlock Vault' : 'Get Started'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 lg:py-16">
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="purple">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Zero-Knowledge Browser Encryption
            </Badge>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
              Secure Password Generator{' '}
              <span className="cv-gradient-text">and Encrypted Vault</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--cv-text-secondary)]">
              Generate high-entropy passwords with cryptographically secure randomness and protect
              every credential inside an authenticated AES-256-GCM local vault derived from your
              master password.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={onGetStarted} className="px-6 py-3 text-base">
                {vaultExists ? 'Unlock Existing Vault' : 'Get Started Free'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              {vaultExists ? (
                <Button variant="secondary" onClick={onGoToSetup} className="px-5 py-3">
                  Create New Vault
                </Button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-[var(--cv-text-secondary)]">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#13C6B1]" aria-hidden="true" />
                PBKDF2-SHA256 (310,000 rounds)
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#367BFA]" aria-hidden="true" />
                AES-256-GCM Authenticated Storage
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#7048E8]" aria-hidden="true" />
                100% Local Execution
              </span>
            </div>
          </div>

          {/* Cybersecurity Illustration Card */}
          <div className="lg:col-span-5">
            <Card glass className="relative overflow-hidden p-6">
              <div
                className="cv-glow-pulse pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-[#7048E8]/25 blur-2xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-[#13C6B1]/20 blur-2xl"
                aria-hidden="true"
              />

              <div className="relative space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7048E8]/20 text-[#7048E8] dark:text-[#C4B5FD]">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Cryptographic Vault Pipeline</p>
                      <p className="text-xs text-[var(--cv-text-secondary)]">
                        End-to-end local protection
                      </p>
                    </div>
                  </div>
                  <Badge variant="teal">ACTIVE</Badge>
                </div>

                {/* Inline Vector Vault Diagram */}
                <div className="cv-card-subtle space-y-3 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--cv-text-secondary)]">01 // CSPRNG</span>
                    <span className="font-mono font-semibold text-[#13C6B1]">
                      crypto.getRandomValues
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--cv-text-secondary)]">02 // KDF</span>
                    <span className="font-mono font-semibold text-[#367BFA]">
                      PBKDF2-HMAC-SHA256
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--cv-text-secondary)]">03 // CIPHER</span>
                    <span className="font-mono font-semibold text-[#7048E8] dark:text-[#C4B5FD]">
                      AES-256-GCM (96-bit IV)
                    </span>
                  </div>
                  <div className="mt-2 rounded-lg bg-[#10172A] px-3 py-2 font-mono text-[11px] text-[#13C6B1]">
                    ciphertext: 9f4e2a...8c11b7 (never plaintext)
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* Features Overview */}
        <section aria-label="Features overview" className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight">
              Built for uncompromising credential hygiene
            </h2>
            <p className="mt-1.5 text-sm text-[var(--cv-text-secondary)]">
              Every cryptographic operation runs locally using native Web Crypto APIs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <Card glass className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7048E8]/15 text-[#7048E8] dark:text-[#C4B5FD]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold">CSPRNG Generator</h3>
              <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
                Rejection-sampled randomness with length controls, character sets, similar-character
                exclusions, and entropy scoring.
              </p>
            </Card>

            <Card glass className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#367BFA]/15 text-[#367BFA]">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold">Encrypted Vault</h3>
              <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
                Store website credentials, categories, and notes locally. All records stay encrypted
                at rest inside browser storage.
              </p>
            </Card>

            <Card glass className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#13C6B1]/15 text-[#13C6B1]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold">Security Center</h3>
              <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
                Detect weak passwords and duplicate reuse across your vault with actionable
                remediation steps.
              </p>
            </Card>

            <Card glass className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-bold">Auto-Lock &amp; Backups</h3>
              <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
                Inactivity vault locking, master password rotation, and portable encrypted JSON
                backup export and restore.
              </p>
            </Card>
          </div>
        </section>

        {/* Privacy & Security Section */}
        <section>
          <Card
            glass
            className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center"
          >
            <div className="max-w-2xl space-y-2">
              <h2 className="text-base font-bold">Privacy &amp; Zero-Transmission Architecture</h2>
              <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
                Your master password is never stored or logged—not even in hashed reversible form.
                Unlocking derives an ephemeral AES-256-GCM key in memory via PBKDF2-HMAC-SHA256;
                locking immediately purges decrypted records and keys from active state.
              </p>
            </div>
            <Button variant="teal" onClick={onGetStarted} className="shrink-0">
              {vaultExists ? 'Open Unlock Screen' : 'Initialize Encrypted Vault'}
            </Button>
          </Card>
        </section>
      </main>
    </div>
  );
}
