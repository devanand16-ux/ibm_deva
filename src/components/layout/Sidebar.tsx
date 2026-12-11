import {
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { APP_PAGES } from '@/constants';
import type { AppPage } from '@/types';

const PAGE_ICONS: Readonly<Record<AppPage, typeof LayoutDashboard>> = {
  dashboard: LayoutDashboard,
  generator: Sparkles,
  vault: KeyRound,
  security: ShieldCheck,
  settings: Settings,
};

interface SidebarProps {
  activePage: AppPage;
  entryCount: number;
  weakCount: number;
  onNavigate: (page: AppPage) => void;
  onLock: () => void;
  onCloseMobile?: () => void;
}

export function Sidebar({
  activePage,
  entryCount,
  weakCount,
  onNavigate,
  onLock,
  onCloseMobile,
}: SidebarProps) {
  return (
    <div className="flex h-full flex-col justify-between bg-[var(--cv-surface)]">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-[var(--cv-border)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#7048E8] via-[#367BFA] to-[#13C6B1] text-white shadow-md shadow-[#7048E8]/30">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-[var(--cv-text-primary)]">
                CipherVault
              </span>
              <span className="block font-mono text-[10px] font-semibold tracking-wider text-[#13C6B1]">
                AES-256-GCM
              </span>
            </div>
          </div>

          {onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-[var(--cv-text-muted)] hover:bg-[var(--cv-surface-alt)] lg:hidden"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Main navigation" className="space-y-1.5 p-3">
          {APP_PAGES.map((page) => {
            const Icon = PAGE_ICONS[page.id];
            const isActive = page.id === activePage;

            return (
              <button
                key={page.id}
                type="button"
                onClick={() => {
                  onNavigate(page.id);
                  onCloseMobile?.();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7048E8]/20 via-[#367BFA]/15 to-transparent text-[var(--cv-text-primary)] ring-1 ring-[#7048E8]/40'
                    : 'text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface-subtle)] hover:text-[var(--cv-text-primary)]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? 'text-[#367BFA] dark:text-[#13C6B1]'
                        : 'text-[var(--cv-text-muted)] group-hover:text-[#7048E8]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate text-sm font-semibold">{page.label}</span>
                </div>

                {page.id === 'vault' && entryCount > 0 ? (
                  <span className="rounded-full bg-[#7048E8]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7048E8] dark:text-[#C4B5FD]">
                    {entryCount}
                  </span>
                ) : null}

                {page.id === 'security' && weakCount > 0 ? (
                  <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-rose-500">
                    {weakCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Vault Lock & Security Footer */}
      <div className="space-y-3 border-t border-[var(--cv-border)] p-4">
        <div className="cv-card-subtle p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--cv-text-primary)]">
            <Lock className="h-3.5 w-3.5 text-[#13C6B1]" aria-hidden="true" />
            <span>Zero-Knowledge Vault</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--cv-text-secondary)]">
            Encrypted locally with PBKDF2-SHA256 &amp; AES-256-GCM. Keys remain in memory only.
          </p>
        </div>

        <button
          type="button"
          onClick={onLock}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--cv-border-strong)] bg-[var(--cv-surface-subtle)] px-3 py-2 text-xs font-semibold text-[var(--cv-text-primary)] transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Lock &amp; Logout
        </button>
      </div>
    </div>
  );
}
