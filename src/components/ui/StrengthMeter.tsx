import { evaluatePasswordStrength } from '@/lib/crypto';
import type { StrengthLevel } from '@/types';

interface StrengthMeterProps {
  password: string;
  showFeedback?: boolean;
  compact?: boolean;
}

const BAR_COLORS: Readonly<Record<StrengthLevel, string>> = {
  weak: 'bg-rose-500',
  fair: 'bg-amber-500',
  good: 'bg-[#367BFA]',
  strong: 'bg-[#7048E8]',
  'very-strong': 'bg-[#13C6B1]',
};

const TEXT_COLORS: Readonly<Record<StrengthLevel, string>> = {
  weak: 'text-rose-500',
  fair: 'text-amber-500',
  good: 'text-[#367BFA]',
  strong: 'text-[#7048E8] dark:text-[#A78BFA]',
  'very-strong': 'text-[#0FA593] dark:text-[#13C6B1]',
};

export function StrengthMeter({
  password,
  showFeedback = false,
  compact = false,
}: StrengthMeterProps) {
  const report = evaluatePasswordStrength(password);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium text-[var(--cv-text-secondary)]">Strength:</span>
          <span className={`font-bold ${TEXT_COLORS[report.level]}`}>{report.label}</span>
        </div>

        {!compact ? (
          <span className="font-mono text-[11px] text-[var(--cv-text-muted)]">
            {report.entropyBits} bits · Crack est: {report.crackTimeLabel}
          </span>
        ) : null}
      </div>

      <div
        role="progressbar"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={report.score}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800/90"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${BAR_COLORS[report.level]}`}
          style={{ width: `${report.score}%` }}
        />
      </div>

      {showFeedback && report.feedback.length > 0 ? (
        <ul className="space-y-1 text-xs text-[var(--cv-text-secondary)]">
          {report.feedback.map((tip) => (
            <li key={tip}>• {tip}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
