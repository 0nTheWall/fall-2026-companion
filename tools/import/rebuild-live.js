#!/usr/bin/env node
// One-time import (12/4). The live index.html (4.36 MB) is over the 4 MiB download limit, so it was rebuilt here from
//   1. the 12/3 page this repo was split from (version 1796346706-95b2, my exact upload),
//   2. the CS 450 Chapter 7–9 sources (content/sources/), merged with tools/merge.js,
//   3. the JSON-only edits another chat made on 12/3 (tools/import/*-1203b.js), copied from the live page,
// and then checked against the live page's sha256. Writes content/data/ in place.
if (!process.argv.includes('--i-know')) {
  console.error('Already applied on 12/4; content/data/ is the result. Kept as a record of how the repo was checked against the live page.');
  process.exit(1);
}
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const { parseFile } = require('../../content/sources/render.js');
const { mergeSection } = require('../merge.js');
const DD = path.join(ROOT, 'content', 'data');
const rd = p => JSON.parse(fs.readFileSync(path.join(DD, p), 'utf8'));
const wr = (p, o) => fs.writeFileSync(path.join(DD, p), JSON.stringify(o, null, 1) + '\n');

const meta = require('./ds-meta-1203b.js')(rd('ds/meta.json'));
wr('ds/meta.json', meta);
for (const [id, file] of [['ds-ch7', '07-ds-ch7.md'], ['ds-ch8', '08-ds-ch8.md'], ['ds-ch9', '09-ds-ch9.md']]) {
  const src = fs.readFileSync(path.join(ROOT, 'content', 'sources', file), 'utf8');
  wr(`ds/sections/${id}.json`, mergeSection(rd(`ds/sections/${id}.json`), parseFile(src, 'ds'), { order: 'append' }));
}
wr('ds/sections/ds-ch10.json', require('./ds-ch10-1203b.js')(rd('ds/sections/ds-ch10.json')));
wr('ds/appendices/ds-lab.json', require('./ds-lab-1203b.js')(rd('ds/appendices/ds-lab.json')));
console.log('content/data updated');
