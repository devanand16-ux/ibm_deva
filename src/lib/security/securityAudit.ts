import { evaluatePasswordStrength } from '@/lib/crypto';
import type {
  DuplicateGroup,
  SecurityRecommendation,
  VaultEntry,
  VaultSecuritySummary,
  VaultSettings,
} from '@/types';

export function analyzeVaultSecurity(
  entries: readonly VaultEntry[],
  settings: VaultSettings,
): VaultSecuritySummary {
  let strongCount = 0;
  let moderateCount = 0;
  let weakCount = 0;

  const passwordMap = new Map<string, VaultEntry[]>();
  const weakEntries: VaultEntry[] = [];

  for (const entry of entries) {
    const strength = evaluatePasswordStrength(entry.password);
    if (strength.level === 'strong' || strength.level === 'very-strong') {
      strongCount += 1;
    } else if (strength.level === 'good') {
      moderateCount += 1;
    } else {
      weakCount += 1;
      weakEntries.push(entry);
    }

    if (entry.password) {
      const bucket = passwordMap.get(entry.password) ?? [];
      bucket.push(entry);
      passwordMap.set(entry.password, bucket);
    }
  }

  const duplicateGroups: DuplicateGroup[] = [];
  let reusedEntriesCount = 0;
  for (const [password, groupEntries] of passwordMap.entries()) {
    if (groupEntries.length > 1) {
      duplicateGroups.push({ password, entries: groupEntries });
      reusedEntriesCount += groupEntries.length;
    }
  }

  const totalCount = entries.length;
  let healthScore = 100;
  if (totalCount > 0) {
    const weakPenalty = (weakCount / totalCount) * 55;
    const reusePenalty = (reusedEntriesCount / totalCount) * 35;
    const moderatePenalty = (moderateCount / totalCount) * 10;
    healthScore = Math.max(0, Math.round(100 - weakPenalty - reusePenalty - moderatePenalty));
  }

  const recommendations: SecurityRecommendation[] = [];

  for (const weakEntry of weakEntries.slice(0, 4)) {
    recommendations.push({
      id: `weak-${weakEntry.id}`,
      severity: 'high',
      title: `Strengthen weak password for ${weakEntry.title}`,
      description:
        'This credential falls below recommended entropy. Replace it with a 16+ character random password.',
      targetEntryId: weakEntry.id,
      actionLabel: 'Update Credential',
    });
  }

  for (const group of duplicateGroups.slice(0, 3)) {
    const names = group.entries.map((e) => e.title).join(', ');
    recommendations.push({
      id: `dup-${group.entries[0]!.id}`,
      severity: 'high',
      title: `Unique passwords recommended (${group.entries.length} accounts share a password)`,
      description: `Shared across: ${names}. Generate a distinct password per account to prevent credential stuffing.`,
      targetEntryId: group.entries[0]!.id,
      actionLabel: 'Inspect Account',
    });
  }

  if (settings.autoLockMinutes === 0) {
    recommendations.push({
      id: 'autolock-disabled',
      severity: 'medium',
      title: 'Enable automatic vault locking',
      description:
        'Auto-lock is currently set to Never. Configure a 5–15 minute idle timeout in Settings.',
    });
  }

  if (totalCount === 0) {
    recommendations.push({
      id: 'empty-vault',
      severity: 'info',
      title: 'Add your first encrypted credential',
      description:
        'Generate a strong password and save it to your AES-256-GCM vault to track security health.',
    });
  } else if (recommendations.length === 0) {
    recommendations.push({
      id: 'vault-optimal',
      severity: 'info',
      title: 'All stored credentials meet strong entropy thresholds',
      description:
        'No weak or reused passwords detected locally. Keep exporting periodic encrypted backups.',
    });
  }

  return {
    totalCount,
    strongCount,
    moderateCount,
    weakCount,
    reusedEntriesCount,
    duplicateGroups,
    healthScore,
    recommendations,
  };
}
