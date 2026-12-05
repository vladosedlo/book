import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'dotenv';

const contactKeys = ['TELEGRAM_USERNAME', 'CONTACT_EMAIL'] as const;

// Capture deployment overrides before dotenv populates process.env. File values
// must remain reloadable instead of becoming permanent environment overrides.
export function createContactOptionsReader({
  directory = process.cwd(),
  environment = process.env,
}: { directory?: string; environment?: NodeJS.ProcessEnv } = {}) {
  const overrides: Record<string, string> = {};
  for (const key of contactKeys) {
    if (environment[key] !== undefined) overrides[key] = environment[key]!;
  }

  return () => {
    const values: Record<string, string> = {};
    for (const filename of ['.env', '.env.local']) {
      try {
        const parsed = parse(readFileSync(path.join(directory, filename)));
        for (const key of contactKeys) {
          if (parsed[key] !== undefined) values[key] = parsed[key];
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      }
    }
    Object.assign(values, overrides);

    const username = (values.TELEGRAM_USERNAME || '').trim().replace(/^@/, '');
    const email = (values.CONTACT_EMAIL || '').trim();
    return {
      telegramUrl: /^[A-Za-z0-9_]{5,32}$/.test(username) ? `https://t.me/${username}` : null,
      gmailUrl: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`
        : null,
    };
  };
}
