const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');

// Regression (live 2026-12-24): _redirects rules for legacy articles are
// applied by Cloudflare Pages to the middleware's internal ASSETS.fetch()
// calls, looping canonical trailing-slash URLs (308 <-> 301). The
// middleware alone must do the consolidation, so _redirects stays rule-free
// and the generator must not reintroduce rules on build.
test('_redirects contains no redirect rules', () => {
  const lines = fs.readFileSync(path.join(root, '_redirects'), 'utf8').split('\n');
  const rules = lines.filter(l => l.trim() && !l.trim().startsWith('#'));
  assert.deepEqual(rules, []);
});

test('writeRedirects regenerates a rule-free _redirects', () => {
  const { writeRedirects } = require('../scripts/write-redirects.js');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'aq-redirects-'));
  fs.mkdirSync(path.join(tmp, 'artikel'));
  fs.writeFileSync(path.join(tmp, 'artikel', 'legacy-artikel.html'), '<html></html>');
  writeRedirects(tmp);
  const lines = fs.readFileSync(path.join(tmp, '_redirects'), 'utf8').split('\n');
  const rules = lines.filter(l => l.trim() && !l.trim().startsWith('#'));
  assert.deepEqual(rules, []);
});
