#!/usr/bin/env node
// Assemble dist/ from site/ and content/data/: the exact page the artifact serves.
//   node tools/build.js            -> dist/index.html (+ dist/data/*.js side files, if any)
//   node tools/build.js --verify X -> also compare dist/index.html with X byte for byte
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DD = path.join(ROOT, 'content', 'data');
const rd = p => JSON.parse(fs.readFileSync(path.join(DD, p), 'utf8'));

const order = rd('order.json');
const data = {};
for (const k of order.top) {
  if (k !== 'courses') { data[k] = order[k]; continue; }
  data.courses = {};
  for (const [cid, o] of Object.entries(order.courses)) {
    const c = {};
    for (const key of o.keys) {
      if (key === 'meta') c.meta = rd(`${cid}/meta.json`);
      else if (key === 'sections') c.sections = o.sections.map(id => rd(`${cid}/sections/${id}.json`));
      else if (key === 'appendices') c.appendices = o.appendices.map(id => rd(`${cid}/appendices/${id}.json`));
    }
    data.courses[cid] = c;
  }
}
const site = f => fs.readFileSync(path.join(ROOT, 'site', f), 'utf8');
let html = site('index.template.html');
const put = (marker, text) => {
  const i = html.indexOf(marker);
  if (i < 0 || html.indexOf(marker, i + 1) >= 0) throw new Error('marker must appear exactly once: ' + marker);
  html = html.slice(0, i) + text + html.slice(i + marker.length);
};
put('<!--@@KATEX_FONTS@@-->', site('katex-fonts.css'));
put('<!--@@STYLES@@-->', site('styles.css'));
put('<!--@@GUIDE_DATA@@-->', JSON.stringify(data).replace(/</g, '\\u003c'));
put('/*@@APP_JS@@*/', site('app.js'));

const DIST = path.join(ROOT, 'dist');
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'index.html'), html);
// side files the page loads by relative path (site/files/** is copied as is)
const FILES = path.join(ROOT, 'site', 'files');
if (fs.existsSync(FILES)) fs.cpSync(FILES, DIST, { recursive: true });
// the artifact also serves the sources under src/, so the next editor can re-render from them
fs.cpSync(path.join(ROOT, 'content', 'sources'), path.join(DIST, 'src'), { recursive: true });

// sha256 of every file as the artifact will serve it (index.html wrapped by the host), to compare with list_files
const crypto = require('crypto');
const { wrap } = require('./host.js');
const sums = [];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) return walk(p);
  const rel = path.relative(DIST, p).split(path.sep).join('/');
  let buf = fs.readFileSync(p);
  if (rel === 'index.html') buf = Buffer.from(wrap(buf.toString('utf8')));
  sums.push([rel, buf.length, crypto.createHash('sha256').update(buf).digest('hex')]);
});
walk(DIST);
sums.sort((a, b) => a[0].localeCompare(b[0]));
fs.writeFileSync(path.join(ROOT, 'dist.sha256'), sums.map(s => `${s[2]}  ${s[1]}  ${s[0]}`).join('\n') + '\n');
const idx = Buffer.byteLength(html);
console.log(`dist/index.html ${idx} bytes (served: ${sums.find(s => s[0] === 'index.html')[1]}); ${sums.length} files; checksums in dist.sha256`);
if (idx > 4 * 1024 * 1024) console.log('note: index.html is over 4 MiB, so the artifact tools cannot download it whole. This repo is the copy to edit.');

const v = process.argv.indexOf('--verify');
if (v > 0) {
  const ref = require('./host.js').unwrap(fs.readFileSync(process.argv[v + 1], 'utf8'));
  if (ref === html) console.log('verify: identical to', process.argv[v + 1]);
  else {
    let i = 0; while (i < ref.length && ref[i] === html[i]) i++;
    console.log('verify: DIFFERENT at char', i, '\n ref :', JSON.stringify(ref.slice(i - 60, i + 80)), '\n ours:', JSON.stringify(html.slice(i - 60, i + 80)));
    process.exit(1);
  }
}
