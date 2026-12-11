import { useState, type ReactNode } from 'react';
import type { AppPage, ThemeMode } from '@/types';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface AppShellProps {
  activePage: AppPage;
  entryCount: number;
  weakCount: number;
  theme: ThemeMode;
  onNavigate: (page: AppPage) => void;
  onToggleTheme: () => void;
  onLock: () => void;
  children: ReactNode;
}

export function AppShell({
  activePage,
  entryCount,
  weakCount,
  theme,
  onNavigate,
  onToggleTheme,
  onLock,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--cv-bg)] text-[var(--cv-text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-[#7048E8] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-68 shrink-0 border-r border-[var(--cv-border)] lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <Sidebar
              activePage={activePage}
              entryCount={entryCount}
              weakCount={weakCount}
              onNavigate={onNavigate}
              onLock={onLock}
            />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div
            className="fixed inset-0 z-40 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div
              className="fixed inset-0 bg-[#10172A]/75 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] border-r border-[var(--cv-border)]">
              <Sidebar
                activePage={activePage}
                entryCount={entryCount}
                weakCount={weakCount}
                onNavigate={onNavigate}
                onLock={onLock}
                onCloseMobile={() => setMobileOpen(false)}
              />
            </aside>
          </div>
        ) : null}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            activePage={activePage}
            theme={theme}
            onToggleTheme={onToggleTheme}
            onLock={onLock}
            onOpenMobileMenu={() => setMobileOpen(true)}
          />
          <main
            id="main-content"
            className="cv-animate-in mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
