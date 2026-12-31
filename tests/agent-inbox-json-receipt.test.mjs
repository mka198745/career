// tests/agent-inbox-json-receipt.test.mjs — `add --json` and `get <n> [--json]`
// for agent-inbox.mjs (#10506): a machine-readable receipt for a queued request
// and a lookup by item number that never changes the inbox.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const CLI = join(ROOT, 'agent-inbox.mjs');

function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(), 'co-inbox-json-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const inbox = join(dir, 'agent-inbox.md');
  const run = (...args) => spawnSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
    timeout: 30_000,
    env: { ...process.env, CAREER_OPS_INBOX: inbox },
  });
  return { inbox, run };
}

test('add --json prints a receipt and keeps the request text clean', (t) => {
  const { inbox, run } = sandbox(t);
  const res = run('add', 'evaluate', 'https://acme.example/jobs/42', '--json');
  assert.equal(res.status, 0, res.stderr);
  assert.deepEqual(JSON.parse(res.stdout), { item: 1, state: 'pending' });
  assert.match(readFileSync(inbox, 'utf8'), /evaluate https:\/\/acme\.example\/jobs\/42$/m);
  assert.doesNotMatch(readFileSync(innox, 'utf8'), /--json/);
});