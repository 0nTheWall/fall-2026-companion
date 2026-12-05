// Merge a freshly rendered section into its current JSON (rules in content/sources/README.md).
//  - cards and practice match by id, vocabulary by term; items the source lacks are kept.
//  - order 'inplace' (default): a matched item keeps its current position, new items go at the end in source order.
//    This makes re-rendering an unchanged source a no-op. order 'append' puts every source item after the kept
//    ones; that is how the 12/3 Chapter 7–9 merges were done, and tools/import uses it to reproduce them.
//  - vocabulary is re-sorted by term, case-insensitive (as render.js sorts it).
//  - text (the search index) = the source's text + " term definition" (plain) for each kept vocabulary entry.
//  - sheet/sheetText: a source with no reference sheet (06-w6.md) keeps the current one.
const { plain } = require('../content/sources/render.js');
const lc = s => s.toLowerCase();
const byTerm = (a, b) => (lc(a.term) < lc(b.term) ? -1 : lc(a.term) > lc(b.term) ? 1 : 0);
function mergeList(cur, fresh, key, order) {
  cur = cur || [];
  const freshBy = new Map(fresh.map(x => [x[key], x]));
  const curKeys = new Set(cur.map(x => x[key]));
  const kept = cur.filter(x => !freshBy.has(x[key]));
  let list;
  if (order === 'append') list = kept.concat(fresh);
  else list = cur.map(x => freshBy.get(x[key]) || x).concat(fresh.filter(x => !curKeys.has(x[key])));
  return { list, kept, added: fresh.filter(x => !curKeys.has(x[key])).length };
}
function mergeSection(cur, fresh, { order = 'inplace' } = {}) {
  const out = {};
  const keys = cur ? Object.keys(cur) : Object.keys(fresh);
  for (const k of Object.keys(fresh)) if (!keys.includes(k)) keys.push(k);
  const cards = mergeList(cur && cur.cards, fresh.cards || [], 'id', order);
  const practice = mergeList(cur && cur.practice, fresh.practice || [], 'id', order);
  const vocab = mergeList(cur && cur.vocab, fresh.vocab || [], 'term', order);
  for (const k of keys) {
    if (k === 'cards') out.cards = cards.list;
    else if (k === 'practice') out.practice = practice.list;
    else if (k === 'vocab') out.vocab = vocab.list.slice().sort(byTerm);
    else if (k === 'text') out.text = fresh.text + vocab.kept.map(v => ' ' + plain(v.term) + ' ' + plain(v.def)).join('');
    else if ((k === 'sheet' || k === 'sheetText') && cur && !fresh[k] && cur[k]) out[k] = cur[k];
    else out[k] = k in fresh ? fresh[k] : cur[k];
  }
  const stats = { cardsAdded: cards.added, practiceAdded: practice.added, vocabAdded: vocab.added };
  Object.defineProperty(out, '__stats', { value: stats, enumerable: false });
  return out;
}
module.exports = { mergeSection };
