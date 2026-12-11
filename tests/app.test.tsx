import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { STORAGE_KEYS } from '@/constants';

describe('CipherVault End-to-End Application Workflows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('completes Landing -> Vault Setup -> Dashboard -> Generator -> Vault CRUD -> Security -> Settings -> Lock/Unlock', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Landing Page
    expect(screen.getByRole('heading', { name: /Secure Password Generator/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Get Started Free/i }));

    // 2. Master Password Setup (with validation check)
    expect(screen.getByRole('heading', { name: /Create Master Password/i })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/^Master Password$/i), 'Strong!Master#2026');
    await user.type(screen.getByLabelText(/Confirm Master Password/i), 'Strong!Master#2026');
    await user.click(screen.getByRole('button', { name: /Create Encrypted Vault/i }));

    // 3. Dashboard loads with 5 demo example entries
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText(/Total Saved Passwords/i)).toBeInTheDocument();

    // Verify stored vault in localStorage is encrypted (not plaintext!)
    const storedRaw = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_VAULT) ?? '';
    expect(storedRaw).toContain('ciphervault-encrypted-v1');
    expect(storedRaw).not.toContain('Strong!Master#2026');
    expect(storedRaw).not.toContain('alex.morgan.dev@example.com');

    // 4. Navigate to Password Generator & customize options
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    await user.click(within(nav).getByRole('button', { name: /Password Generator/i }));
    expect(screen.getByRole('heading', { name: 'Password Generator' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Regenerate Password/i }));
    await user.click(screen.getByRole('button', { name: /Save to Vault/i }));

    // 5. Vault Add Credential Modal opens prefilled
    expect(await screen.findByRole('heading', { name: 'Password Vault' })).toBeInTheDocument();
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/Website \/ App Name/i), 'Linear Workspace');
    await user.type(within(dialog).getByLabelText(/Username \/ Email/i), 'pm@company.example');
    await user.click(within(dialog).getByRole('button', { name: /Save to Vault/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Linear Workspace' })).toBeInTheDocument();
    });

    // Search & filter in Vault
    await user.type(screen.getByLabelText(/Search saved credentials/i), 'Linear');
    expect(screen.getByRole('heading', { name: 'Linear Workspace' })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /GitHub Developer Portal/i }),
    ).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText(/Search saved credentials/i));

    // Delete newly added credential
    const linearCard = screen
      .getByRole('heading', { name: 'Linear Workspace' })
      .closest('div.cv-glass-card')!;
    await user.click(within(linearCard as HTMLElement).getByRole('button', { name: /Delete/i }));
    const confirmDialog = screen.getByRole('dialog');
    await user.click(within(confirmDialog).getByRole('button', { name: /Delete Credential/i }));
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Linear Workspace' })).not.toBeInTheDocument();
    });

    // 6. Security Center
    await user.click(within(nav).getByRole('button', { name: /Security Center/i }));
    expect(screen.getByRole('heading', { name: 'Security Center' })).toBeInTheDocument();
    expect(screen.getByText(/Duplicate Password Detection/i)).toBeInTheDocument();

    // 7. Settings & Theme toggle
    await user.click(within(nav).getByRole('button', { name: /Settings/i }));
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Soft Lavender Light/i }));
    expect(document.documentElement.classList.contains('light')).toBe(true);

    // 8. Lock & Unlock (verify wrong password fails, right password succeeds)
    await user.click(screen.getByRole('button', { name: /^Lock vault$/i }));
    expect(
      await screen.findByRole('heading', { name: /Unlock Your Encrypted Vault/i }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^Master Password$/i), 'WrongPassword!');
    await user.click(screen.getByRole('button', { name: /Unlock Vault/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Incorrect master password/i);

    await user.clear(screen.getByLabelText(/^Master Password$/i));
    await user.type(screen.getByLabelText(/^Master Password$/i), 'Strong!Master#2026');
    await user.click(screen.getByRole('button', { name: /Unlock Vault/i }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  }, 20000);

  it('supports editing credentials, changing master password, and clearing vault', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Get Started Free/i }));
    await user.type(screen.getByLabelText(/^Master Password$/i), 'Initial!Master#1');
    await user.type(screen.getByLabelText(/Confirm Master Password/i), 'Initial!Master#1');
    await user.click(screen.getByRole('button', { name: /Create Encrypted Vault/i }));

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();

    // Edit an entry in Vault
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    await user.click(within(nav).getByRole('button', { name: /Password Vault/i }));

    const githubHeading = await screen.findByRole('heading', { name: /GitHub Developer Portal/i });
    const githubCard = githubHeading.closest('div.cv-glass-card')!;
    await user.click(within(githubCard as HTMLElement).getByRole('button', { name: /Edit/i }));

    const editDialog = screen.getByRole('dialog');
    const titleInput = within(editDialog).getByLabelText(/Website \/ App Name/i);
    await user.clear(titleInput);
    await user.type(titleInput, 'GitHub Enterprise');
    await user.click(within(editDialog).getByRole('button', { name: /Save Changes/i }));
    expect(await screen.findByRole('heading', { name: 'GitHub Enterprise' })).toBeInTheDocument();

    // Change master password in Settings
    await user.click(within(nav).getByRole('button', { name: /Settings/i }));
    await user.type(screen.getByLabelText(/Current Master Password/i), 'Initial!Master#1');
    await user.type(screen.getByLabelText(/^New Master Password$/i), 'Rotated!Master#2026');
    await user.type(screen.getByLabelText(/Confirm New Password/i), 'Rotated!Master#2026');
    await user.click(screen.getByRole('button', { name: /Update Master Password/i }));

    expect(await screen.findByText(/Master password updated/i)).toBeInTheDocument();

    // Lock and unlock with the new rotated password
    await user.click(screen.getByRole('button', { name: /^Lock vault$/i }));
    await user.type(screen.getByLabelText(/^Master Password$/i), 'Rotated!Master#2026');
    await user.click(screen.getByRole('button', { name: /Unlock Vault/i }));
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();

    // Clear vault completely from Settings
    const navAfterUnlock = screen.getByRole('navigation', { name: 'Main navigation' });
    await user.click(within(navAfterUnlock).getByRole('button', { name: /Settings/i }));
    await user.click(screen.getByRole('button', { name: /Clear Vault & Erase Local Data/i }));
    const eraseDialog = screen.getByRole('dialog');
    await user.click(within(eraseDialog).getByRole('button', { name: /Erase Everything/i }));

    expect(
      await screen.findByRole('heading', { name: /Secure Password Generator/i }),
    ).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEYS.ENCRYPTED_VAULT)).toBeNull();
  }, 20000);
});
