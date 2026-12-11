import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Badge, Button, Card, StrengthMeter } from '@/components/ui';
import { DEFAULT_GENERATOR_OPTIONS, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '@/constants';
import { generateSecurePassword } from '@/lib/crypto';
import { getUserErrorMessage } from '@/lib/utils';
import type { PasswordGeneratorOptions } from '@/types';

interface GeneratorPageProps {
  onCopyPassword: (password: string) => void;
  onSaveToVault: (password: string) => void;
}

function renderHighlightedPassword(password: string) {
  return [...password].map((char, index) => {
    const isDigit = /[0-9]/.test(char);
    const isSymbol = /[^a-zA-Z0-9]/.test(char);
    const colorClass = isDigit
      ? 'text-[#13C6B1]'
      : isSymbol
        ? 'text-[#367BFA] dark:text-[#A78BFA]'
        : 'text-[var(--cv-text-primary)]';
    return (
      <span key={`${index}-${char}`} className={colorClass}>
        {char}
      </span>
    );
  });
}

export function GeneratorPage({ onCopyPassword, onSaveToVault }: GeneratorPageProps) {
  const [options, setOptions] = useState<PasswordGeneratorOptions>(DEFAULT_GENERATOR_OPTIONS);
  const [password, setPassword] = useState<string>(() =>
    generateSecurePassword(DEFAULT_GENERATOR_OPTIONS),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const runGenerate = (nextOptions: PasswordGeneratorOptions) => {
    setErrorMessage(null);
    setCopied(false);
    try {
      setPassword(generateSecurePassword(nextOptions));
    } catch (err) {
      setErrorMessage(
        getUserErrorMessage(err, 'Unable to generate password with current options.'),
      );
    }
  };

  const updateOption = <K extends keyof PasswordGeneratorOptions>(
    key: K,
    value: PasswordGeneratorOptions[K],
  ) => {
    const updated = { ...options, [key]: value };
    setOptions(updated);
    runGenerate(updated);
  };

  const handleCopy = () => {
    if (!password) return;
    onCopyPassword(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Prominent Generated Password Display */}
      <Card glass className="space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7048E8] to-[#367BFA] text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold">Cryptographic Password Synthesizer</h2>
              <p className="text-xs text-[var(--cv-text-secondary)]">
                Unbiased rejection-sampled CSPRNG via{' '}
                <code className="font-mono">crypto.getRandomValues</code>
              </p>
            </div>
          </div>
          <Badge variant="teal">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {options.length} Characters
          </Badge>
        </div>

        {/* Password Output Box */}
        <div className="cv-card-subtle flex flex-col gap-4 p-5">
          <div
            data-testid="generated-password-display"
            aria-label="Generated password"
            className="select-all break-all rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface)] px-4 py-4 font-mono text-xl font-bold tracking-wider sm:text-2xl"
          >
            {password ? renderHighlightedPassword(password) : '—'}
          </div>

          <StrengthMeter password={password} showFeedback />

          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => runGenerate(options)}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Regenerate Password
            </Button>

            <Button variant="teal" disabled={!password} onClick={handleCopy}>
              {copied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {copied ? 'Copied!' : 'Copy Password'}
            </Button>

            <Button
              variant="secondary"
              disabled={!password}
              onClick={() => onSaveToVault(password)}
            >
              Save to Vault
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Customization Controls */}
        <div className="space-y-5 pt-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="password-length-slider" className="font-semibold">
                Password Length
              </label>
              <span className="rounded-lg bg-[#7048E8]/15 px-2.5 py-0.5 font-mono text-sm font-bold text-[#7048E8] dark:text-[#C4B5FD]">
                {options.length}
              </span>
            </div>
            <input
              id="password-length-slider"
              type="range"
              min={MIN_PASSWORD_LENGTH}
              max={MAX_PASSWORD_LENGTH}
              value={options.length}
              onChange={(e) => updateOption('length', Number(e.target.value))}
              className="w-full accent-[#7048E8]"
            />
            <div className="flex justify-between font-mono text-[11px] text-[var(--cv-text-muted)]">
              <span>{MIN_PASSWORD_LENGTH} (Min)</span>
              <span>16 (Recommended)</span>
              <span>32 (High)</span>
              <span>{MAX_PASSWORD_LENGTH} (Max)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="cv-card-subtle flex cursor-pointer items-center justify-between p-3.5 text-sm">
              <div>
                <span className="block font-semibold">Uppercase (A–Z)</span>
                <span className="font-mono text-xs text-[var(--cv-text-muted)]">ABCDEF...</span>
              </div>
              <input
                type="checkbox"
                checked={options.uppercase}
                onChange={(e) => updateOption('uppercase', e.target.checked)}
                className="h-4 w-4 accent-[#7048E8]"
              />
            </label>

            <label className="cv-card-subtle flex cursor-pointer items-center justify-between p-3.5 text-sm">
              <div>
                <span className="block font-semibold">Lowercase (a–z)</span>
                <span className="font-mono text-xs text-[var(--cv-text-muted)]">abcdef...</span>
              </div>
              <input
                type="checkbox"
                checked={options.lowercase}
                onChange={(e) => updateOption('lowercase', e.target.checked)}
                className="h-4 w-4 accent-[#7048E8]"
              />
            </label>

            <label className="cv-card-subtle flex cursor-pointer items-center justify-between p-3.5 text-sm">
              <div>
                <span className="block font-semibold">Numbers (0–9)</span>
                <span className="font-mono text-xs text-[var(--cv-text-muted)]">012345...</span>
              </div>
              <input
                type="checkbox"
                checked={options.numbers}
                onChange={(e) => updateOption('numbers', e.target.checked)}
                className="h-4 w-4 accent-[#7048E8]"
              />
            </label>

            <label className="cv-card-subtle flex cursor-pointer items-center justify-between p-3.5 text-sm">
              <div>
                <span className="block font-semibold">Special Characters</span>
                <span className="font-mono text-xs text-[var(--cv-text-muted)]">!@#$%^&amp;*</span>
              </div>
              <input
                type="checkbox"
                checked={options.symbols}
                onChange={(e) => updateOption('symbols', e.target.checked)}
                className="h-4 w-4 accent-[#7048E8]"
              />
            </label>

            <label className="cv-card-subtle flex cursor-pointer items-center justify-between p-3.5 text-sm sm:col-span-2">
              <div>
                <span className="block font-semibold">Exclude Similar Characters</span>
                <span className="font-mono text-xs text-[var(--cv-text-muted)]">
                  Omits ambiguous 0, O, o, 1, l, I, |
                </span>
              </div>
              <input
                type="checkbox"
                checked={options.excludeSimilar}
                onChange={(e) => updateOption('excludeSimilar', e.target.checked)}
                className="h-4 w-4 accent-[#13C6B1]"
              />
            </label>
          </div>
        </div>
      </Card>
    </div>
  );
}
