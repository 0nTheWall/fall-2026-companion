#!/usr/bin/env node
// Render one teaching-page source and merge it into its section JSON.
//   node tools/render-section.js content/sources/08-ds-ch8.md
// The course comes from the section id (ds-… = CS 450, st-… = Math 270). Merge rule (see content/sources/README.md):
// cards/practice replace by id, vocabulary by term; older items the source lacks are kept first; vocabulary is re-sorted.
// Sections that live in a side file (site/files/data/*.js: st-w1…st-w4, st-fin) are NOT handled here yet; see README.md.
const fs = require('fs');
const path = require('path');
const { parseFile } = require('../content/sources/render.js');
const { mergeSection } = require('./merge.js');
const file = process.argv[2];
if (!file) { console.error('usage: node tools/render-section.js content/sources/<file>.md'); process.exit(1); }
const src = fs.readFileSync(file, 'utf8');
let fresh;
for (const cid of ['ds', 'st']) { try { fresh = parseFile(src, cid); if (fresh.id && fresh.id.startsWith(cid + '-')) break; } catch (e) { if (cid === 'st') throw e; } }
const cid = fresh.id.slice(0, 2);
const ROOT = path.join(__dirname, '..');
const side = fs.readdirSync(path.join(ROOT, 'site', 'files', 'data')).some(f => fs.readFileSync(path.join(ROOT, 'site', 'files', 'data', f), 'utf8').includes(`"id":"${fresh.id}"`));
if (side) { console.error(`${fresh.id} is defined in a side file under site/files/data/; edit that file instead (see README.md).`); process.exit(1); }
const out = path.join(ROOT, 'content', 'data', cid, 'sections', fresh.id + '.json');
const live = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
const merged = mergeSection(live, fresh);
const before = live ? JSON.stringify(live) : '';
fs.writeFileSync(out, JSON.stringify(merged, null, 1) + '\n');
const st = merged.__stats;
if (live && JSON.stringify(merged) === before) console.log('unchanged:', fresh.id);
else console.log(`${fresh.id}: ${live ? 'updated' : 'created'}; new cards ${st.cardsAdded}, new practice ${st.practiceAdded}, new vocab ${st.vocabAdded}` +
  (live ? '; changed fields: ' + Object.keys(merged).filter(k => JSON.stringify(merged[k]) !== JSON.stringify(live[k])).join(', ') : ''));
if (!live) console.log(`new section: add "${fresh.id}" to content/data/order.json (courses.${cid}.sections) where it belongs`);
