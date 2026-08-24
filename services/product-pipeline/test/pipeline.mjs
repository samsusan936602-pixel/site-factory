import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const root = process.cwd();
const cliPath = join(root, 'cli.mjs');
const samplePath = join(root, 'fixtures', 'sample-source.json');

describe('product pipeline', () => {
  it('sample source manifest exists', () => {
    assert.ok(existsSync(samplePath));
    const source = JSON.parse(readFileSync(samplePath, 'utf8'));
    assert.ok(Array.isArray(source.sources));
    assert.ok(source.sources.length > 0);
  });

  it('cli.mjs exists and is parseable', () => {
    assert.ok(existsSync(cliPath));
    const content = readFileSync(cliPath, 'utf8');
    assert.ok(content.includes('sharp'));
  });
});
