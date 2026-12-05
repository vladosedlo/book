import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { createContactOptionsReader } from '../server/contactOptions';

function fixture(t: { after: (cleanup: () => void) => void }, environment: NodeJS.ProcessEnv = {}) {
  const directory = mkdtempSync(path.join(tmpdir(), 'book-contacts-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  return {
    read: createContactOptionsReader({ directory, environment }),
    write: (filename: string, contents: string) => writeFileSync(path.join(directory, filename), contents),
    remove: (filename: string) => unlinkSync(path.join(directory, filename)),
  };
}

test('contacts recover when .env is created or edited after server startup', t => {
  const { read, write } = fixture(t);
  assert.deepEqual(read(), { telegramUrl: null, gmailUrl: null });
  write('.env', 'TELEGRAM_USERNAME=" @first_contact "\nCONTACT_EMAIL=first@example.com\nPRIVATE_KEY=secret');
  assert.deepEqual(read(), {
    telegramUrl: 'https://t.me/first_contact',
    gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=first%40example.com',
  });
  write('.env', 'TELEGRAM_USERNAME=second_contact\nCONTACT_EMAIL=name+book@example.com');
  assert.deepEqual(read(), {
    telegramUrl: 'https://t.me/second_contact',
    gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=name%2Bbook%40example.com',
  });
});

test('removed file values disappear instead of sticking in process.env', t => {
  const { read, write, remove } = fixture(t);
  write('.env', 'TELEGRAM_USERNAME=test_contact\nCONTACT_EMAIL=test@example.com');
  assert.ok(read().telegramUrl);
  write('.env', 'CONTACT_EMAIL=test@example.com');
  assert.equal(read().telegramUrl, null);
  remove('.env');
  assert.deepEqual(read(), { telegramUrl: null, gmailUrl: null });
});

test('.env.local overrides .env and removing it restores the base values', t => {
  const { read, write, remove } = fixture(t);
  write('.env', 'TELEGRAM_USERNAME=base_contact\nCONTACT_EMAIL=base@example.com');
  write('.env.local', 'TELEGRAM_USERNAME=local_contact\nCONTACT_EMAIL=');
  assert.deepEqual(read(), { telegramUrl: 'https://t.me/local_contact', gmailUrl: null });
  write('.env.local', 'CONTACT_EMAIL=local@example.com');
  assert.equal(read().telegramUrl, 'https://t.me/base_contact');
  remove('.env.local');
  assert.match(read().gmailUrl!, /base%40example.com$/);
});

test('deployment overrides stay authoritative without freezing dotenv values', t => {
  const environment = { TELEGRAM_USERNAME: 'host_contact' };
  const { read, write } = fixture(t, environment);
  // Simulate dotenv.config() mutating process.env after the reader was created.
  Object.assign(environment, { CONTACT_EMAIL: 'old@example.com' });
  write('.env', 'TELEGRAM_USERNAME=file_contact\nCONTACT_EMAIL=current@example.com');
  write('.env.local', 'TELEGRAM_USERNAME=local_contact');
  assert.deepEqual(read(), {
    telegramUrl: 'https://t.me/host_contact',
    gmailUrl: 'https://mail.google.com/mail/?view=cm&fs=1&to=current%40example.com',
  });
});

test('invalid contacts do not become clickable links', t => {
  const { read, write } = fixture(t);
  for (const [username, email] of [
    ['https://t.me/test_contact', 'javascript:alert(1)'],
    ['abcd', 'address with spaces@example.com'],
    ['contact-name', 'missing-domain@'],
  ]) {
    write('.env', `TELEGRAM_USERNAME=${username}\nCONTACT_EMAIL=${email}`);
    assert.deepEqual(read(), { telegramUrl: null, gmailUrl: null });
  }
});
