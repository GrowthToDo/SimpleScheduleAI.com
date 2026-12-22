import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';

const run = promisify(execFile);
const script = fileURLToPath(new URL('../check-links.mjs', import.meta.url));

// Exercise the real checker CLI and real HTTP methods, not the retry list.
async function runChecker(headStatus, getStatus) {
  const methods = [];
  const server = createServer((req, res) => {
    methods.push(req.method);
    res.writeHead(req.method === 'HEAD' ? headStatus : getStatus);
    res.end();
  });
  const dir = mkdtempSync(join(tmpdir(), 'ssai-links-'));
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const file = join(dir, 'fixture.md');
    writeFileSync(file, `[Source](http://127.0.0.1:${server.address().port}/job)\n`);

    let result;
    try {
      const { stdout } = await run(process.execPath, [script, file], { encoding: 'utf8', timeout: 10000 });
      result = { code: 0, stdout };
    } catch (err) {
      if (typeof err.code !== 'number') throw err;
      result = { code: err.code, stdout: err.stdout };
    }
    return { ...result, methods };
  } finally {
    await new Promise((resolve) => server.close(resolve));
    rmSync(dir, { recursive: true, force: true });
  }
}

test('HEAD 404 with successful GET passes the link checker', async () => {
  const result = await runChecker(404, 200);
  assert.deepEqual(result.methods, ['HEAD', 'GET']);
  assert.equal(result.code, 0);
  assert.doesNotMatch(result.stdout, /\[BROKEN\]/);
  assert.match(result.stdout, /0 hard-broken link\(s\)/);
});

test('HEAD and GET both 404 remain a hard link failure', async () => {
  const result = await runChecker(404, 404);
  assert.deepEqual(result.methods, ['HEAD', 'GET']);
  assert.equal(result.code, 1);
  assert.match(result.stdout, /\[BROKEN\] 404/);
  assert.match(result.stdout, /1 hard-broken link\(s\)/);
});

for (const status of [403, 405, 501]) {
  test(`existing HEAD ${status} falls back to successful GET`, async () => {
    const result = await runChecker(status, 200);
    assert.deepEqual(result.methods, ['HEAD', 'GET']);
    assert.equal(result.code, 0);
  });
}

test('successful HEAD does not need a GET', async () => {
  const result = await runChecker(200, 404);
  assert.deepEqual(result.methods, ['HEAD']);
  assert.equal(result.code, 0);
});
