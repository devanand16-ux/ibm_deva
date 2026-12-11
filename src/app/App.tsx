import { useCallback, useState } from 'react';
import { AppProviders, useTheme } from '@/app/providers';
import { AppShell } from '@/components/layout';
import { ToastContainer } from '@/components/ui';
import { AuthPage, LandingPage } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { GeneratorPage } from '@/features/generator';
import { SecurityCenterPage } from '@/features/security';
import { SettingsPage } from '@/features/settings';
import { VaultPage } from '@/features/vault';
import { useToast, useVaultSession } from '@/hooks';
import { copyTextToClipboard } from '@/lib/utils';
import type { AppPage } from '@/types';

function CipherVaultApp() {
  const { theme, toggleTheme, setTheme } = useTheme();
  const { toasts, showToast, dismissToast } = useToast();
  const {
    authStage,
    setAuthStage,
    vaultExists,
    vaultCorrupted,
    corruptedMessage,
    payload,
    securitySummary,
    isBusy,
    setupVault,
    unlockVault,
    lockVault,
    addEntry,
    updateEntry,
    deleteEntry,
    loadDemoEntries,
    updateSettings,
    changeMasterPassword,
    exportBackupJson,
    importBackupJson,
    clearVaultCompletely,
  } = useVaultSession();

  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [vaultPrefillPassword, setVaultPrefillPassword] = useState<string>('');
  const [openVaultAddModal, setOpenVaultAddModal] = useState<boolean>(false);
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);

  const handleCopy = useCallback(
    (value: string, label: string) => {
      void copyTextToClipboard(value).then((ok) => {
        if (ok) {
          showToast({
            variant: 'success',
            title: `${label} copied`,
            description: 'Copied to your local clipboard.',
          });
        } else {
          showToast({
            variant: 'error',
            title: 'Clipboard copy failed',
            description: 'Copy the value manually.',
          });
        }
      });
    },
    [showToast],
  );

  const handleSaveGeneratedToVault = useCallback((password: string) => {
    setVaultPrefillPassword(password);
    setHighlightedEntryId(null);
    setOpenVaultAddModal(true);
    setActivePage('vault');
  }, []);

  const handleInspectInVault = useCallback((entryId: string) => {
    setVaultPrefillPassword('');
    setHighlightedEntryId(entryId);
    setOpenVaultAddModal(true);
    setActivePage('vault');
  }, []);

  const handleNotify = useCallback(
    (variant: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => {
      showToast({ variant, title, description });
    },
    [showToast],
  );

  if (authStage === 'landing') {
    return (
      <>
        <LandingPage
          vaultExists={vaultExists && !vaultCorrupted}
          theme={theme}
          onToggleTheme={toggleTheme}
          onGetStarted={() => setAuthStage(vaultExists && !vaultCorrupted ? 'unlock' : 'setup')}
          onGoToSetup={() => setAuthStage('setup')}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (authStage === 'setup' || authStage === 'unlock' || !payload || !securitySummary) {
    return (
      <>
        <AuthPage
          mode={authStage === 'unlock' ? 'unlock' : 'setup'}
          vaultCorrupted={vaultCorrupted}
          corruptedMessage={corruptedMessage}
          isBusy={isBusy}
          onBackToLanding={() => setAuthStage('landing')}
          onSwitchMode={(nextMode) => setAuthStage(nextMode)}
          onSetupVault={async (pw, includeDemo) => {
            await setupVault(pw, includeDemo);
            setActivePage('dashboard');
            showToast({
              variant: 'success',
              title: 'Encrypted vault created',
              description: 'Unlocked with PBKDF2-SHA256 + AES-256-GCM.',
            });
          }}
          onUnlockVault={async (pw) => {
            await unlockVault(pw);
            setActivePage('dashboard');
            showToast({
              variant: 'success',
              title: 'Vault unlocked',
              description: 'Decrypted locally in browser memory.',
            });
          }}
          onResetVault={() => {
            clearVaultCompletely();
            showToast({ variant: 'info', title: 'Local vault cleared' });
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <AppShell
        activePage={activePage}
        entryCount={payload.entries.length}
        weakCount={securitySummary.weakCount}
        theme={theme}
        onNavigate={(page) => {
          setOpenVaultAddModal(false);
          setHighlightedEntryId(null);
          setActivePage(page);
        }}
        onToggleTheme={toggleTheme}
        onLock={() => {
          lockVault();
          showToast({ variant: 'info', title: 'Vault locked', description: 'Session cleared.' });
        }}
      >
        {activePage === 'dashboard' ? (
          <DashboardPage
            entries={payload.entries}
            activity={payload.activity}
            security={securitySummary}
            onNavigate={setActivePage}
            onCopyText={handleCopy}
            onSaveGeneratedToVault={handleSaveGeneratedToVault}
          />
        ) : null}

        {activePage === 'generator' ? (
          <GeneratorPage
            onCopyPassword={(pw) => handleCopy(pw, 'Generated password')}
            onSaveToVault={handleSaveGeneratedToVault}
          />
        ) : null}

        {activePage === 'vault' ? (
          <VaultPage
            entries={payload.entries}
            prefilledPassword={vaultPrefillPassword}
            initialModalOpen={openVaultAddModal}
            highlightedEntryId={highlightedEntryId}
            onClearPrefill={() => {
              setVaultPrefillPassword('');
              setOpenVaultAddModal(false);
              setHighlightedEntryId(null);
            }}
            onAddEntry={async (input) => {
              await addEntry(input);
              showToast({ variant: 'success', title: `Saved ${input.title}` });
            }}
            onUpdateEntry={async (id, input) => {
              await updateEntry(id, input);
              showToast({ variant: 'success', title: `Updated ${input.title}` });
            }}
            onDeleteEntry={async (id) => {
              await deleteEntry(id);
              showToast({ variant: 'info', title: 'Credential deleted' });
            }}
            onLoadDemoEntries={async () => {
              await loadDemoEntries();
              showToast({
                variant: 'success',
                title: 'Loaded 5 example credentials',
                description: 'Clearly labeled as demonstration examples.',
              });
            }}
            onCopyText={handleCopy}
          />
        ) : null}

        {activePage === 'security' ? (
          <SecurityCenterPage
            entries={payload.entries}
            security={securitySummary}
            onInspectEntryInVault={handleInspectInVault}
          />
        ) : null}

        {activePage === 'settings' ? (
          <SettingsPage
            settings={payload.settings}
            theme={theme}
            isBusy={isBusy}
            onSetTheme={setTheme}
            onUpdateSettings={updateSettings}
            onChangeMasterPassword={changeMasterPassword}
            onExportBackup={exportBackupJson}
            onImportBackup={importBackupJson}
            onClearVault={clearVaultCompletely}
            onLockVault={() => {
              lockVault();
              showToast({ variant: 'info', title: 'Vault locked' });
            }}
            onNotify={handleNotify}
          />
        ) : null}
      </AppShell>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export function App() {
  return (
    <AppProviders>
      <CipherVaultApp />
    </AppProviders>
  );
}

export default App;
