const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

test('package meets n8n English-only node verification policy', () => {
  const packageRoot = path.resolve(__dirname, '..');
  const policyCheck = path.join(packageRoot, 'scripts', 'check-verification-locales.cjs');
  assert.doesNotThrow(() => execFileSync(process.execPath, [policyCheck], { cwd: packageRoot }));
});
