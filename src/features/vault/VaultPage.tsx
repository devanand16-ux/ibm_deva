import { useMemo, useState } from 'react';
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card, ConfirmModal } from '@/components/ui';
import { CREDENTIAL_CATEGORIES } from '@/constants';
import type { VaultEntryInput } from '@/hooks';
import { evaluatePasswordStrength } from '@/lib/crypto';
import { normalizeUrlForDisplay } from '@/lib/utils';
import type { CredentialCategory, VaultEntry } from '@/types';
import { CredentialModal } from './CredentialModal';

interface VaultPageProps {
  entries: VaultEntry[];
  prefilledPassword?: string;
  initialModalOpen?: boolean;
  highlightedEntryId?: string | null;
  onClearPrefill: () => void;
  onAddEntry: (input: VaultEntryInput) => Promise<void>;
  onUpdateEntry: (id: string, input: VaultEntryInput) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onLoadDemoEntries: () => Promise<void>;
  onCopyText: (value: string, label: string) => void;
}

export function VaultPage({
  entries,
  prefilledPassword = '',
  initialModalOpen = false,
  highlightedEntryId = null,
  onClearPrefill,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onLoadDemoEntries,
  onCopyText,
}: VaultPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CredentialCategory | 'All'>('All');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const [modalOpen, setModalOpen] = useState(initialModalOpen);
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(
    highlightedEntryId ? (entries.find((e) => e.id === highlightedEntryId) ?? null) : null,
  );
  const [deleteTarget, setDeleteTarget] = useState<VaultEntry | null>(null);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.url.toLowerCase().includes(q) ||
        entry.username.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
      );
    });
  }, [entries, searchQuery, categoryFilter]);

  const recentlyAdded = entries.slice(0, 3);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card glass className="space-y-4 p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--cv-text-muted)]"
              aria-hidden="true"
            />
            <label htmlFor="vault-search" className="sr-only">
              Search saved credentials
            </label>
            <input
              id="vault-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by website, URL, username, or notes..."
              className="cv-input w-full py-2.5 pr-3 pl-10 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div>
              <label htmlFor="vault-category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="vault-category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CredentialCategory | 'All')}
                className="cv-input px-3 py-2.5 text-sm"
              >
                <option value="All">All Categories</option>
                {CREDENTIAL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <Button
              onClick={() => {
                setEditingEntry(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Credential
            </Button>
          </div>
        </div>

        {/* Recently Added Strip */}
        {recentlyAdded.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--cv-border)] pt-3 text-xs">
            <span className="font-semibold text-[var(--cv-text-secondary)]">Recently added:</span>
            {recentlyAdded.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setEditingEntry(item);
                  setModalOpen(true);
                }}
                className="rounded-full border border-[var(--cv-border)] bg-[var(--cv-surface-subtle)] px-2.5 py-0.5 font-medium hover:border-[#367BFA]"
              >
                {item.title}
              </button>
            ))}
          </div>
        ) : null}
      </Card>

      {/* Vault Entries */}
      {entries.length === 0 ? (
        <Card glass className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7048E8]/15 text-[#7048E8] dark:text-[#C4B5FD]">
            <KeyRound className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-base font-bold">Your Encrypted Vault Is Empty</h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--cv-text-secondary)]">
            Store website logins, API tokens, or account credentials encrypted locally with
            AES-256-GCM. Or load clearly labeled demonstration examples to explore the interface.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button
              onClick={() => {
                setEditingEntry(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add First Credential
            </Button>
            <Button variant="secondary" onClick={() => void onLoadDemoEntries()}>
              <Sparkles className="h-4 w-4 text-[#13C6B1]" aria-hidden="true" />
              Load Example Credentials
            </Button>
          </div>
        </Card>
      ) : filteredEntries.length === 0 ? (
        <Card glass className="py-12 text-center">
          <h2 className="text-sm font-bold">No matching credentials</h2>
          <p className="mt-1 text-xs text-[var(--cv-text-secondary)]">
            Adjust your search term or category filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const revealed = revealedIds.has(entry.id);
            const strength = evaluatePasswordStrength(entry.password);
            const href = normalizeUrlForDisplay(entry.url);

            return (
              <Card key={entry.id} glass className="flex flex-col justify-between gap-4 p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-bold">{entry.title}</h3>
                        <Badge variant="blue">{entry.category}</Badge>
                        {entry.isDemoExample ? <Badge variant="purple">Demo Example</Badge> : null}
                      </div>
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs text-[#367BFA] hover:underline"
                        >
                          <span className="truncate max-w-[220px]">{entry.url}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>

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
                  </div>

                  {/* Username Row */}
                  <div className="cv-card-subtle flex items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-text-muted)]">
                        Username
                      </span>
                      <span className="block truncate text-xs font-medium">{entry.username}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCopyText(entry.username, `${entry.title} username`)}
                      aria-label={`Copy username for ${entry.title}`}
                      className="rounded-lg border border-[var(--cv-border)] p-1.5 text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface)] hover:text-[var(--cv-text-primary)]"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Password Row */}
                  <div className="cv-card-subtle flex items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--cv-text-muted)]">
                        Password
                      </span>
                      <span className="block truncate font-mono text-xs font-semibold">
                        {revealed ? entry.password : '••••••••••••••••'}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleReveal(entry.id)}
                        aria-label={
                          revealed
                            ? `Hide password for ${entry.title}`
                            : `Show password for ${entry.title}`
                        }
                        className="rounded-lg border border-[var(--cv-border)] p-1.5 text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface)] hover:text-[var(--cv-text-primary)]"
                      >
                        {revealed ? (
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onCopyText(entry.password, `${entry.title} password`)}
                        aria-label={`Copy password for ${entry.title}`}
                        className="rounded-lg border border-[var(--cv-border)] p-1.5 text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface)] hover:text-[var(--cv-text-primary)]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {entry.notes ? (
                    <p className="text-xs leading-relaxed text-[var(--cv-text-secondary)]">
                      {entry.notes}
                    </p>
                  ) : null}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 border-t border-[var(--cv-border)] pt-3">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setEditingEntry(entry);
                      setModalOpen(true);
                    }}
                    className="px-3 py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setDeleteTarget(entry)}
                    className="px-3 py-1.5 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CredentialModal
        key={`${editingEntry?.id ?? 'new'}-${prefilledPassword}-${String(modalOpen)}`}
        open={modalOpen}
        editingEntry={editingEntry}
        initialPassword={prefilledPassword}
        onClose={() => {
          setModalOpen(false);
          setEditingEntry(null);
          onClearPrefill();
        }}
        onSubmit={async (input) => {
          if (editingEntry) {
            await onUpdateEntry(editingEntry.id, input);
          } else {
            await onAddEntry(input);
          }
        }}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete Saved Credential?"
        description={`Remove "${deleteTarget?.title ?? ''}" permanently from your encrypted local vault?`}
        confirmLabel="Delete Credential"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            void onDeleteEntry(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
