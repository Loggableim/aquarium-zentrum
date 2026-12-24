#!/usr/bin/env node
// URL consolidation (.html / no-extension -> trailing slash) is done by
// functions/_middleware.js for every page, including legacy articles that
// only exist as artikel/<slug>.html. Do NOT emit _redirects rules for them:
// Cloudflare Pages applies _redirects to the middleware's internal
// ASSETS.fetch() calls as well, so the asset fetch for a legacy article
// 301-redirects to the trailing-slash URL, Pages then 308-redirects back to
// the extensionless URL, and the canonical URL loops (308 <-> 301) instead
// of serving 200. Verified live 2026-12-24: all 34 legacy targets looped,
// content-route articles without _redirects rules served 200.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

function writeRedirects(root = ROOT) {
  const file = path.join(root, '_redirects');
  const lines = [
    '# Keine Regeln: Trailing-Slash-Konsolidierung laeuft komplett ueber',
    '# functions/_middleware.js. _redirects-Regeln fuer Legacy-Artikel',
    '# wuerden die internen ASSETS.fetch()-Aufrufe der Middleware abfangen',
    '# und die kanonischen URLs in einen 308<->301-Loop schicken',
    '# (live verifiziert 2026-12-24). Siehe scripts/write-redirects.js.',
    '',
  ];
  fs.writeFileSync(file, lines.join('\n'), 'utf8');
  console.log('Redirects: no _redirects rules written (middleware handles consolidation)');
}

if (require.main === module) writeRedirects();
module.exports = { writeRedirects };
