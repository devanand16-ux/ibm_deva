import { Lock, Menu, Moon, ShieldCheck, Sun } from 'lucide-react';
import { APP_PAGES } from '@/constants';
import type { AppPage, ThemeMode } from '@/types';

interface HeaderProps {
  activePage: AppPage;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLock: () => void;
  onOpenMobileMenu: () => void;
}

export function Header({
  activePage,
  theme,
  onToggleTheme,
  onLock,
  onOpenMobileMenu,
}: HeaderProps) {
  const current = APP_PAGES.find((p) => p.id === activePage) ?? APP_PAGES[0]!;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--cv-border)] bg-[var(--cv-surface-glass)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="rounded-xl border border-[var(--cv-border)] p-2 text-[var(--cv-text-secondary)] hover:bg-[var(--cv-surface-alt)] lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-[var(--cv-text-primary)] sm:text-lg">
              {current.label}
            </h1>
            <p className="hidden truncate text-xs text-[var(--cv-text-secondary)] sm:block">
              {current.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-full border border-[#13C6B1]/35 bg-[#13C6B1]/12 px-3 py-1 text-xs font-semibold text-[#0F9F8E] dark:text-[#13C6B1] md:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Vault Unlocked
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--cv-text-primary)] hover:bg-[var(--cv-surface-alt)]"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#7048E8]" aria-hidden="true" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onLock}
            aria-label="Lock vault"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--cv-border)] bg-[var(--cv-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--cv-text-primary)] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Lock</span>
          </button>
        </div>
      </div>
    </header>
  );
}
