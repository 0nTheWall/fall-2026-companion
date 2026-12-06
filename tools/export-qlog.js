#!/usr/bin/env node
// Turn the page's question log into Markdown, one file per chapter, in questions/ (git-ignored: it holds your own
// questions, and the repo and the artifact's src/ are public).
//   node tools/export-qlog.js <qlog.json>
// <qlog.json> is the data of the database document progress/qlog (what db_get returns: {"items": [...]}, or the bare
// array). Entries are merged by id into questions/qlog.json, so the export keeps questions the page has since dropped
// (it keeps only the latest 200) or that you deleted there; delete them from questions/qlog.json to drop them here.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'questions');
const src = process.argv[2];
if (!src) { console.error('usage: node tools/export-qlog.js <qlog.json>'); process.exit(1); }
let incoming = JSON.parse(fs.readFileSync(src, 'utf8'));
if (!Array.isArray(incoming)) incoming = (incoming && incoming.items) || [];

fs.mkdirSync(OUT, { recursive: true });
const store = path.join(OUT, 'qlog.json');
const all = new Map((fs.existsSync(store) ? JSON.parse(fs.readFileSync(store, 'utf8')) : []).map(e => [e.id, e]));
let added = 0;
for (const e of incoming) if (e && e.id && e.q) { if (!all.has(e.id)) added++; all.set(e.id, e); }
const items = [...all.values()].sort((a, b) => a.ts - b.ts);
fs.writeFileSync(store, JSON.stringify(items, null, 2) + '\n');

const when = ts => new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const groups = new Map();
for (const e of items) {
  const key = e.sec || `${e.course || 'home'}-other`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(e);
}
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.md')) fs.rmSync(path.join(OUT, f));
for (const [key, list] of groups) {
  const title = key.endsWith('-other') ? `Other pages (${key.replace('-other', '')})` : list[list.length - 1].page || key;
  const out = [`# Questions asked: ${title}`, '', `${list.length} question${list.length > 1 ? 's' : ''}, oldest first. Exported from the companion's question log.`, ''];
  for (const e of list) {
    out.push(`## ${e.q}`, '', `*${when(e.ts)}${key.endsWith('-other') && e.page ? ' · ' + e.page : ''}*`, '');
    if (e.prev) out.push(`Follow-up to: ${e.prev}`, '');
    if (e.quote) out.push('> ' + e.quote.replace(/\n/g, '\n> '), '');
    if (e.sum) out.push(`**Summary:** ${e.sum}`, '');
    if (e.a) out.push(e.a, '');
  }
  fs.writeFileSync(path.join(OUT, key + '.md'), out.join('\n'));
}
console.log(`${incoming.length} in the export, ${added} new; ${items.length} kept in questions/qlog.json; ${groups.size} chapter file(s) in questions/`);
