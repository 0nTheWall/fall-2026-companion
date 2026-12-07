// Recovered renderer for the CS 450 / Math 270 companion.
// The original build.js was lost with its container on 10/29; this re-implements its
// conventions (checked against the live page's data) so sections can be re-rendered.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const yaml = require('js-yaml');
const { Marked } = require('marked');
const hljs = require('highlight.js');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hid = s => crypto.createHash('sha1').update(String(s)).digest('base64url').slice(0, 8);
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const plain = h => decode(String(h).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const slug = t => 't-' + plain(t).toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// ---------- markdown ----------
const mathBlock = {
  name: 'mathBlock', level: 'block',
  start(src) { const m = src.match(/(^|\n)\$\$/); return m ? m.index + (m[1] ? 1 : 0) : undefined; },
  tokenizer(src) { const m = /^\$\$([\s\S]+?)\$\$[ \t]*(?:\n+|$)/.exec(src); if (m) return { type: 'mathBlock', raw: m[0], text: m[1].trim() }; },
  renderer(t) { return `<div class="tex-d">${esc(t.text)}</div>\n`; },
};
const mathInline = {
  name: 'mathInline', level: 'inline',
  start(src) { const i = src.search(/(?<!\\)\$/); return i < 0 ? undefined : i; },
  tokenizer(src) { const m = /^\$((?:\\.|[^\\$\n])+?)\$/.exec(src); if (m) return { type: 'mathInline', raw: m[0], text: m[1] }; },
  renderer(t) { return `<span class="tex">${esc(t.text)}</span>`; },
};
function makeMarked() {
  const mk = new Marked({ gfm: true, breaks: false });
  mk.use({ extensions: [mathBlock, mathInline] });
  mk.use({
    renderer: {
      heading(text, level) {
        if (level === 2 || level === 3) return `<h${level} id="${slug(text)}">${text}</h${level}>\n`;
        return `<h${level}>${text}</h${level}>\n`;
      },
      table(header, body) { return `<div class="tablewrap"><table><thead>${header}</thead>${body ? '<tbody>' + body + '</tbody>' : ''}</table></div>\n`; },
      code(code, lang) { // same output as the original build.js
        const l = (lang || '').trim().split(/\s+/)[0];
        let html;
        try { html = l && hljs.getLanguage(l) ? hljs.highlight(code, { language: l }).value : esc(code); } catch (e) { html = esc(code); }
        const label = l ? `<span class="code-lang">${esc(l)}</span>` : '';
        return `<div class="codewrap">${label}<button class="copy" type="button">Copy</button><pre class="code"><code>${html}</code></pre></div>\n`;
      },
    },
  });
  return mk;
}
const MK = makeMarked();
const md = s => MK.parse(String(s || ''));
const mdi = s => MK.parseInline(String(s || ''));

// ---------- acronyms ----------
const ACR = yaml.load(fs.readFileSync(path.join(__dirname, 'acronyms.yaml'), 'utf8'));
function dictFor(cid, secId) {
  const base = Object.assign({}, ACR[cid] || {}, (ACR.overrides || {})[secId] || {});
  const d = {};
  for (const [k, v] of Object.entries(base)) {
    if (Array.isArray(v)) { d[k] = v[0]; d[k + 's'] = v[1]; } else { d[k] = v; if (!(k + 's' in base)) d[k + 's'] = v + 's'; }
  }
  return d;
}
const SKIP = new Set(['code', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'abbr', 'summary']);
const STOP = new Set(['the', 'and', 'for', 'of', 'a', 'an', 'to', 'in', 'on', 'or', 'with', 'lab']);
function keyWords(exp) { return exp.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !STOP.has(w)); }
// scope: { seen:Set } shared across calls; opts.expand=false → abbr-only
function expandAcronyms(html, dict, scope, opts = {}) {
  const expand = opts.expand !== false;
  const keys = Object.keys(dict).sort((a, b) => b.length - a.length);
  if (!keys.length) return html;
  const re = new RegExp('(?<![A-Za-z0-9_\\-])(' + keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9_])', 'g');
  const parts = html.split(/(<[^>]+>)/);
  const stack = [];
  let skipDepth = 0;
  // helper: text following position (across tags) for author-defined / merge checks
  const after = (pi, off) => {
    let s = parts[pi].slice(off);
    for (let j = pi + 1; j < parts.length && s.length < 400; j++) s += parts[j];
    return s;
  };
  const textAfter = (pi, off) => after(pi, off).replace(/<[^>]+>/g, '');
  const before = (pi, off) => {
    let s = parts[pi].slice(0, off);
    for (let j = pi - 1; j >= 0 && s.length < 400; j--) s = parts[j] + s;
    return decode(s.replace(/<[^>]+>/g, ''));
  };
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p) continue;
    if (p[0] === '<') {
      const m = /^<(\/?)([a-zA-Z0-9]+)([^>]*)>$/.exec(p);
      if (!m) continue;
      const [, close, tag0, attrs] = m; const tag = tag0.toLowerCase();
      if (/\/$/.test(attrs) || ['br', 'hr', 'img', 'input'].includes(tag)) continue;
      if (!close) {
        const skip = SKIP.has(tag) || /class="(?:tex|tex-d|call-label)"/.test(attrs);
        stack.push(skip); if (skip) skipDepth++;
      } else {
        const skip = stack.pop(); if (skip) skipDepth--;
      }
      continue;
    }
    if (skipDepth > 0) continue;
    let out = '', last = 0, m;
    re.lastIndex = 0;
    const pending = [];
    while ((m = re.exec(p))) {
      const acr = m[1], exp = dict[acr];
      const first = !scope.seen.has(acr.replace(/s$/, '') ) && !scope.seen.has(acr);
      scope.seen.add(acr); if (dict[acr.replace(/s$/, '')]) scope.seen.add(acr.replace(/s$/, ''));
      let add = '';
      if (expand && first) {
        const kw = keyWords(exp);
        const aft = decode(textAfter(i, m.index + acr.length));
        const pm = /^\s*\(([^)]*)\)?/.exec(aft);
        const bef = before(i, m.index).toLowerCase();
        const definedBefore = kw.length && kw.every(w => bef.slice(-120).includes(w)) && /\(\s*$/.test(bef);
        if (definedBefore) add = '';
        else if (pm && aft.trim().startsWith('(')) {
          const inner = pm[1].toLowerCase();
          if (kw.some(w => inner.includes(w))) add = '';
          else add = { merge: exp };
        } else add = ` (${esc(exp)})`;
      }
      out += p.slice(last, m.index) + `<abbr title="${esc(exp)}">${acr}</abbr>`;
      if (typeof add === 'string') out += add; else if (add && add.merge) pending.push({ at: out.length, exp: add.merge });
      last = m.index + acr.length;
    }
    if (last === 0 && !pending.length) continue;
    out += p.slice(last);
    // merge into an existing parenthesis: find the next "(" after each pending point (may be in a later text part)
    for (const pd of pending.reverse()) {
      const k = out.indexOf('(', pd.at);
      if (k >= 0 && /^\s*$/.test(out.slice(pd.at, k).replace(/<[^>]+>/g, ''))) out = out.slice(0, k + 1) + esc(pd.exp) + ': ' + out.slice(k + 1);
      else {
        // parenthesis lives in a following part (after closing tags)
        let done = false;
        for (let j = i + 1; j < parts.length && !done; j++) {
          if (parts[j][0] === '<') continue;
          const kk = parts[j].indexOf('(');
          if (kk >= 0) { parts[j] = parts[j].slice(0, kk + 1) + esc(pd.exp) + ': ' + parts[j].slice(kk + 1); done = true; }
          else if (parts[j].trim()) break;
        }
      }
    }
    parts[i] = out;
  }
  return parts.join('');
}
function applyBody(html, dict) {
  // scope resets at each h2
  const chunks = html.split(/(?=<h2[ >])/);
  return chunks.map(c => expandAcronyms(c, dict, { seen: new Set() })).join('');
}

// ---------- containers ----------
const CALLOUTS = new Set(['note', 'warn', 'key', 'lab', 'conv', 'os', 'java', 'calc']);
function renderExample(title, inner, kind = 'example') {
  const [q, a] = inner.split(/^\+\+\+[ \t]*$/m);
  const check = kind === 'check';
  return `<div class="example${check ? ' check' : ''}"><div class="ex-head"><span class="ex-label">${check ? 'Check yourself' : 'Worked example'}</span><span class="ex-title">${mdi(title || '')}</span></div><div class="ex-q">${md(q.trim())}</div>` +
    (a !== undefined ? `<details class="ex-a"><summary>${check ? 'Show answer' : 'Show solution'}</summary><div class="ex-a-body">${md(a.trim())}</div></details>` : '') + `</div>`;
}
function renderCallout(type, title, inner) {
  return `<aside class="call call-${type}">${title ? `<div class="call-label">${mdi(title)}</div>` : ''}${md(inner.trim())}</aside>`;
}

// containers + markdown, no acronyms. `out` collects sheet/overview/pitfalls/connect sources.
function renderRaw(body, out = {}) {
  const blocks = [];
  body = body.replace(/^:::(\w+)(?:[ \t]+([^\n]*))?\n([\s\S]*?)^:::[ \t]*$/gm, (_, type, title, inner) => {
    if (['sheet', 'overview', 'pitfalls', 'connect'].includes(type)) { out[type] = inner; return ''; }
    let html;
    if (type === 'example' || type === 'check') html = renderExample(title, inner, type);
    else if (type === 'tool') html = `<div class="tool-slot" data-tool="${esc((title || '').trim())}"></div>`;
    else html = renderCallout(type, title, inner);
    blocks.push(html);
    return `\n\n%%BLK${blocks.length - 1}%%\n\n`;
  });
  let html = md(body);
  return html.replace(/<p>%%BLK(\d+)%%<\/p>\n?/g, (_, n) => blocks[+n] + '\n');
}
// ---------- section ----------
function parseFile(src, cid) {
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(src);
  const meta = yaml.load(fm[1]);
  let body = src.slice(fm[0].length);
  const sec = Object.assign({}, meta);
  const dict = dictFor(cid, meta.id);
  const out = { sheet: '', overview: '', pitfalls: '', connect: '', cards: [], practice: [], vocab: [] };
  // fenced data blocks
  body = body.replace(/^```(cards|practice|vocab)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm, (_, kind, y) => {
    const arr = yaml.load(y) || [];
    if (kind === 'cards') out.cards.push(...arr.map(c => {
      const scope = { seen: new Set() };
      const q = md(c.q), a = md(c.a);
      return { id: `${meta.id}:${c.id || hid(c.q)}`, q: expandAcronyms(q, dict, scope), a: expandAcronyms(a, dict, scope), tag: c.tag || '' };
    }));
    if (kind === 'practice') out.practice.push(...arr.map((p, i) => practiceItem(p, i, meta.id, dict)));
    if (kind === 'vocab') out.vocab.push(...arr.map(v => ({ term: esc(v.term), def: expandAcronyms(mdi(v.def), dict, { seen: new Set() }, { expand: false }), eg: v.eg ? expandAcronyms(mdi(v.eg), dict, { seen: new Set() }, { expand: false }) : '' })));
    return '';
  });
  out.vocab.sort((a, b) => (a.term.toLowerCase() < b.term.toLowerCase() ? -1 : a.term.toLowerCase() > b.term.toLowerCase() ? 1 : 0));
  // containers
  let html = renderRaw(body, out);
  { // repeated heading text ("The problem") would repeat the id: give repeats -2, -3, ... (site/app.js does the same at boot)
    const seen = new Set(), n = {};
    html = html.replace(/<h([23]) id="([^"]+)">/g, (m, l, id) => { let k = id, i = n[id] || 1; while (seen.has(k)) k = `${id}-${++i}`; n[id] = i; seen.add(k); return `<h${l} id="${k}">`; });
  }
  const rawBody = html;
  html = applyBody(html, dict);
  const toc = [...html.matchAll(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)].map(m => ({ id: m[2], l: +m[1], h: m[3], t: plain(m[3]) }));
  const ov = md(out.overview), pf = md(out.pitfalls), cn = md(out.connect), sh = md(out.sheet);
  Object.assign(sec, {
    sheet: expandAcronyms(sh, dict, { seen: new Set() }, { expand: false }),
    overview: expandAcronyms(ov, dict, { seen: new Set() }),
    pitfalls: expandAcronyms(pf, dict, { seen: new Set() }),
    connect: expandAcronyms(cn, dict, { seen: new Set() }),
    toc, body: html, vocab: out.vocab, cards: out.cards, practice: out.practice,
    text: plain([ov, rawBody].join(' ') + ' ' + out.vocab.map(v => plain(v.term) + ' ' + plain(v.def)).join(' ')),
    sheetText: plain(sh), course: cid,
  });
  return sec;
}
function practiceItem(p, i, secId, dict) {
  const t = p.type || 'free';
  const scope = { seen: new Set() };
  const X = h => expandAcronyms(h, dict, scope);
  const o = { id: `${secId}:${p.id || hid(p.q)}`, type: t, q: X(md(p.q)), level: p.level || 2, solution: '' };
  if (t === 'mc') { o.choices = p.choices.map(c => X(mdi(String(c)))); o.answer = p.answer; }
  else if (t === 'num') {
    o.answer = String(p.answer); o.value = Number(p.value !== undefined ? p.value : p.answer);
    if (!isFinite(o.value)) throw new Error(`${secId}: num ${i} needs numeric value`);
    o.tol = p.tol !== undefined ? p.tol : 0.005; o.unit = p.unit || ''; o.answerHtml = mdi(p.answerText || String(p.answer));
  } else o.answer = X(md(p.answer || ''));
  o.solution = X(md(p.solution || ''));
  o.qText = plain(md(p.q)).slice(0, 400);
  // keep the original key order: id,type,q,level,solution,...
  const { id, type, q, level, solution, ...rest } = o;
  return { id, type, q, level, solution, ...rest };
}
module.exports = { renderRaw, parseFile, md, mdi, plain, esc, hid, expandAcronyms, applyBody, dictFor, practiceItem, slug };
