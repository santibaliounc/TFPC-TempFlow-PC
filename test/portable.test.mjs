import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

test('portable page is reproducible and includes every imported module and the stylesheet', () => {
  const temp = mkdtempSync(join(tmpdir(), 'tfpc-'));
  try {
    const output = pathToFileURL(join(temp, 'offline.html')).href;
    const script = fileURLToPath(new URL('../scripts/build.mjs', import.meta.url));
    execFileSync(process.execPath, [script, output]);
    const html = readFileSync(new URL(output), 'utf8');
    assert.equal(html, readFileSync(new URL('../TempFlow-PC.html', import.meta.url), 'utf8'));
    assert.match(html, /<style>/);
    assert.match(html, /MIT License/);
    assert.doesNotMatch(html, /<(?:script|img)[^>]+src=/);
    const { imports } = JSON.parse(html.match(/<script type="importmap">([\s\S]+?)<\/script>/)[1]);
    assert.ok(Object.hasOwn(imports, 'tfpc/app.js'));
    for (const data of Object.values(imports)) {
      const source = Buffer.from(data.split(',')[1], 'base64').toString('utf8');
      assert.doesNotMatch(source, /^import.* from ['"]\./m);
      for (const [, specifier] of source.matchAll(/^import.* from ['"](tfpc\/[^'"]+)['"]/gm)) {
        assert.ok(Object.hasOwn(imports, specifier), specifier);
      }
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
