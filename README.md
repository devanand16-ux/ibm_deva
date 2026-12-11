# Secure Password Generator and Vault (CipherVault)

A zero-knowledge, client-side **Secure Password Generator and Encrypted Local Vault** built with React 19, strict TypeScript, Vite, Tailwind CSS, Lucide icons, and the browser Web Crypto API (`crypto.getRandomValues`, `PBKDF2-HMAC-SHA256`, and `AES-256-GCM`).

## Features

- **Landing / Welcome Page**: Security architecture overview, feature highlights, and dark/light theme support.
- **Master Password Setup & Unlock**: PBKDF2-HMAC-SHA256 key derivation (310,000 iterations) with a random 128-bit salt; master password is never stored or transmitted.
- **Main Dashboard**: Total/strong/weak password metrics, SVG security score chart, quick password generator, recently added credentials, activity log, and security recommendations.
- **Password Generator**: Unbiased rejection-sampled CSPRNG (`crypto.getRandomValues`) with length slider (`8–64`), uppercase, lowercase, numbers, special characters, exclude-similar-characters option, strength meter, copy, and direct Save-to-Vault.
- **Encrypted Password Vault**: Add, edit, delete, search, category filter, show/hide password, copy username/password, and labeled example credentials.
- **Security Center**: Local strong/weak counts, duplicate password detection, actionable recommendations, and cryptographic status details.
- **Settings**: Master password rotation, configurable idle auto-lock, dark/light theme preferences, encrypted JSON backup export/import, and vault reset.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Vite development server
npm run typecheck    # Run strict TypeScript checks
npm run lint         # Run ESLint
npm run format:check # Check Prettier formatting
npm run test         # Run Vitest unit & integration tests
npm run build        # Build production bundle in dist/
```
