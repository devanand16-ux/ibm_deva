import { DEFAULT_GENERATOR_OPTIONS } from '@/constants';
import { generateSecurePassword } from '@/lib/crypto';
import type { CredentialCategory, VaultEntry } from '@/types';

interface DemoTemplate {
  title: string;
  url: string;
  username: string;
  category: CredentialCategory;
  length: number;
}

const DEMO_TEMPLATES: readonly DemoTemplate[] = [
  {
    title: 'GitHub Developer Portal (Example)',
    url: 'https://github.com',
    username: 'alex.morgan.dev@example.com',
    category: 'Developer',
    length: 20,
  },
  {
    title: 'Cloud Infrastructure Console (Example)',
    url: 'https://console.aws.amazon.com',
    username: 'ops.admin@example.org',
    category: 'Work',
    length: 22,
  },
  {
    title: 'Proton Encrypted Mail (Example)',
    url: 'https://account.proton.me',
    username: 'alex.morgan@example.net',
    category: 'Personal',
    length: 18,
  },
  {
    title: 'Northstar Treasury Portal (Example)',
    url: 'https://banking.example.com',
    username: 'a.morgan@example.com',
    category: 'Finance',
    length: 20,
  },
  {
    title: 'Design Collaboration Suite (Example)',
    url: 'https://www.figma.com',
    username: 'design.alex@example.com',
    category: 'Social',
    length: 16,
  },
];

function createId(): string {
  return typeof globalThis.crypto?.randomUUID === 'function'
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Builds clearly labeled example entries using freshly generated CSPRNG passwords.
 * Never uses real personal credentials or static hardcoded passwords.
 */
export function buildDemoVaultEntries(): VaultEntry[] {
  const now = Date.now();
  return DEMO_TEMPLATES.map((tpl, idx) => {
    const timestamp = new Date(now - idx * 3600_000).toISOString();
    return {
      id: createId(),
      title: tpl.title,
      url: tpl.url,
      username: tpl.username,
      password: generateSecurePassword({
        ...DEFAULT_GENERATOR_OPTIONS,
        length: tpl.length,
      }),
      notes: 'Demonstration sample credential generated with CSPRNG. Replace or delete anytime.',
      category: tpl.category,
      isDemoExample: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  });
}
