#!/usr/bin/env node
// One-time import: split a published companion index.html into the repo's pieces.
//   node tools/split.js path/to/index.html
// Writes site/index.template.html, site/katex-fonts.css, site/styles.css, site/app.js and content/data/**.
// `npm run build` must then reproduce the input byte for byte (minus the host's <!doctype…<body> wrapper, which it strips).
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const input = process.argv[2];
if (!input) { console.error('usage: node tools/split.js index.html'); process.exit(1); }
let html = fs.readFileSync(input, 'utf8');

// The artifact host wraps the page in a skeleton at publish time; a downloaded copy may still have it.
html = require('./host.js').unwrap(html);

const take = (re, name) => {
  const m = re.exec(html);
  if (!m) throw new Error('marker not found: ' + name);
  return m;
};
// 1. first <style> is the embedded KaTeX fonts, the second is the app's stylesheet
const s1 = take(/<style>(@font-face[\s\S]*?)<\/style>/, 'font style');
const fonts = s1[1];
html = html.slice(0, s1.index) + '<style><!--@@KATEX_FONTS@@--></style>' + html.slice(s1.index + s1[0].length);
const after = html.indexOf('<!--@@KATEX_FONTS@@--></style>') + '<!--@@KATEX_FONTS@@--></style>'.length;
const re2 = /<style>([\s\S]*?)<\/style>/g; re2.lastIndex = after;
const s2 = re2.exec(html);
if (!s2) throw new Error('app style not found');
const styles = s2[1];
html = html.slice(0, s2.index) + '<style><!--@@STYLES@@--></style>' + html.slice(s2.index + s2[0].length);
// 2. the data block
const d = take(/(<script id="guide-data" type="application\/json">)([\s\S]*?)(<\/script>)/, 'guide-data');
const raw = d[2];
html = html.slice(0, d.index) + d[1] + '<!--@@GUIDE_DATA@@-->' + d[3] + html.slice(d.index + d[0].length);
// 3. the app script: the inline <script> that contains "// ---- app.js"
const appIdx = html.indexOf('// ---- app.js');
const open = html.lastIndexOf('<script>', appIdx);
const close = html.indexOf('</script>', appIdx);
// the app script may hold a nested '<title>'/'<style>' string (print view), so close is the LAST </script> after app.js
const lastClose = html.lastIndexOf('</script>');
const appJs = html.slice(open + 8, lastClose);
html = html.slice(0, open + 8) + '/*@@APP_JS@@*/' + html.slice(lastClose);

// data: one file per course meta, section and appendix, plus the order
const data = JSON.parse(raw);
if (JSON.stringify(data).replace(/</g, '\\u003c') !== raw) throw new Error('guide-data does not round-trip; the build would not reproduce it');
const DD = path.join(ROOT, 'content', 'data');
fs.rmSync(DD, { recursive: true, force: true });
const order = { top: Object.keys(data), courses: {} };
const write = (rel, obj) => { const p = path.join(DD, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(obj, null, 1) + '\n'); };
for (const [k, v] of Object.entries(data)) if (k !== 'courses') order[k] = v;
for (const [cid, c] of Object.entries(data.courses)) {
  order.courses[cid] = { keys: Object.keys(c), sections: c.sections.map(s => s.id), appendices: c.appendices.map(a => a.id) };
  write(`${cid}/meta.json`, c.meta);
  c.sections.forEach(s => write(`${cid}/sections/${s.id}.json`, s));
  c.appendices.forEach(a => write(`${cid}/appendices/${a.id}.json`, a));
  for (const k of Object.keys(c)) if (!['meta', 'sections', 'appendices'].includes(k)) throw new Error('unexpected course key ' + k);
}
write('order.json', order);

const SITE = path.join(ROOT, 'site');
fs.mkdirSync(SITE, { recursive: true });
fs.writeFileSync(path.join(SITE, 'index.template.html'), html);
fs.writeFileSync(path.join(SITE, 'katex-fonts.css'), fonts);
fs.writeFileSync(path.join(SITE, 'styles.css'), styles);
fs.writeFileSync(path.join(SITE, 'app.js'), appJs);
console.log('template', html.length, 'fonts', fonts.length, 'styles', styles.length, 'app', appJs.length, 'data', raw.length);
