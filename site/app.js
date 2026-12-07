
// ---- util.js
'use strict';
const TOOLS = {}; // registered by tools-*.js, used by app.js
function registerTool(name, meta, mount) { TOOLS[name] = Object.assign({ name, mount }, meta); }
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const escH = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat(Infinity)) {
    if (k === null || k === undefined || k === false) continue;
    el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}
const SVGNS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat(Infinity)) if (k) el.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return el;
}
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function fmt(x, d = 4) {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  if (!isFinite(x)) return x > 0 ? '∞' : '−∞';
  if (x !== 0 && (Math.abs(x) < 1e-4 || Math.abs(x) >= 1e7)) return x.toExponential(2);
  const r = Number(x.toFixed(d));
  return String(r);
}
let toastTimer;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

// ---------- dates ----------
const DAY = 86400000;
function parseDate(str) { const [y, m, d] = str.split('-').map(Number); return new Date(y, m - 1, d); }
function today0() { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
function dayNum(d = new Date()) { return Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(2026, 0, 1).getTime()) / DAY); }
function daysUntil(dateStr) { return Math.round((parseDate(dateStr) - today0()) / DAY); }
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function shortDate(dateStr) { const d = parseDate(dateStr); return `${WD[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`; }
function relDays(n) { return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? `in ${n} days` : `${-n} days ago`; }

// ---------- math rendering ----------
const pendingMath = new Set();
function renderMath(root) {
  if (!root) return;
  if (!window.katex) { pendingMath.add(root); return; }
  for (const el of root.querySelectorAll('.tex:not([data-r]), .tex-d:not([data-r])')) {
    const tex = el.textContent;
    try { katex.render(tex, el, { displayMode: el.classList.contains('tex-d'), throwOnError: false, strict: 'ignore', trust: false }); }
    catch (e) { el.classList.add('tex-raw'); }
    el.setAttribute('data-r', '1');
  }
}
window.__katexReady = () => { for (const r of pendingMath) if (r.isConnected) renderMath(r); pendingMath.clear(); };

// Minimal markdown for runtime (Claude-generated) text. Math in $...$ / $$...$$ becomes .tex spans.
function mdLite(src) {
  src = String(src || '');
  const stash = [];
  const keep = html => `\u0000${stash.push(html) - 1}\u0000`;
  src = src.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, l, c) => keep(`<div class="codewrap"><pre class="code"><code>${escH(c)}</code></pre></div>`));
  src = src.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => keep(`<span class="tex-d">${escH(t.trim())}</span>`));
  src = src.replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => keep(`<span class="tex-d">${escH(t.trim())}</span>`));
  src = src.replace(/\\\(([\s\S]+?)\\\)/g, (_, t) => keep(`<span class="tex">${escH(t)}</span>`));
  src = src.replace(/(?<!\\)\$(?!\s)((?:\\.|[^\\$\n])+?)(?<!\s)\$/g, (_, t) => keep(`<span class="tex">${escH(t)}</span>`));
  src = src.replace(/`([^`\n]+)`/g, (_, c) => keep(`<code>${escH(c)}</code>`));
  src = escH(src).replace(/\\\$/g, '$');
  src = src.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  const blocks = src.split(/\n{2,}/);
  const html = blocks.map(b => {
    const lines = b.split('\n');
    if (lines.every(l => /^\s*[-*]\s+/.test(l))) return '<ul>' + lines.map(l => `<li>${l.replace(/^\s*[-*]\s+/, '')}</li>`).join('') + '</ul>';
    if (lines.every(l => /^\s*\d+[.)]\s+/.test(l))) return '<ol>' + lines.map(l => `<li>${l.replace(/^\s*\d+[.)]\s+/, '')}</li>`).join('') + '</ol>';
    if (/^#{1,4}\s/.test(b)) return `<h4>${b.replace(/^#{1,4}\s/, '')}</h4>`;
    return `<p>${b.replace(/\n/g, '<br>')}</p>`;
  }).join('');
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => stash[+i]);
}

// ---------- numeric answer parsing (fractions, simple arithmetic, sqrt, exp) ----------
function evalExpr(str) {
  let s = String(str).trim().toLowerCase().replace(/×/g, '*').replace(/−/g, '-').replace(/\s+/g, '').replace(/,/g, '');
  if (!s) return NaN;
  let pct = false;
  if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
  let i = 0;
  const peek = () => s[i];
  function num() {
    const m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(s.slice(i));
    if (!m) throw new Error('num');
    i += m[0].length; return parseFloat(m[0]);
  }
  function atom() {
    if (peek() === '(') { i++; const v = expr(); if (peek() !== ')') throw new Error(')'); i++; return v; }
    if (peek() === '-') { i++; return -atom(); }
    if (peek() === '+') { i++; return atom(); }
    for (const [name, fn] of [['sqrt', Math.sqrt], ['exp', Math.exp], ['ln', Math.log], ['log', Math.log]]) {
      if (s.startsWith(name, i)) { i += name.length; return fn(atom()); }
    }
    if (s.startsWith('pi', i)) { i += 2; return Math.PI; }
    if (peek() === 'e' && !/\d/.test(s[i + 1] || '')) { i++; return Math.E; }
    return num();
  }
  function pow() { let b = atom(); if (peek() === '^') { i++; const e = pow(); b = Math.pow(b, e); } return b; }
  function term() { let v = pow(); while (peek() === '*' || peek() === '/') { const op = s[i++]; const r = pow(); v = op === '*' ? v * r : v / r; } return v; }
  function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? v + r : v - r; } return v; }
  try { const v = expr(); if (i !== s.length) return NaN; return pct ? v / 100 : v; } catch (e) { return NaN; }
}
function numMatches(input, value, tol) {
  const x = evalExpr(input);
  if (!isFinite(x)) return null;
  if (value === 0) return Math.abs(x) <= (tol < 1 ? tol : 1e-9);
  return Math.abs(x - value) <= Math.max(Math.abs(value) * tol, 1e-12);
}

// ---------- seeded RNG ----------
function rng(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- probability helpers ----------
function erf(x) { // Abramowitz-Stegun 7.1.26 refined via series for small x
  const sign = x < 0 ? -1 : 1; x = Math.abs(x);
  if (x < 2.5) { let sum = x, term = x, n = 0; while (Math.abs(term) > 1e-15 && n < 200) { n++; term *= -x * x / n; sum += term / (2 * n + 1); } return sign * 2 / Math.sqrt(Math.PI) * sum; }
  const t = 1 / (1 + 0.5 * x);
  const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return sign * y;
}
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function PhiInv(p) { // Acklam
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
  const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
  const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  const pl = 0.02425; let q, r;
  if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - pl) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function lnFact(n) { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; }
const lnC = (n, k) => lnFact(n) - lnFact(k) - lnFact(n - k);
function choose(n, k) { if (k < 0 || k > n) return 0; return Math.round(Math.exp(lnC(n, k))); }
const binomPmf = (k, n, p) => (k < 0 || k > n) ? 0 : Math.exp(lnC(n, k) + (k ? k * Math.log(p) : 0) + ((n - k) ? (n - k) * Math.log(1 - p) : 0));
const poisPmf = (k, l) => k < 0 ? 0 : Math.exp(-l + k * Math.log(l) - lnFact(k));
function normalSample(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// ---------- SVG chart helpers ----------
function niceTicks(lo, hi, n = 5) {
  const span = hi - lo || 1; const step0 = span / n; const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(x => x >= step0) || mag * 10;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Number(v.toFixed(10)));
  return out;
}
function chartFrame(w, hgt, pad) {
  const svg = s('svg', { class: 'viz', viewBox: `0 0 ${w} ${hgt}`, role: 'img' });
  return { svg, w, h: hgt, pad, iw: w - pad.l - pad.r, ih: hgt - pad.t - pad.b };
}
function axes(f, xs, ys, xl, yl) {
  const g = s('g');
  g.append(s('line', { class: 'axis', x1: f.pad.l, y1: f.pad.t + f.ih, x2: f.pad.l + f.iw, y2: f.pad.t + f.ih }));
  for (const t of xs.ticks) { const x = xs(t); g.append(s('line', { class: 'axis', x1: x, x2: x, y1: f.pad.t + f.ih, y2: f.pad.t + f.ih + 4 }), s('text', { x, y: f.pad.t + f.ih + 16, 'text-anchor': 'middle', text: xs.fmt ? xs.fmt(t) : fmt(t, 3) })); }
  for (const t of ys.ticks) { const y = ys(t); g.append(s('line', { class: 'grid', x1: f.pad.l, x2: f.pad.l + f.iw, y1: y, y2: y }), s('text', { x: f.pad.l - 6, y: y + 4, 'text-anchor': 'end', text: ys.fmt ? ys.fmt(t) : fmt(t, 3) })); }
  if (xl) g.append(s('text', { x: f.pad.l + f.iw / 2, y: f.h - 2, 'text-anchor': 'middle', text: xl }));
  if (yl) g.append(s('text', { x: 12, y: f.pad.t + f.ih / 2, 'text-anchor': 'middle', transform: `rotate(-90 12 ${f.pad.t + f.ih / 2})`, text: yl }));
  f.svg.append(g);
}
function scale(d0, d1, r0, r1) { const f = v => r0 + (v - d0) / (d1 - d0 || 1) * (r1 - r0); f.inv = r => d0 + (r - r0) / (r1 - r0) * (d1 - d0); return f; }

// ---------- small UI builders for tools ----------
function slider(label, min, max, step, value, onInput, fmtFn) {
  const id = 'r' + Math.random().toString(36).slice(2, 8);
  const out = h('output', { for: id }, fmtFn ? fmtFn(value) : value);
  const inp = h('input', { type: 'range', id, min, max, step, value });
  inp.addEventListener('input', () => { out.textContent = fmtFn ? fmtFn(+inp.value) : inp.value; onInput(+inp.value); });
  const f = h('label', { class: 'field', for: id }, h('span', null, label, ' ', out), inp);
  f.input = inp; f.set = v => { inp.value = v; out.textContent = fmtFn ? fmtFn(+v) : v; };
  return f;
}
function select(label, options, value, onChange) {
  const id = 's' + Math.random().toString(36).slice(2, 8);
  const sel = h('select', { id }, options.map(([v, t]) => h('option', { value: v, selected: v === value ? true : undefined }, t)));
  sel.addEventListener('change', () => onChange(sel.value));
  const f = h('label', { class: 'field', for: id }, label, sel); f.input = sel; return f;
}
function numInput(label, value, onChange, attrs = {}) {
  const id = 'n' + Math.random().toString(36).slice(2, 8);
  const inp = h('input', Object.assign({ type: 'number', id, value, class: 'inp' }, attrs));
  inp.addEventListener('input', () => { const v = parseFloat(inp.value); if (isFinite(v)) onChange(v); });
  const f = h('label', { class: 'field', for: id }, label, inp); f.input = inp; return f;
}
function toolShell(kicker, title, note) {
  const body = h('div', { class: 'tool-body' });
  const el = h('section', { class: 'tool' }, h('div', { class: 'tool-head' }, h('b', null, title), h('span', { class: 'tool-kicker' }, kicker)), body);
  if (note) body.append(h('p', { class: 'hint', style: { margin: 0 } }, note));
  return { el, body };
}

// ---- store.js
// Progress storage. Order of preference:
//  1. artifact database, owner → progress/<doc> (Claude can read it back later),
//     other signed-in viewers → their private data/users/<id>/<doc>
//  2. this browser only (localStorage)
const meaningful = o => Object.values(o || {}).some(v => v && (Array.isArray(v) ? v.length > 0 : typeof v === 'object' ? Object.keys(v).length > 0 : true));
const DOCS = ['cards-ds', 'cards-st', 'practice-ds', 'practice-st', 'log', 'planner', 'gen-ds', 'gen-st', 'qlog'];
const Store = {
  mode: 'starting', // 'db' | 'local' | 'none'
  cache: {},
  refs: {},
  writing: {},
  dirty: {},
  timers: {},
  listeners: [],
  onChange(fn) { this.listeners.push(fn); },
  emit() { for (const fn of this.listeners) try { fn(); } catch (e) { console.error(e); } },
  get(doc) { return this.cache[doc] || (this.cache[doc] = {}); },
  init() {
    for (const d of DOCS) this.cache[d] = lsGet('sg:' + d, {}) || {};
    this.mode = 'local';
    this.connect();
  },
  async connect() {
    if (!window.claude || typeof window.claude.use !== 'function') { this.mode = this.probeLocal() ? 'local' : 'none'; this.emit(); return; }
    let db = null, user = null;
    try { [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); } catch (e) { }
    if (!db) { this.mode = this.probeLocal() ? 'local' : 'none'; this.emit(); return; }
    let owner = false, uid = null;
    try { owner = user ? await user.isOwner() : false; uid = user ? await user.id() : null; } catch (e) { }
    let prefix;
    if (owner) prefix = 'progress/';
    else if (uid) prefix = 'data/users/' + uid + '/';
    else { this.mode = this.probeLocal() ? 'local' : 'none'; this.emit(); return; }
    try {
      for (const d of DOCS) this.refs[d] = db.doc(prefix + d);
      const snaps = await Promise.all(DOCS.map(d => this.refs[d].get()));
      const migrate = [];
      DOCS.forEach((d, i) => {
        const sn = snaps[i];
        if (sn.exists) { this.cache[d] = JSON.parse(JSON.stringify(sn.data() || {})); lsSet('sg:' + d, this.cache[d]); }
        else if (meaningful(this.cache[d])) migrate.push(d);
      });
      this.mode = 'db';
      this.emit();
      for (const d of migrate) this.save(d);
    } catch (e) {
      console.warn('db unavailable', e);
      this.refs = {};
      this.mode = this.probeLocal() ? 'local' : 'none';
      this.emit();
    }
  },
  probeLocal() { try { localStorage.setItem('sg:probe', '1'); localStorage.removeItem('sg:probe'); return true; } catch (e) { return false; } },
  save(doc) {
    lsSet('sg:' + doc, this.cache[doc]);
    if (this.mode !== 'db' || !this.refs[doc]) return;
    this.dirty[doc] = true;
    clearTimeout(this.timers[doc]);
    this.timers[doc] = setTimeout(() => this.flush(doc), 700);
  },
  async flush(doc) {
    if (this.writing[doc] || !this.dirty[doc]) return;
    this.writing[doc] = true; this.dirty[doc] = false;
    try { await this.refs[doc].set(JSON.parse(JSON.stringify(this.cache[doc]))); }
    catch (e) {
      console.warn('write failed', doc, e);
      if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) { this.mode = 'local'; this.emit(); toast('Progress is now saved in this browser only.'); }
      else if (e && e.code === 'quota_exceeded') toast('Progress storage is full. Clear old generated problems to free space.');
      else if (e && e.code === 'unavailable') { this.dirty[doc] = true; setTimeout(() => this.flush(doc), 1500 + Math.random() * 1500); }
    } finally {
      this.writing[doc] = false;
      if (this.dirty[doc]) setTimeout(() => this.flush(doc), 300);
    }
  },
  label() {
    return this.mode === 'db' ? ['ok', 'Progress synced to your account'] :
      this.mode === 'local' ? ['local', 'Progress saved in this browser only'] :
        this.mode === 'starting' ? ['', 'Connecting…'] : ['', 'Progress is not being saved'];
  }
};

// ---- tools-st.js
// ================= Probability & Statistics tools =================
(function () {
  const q = x => 1 - x;
  const DISTS = {
    bern: { label: 'Bernoulli(p)', discrete: true, params: [['p', 'p', 0.01, 0.99, 0.01, 0.3]],
      range: P => [0, 1], pmf: (k, P) => k === 1 ? P.p : k === 0 ? 1 - P.p : 0, mean: P => P.p, vr: P => P.p * (1 - P.p),
      tex: 'P(X=1)=p,\\; P(X=0)=1-p', py: (P) => `bernoulli.pmf(k, ${P.p})` },
    binom: { label: 'Binomial(n, p)', discrete: true, params: [['n', 'n', 1, 40, 1, 10], ['p', 'p', 0.01, 0.99, 0.01, 0.3]],
      range: P => [0, P.n], pmf: (k, P) => binomPmf(k, P.n, P.p), mean: P => P.n * P.p, vr: P => P.n * P.p * (1 - P.p),
      tex: 'P(X=k)=\\binom{n}{k}p^k(1-p)^{n-k}', py: P => `binom.pmf(k, ${P.n}, ${P.p})` },
    geomT: { label: 'Geometric(p) — trials until 1st success (your course)', discrete: true, params: [['p', 'p', 0.05, 0.95, 0.01, 0.3]],
      range: P => [1, Math.max(4, Math.ceil(Math.log(0.002) / Math.log(1 - P.p)))], pmf: (k, P) => k >= 1 ? Math.pow(1 - P.p, k - 1) * P.p : 0, mean: P => 1 / P.p, vr: P => (1 - P.p) / (P.p * P.p),
      tex: 'P(X=k)=(1-p)^{k-1}p,\\; k=1,2,\\dots', py: P => `geom.pmf(k, ${P.p})` },
    geomF: { label: 'Geometric(p) — failures before 1st success (MIT 18.05)', discrete: true, params: [['p', 'p', 0.05, 0.95, 0.01, 0.3]],
      range: P => [0, Math.max(3, Math.ceil(Math.log(0.002) / Math.log(1 - P.p)) - 1)], pmf: (k, P) => k >= 0 ? Math.pow(1 - P.p, k) * P.p : 0, mean: P => (1 - P.p) / P.p, vr: P => (1 - P.p) / (P.p * P.p),
      tex: 'P(Y=k)=(1-p)^{k}p,\\; k=0,1,2,\\dots', py: P => `geom.pmf(k, ${P.p}, loc=-1)` },
    pois: { label: 'Poisson(λ)', discrete: true, params: [['l', 'λ', 0.2, 20, 0.1, 3]],
      range: P => [0, Math.ceil(P.l + 4 * Math.sqrt(P.l) + 4)], pmf: (k, P) => poisPmf(k, P.l), mean: P => P.l, vr: P => P.l,
      tex: 'P(X=k)=e^{-\\lambda}\\dfrac{\\lambda^k}{k!}', py: P => `poisson.pmf(k, ${P.l})` },
    dunif: { label: 'Discrete uniform{a..b}', discrete: true, params: [['a', 'a', 0, 10, 1, 1], ['b', 'b', 1, 20, 1, 6]],
      range: P => [P.a, Math.max(P.a, P.b)], pmf: (k, P) => (k >= P.a && k <= P.b) ? 1 / (P.b - P.a + 1) : 0, mean: P => (P.a + P.b) / 2, vr: P => ((P.b - P.a + 1) ** 2 - 1) / 12,
      tex: 'P(X=k)=\\dfrac{1}{b-a+1}', py: P => `randint.pmf(k, ${P.a}, ${P.b + 1})` },
    unif: { label: 'Uniform(a, b) — continuous', discrete: false, params: [['a', 'a', -5, 5, 0.5, 0], ['b', 'b', -4, 10, 0.5, 4]],
      range: P => [P.a - (P.b - P.a) * 0.15, P.b + (P.b - P.a) * 0.15], pdf: (x, P) => (x >= P.a && x <= P.b) ? 1 / (P.b - P.a) : 0, cdf: (x, P) => clamp((x - P.a) / (P.b - P.a), 0, 1), mean: P => (P.a + P.b) / 2, vr: P => (P.b - P.a) ** 2 / 12,
      tex: 'f(x)=\\dfrac{1}{b-a}\\text{ on }[a,b]', py: P => `uniform.cdf(x, loc=${P.a}, scale=${P.b - P.a})` },
    expo: { label: 'Exponential(λ) — rate λ', discrete: false, params: [['l', 'λ (rate)', 0.1, 5, 0.1, 1]],
      range: P => [0, 6 / P.l], pdf: (x, P) => x < 0 ? 0 : P.l * Math.exp(-P.l * x), cdf: (x, P) => x < 0 ? 0 : 1 - Math.exp(-P.l * x), mean: P => 1 / P.l, vr: P => 1 / (P.l * P.l),
      tex: 'f(x)=\\lambda e^{-\\lambda x},\\; F(x)=1-e^{-\\lambda x}', py: P => `expon.cdf(x, scale=${fmt(1 / P.l, 4)})   # scale = 1/λ, not λ` },
    norm: { label: 'Normal(μ, σ)', discrete: false, params: [['m', 'μ', -10, 10, 0.5, 0], ['s', 'σ', 0.2, 6, 0.1, 1]],
      range: P => [P.m - 4 * P.s, P.m + 4 * P.s], pdf: (x, P) => phi((x - P.m) / P.s) / P.s, cdf: (x, P) => Phi((x - P.m) / P.s), mean: P => P.m, vr: P => P.s * P.s,
      tex: 'f(x)=\\dfrac{1}{\\sigma\\sqrt{2\\pi}}e^{-(x-\\mu)^2/2\\sigma^2}', py: P => `norm.cdf(x, ${P.m}, ${P.s})   # 2nd arg is σ, not σ²` },
  };

  registerTool('dist', { course: 'st', sec: 'st-w4', title: 'Distribution explorer', blurb: 'Every named distribution in the course: move the parameters, shade P(a ≤ X ≤ b), compare the two geometric conventions.' }, () => {
    const { el, body } = toolShell('Weeks 3–4', 'Distribution explorer', 'Pick a distribution, drag its parameters, then set a and b to shade a probability.');
    const state = { d: 'binom', P: {}, a: 2, b: 4, view: 'pmf' };
    const ctr = h('div', { class: 'tool-controls' });
    const paramBox = h('div', { class: 'tool-controls' });
    const out = h('div', { class: 'tool-out' });
    const chart = h('div', { class: 'vizwrap' });
    const aF = numInput('a', state.a, v => { state.a = v; draw(); }, { step: 'any' });
    const bF = numInput('b', state.b, v => { state.b = v; draw(); }, { step: 'any' });
    const dSel = select('Distribution', Object.entries(DISTS).map(([k, d]) => [k, d.label]), state.d, v => { state.d = v; setParams(); draw(); });
    const vSel = select('Show', [['pmf', 'PMF / PDF'], ['cdf', 'CDF']], 'pmf', v => { state.view = v; draw(); });
    ctr.append(dSel, vSel, aF, bF);
    function setParams() {
      const D = DISTS[state.d]; paramBox.innerHTML = ''; state.P = {};
      for (const [k, label, mn, mx, st, def] of D.params) { state.P[k] = def; paramBox.append(slider(label, mn, mx, st, def, v => { state.P[k] = v; draw(); })); }
      if (state.d === 'geomT') { state.a = 1; state.b = 3; } else if (state.d === 'norm') { state.a = -1; state.b = 1; } else if (state.d === 'expo') { state.a = 0; state.b = 1; }
      aF.input.value = state.a; bF.input.value = state.b;
    }
    function draw() {
      const D = DISTS[state.d], P = state.P;
      if (state.d === 'unif' && P.b <= P.a) P.b = P.a + 0.5;
      if (state.d === 'dunif' && P.b < P.a) P.b = P.a;
      const [lo, hi] = D.range(P);
      const f = chartFrame(640, 270, { l: 46, r: 12, t: 12, b: 34 });
      let prob;
      if (D.discrete) {
        const ks = []; for (let k = Math.floor(lo); k <= hi; k++) ks.push(k);
        const vals = ks.map(k => D.pmf(k, P));
        const cum = []; vals.reduce((acc, v, i) => (cum[i] = acc + v), 0);
        const ys = state.view === 'cdf' ? cum : vals;
        const ymax = state.view === 'cdf' ? 1 : Math.max(...vals) * 1.12;
        const x = scale(lo - 0.6, hi + 0.6, f.pad.l, f.pad.l + f.iw); const y = scale(0, ymax, f.pad.t + f.ih, f.pad.t);
        x.ticks = ks.length > 22 ? ks.filter(k => k % Math.ceil(ks.length / 12) === 0) : ks; y.ticks = niceTicks(0, ymax, 4);
        axes(f, x, y, 'k', state.view === 'cdf' ? 'P(X ≤ k)' : 'P(X = k)');
        const bw = Math.max(2, Math.min(28, f.iw / ks.length * 0.7));
        ks.forEach((k, i) => { const inside = k >= state.a && k <= state.b; f.svg.append(s('rect', { class: 'bar' + (inside ? ' sel' : ' dim'), x: x(k) - bw / 2, y: y(ys[i]), width: bw, height: Math.max(0, y(0) - y(ys[i])) }, s('title', { text: `k=${k}: ${fmt(ys[i], 5)}` }))); });
        prob = ks.reduce((acc, k, i) => acc + (k >= state.a && k <= state.b ? vals[i] : 0), 0);
        // tail beyond plotted range for geometric/poisson
      } else {
        const N = 240, xs = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N);
        const ys = xs.map(t => state.view === 'cdf' ? D.cdf(t, P) : D.pdf(t, P));
        const ymax = state.view === 'cdf' ? 1 : Math.max(...ys) * 1.12;
        const x = scale(lo, hi, f.pad.l, f.pad.l + f.iw); const y = scale(0, ymax, f.pad.t + f.ih, f.pad.t);
        x.ticks = niceTicks(lo, hi, 8); y.ticks = niceTicks(0, ymax, 4);
        axes(f, x, y, 'x', state.view === 'cdf' ? 'F(x)' : 'f(x)');
        if (state.view !== 'cdf') {
          const a = clamp(Math.min(state.a, state.b), lo, hi), b = clamp(Math.max(state.a, state.b), lo, hi);
          const seg = xs.filter(t => t >= a && t <= b); if (seg.length) { let d = `M${x(a)},${y(0)} ` + [a, ...seg, b].map(t => `L${x(t)},${y(D.pdf(t, P))}`).join(' ') + ` L${x(b)},${y(0)} Z`; f.svg.append(s('path', { class: 'area', d })); }
        }
        f.svg.append(s('path', { class: 'curve', d: xs.map((t, i) => (i ? 'L' : 'M') + x(t) + ',' + y(ys[i])).join(' ') }));
        for (const v of [state.a, state.b]) if (v >= lo && v <= hi) f.svg.append(s('line', { class: 'ref', x1: x(v), x2: x(v), y1: f.pad.t, y2: f.pad.t + f.ih }));
        prob = D.cdf(Math.max(state.a, state.b), P) - D.cdf(Math.min(state.a, state.b), P);
      }
      chart.innerHTML = ''; chart.append(f.svg);
      const m = D.mean(P), v = D.vr(P);
      out.innerHTML = '';
      out.append(h('div', { class: 'kv' },
        h('span', null, 'E[X] = ', h('b', null, fmt(m))), h('span', null, 'Var(X) = ', h('b', null, fmt(v))), h('span', null, 'SD = ', h('b', null, fmt(Math.sqrt(v)))),
        h('span', null, D.discrete ? `P(${state.a} ≤ X ≤ ${state.b}) = ` : `P(${state.a} < X < ${state.b}) = `, h('b', null, fmt(prob, 5)))),
        h('div', { html: `<span class="tex-d">${escH(D.tex)}</span>` }),
        h('div', { class: 'hint' }, 'SciPy: ', h('code', null, D.py(P))));
      renderMath(out);
    }
    setParams();
    body.append(ctr, paramBox, chart, out);
    draw();
    return el;
  });

  // ---------- CLT ----------
  const PARENTS = {
    unif: { label: 'Uniform(0, 1)', mu: 0.5, v: 1 / 12, draw: r => r() },
    expo: { label: 'Exponential(1) — skewed', mu: 1, v: 1, draw: r => -Math.log(1 - r()) },
    bern: { label: 'Bernoulli(0.2) — coin', mu: 0.2, v: 0.16, draw: r => r() < 0.2 ? 1 : 0 },
    die: { label: 'Fair die', mu: 3.5, v: 35 / 12, draw: r => 1 + Math.floor(r() * 6) },
    skew: { label: 'Lopsided: 0,1,2,10 w.p. .5,.2,.2,.1', mu: 1.6, v: 8.44, draw: r => { const u = r(); return u < 0.5 ? 0 : u < 0.7 ? 1 : u < 0.9 ? 2 : 10; } },
  };
  registerTool('clt', { course: 'st', sec: 'st-w6', title: 'Central Limit Theorem simulator', blurb: 'Average n draws from a lopsided distribution, many times over, and watch the averages pile up into a normal curve.' }, () => {
    const { el, body } = toolShell('Week 6', 'Central Limit Theorem simulator', 'Each sample is n draws from the parent distribution; we record its mean. Repeat many times. The histogram is the sampling distribution of the mean; the curve is the CLT prediction N(μ, σ²/n).');
    const st = { p: 'expo', n: 5, reps: 2000, seed: 1 };
    const out = h('div', { class: 'tool-out' }); const chart = h('div', { class: 'vizwrap' });
    body.append(h('div', { class: 'tool-controls' },
      select('Parent distribution', Object.entries(PARENTS).map(([k, v]) => [k, v.label]), st.p, v => { st.p = v; draw(); }),
      slider('Sample size n', 1, 100, 1, st.n, v => { st.n = v; draw(); }),
      select('Number of samples', [['500', '500'], ['2000', '2,000'], ['10000', '10,000']], '2000', v => { st.reps = +v; draw(); }),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.seed++; draw(); } }, 'Draw again')), chart, out);
    function draw() {
      const P = PARENTS[st.p]; const r = rng(st.seed * 7919 + st.n);
      const means = new Float64Array(st.reps);
      for (let i = 0; i < st.reps; i++) { let sum = 0; for (let j = 0; j < st.n; j++) sum += P.draw(r); means[i] = sum / st.n; }
      const se = Math.sqrt(P.v / st.n);
      let lo = Math.min(...means), hi = Math.max(...means);
      lo = Math.min(lo, P.mu - 4 * se); hi = Math.max(hi, P.mu + 4 * se);
      const bins = st.n === 1 && (st.p === 'bern' || st.p === 'die' || st.p === 'skew') ? Math.min(60, Math.round(hi - lo) + 1) : 40;
      const bw = (hi - lo) / bins; const counts = new Array(bins).fill(0);
      for (const m of means) counts[Math.min(bins - 1, Math.floor((m - lo) / bw))]++;
      const dens = counts.map(c => c / (st.reps * bw));
      const curve = t => phi((t - P.mu) / se) / se;
      const ymax = Math.max(...dens, curve(P.mu)) * 1.1;
      const f = chartFrame(640, 260, { l: 46, r: 12, t: 12, b: 34 });
      const x = scale(lo, hi, f.pad.l, f.pad.l + f.iw), y = scale(0, ymax, f.pad.t + f.ih, f.pad.t);
      x.ticks = niceTicks(lo, hi, 8); y.ticks = niceTicks(0, ymax, 4);
      axes(f, x, y, 'sample mean x̄', 'density');
      counts.forEach((c, i) => f.svg.append(s('rect', { class: 'bar', x: x(lo + i * bw) + 0.5, y: y(dens[i]), width: Math.max(0.5, x(lo + bw) - x(lo) - 1), height: y(0) - y(dens[i]) })));
      const xs = Array.from({ length: 200 }, (_, i) => lo + (hi - lo) * i / 199);
      f.svg.append(s('path', { class: 'curve', d: xs.map((t, i) => (i ? 'L' : 'M') + x(t) + ',' + y(curve(t))).join(' ') }));
      f.svg.append(s('line', { class: 'ref', x1: x(P.mu), x2: x(P.mu), y1: f.pad.t, y2: f.pad.t + f.ih }));
      chart.innerHTML = ''; chart.append(f.svg);
      const mm = means.reduce((a, b) => a + b, 0) / st.reps; const sd = Math.sqrt(means.reduce((a, b) => a + (b - mm) ** 2, 0) / (st.reps - 1));
      out.innerHTML = '';
      out.append(h('div', { class: 'kv' }, h('span', null, 'μ = ', h('b', null, fmt(P.mu))), h('span', null, 'mean of the x̄ values = ', h('b', null, fmt(mm))),
        h('span', null, 'σ/√n = ', h('b', null, fmt(se))), h('span', null, 'SD of the x̄ values = ', h('b', null, fmt(sd)))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, st.n < 5 ? 'Small n: the histogram still looks like the parent. Push n up.' : st.n >= 30 ? 'n ≥ 30: even the skewed parents give a near-normal histogram. The spread shrinks like 1/√n.' : 'The skew is fading as n grows. Compare n = 5, 20, 50.'));
    }
    draw();
    return el;
  });

  // ---------- CI coverage ----------
  registerTool('ci', { course: 'st', sec: 'st-w7', title: 'Confidence interval coverage', blurb: 'Draw 100 samples, build 100 intervals, count how many catch the true mean. That count is what "95% confidence" means.' }, () => {
    const { el, body } = toolShell('Week 7', 'Confidence interval coverage', 'Population: Normal with μ = 50, σ = 10 (σ known, so we use z). Each line is one sample\'s interval x̄ ± z*·σ/√n. Red lines missed μ.');
    const st = { n: 25, cl: 0.95, k: 100, seed: 3 };
    const out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    body.append(h('div', { class: 'tool-controls' },
      slider('Sample size n', 2, 200, 1, st.n, v => { st.n = v; draw(); }),
      select('Confidence level', [['0.8', '80%'], ['0.9', '90%'], ['0.95', '95%'], ['0.99', '99%']], '0.95', v => { st.cl = +v; draw(); }),
      select('Intervals', [['50', '50'], ['100', '100'], ['200', '200']], '100', v => { st.k = +v; draw(); }),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.seed++; draw(); } }, 'New samples')), chart, out);
    function draw() {
      const r = rng(st.seed * 131 + st.n); const mu = 50, sg = 10; const z = PhiInv(1 - (1 - st.cl) / 2); const me = z * sg / Math.sqrt(st.n);
      const f = chartFrame(640, Math.max(220, st.k * 2.2 + 40), { l: 40, r: 12, t: 10, b: 30 });
      const lo = mu - 3.5 * sg / Math.sqrt(Math.max(2, Math.min(st.n, 10))) - 2, hi = 2 * mu - lo;
      const x = scale(lo, hi, f.pad.l, f.pad.l + f.iw), y = scale(0, st.k, f.pad.t, f.pad.t + f.ih);
      x.ticks = niceTicks(lo, hi, 8); y.ticks = [];
      axes(f, x, y, 'value');
      let hit = 0;
      for (let i = 0; i < st.k; i++) {
        let sum = 0; for (let j = 0; j < st.n; j++) sum += mu + sg * normalSample(r);
        const xb = sum / st.n; const ok = Math.abs(xb - mu) <= me; if (ok) hit++;
        f.svg.append(s('line', { class: ok ? 'ci-ok' : 'ci-miss', x1: x(Math.max(lo, xb - me)), x2: x(Math.min(hi, xb + me)), y1: y(i + 0.5), y2: y(i + 0.5) }));
      }
      f.svg.append(s('line', { class: 'ref', x1: x(mu), x2: x(mu), y1: f.pad.t, y2: f.pad.t + f.ih }));
      chart.innerHTML = ''; chart.append(f.svg);
      out.innerHTML = '';
      out.append(h('div', { class: 'kv' }, h('span', null, 'z* = ', h('b', null, fmt(z, 3))), h('span', null, 'margin of error = z*·σ/√n = ', h('b', null, fmt(me, 3))), h('span', null, 'intervals that caught μ: ', h('b', null, `${hit} / ${st.k} (${fmt(100 * hit / st.k, 1)}%)`))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'The confidence level is a property of the method: about ' + Math.round(st.cl * 100) + '% of intervals built this way catch μ. Any single interval either did or did not.'));
    }
    draw();
    return el;
  });

  // ---------- bootstrap ----------
  registerTool('bootstrap', { course: 'st', sec: 'st-w7', title: 'Bootstrap', blurb: 'Resample your own data with replacement to see how much a statistic wobbles, then turn that wobble into a confidence interval.' }, () => {
    const { el, body } = toolShell('Week 7', 'Bootstrap confidence intervals', 'Paste any numbers. Each bootstrap sample draws n values from your data with replacement and recomputes the statistic.');
    const st = { data: '12 15 9 22 17 14 30 11 16 13 19 25 10 18 14', stat: 'mean', B: 2000, cl: 0.95, seed: 5 };
    const ta = h('textarea', { class: 'inp', 'aria-label': 'Data', rows: 2 }, st.data);
    ta.addEventListener('input', () => { st.data = ta.value; draw(); });
    const out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    body.append(h('label', { class: 'field' }, 'Data (spaces or commas)', ta), h('div', { class: 'tool-controls' },
      select('Statistic', [['mean', 'Mean'], ['median', 'Median']], 'mean', v => { st.stat = v; draw(); }),
      select('Resamples B', [['500', '500'], ['2000', '2,000'], ['10000', '10,000']], '2000', v => { st.B = +v; draw(); }),
      select('Confidence', [['0.9', '90%'], ['0.95', '95%']], '0.95', v => { st.cl = +v; draw(); }),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.seed++; draw(); } }, 'Resample')), chart, out);
    const stat = (a, kind) => { if (kind === 'mean') return a.reduce((x, y) => x + y, 0) / a.length; const b = Array.from(a).sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
    const quant = (sorted, p) => { const i = (sorted.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo); };
    function draw() {
      const xs = st.data.split(/[\s,;]+/).map(Number).filter(v => isFinite(v));
      out.innerHTML = ''; chart.innerHTML = '';
      if (xs.length < 3) { out.append(h('p', { class: 'hint' }, 'Enter at least 3 numbers.')); return; }
      const r = rng(st.seed * 97 + xs.length); const n = xs.length; const est = stat(xs, st.stat);
      const bs = new Float64Array(st.B); const tmp = new Float64Array(n);
      for (let b = 0; b < st.B; b++) { for (let i = 0; i < n; i++) tmp[i] = xs[Math.floor(r() * n)]; bs[b] = stat(tmp, st.stat); }
      const sorted = Array.from(bs).sort((a, b) => a - b);
      const al = (1 - st.cl) / 2;
      const pLo = quant(sorted, al), pHi = quant(sorted, 1 - al);
      const eLo = est - (pHi - est), eHi = est - (pLo - est); // basic/empirical: x̄ − δ*_{hi}, x̄ − δ*_{lo}
      const lo = Math.min(sorted[0], eLo), hi = Math.max(sorted[sorted.length - 1], eHi);
      const bins = 36, bw = (hi - lo) / bins || 1, counts = new Array(bins).fill(0);
      for (const v of sorted) counts[Math.min(bins - 1, Math.floor((v - lo) / bw))]++;
      const f = chartFrame(640, 240, { l: 46, r: 12, t: 12, b: 34 });
      const x = scale(lo, hi, f.pad.l, f.pad.l + f.iw), y = scale(0, Math.max(...counts) * 1.1, f.pad.t + f.ih, f.pad.t);
      x.ticks = niceTicks(lo, hi, 8); y.ticks = niceTicks(0, Math.max(...counts) * 1.1, 4);
      axes(f, x, y, 'bootstrap ' + st.stat, 'count');
      counts.forEach((c, i) => { const mid = lo + (i + 0.5) * bw; f.svg.append(s('rect', { class: 'bar' + (mid >= pLo && mid <= pHi ? ' sel' : ' dim'), x: x(lo + i * bw) + 0.5, y: y(c), width: Math.max(0.5, x(lo + bw) - x(lo) - 1), height: y(0) - y(c) })); });
      f.svg.append(s('line', { class: 'ref', x1: x(est), x2: x(est), y1: f.pad.t, y2: f.pad.t + f.ih }));
      chart.append(f.svg);
      const sd = Math.sqrt(sorted.reduce((a, v) => a + (v - stat(sorted, 'mean')) ** 2, 0) / (st.B - 1));
      const pct = Math.round(st.cl * 100);
      out.append(h('div', { class: 'kv' },
        h('span', null, `sample ${st.stat} (n=${n}) = `, h('b', null, fmt(est, 3))), h('span', null, 'bootstrap SE = ', h('b', null, fmt(sd, 3))),
        h('span', null, `${pct}% percentile CI = `, h('b', null, `[${fmt(pLo, 3)}, ${fmt(pHi, 3)}]`)),
        h('span', null, `${pct}% empirical ("basic") CI = `, h('b', null, `[${fmt(eLo, 3)}, ${fmt(eHi, 3)}]`))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'Percentile: read the middle ' + pct + '% of the bootstrap values directly. Empirical/basic (the MIT 18.05 version): use the spread of δ* = x̄* − x̄, then CI = [x̄ − δ*₍upper₎, x̄ − δ*₍lower₎]. Same width, mirrored around the estimate. Your instructor will say which one he wants.'));
    }
    draw();
    return el;
  });

  // ---------- Bayes ----------
  registerTool('bayes', { course: 'st', sec: 'st-w2', title: 'Bayes: test results in a crowd of 1,000', blurb: 'Prevalence, sensitivity, specificity → how likely a positive test is real. Shown as 1,000 dots so the base rate is impossible to ignore.' }, () => {
    const { el, body } = toolShell('Week 2', 'Bayes with natural frequencies', 'Imagine 1,000 people tested. Each dot is a person.');
    const st = { prev: 0.02, sens: 0.95, spec: 0.9 };
    const out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    const pct = v => fmt(v * 100, 1) + '%';
    body.append(h('div', { class: 'tool-controls' },
      slider('Prevalence P(D)', 0.001, 0.5, 0.001, st.prev, v => { st.prev = v; draw(); }, pct),
      slider('Sensitivity P(+ | D)', 0.5, 1, 0.005, st.sens, v => { st.sens = v; draw(); }, pct),
      slider('Specificity P(− | not D)', 0.5, 1, 0.005, st.spec, v => { st.spec = v; draw(); }, pct)), chart, out);
    function draw() {
      const N = 1000; const D = Math.round(N * st.prev); const TP = Math.round(D * st.sens), FN = D - TP; const H = N - D; const TN = Math.round(H * st.spec), FP = H - TN;
      const f = chartFrame(640, 170, { l: 4, r: 4, t: 4, b: 4 }); const cols = 50, cell = 12.4;
      const kinds = [].concat(Array(TP).fill('tp'), Array(FN).fill('fn'), Array(FP).fill('fp'), Array(TN).fill('tn'));
      const color = { tp: 'var(--good)', fn: 'var(--warn)', fp: 'var(--bad)', tn: 'var(--rule)' };
      kinds.forEach((k, i) => f.svg.append(s('circle', { cx: 8 + (i % cols) * cell, cy: 8 + Math.floor(i / cols) * 8.2, r: 3.3, fill: color[k] })));
      chart.innerHTML = ''; chart.append(f.svg);
      const ppv = (st.prev * st.sens) / (st.prev * st.sens + (1 - st.prev) * (1 - st.spec));
      const npv = ((1 - st.prev) * st.spec) / ((1 - st.prev) * st.spec + st.prev * (1 - st.sens));
      out.innerHTML = '';
      const key = (c, t) => h('span', null, h('span', { style: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: c, marginRight: '5px', verticalAlign: '-1px' } }), t);
      out.append(h('div', { class: 'kv' }, key(color.tp, `true positives ${TP}`), key(color.fn, `false negatives ${FN}`), key(color.fp, `false positives ${FP}`), key(color.tn, `true negatives ${TN}`)),
        h('div', { class: 'kv', style: { marginTop: '8px' } }, h('span', null, 'P(D | +) = TP / (TP + FP) = ', h('b', null, `${TP} / ${TP + FP} ≈ ${pct(ppv)}`)), h('span', null, 'P(not D | −) = ', h('b', null, pct(npv)))),
        h('div', { html: `<span class="tex-d">P(D\\mid +)=\\frac{P(+\\mid D)P(D)}{P(+\\mid D)P(D)+P(+\\mid D^c)P(D^c)}=\\frac{${fmt(st.sens, 3)}\\cdot ${fmt(st.prev, 3)}}{${fmt(st.sens, 3)}\\cdot ${fmt(st.prev, 3)}+${fmt(1 - st.spec, 3)}\\cdot ${fmt(1 - st.prev, 3)}}\\approx ${fmt(ppv, 4)}</span>` }));
      renderMath(out);
    }
    draw();
    return el;
  });

  registerTool('bayesdice', { course: 'st', sec: 'st-w9', title: 'Bayesian updating table', blurb: 'Five dice (4, 6, 8, 12, 20 sides), one picked at random. Roll it and watch the posterior update one roll at a time.' }, () => {
    const { el, body } = toolShell('Week 9', 'Bayesian updating: which die?', 'A die is picked at random from a 4-, 6-, 8-, 12- and 20-sided die. Add rolls; each row of the table is prior × likelihood ÷ total.');
    const sides = [4, 6, 8, 12, 20]; const st = { prior: sides.map(() => 0.2), rolls: [5] };
    const out = h('div', { class: 'tool-out' });
    const inp = h('input', { class: 'inp', type: 'number', min: 1, max: 20, value: 3, 'aria-label': 'Roll value', style: { width: '90px' } });
    body.append(h('div', { class: 'btnrow' }, h('span', { class: 'hint' }, 'Roll result:'), inp,
      h('button', { class: 'btn', type: 'button', onclick: () => { const v = Math.round(+inp.value); if (v >= 1 && v <= 20) { st.rolls.push(v); draw(); } } }, 'Add roll'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { st.rolls.pop(); draw(); } }, 'Undo'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { st.rolls = []; draw(); } }, 'Clear')), out);
    function draw() {
      out.innerHTML = '';
      let post = st.prior.slice();
      const tbl = h('table', null, h('thead', null, h('tr', null, h('th', null, 'Hypothesis'), h('th', null, 'Prior'), ...st.rolls.map((r, i) => h('th', null, `after roll ${i + 1} (=${r})`)))));
      const cols = [post.slice()];
      for (const r of st.rolls) { const un = post.map((p, i) => p * (r <= sides[i] ? 1 / sides[i] : 0)); const tot = un.reduce((a, b) => a + b, 0); post = tot ? un.map(u => u / tot) : un; cols.push(post.slice()); }
      const tb = h('tbody'); sides.forEach((sd, i) => tb.append(h('tr', null, h('td', null, `${sd}-sided`), ...cols.map(c => h('td', null, fmt(c[i], 4))))));
      tbl.append(tb);
      out.append(h('div', { class: 'tablewrap' }, tbl));
      const tot = st.rolls.length ? (() => { let p = st.prior.slice(); let lastTot = 1; for (const r of st.rolls) { const un = p.map((q, i) => q * (r <= sides[i] ? 1 / sides[i] : 0)); lastTot = un.reduce((a, b) => a + b, 0); p = un.map(u => u / (lastTot || 1)); } return lastTot; })() : null;
      const pred = sides.reduce((a, sd, i) => a + post[i] * (5 <= sd ? 1 / sd : 0), 0);
      out.append(h('div', { class: 'kv' }, st.rolls.length ? h('span', null, 'last denominator (probability of the last roll) = ', h('b', null, fmt(tot, 4))) : null, h('span', null, 'posterior predictive P(next roll = 5) = ', h('b', null, fmt(pred, 4)))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'A roll bigger than a die\'s side count gives that die likelihood 0, so it is ruled out for good. Smaller dice gain when rolls stay small, because 1/sides is larger for them.'));
    }
    draw();
    return el;
  });

  // ---------- Normal areas / z ----------
  registerTool('normal', { course: 'st', sec: 'st-w4', title: 'Normal areas and z-scores', blurb: 'Standardize, shade, and read areas the way you will from a printed table on the exam.' }, () => {
    const { el, body } = toolShell('Week 4', 'Normal areas and z-scores', 'Set μ and σ for X, then pick the area you want. The z-values are what you look up in the table.');
    const st = { m: 100, s: 15, mode: 'lt', a: 120, b: 130, p: 0.9 };
    const out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    const aF = numInput('a', st.a, v => { st.a = v; draw(); }, { step: 'any' }), bF = numInput('b', st.b, v => { st.b = v; draw(); }, { step: 'any' }), pF = numInput('p (for percentile)', st.p, v => { st.p = v; draw(); }, { step: '0.01', min: 0.001, max: 0.999 });
    body.append(h('div', { class: 'tool-controls' },
      numInput('μ', st.m, v => { st.m = v; draw(); }, { step: 'any' }), numInput('σ', st.s, v => { if (v > 0) { st.s = v; draw(); } }, { step: 'any', min: 0.001 }),
      select('Find', [['lt', 'P(X < a)'], ['gt', 'P(X > a)'], ['btw', 'P(a < X < b)'], ['inv', 'x with P(X < x) = p']], 'lt', v => { st.mode = v; draw(); }), aF, bF, pF), chart, out);
    function draw() {
      const { m, s: sg } = st; const lo = m - 4 * sg, hi = m + 4 * sg;
      bF.style.display = st.mode === 'btw' ? '' : 'none'; pF.style.display = st.mode === 'inv' ? '' : 'none'; aF.style.display = st.mode === 'inv' ? 'none' : '';
      let A = st.a, B = st.b, area, text;
      if (st.mode === 'inv') { const z = PhiInv(clamp(st.p, 1e-6, 1 - 1e-6)); A = lo; B = m + z * sg; area = st.p; text = [`z = Φ⁻¹(${st.p}) = ${fmt(z, 3)}`, `x = μ + zσ = ${fmt(m, 4)} + ${fmt(z, 3)}·${fmt(sg, 4)} = ${fmt(B, 4)}`]; }
      else if (st.mode === 'lt') { const z = (st.a - m) / sg; A = lo; B = st.a; area = Phi(z); text = [`z = (a − μ)/σ = (${st.a} − ${m})/${sg} = ${fmt(z, 3)}`, `P(X < a) = Φ(${fmt(z, 2)}) = ${fmt(area, 4)}`]; }
      else if (st.mode === 'gt') { const z = (st.a - m) / sg; A = st.a; B = hi; area = 1 - Phi(z); text = [`z = ${fmt(z, 3)}`, `P(X > a) = 1 − Φ(${fmt(z, 2)}) = ${fmt(area, 4)}`]; }
      else { const za = (Math.min(st.a, st.b) - m) / sg, zb = (Math.max(st.a, st.b) - m) / sg; A = Math.min(st.a, st.b); B = Math.max(st.a, st.b); area = Phi(zb) - Phi(za); text = [`z-values: ${fmt(za, 3)} and ${fmt(zb, 3)}`, `Φ(${fmt(zb, 2)}) − Φ(${fmt(za, 2)}) = ${fmt(area, 4)}`]; }
      const f = chartFrame(640, 240, { l: 40, r: 12, t: 12, b: 50 });
      const x = scale(lo, hi, f.pad.l, f.pad.l + f.iw), y = scale(0, phi(0) / sg * 1.12, f.pad.t + f.ih, f.pad.t);
      x.ticks = [-3, -2, -1, 0, 1, 2, 3].map(k => m + k * sg); y.ticks = [];
      axes(f, x, y);
      [-3, -2, -1, 0, 1, 2, 3].forEach(k => f.svg.append(s('text', { x: x(m + k * sg), y: f.pad.t + f.ih + 30, 'text-anchor': 'middle', text: 'z=' + k })));
      const N = 240; const xs = Array.from({ length: N + 1 }, (_, i) => lo + (hi - lo) * i / N); const pdf = t => phi((t - m) / sg) / sg;
      const a2 = clamp(A, lo, hi), b2 = clamp(B, lo, hi);
      if (b2 > a2) { const seg = xs.filter(t => t > a2 && t < b2); f.svg.append(s('path', { class: 'area', d: `M${x(a2)},${y(0)} L${x(a2)},${y(pdf(a2))} ` + seg.map(t => `L${x(t)},${y(pdf(t))}`).join(' ') + ` L${x(b2)},${y(pdf(b2))} L${x(b2)},${y(0)} Z` })); }
      f.svg.append(s('path', { class: 'curve', d: xs.map((t, i) => (i ? 'L' : 'M') + x(t) + ',' + y(pdf(t))).join(' ') }));
      chart.innerHTML = ''; chart.append(f.svg);
      out.innerHTML = ''; out.append(...text.map(t => h('div', null, t)), h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'Rule of thumb: 68% within 1σ, 95% within 2σ (1.96 exactly), 99.7% within 3σ.'));
    }
    draw();
    return el;
  });

  // ---------- z-test ----------
  registerTool('ztest', { course: 'st', sec: 'st-w8', title: 'Z-test visualizer', blurb: 'Null mean, σ, n and your sample mean → test statistic, p-value area, and the reject / fail-to-reject call.' }, () => {
    const { el, body } = toolShell('Week 8', 'One-sample z-test', 'Known σ. H₀: μ = μ₀. The shaded area is the p-value: the chance of a result at least this extreme if H₀ were true.');
    const st = { m0: 100, s: 15, n: 36, xb: 104.5, alt: 'two', a: 0.05 };
    const out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    body.append(h('div', { class: 'tool-controls' },
      numInput('μ₀ (null mean)', st.m0, v => { st.m0 = v; draw(); }, { step: 'any' }), numInput('σ (known)', st.s, v => { if (v > 0) { st.s = v; draw(); } }, { step: 'any' }),
      numInput('n', st.n, v => { if (v >= 1) { st.n = Math.round(v); draw(); } }, { step: 1, min: 1 }), numInput('x̄ (sample mean)', st.xb, v => { st.xb = v; draw(); }, { step: 'any' }),
      select('Alternative H₁', [['two', 'μ ≠ μ₀ (two-sided)'], ['gt', 'μ > μ₀'], ['lt', 'μ < μ₀']], 'two', v => { st.alt = v; draw(); }),
      select('α', [['0.1', '0.10'], ['0.05', '0.05'], ['0.01', '0.01']], '0.05', v => { st.a = +v; draw(); })), chart, out);
    function draw() {
      const se = st.s / Math.sqrt(st.n); const z = (st.xb - st.m0) / se;
      const p = st.alt === 'two' ? 2 * (1 - Phi(Math.abs(z))) : st.alt === 'gt' ? 1 - Phi(z) : Phi(z);
      const zc = st.alt === 'two' ? PhiInv(1 - st.a / 2) : PhiInv(1 - st.a);
      const f = chartFrame(640, 230, { l: 20, r: 20, t: 12, b: 34 }); const lo = -4, hi = 4;
      const x = scale(lo, hi, f.pad.l, f.pad.l + f.iw), y = scale(0, phi(0) * 1.12, f.pad.t + f.ih, f.pad.t);
      x.ticks = [-3, -2, -1, 0, 1, 2, 3]; y.ticks = []; axes(f, x, y, 'z');
      const shade = (a, b) => { a = clamp(a, lo, hi); b = clamp(b, lo, hi); if (b <= a) return; const xs = Array.from({ length: 80 }, (_, i) => a + (b - a) * i / 79); f.svg.append(s('path', { class: 'area', d: `M${x(a)},${y(0)} ` + xs.map(t => `L${x(t)},${y(phi(t))}`).join(' ') + ` L${x(b)},${y(0)} Z` })); };
      const az = Math.abs(z);
      if (st.alt === 'two') { shade(az, hi); shade(lo, -az); } else if (st.alt === 'gt') shade(z, hi); else shade(lo, z);
      const xs = Array.from({ length: 241 }, (_, i) => lo + (hi - lo) * i / 240);
      f.svg.append(s('path', { class: 'curve', d: xs.map((t, i) => (i ? 'L' : 'M') + x(t) + ',' + y(phi(t))).join(' ') }));
      const crit = st.alt === 'two' ? [-zc, zc] : st.alt === 'gt' ? [zc] : [-zc];
      for (const c of crit) f.svg.append(s('line', { class: 'ref', x1: x(c), x2: x(c), y1: f.pad.t, y2: f.pad.t + f.ih }));
      if (z >= lo && z <= hi) f.svg.append(s('line', { x1: x(z), x2: x(z), y1: f.pad.t + 6, y2: f.pad.t + f.ih, stroke: 'var(--ink)', 'stroke-width': 2 }), s('text', { class: 'lbl', x: x(z), y: f.pad.t + 4, 'text-anchor': 'middle', text: 'z = ' + fmt(z, 2) }));
      chart.innerHTML = ''; chart.append(f.svg);
      const reject = p < st.a;
      out.innerHTML = '';
      out.append(h('div', { class: 'kv' }, h('span', null, 'SE = σ/√n = ', h('b', null, fmt(se, 4))), h('span', null, 'z = (x̄ − μ₀)/SE = ', h('b', null, fmt(z, 3))), h('span', null, 'p-value = ', h('b', null, fmt(p, 4))), h('span', null, 'critical z = ', h('b', null, (st.alt === 'two' ? '±' : st.alt === 'lt' ? '−' : '') + fmt(zc, 3)))),
        h('p', { class: 'verdict ' + (reject ? 'right' : 'partial'), style: { margin: '8px 0 0' } }, reject ? `p < α: reject H₀ at α = ${st.a}.` : `p ≥ α: fail to reject H₀ at α = ${st.a}. (Not the same as proving H₀.)`));
    }
    draw();
    return el;
  });

  // ---------- Monte Carlo / LLN ----------
  registerTool('lln', { course: 'st', sec: 'st-w10', title: 'Law of large numbers & Monte Carlo', blurb: 'Running estimates from simulation drift toward the truth; the error band shrinks like 1/√N.' }, () => {
    const { el, body } = toolShell('Weeks 6 & 10', 'Law of large numbers and Monte Carlo', 'Each line is one independent run. The dashed line is the exact answer; the shaded band is ±2 standard errors.');
    const EXP = {
      die: { label: 'Average of die rolls (→ 3.5)', truth: 3.5, sd: Math.sqrt(35 / 12), draw: r => 1 + Math.floor(r() * 6) },
      coin: { label: 'Proportion of heads (→ 0.5)', truth: 0.5, sd: 0.5, draw: r => r() < 0.5 ? 1 : 0 },
      pi: { label: 'Estimate π: 4 × fraction of darts in the quarter circle', truth: Math.PI, sd: 4 * Math.sqrt(Math.PI / 4 * (1 - Math.PI / 4)), draw: r => { const a = r(), b = r(); return a * a + b * b <= 1 ? 4 : 0; } },
      seven: { label: 'P(sum of two dice = 7) (→ 1/6)', truth: 1 / 6, sd: Math.sqrt(1 / 6 * 5 / 6), draw: r => (2 + Math.floor(r() * 6) + Math.floor(r() * 6)) === 7 ? 1 : 0 },
      integ: { label: '∫₀¹ e^(−x²) dx via average of e^(−U²) (→ 0.7468)', truth: 0.746824132812427, sd: 0.2003, draw: r => { const u = r(); return Math.exp(-u * u); } },
    };
    const st = { e: 'die', N: 2000, runs: 4, seed: 11 };
    const out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    body.append(h('div', { class: 'tool-controls' },
      select('Experiment', Object.entries(EXP).map(([k, v]) => [k, v.label]), st.e, v => { st.e = v; draw(); }),
      select('Trials N', [['200', '200'], ['2000', '2,000'], ['20000', '20,000']], '2000', v => { st.N = +v; draw(); }),
      slider('Runs', 1, 8, 1, st.runs, v => { st.runs = v; draw(); }),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.seed++; draw(); } }, 'Run again')), chart, out);
    function draw() {
      const E = EXP[st.e]; const f = chartFrame(640, 260, { l: 50, r: 12, t: 12, b: 34 });
      const band = k => 2 * E.sd / Math.sqrt(k);
      const ylo = E.truth - Math.max(band(10), 0.001), yhi = E.truth + Math.max(band(10), 0.001);
      const x = v => f.pad.l + Math.log10(v) / Math.log10(st.N) * f.iw; x.ticks = [1, 10, 100, 1000, 10000, 100000].filter(t => t <= st.N); x.fmt = t => String(t);
      const y = scale(ylo, yhi, f.pad.t + f.ih, f.pad.t); y.ticks = niceTicks(ylo, yhi, 5);
      axes(f, x, y, 'number of trials (log scale)', 'running estimate');
      const pts = []; for (let k = 10; k <= st.N; k = Math.ceil(k * 1.05)) pts.push(k);
      f.svg.append(s('path', { class: 'area', d: 'M' + pts.map(k => `${x(k)},${y(Math.min(yhi, E.truth + band(k)))}`).join(' L') + ' L' + pts.slice().reverse().map(k => `${x(k)},${y(Math.max(ylo, E.truth - band(k)))}`).join(' L') + ' Z', style: 'opacity:.15' }));
      f.svg.append(s('line', { class: 'ref', x1: f.pad.l, x2: f.pad.l + f.iw, y1: y(E.truth), y2: y(E.truth) }));
      const finals = [];
      for (let rI = 0; rI < st.runs; rI++) {
        const r = rng(st.seed * 1009 + rI * 31 + st.N); let sum = 0; const path = [];
        for (let k = 1; k <= st.N; k++) { sum += E.draw(r); if (k === 1 || k % Math.max(1, Math.floor(k / 60)) === 0 || k === st.N) path.push([k, sum / k]); }
        finals.push(sum / st.N);
        f.svg.append(s('path', { d: path.map(([k, v], i) => (i ? 'L' : 'M') + x(k) + ',' + y(clamp(v, ylo, yhi))).join(' '), fill: 'none', stroke: `color-mix(in srgb, var(--accent) ${100 - rI * 9}%, var(--ink))`, 'stroke-width': 1.3, opacity: 0.85 }));
      }
      chart.innerHTML = ''; chart.append(f.svg);
      out.innerHTML = '';
      out.append(h('div', { class: 'kv' }, h('span', null, 'exact = ', h('b', null, fmt(E.truth, 5))), h('span', null, `final estimates (N=${st.N}): `, h('b', null, finals.map(v => fmt(v, 4)).join(', '))), h('span', null, '2·SE at N = ', h('b', null, fmt(band(st.N), 4)))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'To get one more correct decimal digit you need about 100× more trials, because the error shrinks like 1/√N.'));
    }
    draw();
    return el;
  });

  // ---------- Markov ----------
  registerTool('markov', { course: 'st', sec: 'st-w10', title: 'Markov chain stepper', blurb: 'Edit a transition matrix, step the state distribution forward, and see where it settles (the stationary distribution).' }, () => {
    const { el, body } = toolShell('Week 10', 'Markov chain stepper', 'Row i of P lists the probabilities of moving from state i to each state. Rows must sum to 1. The distribution after n steps is π₀Pⁿ.');
    const st = { k: 3, P: [[0.7, 0.2, 0.1], [0.3, 0.5, 0.2], [0.2, 0.3, 0.5]], p0: [1, 0, 0], n: 3, names: ['Sunny', 'Cloudy', 'Rainy'] };
    const tblWrap = h('div', { class: 'vizwrap' }), out = h('div', { class: 'tool-out' }), chart = h('div', { class: 'vizwrap' });
    const nS = slider('Steps n', 0, 30, 1, st.n, v => { st.n = v; draw(); });
    body.append(h('div', { class: 'tool-controls' }, select('States', [['2', '2 states'], ['3', '3 states']], '3', v => { st.k = +v; if (st.k === 2) { st.P = [[0.9, 0.1], [0.5, 0.5]]; st.p0 = [1, 0]; st.names = ['A', 'B']; } else { st.P = [[0.7, 0.2, 0.1], [0.3, 0.5, 0.2], [0.2, 0.3, 0.5]]; st.p0 = [1, 0, 0]; st.names = ['Sunny', 'Cloudy', 'Rainy']; } buildTable(); draw(); }), nS), tblWrap, chart, out);
    function buildTable() {
      tblWrap.innerHTML = '';
      const t = h('table', { class: 'matrix' }); const hr = h('tr', null, h('th', null, 'from \\ to'), ...st.names.map(n => h('th', null, n)), h('th', null, 'start π₀'));
      t.append(hr);
      st.P.forEach((row, i) => {
        const tr = h('tr', null, h('th', null, st.names[i]));
        row.forEach((v, j) => { const inp = h('input', { value: v, 'aria-label': `P ${st.names[i]} to ${st.names[j]}`, inputmode: 'decimal' }); inp.addEventListener('input', () => { const x = evalExpr(inp.value); if (isFinite(x)) { st.P[i][j] = x; draw(); } }); tr.append(h('td', null, inp)); });
        const pi = h('input', { value: st.p0[i], 'aria-label': `start ${st.names[i]}`, inputmode: 'decimal' }); pi.addEventListener('input', () => { const x = evalExpr(pi.value); if (isFinite(x)) { st.p0[i] = x; draw(); } }); tr.append(h('td', null, pi));
        t.append(tr);
      });
      tblWrap.append(t);
    }
    const mul = (v, P) => P[0].map((_, j) => v.reduce((a, vi, i) => a + vi * P[i][j], 0));
    function draw() {
      out.innerHTML = ''; chart.innerHTML = '';
      const bad = st.P.map((r, i) => Math.abs(r.reduce((a, b) => a + b, 0) - 1) > 1e-6 ? st.names[i] : null).filter(Boolean);
      const s0 = st.p0.reduce((a, b) => a + b, 0);
      if (bad.length) out.append(h('p', { class: 'verdict wrong' }, `Rows must sum to 1: check ${bad.join(', ')}.`));
      if (Math.abs(s0 - 1) > 1e-6) out.append(h('p', { class: 'verdict wrong' }, 'The start distribution must sum to 1.'));
      if (bad.length || Math.abs(s0 - 1) > 1e-6) return;
      const hist = [st.p0.slice()]; let v = st.p0.slice(); for (let i = 0; i < 30; i++) { v = mul(v, st.P); hist.push(v.slice()); }
      let sv = st.names.map(() => 1 / st.k); for (let i = 0; i < 5000; i++) sv = mul(sv, st.P);
      const f = chartFrame(640, 220, { l: 40, r: 110, t: 12, b: 30 });
      const x = scale(0, 30, f.pad.l, f.pad.l + f.iw), y = scale(0, 1, f.pad.t + f.ih, f.pad.t); x.ticks = [0, 5, 10, 15, 20, 25, 30]; y.ticks = [0, 0.25, 0.5, 0.75, 1];
      axes(f, x, y, 'step');
      const cols = ['var(--accent)', 'var(--ink)', 'var(--bad)'];
      st.names.forEach((nm, j) => { f.svg.append(s('path', { d: hist.map((vv, i) => (i ? 'L' : 'M') + x(i) + ',' + y(vv[j])).join(' '), fill: 'none', stroke: cols[j], 'stroke-width': 1.8 })); f.svg.append(s('text', { x: f.pad.l + f.iw + 6, y: y(hist[30][j]) + 4, text: `${nm} ${fmt(sv[j], 3)}`, fill: cols[j] })); });
      f.svg.append(s('line', { class: 'ref', x1: x(st.n), x2: x(st.n), y1: f.pad.t, y2: f.pad.t + f.ih }));
      chart.append(f.svg);
      out.append(h('div', { class: 'kv' }, h('span', null, `π after ${st.n} step${st.n === 1 ? '' : 's'} = `, h('b', null, '(' + hist[st.n].map(x => fmt(x, 4)).join(', ') + ')')), h('span', null, 'stationary π (πP = π) ≈ ', h('b', null, '(' + sv.map(x => fmt(x, 4)).join(', ') + ')'))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'Change the start distribution: the long-run answer does not move (for a chain like this one, where every state can reach every other and it does not cycle).'));
    }
    buildTable(); draw();
    return el;
  });

  // ---------- joint table ----------
  registerTool('joint', { course: 'st', sec: 'st-w5', title: 'Joint table calculator', blurb: 'Type a joint pmf table (fractions are fine). Get marginals, E[X], E[Y], Cov, correlation and an independence check.' }, () => {
    const { el, body } = toolShell('Week 5', 'Joint distribution table', 'Rows are X values, columns are Y values; cells are P(X = x, Y = y). Edit the values in the header row/column too.');
    const st = { xs: [0, 1, 2], ys: [0, 1], P: [['1/8', '1/8'], ['1/4', '1/4'], ['1/8', '1/8']] };
    const tblWrap = h('div', { class: 'vizwrap' }), out = h('div', { class: 'tool-out' });
    body.append(tblWrap, out);
    function build() {
      tblWrap.innerHTML = '';
      const t = h('table', { class: 'matrix' });
      const hr = h('tr', null, h('th', null, 'X \\ Y'));
      st.ys.forEach((yv, j) => { const i = h('input', { value: yv, 'aria-label': 'Y value ' + (j + 1) }); i.addEventListener('input', () => { const v = evalExpr(i.value); if (isFinite(v)) { st.ys[j] = v; calc(); } }); hr.append(h('th', null, i)); });
      hr.append(h('th', null, 'P(X=x)')); t.append(hr);
      st.xs.forEach((xv, r) => {
        const xi = h('input', { value: xv, 'aria-label': 'X value ' + (r + 1) }); xi.addEventListener('input', () => { const v = evalExpr(xi.value); if (isFinite(v)) { st.xs[r] = v; calc(); } });
        const tr = h('tr', null, h('th', null, xi));
        st.ys.forEach((_, c) => { const ci = h('input', { value: st.P[r][c], 'aria-label': `P(X=${xv}, Y=${st.ys[c]})` }); ci.addEventListener('input', () => { st.P[r][c] = ci.value; calc(); }); tr.append(h('td', null, ci)); });
        tr.append(h('td', { class: 'mx' })); t.append(tr);
      });
      const fr = h('tr', null, h('th', null, 'P(Y=y)')); st.ys.forEach(() => fr.append(h('td', { class: 'my' }))); fr.append(h('td', { class: 'tot' })); t.append(fr);
      tblWrap.append(t, h('div', { class: 'btnrow', style: { marginTop: '8px' } },
        h('button', { class: 'btn small', type: 'button', onclick: () => { st.xs.push(st.xs.length); st.P.push(st.ys.map(() => '0')); build(); calc(); } }, '+ X row'),
        h('button', { class: 'btn small', type: 'button', onclick: () => { st.ys.push(st.ys.length); st.P.forEach(r => r.push('0')); build(); calc(); } }, '+ Y column'),
        h('button', { class: 'btn small ghost', type: 'button', onclick: () => { if (st.xs.length > 2) { st.xs.pop(); st.P.pop(); build(); calc(); } } }, '− row'),
        h('button', { class: 'btn small ghost', type: 'button', onclick: () => { if (st.ys.length > 2) { st.ys.pop(); st.P.forEach(r => r.pop()); build(); calc(); } } }, '− column')));
    }
    function calc() {
      const P = st.P.map(r => r.map(v => evalExpr(v)));
      out.innerHTML = '';
      if (P.flat().some(v => !isFinite(v) || v < 0)) { out.append(h('p', { class: 'verdict wrong' }, 'Every cell needs a number ≥ 0.')); return; }
      const px = P.map(r => r.reduce((a, b) => a + b, 0)), py = st.ys.map((_, j) => P.reduce((a, r) => a + r[j], 0)), tot = px.reduce((a, b) => a + b, 0);
      $$('.mx', tblWrap).forEach((td, i) => td.textContent = fmt(px[i], 4)); $$('.my', tblWrap).forEach((td, j) => td.textContent = fmt(py[j], 4)); $('.tot', tblWrap).textContent = fmt(tot, 4);
      if (Math.abs(tot - 1) > 1e-9) { out.append(h('p', { class: 'verdict wrong' }, `Cells sum to ${fmt(tot, 5)}, not 1.`)); return; }
      const EX = st.xs.reduce((a, x, i) => a + x * px[i], 0), EY = st.ys.reduce((a, y, j) => a + y * py[j], 0);
      const EX2 = st.xs.reduce((a, x, i) => a + x * x * px[i], 0), EY2 = st.ys.reduce((a, y, j) => a + y * y * py[j], 0);
      let EXY = 0; P.forEach((r, i) => r.forEach((p, j) => EXY += st.xs[i] * st.ys[j] * p));
      const cov = EXY - EX * EY, vx = EX2 - EX * EX, vy = EY2 - EY * EY; const rho = vx > 0 && vy > 0 ? cov / Math.sqrt(vx * vy) : NaN;
      let indep = true, witness = null; P.forEach((r, i) => r.forEach((p, j) => { if (Math.abs(p - px[i] * py[j]) > 1e-9 && indep) { indep = false; witness = [i, j, p, px[i] * py[j]]; } }));
      out.append(h('div', { class: 'kv' }, h('span', null, 'E[X] = ', h('b', null, fmt(EX))), h('span', null, 'E[Y] = ', h('b', null, fmt(EY))), h('span', null, 'E[XY] = ', h('b', null, fmt(EXY))), h('span', null, 'Var(X) = ', h('b', null, fmt(vx))), h('span', null, 'Var(Y) = ', h('b', null, fmt(vy)))),
        h('div', { class: 'kv' }, h('span', null, 'Cov(X,Y) = E[XY] − E[X]E[Y] = ', h('b', null, fmt(cov))), h('span', null, 'Cor(X,Y) = ', h('b', null, fmt(rho)))),
        h('p', { class: 'verdict ' + (indep ? 'right' : 'partial'), style: { margin: '8px 0 0' } }, indep ? 'Independent: every cell equals P(X=x)·P(Y=y).' : `Not independent: cell (X=${st.xs[witness[0]]}, Y=${st.ys[witness[1]]}) is ${fmt(witness[2], 4)} but the product of marginals is ${fmt(witness[3], 4)}.` + (Math.abs(cov) < 1e-12 ? ' Note Cov = 0 anyway: zero covariance does not imply independence.' : '')));
    }
    build(); calc();
    return el;
  });
})();

// ---- tools-ds.js
// ================= Distributed Systems tools =================
(function () {
  // ---------- Lamport & vector clocks ----------
  function makeScenario(seed, nP = 3, steps = 13) {
    const r = rng(seed); const ev = []; const pending = []; const msgs = [];
    const names = 'abcdefghijklmnopqrstuvwxyz'.split('');
    let t = 1, name = 0;
    while (t <= steps) {
      const deliverable = pending.filter(m => m.at <= t);
      const roll = r();
      if (deliverable.length && roll < 0.42) {
        const m = deliverable[Math.floor(r() * deliverable.length)]; pending.splice(pending.indexOf(m), 1);
        ev.push({ p: m.to, t, type: 'recv', msg: m.id, name: names[name++] });
        msgs[m.id].recv = ev.length - 1;
      } else if (roll < 0.75) {
        const p = Math.floor(r() * nP); let to = Math.floor(r() * (nP - 1)); if (to >= p) to++;
        const id = msgs.length; msgs.push({ id, from: p, to, send: ev.length });
        ev.push({ p, t, type: 'send', msg: id, name: names[name++] });
        pending.push({ id, to, at: t + 1 + Math.floor(r() * 4) });
      } else {
        ev.push({ p: Math.floor(r() * nP), t, type: 'local', name: names[name++] });
      }
      t++;
    }
    while (pending.length) { const m = pending.shift(); ev.push({ p: m.to, t: t++, type: 'recv', msg: m.id, name: names[name++] }); msgs[m.id].recv = ev.length - 1; }
    // clocks, processed in time order
    const L = new Array(nP).fill(0), V = Array.from({ length: nP }, () => new Array(nP).fill(0));
    for (const e of ev) {
      if (e.type === 'recv') { const s = ev[msgs[e.msg].send]; L[e.p] = Math.max(L[e.p], s.L); for (let k = 0; k < nP; k++) V[e.p][k] = Math.max(V[e.p][k], s.V[k]); }
      L[e.p]++; V[e.p][e.p]++;
      e.L = L[e.p]; e.V = V[e.p].slice();
    }
    return { ev, msgs, nP, T: t - 1 };
  }
  const vleq = (a, b) => a.every((x, i) => x <= b[i]);
  registerTool('clocks', { course: 'ds', sec: 'ds-ch5a', title: 'Lamport & vector clock diagram', blurb: 'Random message diagrams. Write the timestamps on paper, then reveal them. Click two events to see whether one happened before the other.' }, () => {
    const { el, body } = toolShell('Ch. 5.2', 'Lamport and vector clocks', 'Three processes, time runs left to right, arrows are messages. Work out each timestamp yourself, then reveal. Click any event to colour everything that happened before it (green) and after it (amber); grey means concurrent.');
    const st = { seed: 7, mode: 'L', shown: 0, pick: null, pick2: null, sc: null };
    const chart = h('div', { class: 'vizwrap' }), out = h('div', { class: 'tool-out' });
    body.append(h('div', { class: 'btnrow' },
      h('div', { class: 'seg' }, ...[['L', 'Lamport'], ['V', 'Vector']].map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(st.mode === v), onclick: e => { st.mode = v; $$('button', e.target.parentElement).forEach(b => b.setAttribute('aria-pressed', String(b === e.target))); draw(); } }, l))),
      h('button', { class: 'btn small', type: 'button', onclick: () => { st.shown = Math.min(st.sc.ev.length, st.shown + 1); draw(); } }, 'Reveal next'),
      h('button', { class: 'btn small', type: 'button', onclick: () => { st.shown = st.sc.ev.length; draw(); } }, 'Reveal all'),
      h('button', { class: 'btn small ghost', type: 'button', onclick: () => { st.shown = 0; draw(); } }, 'Hide'),
      h('button', { class: 'btn small primary', type: 'button', onclick: () => { st.seed++; st.sc = makeScenario(st.seed); st.shown = 0; st.pick = st.pick2 = null; draw(); } }, 'New diagram')), chart, out);
    st.sc = makeScenario(st.seed);
    function draw() {
      const { ev, msgs, nP, T } = st.sc;
      const f = chartFrame(680, (nP - 1) * 80 + 84, { l: 40, r: 20, t: 34, b: 20 });
      const x = t => f.pad.l + (t - 0.5) / T * f.iw; const y = p => f.pad.t + p * 80 + 10;
      f.svg.append(s('defs', null, s('marker', { id: 'arrowc', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--accent)' }))));
      for (let p = 0; p < nP; p++) { f.svg.append(s('line', { class: 'proc', x1: f.pad.l - 10, x2: f.pad.l + f.iw + 10, y1: y(p), y2: y(p) }), s('text', { class: 'lbl', x: 6, y: y(p) + 4, text: 'P' + (p + 1) })); }
      for (const m of msgs) { const a = ev[m.send], b = ev[m.recv]; f.svg.append(s('line', { class: 'msg', x1: x(a.t), y1: y(a.p), x2: x(b.t), y2: y(b.p), 'marker-end': 'url(#arrowc)' })); }
      const pk = st.pick !== null ? ev[st.pick] : null;
      ev.forEach((e, i) => {
        let cls = 'ev';
        if (pk) { if (i === st.pick) cls += ' picked'; else if (vleq(e.V, pk.V)) cls += ' before'; else if (vleq(pk.V, e.V)) cls += ' after'; else cls += ' conc'; }
        const c = s('circle', { class: cls, cx: x(e.t), cy: y(e.p), r: 7, tabindex: 0, role: 'button', 'aria-label': 'event ' + e.name });
        const pick = () => { if (st.pick === i) st.pick = null; else { st.pick2 = st.pick; st.pick = i; } draw(); };
        c.addEventListener('click', pick); c.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); pick(); } });
        f.svg.append(c, s('text', { x: x(e.t), y: y(e.p) + 22, 'text-anchor': 'middle', text: e.name }));
        const order = ev.slice().sort((a, b) => a.t - b.t).indexOf(e);
        if (order < st.shown) f.svg.append(s('text', { class: 'lbl', x: x(e.t), y: y(e.p) - 12, 'text-anchor': 'middle', text: st.mode === 'L' ? String(e.L) : '[' + e.V.join(',') + ']', style: 'font-size:11px' }));
      });
      chart.innerHTML = ''; chart.append(f.svg);
      out.innerHTML = '';
      if (pk && st.pick2 !== null && st.pick2 !== st.pick) {
        const a = ev[st.pick2], b = pk;
        const rel = vleq(a.V, b.V) ? `${a.name} → ${b.name} (${a.name} happened before ${b.name})` : vleq(b.V, a.V) ? `${b.name} → ${a.name}` : `${a.name} ∥ ${b.name} (concurrent)`;
        out.append(h('p', null, h('b', null, rel)), h('p', { class: 'hint', style: { margin: 0 } }, `Lamport: L(${a.name}) = ${a.L}, L(${b.name}) = ${b.L}. Vector: VC(${a.name}) = [${a.V}], VC(${b.name}) = [${b.V}]. ` + (!vleq(a.V, b.V) && !vleq(b.V, a.V) && a.L !== b.L ? 'Notice the Lamport values differ even though the events are concurrent: L(a) < L(b) does not imply a → b.' : '')));
      } else out.append(h('p', { class: 'hint', style: { margin: 0 } }, 'Rules: before each event, P_i adds 1 to its own counter. A send carries the timestamp. On receive: Lamport takes max(own, message) + 1; vector takes the element-wise max, then adds 1 to its own entry. Click two events to compare them.'));
    }
    draw();
    return el;
  });

  // ---------- Two-phase commit ----------
  const SC2 = {
    ok: { label: 'Everyone votes commit', steps: [
      { t: 'C writes START_2PC to its log and sends VOTE_REQUEST to P1, P2, P3.', st: { C: 'WAIT' }, m: 3 },
      { t: 'Each participant is able to commit: it writes its vote to its log, sends VOTE_COMMIT, and moves to READY. From here it may not change its mind.', st: { P1: 'READY', P2: 'READY', P3: 'READY' }, m: 3 },
      { t: 'C has three VOTE_COMMITs. It writes GLOBAL_COMMIT to its log (this is the commit point) and sends GLOBAL_COMMIT to all.', st: { C: 'COMMIT' }, m: 3 },
      { t: 'Participants commit locally and acknowledge. Total: 4 message rounds, 3n = 9 messages plus 3 ACKs.', st: { P1: 'COMMIT', P2: 'COMMIT', P3: 'COMMIT' }, m: 3 }] },
    abort: { label: 'One participant votes abort', steps: [
      { t: 'C sends VOTE_REQUEST to everyone.', st: { C: 'WAIT' }, m: 3 },
      { t: 'P1 and P2 vote COMMIT and move to READY. P3 cannot commit (say a constraint failed): it sends VOTE_ABORT and aborts on its own right away. A "no" voter never has to wait.', st: { P1: 'READY', P2: 'READY', P3: 'ABORT' }, m: 3 },
      { t: 'One abort vote is enough. C writes GLOBAL_ABORT and sends it.', st: { C: 'ABORT' }, m: 3 },
      { t: 'P1 and P2 roll back. Unanimity is required to commit; one "no" aborts everything.', st: { P1: 'ABORT', P2: 'ABORT' }, m: 0 }] },
    pcrash: { label: 'A participant crashes before voting', steps: [
      { t: 'C sends VOTE_REQUEST to everyone.', st: { C: 'WAIT' }, m: 3 },
      { t: 'P1 and P2 vote COMMIT. P3 crashed and never answers.', st: { P1: 'READY', P2: 'READY', P3: 'CRASHED' }, m: 2 },
      { t: 'C is stuck in WAIT. After a timeout it decides GLOBAL_ABORT. That is safe: nobody can have committed without P3\'s vote. Timeouts in WAIT are harmless.', st: { C: 'ABORT' }, m: 3 },
      { t: 'P1 and P2 abort. When P3 recovers, its log shows it never voted, so it aborts locally as well.', st: { P1: 'ABORT', P2: 'ABORT', P3: 'ABORT' }, m: 0 }] },
    block: { label: 'Coordinator crashes after the votes (blocking)', steps: [
      { t: 'C sends VOTE_REQUEST.', st: { C: 'WAIT' }, m: 3 },
      { t: 'All three vote COMMIT and are READY.', st: { P1: 'READY', P2: 'READY', P3: 'READY' }, m: 3 },
      { t: 'C crashes before sending any decision.', st: { C: 'CRASHED' }, m: 0 },
      { t: 'The participants time out in READY. They cannot abort alone (C might have decided COMMIT) and cannot commit alone (C might have decided ABORT). P1 asks P2 and P3: both are READY too. Nobody knows. They are BLOCKED until C comes back.', st: {}, m: 4 },
      { t: 'C recovers and reads its log. There is no decision in it, so it decides GLOBAL_ABORT (safe: nobody has heard a decision) and sends it. This blocking is the classic weakness of 2PC, and the reason three-phase commit exists.', st: { C: 'ABORT', P1: 'ABORT', P2: 'ABORT', P3: 'ABORT' }, m: 3 }] },
    partial: { label: 'Coordinator crashes mid-broadcast (cooperative termination)', steps: [
      { t: 'C sends VOTE_REQUEST.', st: { C: 'WAIT' }, m: 3 },
      { t: 'All three vote COMMIT.', st: { P1: 'READY', P2: 'READY', P3: 'READY' }, m: 3 },
      { t: 'C logs GLOBAL_COMMIT, sends it to P1 only, then crashes.', st: { C: 'CRASHED', P1: 'COMMIT' }, m: 1 },
      { t: 'P2 and P3 time out in READY and ask the others. P2 hears from P1: "I am in COMMIT". A participant in COMMIT proves the decision was COMMIT, so P2 commits. P3 does the same.', st: { P2: 'COMMIT', P3: 'COMMIT' }, m: 4 },
      { t: 'When C recovers, its log says GLOBAL_COMMIT, so it re-sends the decision to anyone who has not acknowledged. Everyone ends in COMMIT.', st: { C: 'COMMIT' }, m: 3 }] },
  };
  registerTool('twopc', { course: 'ds', sec: 'ds-ch8', title: 'Two-phase commit stepper', blurb: 'Step through 2PC with one coordinator and three participants, including the crash cases that make it block.' }, () => {
    const { el, body } = toolShell('Ch. 8 · Lab 2', 'Two-phase commit, step by step', 'Pick a scenario, then step. The boxes show each node\'s state after the step.');
    const st = { sc: 'ok', i: 0 };
    const states = h('div', { class: 'states' }), log = h('div', { class: 'steplog' }), txt = h('p', { style: { margin: 0 } }), cnt = h('span', { class: 'hint' });
    body.append(h('div', { class: 'btnrow' }, select('Scenario', Object.entries(SC2).map(([k, v]) => [k, v.label]), 'ok', v => { st.sc = v; st.i = 0; draw(); }),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.i = Math.max(0, st.i - 1); draw(); } }, 'Back'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => { st.i = Math.min(SC2[st.sc].steps.length, st.i + 1); draw(); } }, 'Step'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { st.i = 0; draw(); } }, 'Reset'), cnt), states, txt, log,
      h('details', { class: 'reveal' }, h('summary', null, 'What a READY participant does when it hears nothing'), h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Other participant Q is in…'), h('th', null, 'So P should…'))), h('tbody', null, [['COMMIT', 'commit (the decision was COMMIT)'], ['ABORT', 'abort'], ['INIT', 'abort (Q never voted, so C cannot have decided COMMIT)'], ['READY', 'ask someone else; if everyone is READY, block and wait for C']].map(([a, b]) => h('tr', null, h('td', null, a), h('td', null, b))))))));
    function draw() {
      const S = SC2[st.sc]; const cur = { C: 'INIT', P1: 'INIT', P2: 'INIT', P3: 'INIT' }; let msgs = 0;
      for (let k = 0; k < st.i; k++) { Object.assign(cur, S.steps[k].st); msgs += S.steps[k].m; }
      states.innerHTML = '';
      for (const [n, v] of Object.entries(cur)) states.append(h('div', { class: 'statebox s-' + v }, h('b', null, n === 'C' ? 'Coordinator' : 'Participant ' + n), h('span', null, v)));
      txt.textContent = st.i === 0 ? 'All nodes start in INIT. Press Step.' : S.steps[st.i - 1].t;
      log.innerHTML = ''; S.steps.forEach((s2, k) => log.append(h('div', { class: k === st.i - 1 ? 'cur' : '', style: k >= st.i ? { opacity: .35 } : null }, `${k + 1}. ${s2.t}`)));
      cnt.textContent = `step ${st.i}/${S.steps.length} · ~${msgs} messages so far`;
    }
    draw();
    return el;
  });

  // ---------- Chord ----------
  registerTool('chord', { course: 'ds', sec: 'ds-ch6', title: 'Chord finger tables & lookup', blurb: 'Build finger tables for any ring and trace how a key lookup hops across it in O(log N) steps.' }, () => {
    const { el, body } = toolShell('Ch. 6.2', 'Chord: finger tables and lookup', 'Identifiers live on a ring of size 2^m. Key k is stored at succ(k): the first node with id ≥ k (wrapping around). Node p\'s i-th finger is succ(p + 2^(i−1)).');
    const st = { m: 5, nodes: [1, 4, 9, 11, 14, 18, 20, 21, 28], p: 1, k: 26 };
    const nodesIn = h('input', { class: 'inp', type: 'text', value: st.nodes.join(', '), 'aria-label': 'Node ids', style: { minWidth: '240px' } });
    const chart = h('div', { class: 'vizwrap' }), out = h('div', { class: 'tool-out' });
    const pSel = h('select', { class: 'inp', 'aria-label': 'Start node' }); const kIn = h('input', { class: 'inp', type: 'number', value: st.k, min: 0, 'aria-label': 'Key', style: { width: '90px' } });
    body.append(h('div', { class: 'tool-controls' }, select('Ring bits m', [3, 4, 5, 6].map(v => [String(v), `m = ${v} (ids 0–${2 ** v - 1})`]), '5', v => { st.m = +v; parse(); draw(); }),
      h('label', { class: 'field', style: { gridColumn: 'span 2' } }, 'Node ids', nodesIn), h('label', { class: 'field' }, 'Look up from node', pSel), h('label', { class: 'field' }, 'Key k', kIn)), chart, out);
    nodesIn.addEventListener('change', () => { parse(); draw(); });
    pSel.addEventListener('change', () => { st.p = +pSel.value; draw(); });
    kIn.addEventListener('input', () => { const v = Math.round(+kIn.value); if (isFinite(v)) { st.k = v; draw(); } });
    function parse() {
      const M = 2 ** st.m;
      st.nodes = [...new Set(nodesIn.value.split(/[\s,;]+/).map(Number).filter(v => Number.isInteger(v) && v >= 0 && v < M))].sort((a, b) => a - b);
      if (!st.nodes.length) st.nodes = [0];
      if (!st.nodes.includes(st.p)) st.p = st.nodes[0];
      pSel.innerHTML = ''; st.nodes.forEach(n => pSel.append(h('option', { value: n, selected: n === st.p ? true : undefined }, n)));
    }
    const M = () => 2 ** st.m;
    const succ = k => { k = ((k % M()) + M()) % M(); return st.nodes.find(n => n >= k) ?? st.nodes[0]; };
    const pred = p => { const i = st.nodes.indexOf(p); return st.nodes[(i - 1 + st.nodes.length) % st.nodes.length]; };
    const inOC = (x, a, b) => a < b ? (x > a && x <= b) : a > b ? (x > a || x <= b) : true; // (a, b]
    const inOO = (x, a, b) => a < b ? (x > a && x < b) : a > b ? (x > a || x < b) : x !== a; // (a, b)
    const fingers = p => Array.from({ length: st.m }, (_, i) => ({ i: i + 1, start: (p + 2 ** i) % M(), node: succ(p + 2 ** i) }));
    function lookup(p, k) {
      const path = [p]; const notes = [];
      for (let guard = 0; guard < 40; guard++) {
        if (st.nodes.length === 1 || inOC(k, pred(p), p)) { notes.push(`${k} ∈ (${pred(p)}, ${p}] so node ${p} stores it.`); return { path, owner: p, notes }; }
        const ft = fingers(p);
        if (inOC(k, p, ft[0].node)) { notes.push(`${k} ∈ (${p}, ${ft[0].node}]: forward to FT[1] = ${ft[0].node}, which stores it.`); path.push(ft[0].node); return { path, owner: ft[0].node, notes }; }
        let q = ft[0].node, j = 1;
        for (let t = st.m - 1; t >= 0; t--) if (inOO(ft[t].node, p, k)) { q = ft[t].node; j = t + 1; break; }
        notes.push(`At ${p}: the largest finger that does not pass ${k} is FT[${j}] = ${q}.`);
        path.push(q); p = q;
      }
      return { path, owner: null, notes };
    }
    function draw() {
      const k = ((st.k % M()) + M()) % M();
      const f = chartFrame(560, 420, { l: 0, r: 0, t: 0, b: 0 }); const cx = 280, cy = 210, R = 145;
      const ang = id => -Math.PI / 2 + 2 * Math.PI * id / M(); const pt = (id, r = R) => [cx + r * Math.cos(ang(id)), cy + r * Math.sin(ang(id))];
      f.svg.append(s('defs', null, s('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--accent)' }))));
      f.svg.append(s('circle', { class: 'ring', cx, cy, r: R }));
      for (let i = 0; i < M(); i++) { const [x1, y1] = pt(i, R - 4), [x2, y2] = pt(i, R + 4); f.svg.append(s('line', { class: 'axis', x1, y1, x2, y2 })); if (M() <= 32 || i % 4 === 0) { const [tx, ty] = pt(i, R + 22); f.svg.append(s('text', { x: tx, y: ty + 4, 'text-anchor': 'middle', text: i, style: 'font-size:9.5px' })); } }
      const { path, owner, notes } = lookup(st.p, k);
      for (let i = 1; i < path.length; i++) { const [x1, y1] = pt(path[i - 1], R - 12), [x2, y2] = pt(path[i], R - 12); f.svg.append(s('path', { class: 'hop', d: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}` })); }
      const [kmx, kmy] = pt(k, R); f.svg.append(s('circle', { cx: kmx, cy: kmy, r: 5, fill: 'var(--bad)' })); const [kx, ky] = pt(k, R + 48); f.svg.append(s('text', { class: 'lbl', x: kx, y: ky + 4, 'text-anchor': 'middle', text: 'key ' + k }));
      for (const n of st.nodes) { const [x, y] = pt(n); f.svg.append(s('circle', { class: 'node' + (n === st.p ? ' hl' : '') + (n === owner ? ' hl' : ''), cx: x, cy: y, r: 12 }), s('text', { class: 'nodetext', x, y, text: n })); }
      chart.innerHTML = ''; chart.append(f.svg);
      out.innerHTML = '';
      const ft = fingers(st.p);
      out.append(h('div', { class: 'tablewrap', style: { maxWidth: '420px' } }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'i'), h('th', null, `p + 2^(i−1)`), h('th', null, `FT_${st.p}[i] = succ(…)`))), h('tbody', null, ft.map(r => h('tr', null, h('td', null, r.i), h('td', null, `${st.p} + ${2 ** (r.i - 1)} = ${r.start}`), h('td', null, h('b', null, r.node))))))),
        h('p', null, h('b', null, `Lookup of key ${k} from node ${st.p}: `), path.join(' → '), owner !== null ? `  (stored at node ${owner}, ${path.length - 1} hop${path.length === 2 ? '' : 's'})` : ''),
        h('ol', { class: 'hint', style: { margin: 0 } }, notes.map(n => h('li', null, n))));
    }
    parse(); draw();
    return el;
  });

  // ---------- Quorums ----------
  registerTool('quorum', { course: 'ds', sec: 'ds-ch7', title: 'Quorum calculator', blurb: 'Pick N replicas, a read quorum and a write quorum. See which conflicts the choice prevents and why.' }, () => {
    const { el, body } = toolShell('Ch. 7.5', 'Quorum-based replication', 'A read must contact N_R replicas, a write N_W. The two rules (Gifford): N_R + N_W > N stops read-write conflicts; N_W > N/2 stops write-write conflicts.');
    const st = { N: 12, R: 3, W: 10 };
    const chart = h('div', { class: 'vizwrap' }), out = h('div', { class: 'tool-out' });
    const nS = slider('N (replicas)', 1, 15, 1, st.N, v => { st.N = v; st.R = Math.min(st.R, v); st.W = Math.min(st.W, v); rS.input.max = v; wS.input.max = v; rS.set(st.R); wS.set(st.W); draw(); });
    const rS = slider('N_R (read quorum)', 1, 12, 1, st.R, v => { st.R = v; draw(); }), wS = slider('N_W (write quorum)', 1, 12, 1, st.W, v => { st.W = v; draw(); });
    const preset = (l, N, R, W) => h('button', { class: 'btn small', type: 'button', onclick: () => { st.N = N; st.R = R; st.W = W; rS.input.max = N; wS.input.max = N; nS.set(N); rS.set(R); wS.set(W); draw(); } }, l);
    body.append(h('div', { class: 'tool-controls' }, nS, rS, wS), h('div', { class: 'btnrow' }, h('span', { class: 'hint' }, 'Book examples:'), preset('N=12, R=3, W=10', 12, 3, 10), preset('N=12, R=7, W=6', 12, 7, 6), preset('ROWA: R=1, W=N', 12, 1, 12), preset('Majority 3/5', 5, 3, 3)), chart, out);
    function draw() {
      const { N, R, W } = st; const f = chartFrame(640, 150, { l: 90, r: 10, t: 10, b: 10 }); const cw = Math.min(40, f.iw / N);
      const rows = [['write A', i => i < W], ['write B', i => i >= N - W], ['read', i => i >= N - R]];
      rows.forEach(([lab, inSet], r) => {
        f.svg.append(s('text', { class: 'lbl', x: 6, y: 30 + r * 42, text: lab }));
        for (let i = 0; i < N; i++) f.svg.append(s('rect', { x: f.pad.l + i * cw, y: 14 + r * 42, width: cw - 4, height: 26, rx: 4, fill: inSet(i) ? 'var(--accent)' : 'var(--raise)', stroke: 'var(--rule)' }));
      });
      chart.innerHTML = ''; chart.append(f.svg);
      const rw = R + W > N, ww = 2 * W > N;
      out.innerHTML = '';
      out.append(h('p', { class: 'verdict ' + (rw ? 'right' : 'wrong'), style: { margin: 0 } }, `N_R + N_W = ${R + W} ${rw ? '>' : '≤'} ${N}: ` + (rw ? 'every read overlaps every write, so a read always sees the latest version.' : 'a read can miss the latest write (the read row can avoid the write row).')),
        h('p', { class: 'verdict ' + (ww ? 'right' : 'wrong'), style: { margin: '4px 0 0' } }, `N_W = ${W} ${ww ? '>' : '≤'} N/2 = ${N / 2}: ` + (ww ? 'two writes always share a replica, so they cannot both succeed independently.' : 'two concurrent writes can land on disjoint sets (write A and write B do not overlap).')),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'The picture uses the worst case: each quorum packed to the opposite end of the replica list. If the rows still overlap, every possible choice overlaps.'));
    }
    draw();
    return el;
  });

  // ---------- Clock sync ----------
  registerTool('clocksync', { course: 'ds', sec: 'ds-ch5a', title: 'Clock synchronization calculators', blurb: 'NTP/Cristian offset and delay from four timestamps; Berkeley averaging; how often to resync for a drift bound.' }, () => {
    const { el, body } = toolShell('Ch. 5.1', 'Clock synchronization calculators', null);
    const out1 = h('div', { class: 'tool-out' }), out2 = h('div', { class: 'tool-out' }), out3 = h('div', { class: 'tool-out' });
    const T = { t1: 1000, t2: 1063, t3: 1065, t4: 1030 };
    const d1 = () => {
      const { t1, t2, t3, t4 } = T;
      const theta = ((t2 - t1) + (t3 - t4)) / 2, delta = ((t4 - t1) - (t3 - t2)) / 2, rtt = (t4 - t1) - (t3 - t2);
      out1.innerHTML = '';
      out1.append(h('div', { html: `<span class="tex-d">\\theta = \\frac{(T_2-T_1)+(T_3-T_4)}{2} = \\frac{(${t2}-${t1})+(${t3}-${t4})}{2} = ${fmt(theta)}</span><span class="tex-d">\\delta = \\frac{(T_4-T_1)-(T_3-T_2)}{2} = \\frac{(${t4}-${t1})-(${t3}-${t2})}{2} = ${fmt(delta)}</span>` }),
        h('p', { style: { margin: 0 } }, `A's clock is ${theta >= 0 ? 'behind' : 'ahead of'} B's by about ${fmt(Math.abs(theta))} units, so A should ${theta >= 0 ? 'add' : 'subtract'} ${fmt(Math.abs(theta))}${theta < 0 ? ' — but gradually (slow the clock down), never by jumping backwards' : ''}. Round-trip network time (T4−T1)−(T3−T2) = ${fmt(rtt)}; the book's δ is half of it (one-way). Cristian's simpler estimate: set A's clock to T3 + (T4 − T1)/2 = ${fmt(t3 + (t4 - t1) / 2)}.`));
      renderMath(out1);
    };
    const tIn = k => numInput(k.toUpperCase().replace('T', 'T') + (k === 't1' ? ' (A sends, A\'s clock)' : k === 't2' ? ' (B receives, B\'s clock)' : k === 't3' ? ' (B replies, B\'s clock)' : ' (A receives, A\'s clock)'), T[k], v => { T[k] = v; d1(); }, { step: 'any' });
    const berk = h('input', { class: 'inp', value: '3:00, 3:25, 2:50', 'aria-label': 'Clock readings', style: { minWidth: '220px' } });
    const d2 = () => {
      const toMin = t => { const m = /^(\d+):(\d{1,2})$/.exec(t.trim()); return m ? +m[1] * 60 + +m[2] : parseFloat(t); };
      const fromMin = v => { const m = ((Math.round(v) % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
      const vals = berk.value.split(',').map(toMin).filter(isFinite);
      out2.innerHTML = '';
      if (vals.length < 2) { out2.append(h('p', { class: 'hint' }, 'Enter at least two readings; the first is the time daemon.')); return; }
      const offs = vals.map(v => v - vals[0]); const avg = offs.reduce((a, b) => a + b, 0) / vals.length; const target = vals[0] + avg;
      out2.append(h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, ['Machine', 'Reading', 'Offset from daemon', 'Adjustment sent'].map(x => h('th', null, x)))),
        h('tbody', null, vals.map((v, i) => h('tr', null, h('td', null, i === 0 ? 'daemon' : 'machine ' + i), h('td', null, fromMin(v)), h('td', null, (offs[i] >= 0 ? '+' : '') + fmt(offs[i], 2)), h('td', null, h('b', null, (target - v >= 0 ? '+' : '') + fmt(target - v, 2)))))))),
        h('p', { style: { margin: 0 } }, `Average offset = ${fmt(avg, 3)}, so everyone moves to ${fromMin(target)}. Berkeley agrees on a common time; it need not be the real (UTC) time. The daemon sends each machine the adjustment, not the time, so the message delay does not corrupt it.`));
    };
    berk.addEventListener('input', d2);
    const D = { rho: 1e-5, delta: 0.01 };
    const d3 = () => { out3.innerHTML = ''; out3.append(h('p', { style: { margin: 0 } }, `Two clocks drifting in opposite directions at rate ρ separate at up to 2ρ per second. To keep them within δ, resync at least every δ/(2ρ) = ${fmt(D.delta / (2 * D.rho), 4)} s.`)); };
    body.append(h('h4', { style: { margin: '4px 0 0' } }, 'NTP / Cristian: four timestamps'), h('div', { class: 'tool-controls' }, tIn('t1'), tIn('t2'), tIn('t3'), tIn('t4')), out1,
      h('h4', { style: { margin: '10px 0 0' } }, 'Berkeley algorithm'), h('label', { class: 'field' }, 'Clock readings, daemon first (h:mm or plain numbers)', berk), out2,
      h('h4', { style: { margin: '10px 0 0' } }, 'Resync interval'), h('div', { class: 'tool-controls' }, numInput('ρ (max drift, s per s)', D.rho, v => { D.rho = v; d3(); }, { step: 'any' }), numInput('δ (max allowed skew, s)', D.delta, v => { D.delta = v; d3(); }, { step: 'any' })), out3);
    d1(); d2(); d3();
    return el;
  });

  // ---------- Elections ----------
  registerTool('election', { course: 'ds', sec: 'ds-ch5b', title: 'Election algorithms: bully and ring', blurb: 'Crash the coordinator, pick who notices, and count the messages each algorithm spends.' }, () => {
    const { el, body } = toolShell('Ch. 5.4', 'Election algorithms', 'Nodes 0–7; the highest-numbered live node should win. Tick nodes to crash them, choose who starts the election, then step.');
    const st = { alg: 'bully', dead: new Set([7]), init: 4, i: 0 };
    const deadBox = h('div', { class: 'btnrow' }); const chart = h('div', { class: 'vizwrap' }); const log = h('div', { class: 'steplog' }); const cnt = h('span', { class: 'hint' });
    const initSel = h('select', { class: 'inp', 'aria-label': 'Initiator' });
    for (let n = 0; n < 8; n++) { deadBox.append(h('label', { class: 'hint' }, h('input', { type: 'checkbox', checked: st.dead.has(n) ? true : undefined, onchange: e => { e.target.checked ? st.dead.add(n) : st.dead.delete(n); st.i = 0; draw(); } }), ' ' + n)); initSel.append(h('option', { value: n, selected: n === st.init ? true : undefined }, n)); }
    initSel.addEventListener('change', () => { st.init = +initSel.value; st.i = 0; draw(); });
    body.append(h('div', { class: 'btnrow' }, select('Algorithm', [['bully', 'Bully'], ['ring', 'Ring']], 'bully', v => { st.alg = v; st.i = 0; draw(); }), h('label', { class: 'field' }, 'Initiator', initSel),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.i = Math.max(0, st.i - 1); draw(); } }, 'Back'), h('button', { class: 'btn primary', type: 'button', onclick: () => { st.i++; draw(); } }, 'Step'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { st.i = 1e9; draw(); } }, 'Run to end'), cnt),
      h('div', null, h('span', { class: 'hint' }, 'Crashed: '), deadBox), chart, log);
    function bully() {
      const alive = n => !st.dead.has(n); const steps = [];
      if (!alive(st.init)) return [{ t: `Node ${st.init} is crashed; pick a live initiator.`, m: 0, arrows: [] }];
      let round = [st.init]; const held = new Set(); let winner = null;
      while (round.length) {
        const next = new Set(); const arrows = []; let m = 0; const oks = [];
        for (const x of round) {
          held.add(x);
          const higher = []; for (let y = x + 1; y < 8; y++) higher.push(y);
          if (!higher.some(alive)) { winner = x; }
          higher.forEach(y => { arrows.push([x, y, 'E']); m++; if (alive(y)) { oks.push([y, x]); if (!held.has(y)) next.add(y); } });
        }
        steps.push({ t: round.map(x => `${x} sends ELECTION to ${x < 7 ? [...Array(7 - x)].map((_, i) => x + 1 + i).join(', ') : 'nobody (it is the highest id)'}`).join('; ') + '.', m, arrows });
        if (oks.length) steps.push({ t: oks.map(([y, x]) => `${y} → ${x}: OK ("I'll take over")`).filter((v, i, a) => a.indexOf(v) === i).join('; ') + '. Each sender that got an OK drops out.', m: oks.length, arrows: oks.map(([y, x]) => [y, x, 'OK']) });
        if (winner !== null) break;
        round = [...next].sort((a, b) => a - b);
      }
      if (winner === null) { const live = [...Array(8).keys()].filter(alive); winner = live[live.length - 1]; }
      const lower = [...Array(8).keys()].filter(n => n !== winner && alive(n));
      steps.push({ t: `Nobody higher answered ${winner}, so ${winner} wins and sends COORDINATOR to ${lower.join(', ') || 'nobody'}.`, m: lower.length, arrows: lower.map(n => [winner, n, 'C']) });
      return steps;
    }
    function ring() {
      const alive = n => !st.dead.has(n); const steps = [];
      if (!alive(st.init)) return [{ t: `Node ${st.init} is crashed; pick a live initiator.`, m: 0, arrows: [] }];
      const nextAlive = n => { let k = n, skipped = []; do { k = (k + 1) % 8; if (!alive(k)) skipped.push(k); } while (!alive(k) && k !== n); return [k, skipped]; };
      let cur = st.init, list = [st.init];
      for (let g = 0; g < 10; g++) {
        const [nx, sk] = nextAlive(cur);
        if (nx === st.init) { steps.push({ t: `${cur} → ${nx}: ELECTION [${list.join(', ')}]${sk.length ? ` (skips crashed ${sk.join(', ')})` : ''}. It is back at the initiator.`, m: 1, arrows: [[cur, nx, 'E']] }); break; }
        list = list.concat(nx);
        steps.push({ t: `${cur} → ${nx}: ELECTION [${list.slice(0, -1).join(', ')}]${sk.length ? ` (skips crashed ${sk.join(', ')})` : ''}; ${nx} appends itself → [${list.join(', ')}].`, m: 1, arrows: [[cur, nx, 'E']] });
        cur = nx;
      }
      const w = Math.max(...list);
      steps.push({ t: `${st.init} sees its own id in the list, so the list is complete. Highest id = ${w}. It circulates COORDINATOR(${w}) around the ring once more (${list.length} messages).`, m: list.length, arrows: list.map((n, i) => [n, list[(i + 1) % list.length], 'C']) });
      return steps;
    }
    function draw() {
      const steps = st.alg === 'bully' ? bully() : ring(); st.i = Math.min(st.i, steps.length);
      const f = chartFrame(420, 300, { l: 0, r: 0, t: 0, b: 0 }); const cx = 210, cy = 150, R = 110; const pt = n => [cx + R * Math.cos(-Math.PI / 2 + n * Math.PI / 4), cy + R * Math.sin(-Math.PI / 2 + n * Math.PI / 4)];
      f.svg.append(s('defs', null, s('marker', { id: 'arrowe', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'var(--accent)' }))));
      if (st.alg === 'ring') f.svg.append(s('circle', { class: 'ring', cx, cy, r: R }));
      const cur = st.i ? steps[st.i - 1] : null;
      if (cur) for (const [a, b, k] of cur.arrows) { const [x1, y1] = pt(a), [x2, y2] = pt(b); const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; f.svg.append(s('line', { x1: x1 + dx / L * 16, y1: y1 + dy / L * 16, x2: x2 - dx / L * 18, y2: y2 - dy / L * 18, stroke: k === 'OK' ? 'var(--good)' : k === 'C' ? 'var(--ink)' : 'var(--accent)', 'stroke-width': 1.6, 'marker-end': 'url(#arrowe)' })); }
      for (let n = 0; n < 8; n++) { const [x, y] = pt(n); f.svg.append(s('circle', { class: 'node' + (st.dead.has(n) ? ' dead' : '') + (n === st.init ? ' hl' : ''), cx: x, cy: y, r: 15 }), s('text', { class: 'nodetext', x, y, text: n })); }
      chart.innerHTML = ''; chart.append(f.svg);
      log.innerHTML = ''; steps.forEach((s2, k) => log.append(h('div', { class: k === st.i - 1 ? 'cur' : '', style: k >= st.i ? { opacity: .35 } : null }, `${k + 1}. ${s2.t}`)));
      const msgs = steps.slice(0, st.i).reduce((a, x) => a + x.m, 0), total = steps.reduce((a, x) => a + x.m, 0);
      cnt.textContent = `step ${st.i}/${steps.length} · ${msgs} messages so far (${total} total)`;
    }
    draw();
    return el;
  });

  // ---------- M/M/1 queue ----------
  registerTool('queue', { course: 'ds', sec: 'ds-ch1', title: 'Centralized server as a queue', blurb: 'Arrival rate vs service rate: utilization, queue length and response time — and why things fall apart as utilization nears 1.' }, () => {
    const { el, body } = toolShell('Ch. 1.2.6', 'A centralized service as a queue', 'Requests arrive at rate λ; the server finishes μ per second. Utilization U = λ/μ. As U → 1, response time explodes.');
    const st = { l: 8, mu: 10 };
    const chart = h('div', { class: 'vizwrap' }), out = h('div', { class: 'tool-out' });
    body.append(h('div', { class: 'tool-controls' }, slider('λ (arrivals / s)', 0.5, 19.5, 0.5, st.l, v => { st.l = v; draw(); }), slider('μ (service capacity / s)', 1, 20, 0.5, st.mu, v => { st.mu = v; draw(); })), chart, out);
    function draw() {
      const U = st.l / st.mu; const S = 1 / st.mu;
      const f = chartFrame(640, 240, { l: 50, r: 12, t: 12, b: 34 }); const x = scale(0, 1, f.pad.l, f.pad.l + f.iw), y = scale(0, 20, f.pad.t + f.ih, f.pad.t);
      x.ticks = [0, 0.2, 0.4, 0.6, 0.8, 1]; y.ticks = [0, 5, 10, 15, 20]; axes(f, x, y, 'utilization U', 'R / S');
      const xs = Array.from({ length: 200 }, (_, i) => i / 200 * 0.96); f.svg.append(s('path', { class: 'curve', d: xs.map((u, i) => (i ? 'L' : 'M') + x(u) + ',' + y(Math.min(20, 1 / (1 - u)))).join(' ') }));
      if (U < 1) { const yy = Math.min(20, 1 / (1 - U)); f.svg.append(s('circle', { cx: x(U), cy: y(yy), r: 6, fill: 'var(--accent)' })); }
      chart.innerHTML = ''; chart.append(f.svg);
      out.innerHTML = '';
      if (U >= 1) { out.append(h('p', { class: 'verdict wrong' }, `U = ${fmt(U, 3)} ≥ 1: requests arrive faster than they can be served. The queue grows without bound.`)); return; }
      const N = U / (1 - U), R = S / (1 - U);
      out.append(h('div', { class: 'kv' }, h('span', null, 'U = λ/μ = ', h('b', null, fmt(U, 3))), h('span', null, 'avg in system N = U/(1−U) = ', h('b', null, fmt(N, 3))), h('span', null, 'throughput X = λ = ', h('b', null, fmt(st.l, 3) + '/s')), h('span', null, 'service time S = 1/μ = ', h('b', null, fmt(S * 1000, 3) + ' ms')), h('span', null, 'response time R = S/(1−U) = ', h('b', null, fmt(R * 1000, 3) + ' ms')), h('span', null, 'R/S = ', h('b', null, fmt(1 / (1 - U), 3)))),
        h('p', { class: 'hint', style: { margin: '6px 0 0' } }, 'P(k requests in system) = (1 − U)·U^k. At U = 0.5 a request takes 2× its service time; at 0.9, 10×; at 0.99, 100×.'));
    }
    draw();
    return el;
  });

  // ---------- DNS resolution ----------
  registerTool('dnsres', { course: 'ds', sec: 'ds-ch6', title: 'Iterative vs recursive name resolution', blurb: 'Step through resolving a DNS name both ways and compare who does the work, message counts and what can be cached.' }, () => {
    const { el, body } = toolShell('Ch. 6.3', 'Iterative vs recursive name resolution', 'Resolving a name means walking the name space from the root down, one label (zone) at a time. The question is who does the walking.');
    const st = { name: 'ftp.cs.vu.nl', mode: 'it', i: 0 };
    const nameIn = h('input', { class: 'inp', value: st.name, 'aria-label': 'Name', style: { minWidth: '220px' } }); nameIn.addEventListener('change', () => { st.name = nameIn.value.trim().replace(/\.$/, '') || 'ftp.cs.vu.nl'; st.i = 0; draw(); });
    const log = h('div', { class: 'steplog' }), cnt = h('span', { class: 'hint' }), out = h('div', { class: 'tool-out' });
    body.append(h('div', { class: 'btnrow' }, h('label', { class: 'field' }, 'Name', nameIn), select('Mode', [['it', 'Iterative'], ['rec', 'Recursive']], 'it', v => { st.mode = v; st.i = 0; draw(); }),
      h('button', { class: 'btn', type: 'button', onclick: () => { st.i = Math.max(0, st.i - 1); draw(); } }, 'Back'), h('button', { class: 'btn primary', type: 'button', onclick: () => { st.i++; draw(); } }, 'Step'), h('button', { class: 'btn ghost', type: 'button', onclick: () => { st.i = 99; draw(); } }, 'All'), cnt), log, out);
    function steps() {
      const labels = st.name.split('.'); const zones = [];
      for (let k = labels.length - 1; k >= 1; k--) zones.push(labels.slice(k).join('.'));
      const srv = z => `name server of ${z}`; const last = labels[0]; const S = [];
      const rest = k => '<' + labels.slice(0, labels.length - k).reverse().join(', ') + '>';
      if (st.mode === 'it') {
        S.push([`client's resolver → root server: resolve ${rest(0)}`, 1]);
        S.push([`root → resolver: here is the address of the ${srv(zones[0])}`, 1]);
        zones.forEach((z, k) => {
          S.push([`resolver → ${srv(z)}: resolve ${rest(k + 1)}`, 1]);
          S.push([k === zones.length - 1 ? `${srv(z)} → resolver: address of ${st.name} (label "${last}")` : `${srv(z)} → resolver: here is the address of the ${srv(zones[k + 1])}`, 1]);
        });
      } else {
        S.push([`client's resolver → root server: resolve ${rest(0)} (recursive request)`, 1]);
        S.push([`root → ${srv(zones[0])}: resolve ${rest(1)}`, 1]);
        zones.forEach((z, k) => { if (k < zones.length - 1) S.push([`${srv(z)} → ${srv(zones[k + 1])}: resolve ${rest(k + 2)}`, 1]); });
        S.push([`${srv(zones[zones.length - 1])} looks up "${last}" locally (no message)`, 0]);
        for (let k = zones.length - 1; k >= 1; k--) S.push([`${srv(zones[k])} → ${srv(zones[k - 1])}: address of ${st.name} (the receiver can cache it)`, 1]);
        S.push([`${srv(zones[0])} → root: address of ${st.name} (root could cache it)`, 1]);
        S.push([`root → resolver: address of ${st.name}`, 1]);
      }
      return S;
    }
    function draw() {
      const S = steps(); st.i = Math.min(st.i, S.length);
      log.innerHTML = ''; S.forEach(([t], k) => log.append(h('div', { class: k === st.i - 1 ? 'cur' : '', style: k >= st.i ? { opacity: .35 } : null }, `${k + 1}. ${t}`)));
      const sent = S.slice(0, st.i).reduce((a, x) => a + x[1], 0), total = S.reduce((a, x) => a + x[1], 0);
      cnt.textContent = `step ${st.i}/${S.length} · ${sent} of ${total} messages`;
      out.innerHTML = '';
      out.append(h('div', { class: 'tablewrap' }, h('table', null, h('thead', null, h('tr', null, h('th', null, ''), h('th', null, 'Iterative'), h('th', null, 'Recursive'))), h('tbody', null,
        [['Who walks the tree', 'the client\'s resolver', 'the name servers, on the client\'s behalf'], ['Load on high-level servers', 'low: they answer with a referral and move on', 'high: each keeps state until the answer comes back (DNS root servers refuse recursion)'], ['Caching', 'only at the client\'s resolver', 'at every server on the path, for all later clients'], ['Communication cost', 'client ↔ each server, possibly long-haul every time', 'server-to-server, often shorter hops']].map(r => h('tr', null, r.map(c => h('td', null, c))))))));
    }
    draw();
    return el;
  });
})();

// ---- app.js
// ================= data & state =================
const DATA = JSON.parse(document.getElementById('guide-data').textContent); for (const f of (window.__guideExtra || [])) { try { f(DATA); } catch (e) { console.error('guide extra', e); } }
const C = DATA.courses;
const COURSE_NAMES = { ds: 'Distributed Systems', st: 'Probability & Stats' };
const SEC = {}; // id -> section
// Headings with the same text ("The problem") were rendered with the same id, so the sidebar lit every one of them
// at once and every link to them jumped to the first. Give repeats -2, -3, ... in the body and the topic list alike
// (the topic list is the body's h2/h3 in order, so the nth repeat in one is the nth in the other).
function uniqueHeadingIds(s) {
  if (!s.body || !s.toc || !s.toc.length) return;
  const seen = new Set(), n = {};
  const next = id => { let k = id, i = n[id] || 1; while (seen.has(k)) k = `${id}-${++i}`; n[id] = i; seen.add(k); return k; };
  const ids = [];
  s.body = s.body.replace(/<h([23]) id="([^"]+)">/g, (m, l, id) => { const k = next(id); ids.push([id, k]); return `<h${l} id="${k}">`; });
  const q = {};
  for (const [id, k] of ids) (q[id] = q[id] || []).push(k);
  s.toc = s.toc.map(t => q[t.id] && q[t.id].length ? Object.assign({}, t, { id: q[t.id].shift() }) : t);
}
for (const [cid, c] of Object.entries(C)) {
  c.sections.forEach((s, i) => { s.idx = i; SEC[s.id] = s; uniqueHeadingIds(s); });
  c.appendices.forEach(a => { a.isAppendix = true; SEC[a.id] = a; uniqueHeadingIds(a); });
}
const CARD = {}, PROB = {};
for (const c of Object.values(C)) for (const s of c.sections.concat(c.appendices)) {
  for (const k of s.cards || []) { k.sec = s.id; CARD[k.id] = k; }
  for (const p of s.practice || []) { p.sec = s.id; PROB[p.id] = p; }
}

let route = { c: 'home', v: 'home' };
let CAP = { sample: null, downloads: null };
let askHooks = null; // set by the Ask module below

// ================= routing =================
function routeToHash(r) {
  const parts = [r.c, r.v]; if (r.id) parts.push(r.id); if (r.tab) parts.push(r.tab);
  return '#' + parts.join('.');
}
function parseHash(hs) {
  hs = (hs || '').replace(/^#/, '');
  if (!hs) return null;
  const [c, v, id, tab] = hs.split('.');
  if (c === 'home' || !C[c]) return { c: 'home', v: ['log', 'search', 'questions'].includes(v) ? v : 'home' };
  if (!v) return { c, v: 'overview' };
  return { c, v, id, tab };
}
function go(r, opts = {}) {
  route = Object.assign({}, r);
  const hs = routeToHash(route);
  try { if (location.hash !== hs) history.pushState(null, '', hs); } catch (e) { }
  lsSet('sg:route', route);
  render(opts);
}
window.addEventListener('popstate', () => { const r = parseHash(location.hash); if (r) { route = r; render(); } });
window.addEventListener('hashchange', () => { const r = parseHash(location.hash); if (r && routeToHash(r) !== routeToHash(route)) { route = r; render(); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const r = parseHash(a.getAttribute('href'));
  if (!r) return;
  e.preventDefault();
  closeNav();
  const focus = a.getAttribute('data-focus');
  if (focus && routeToHash(r) === routeToHash(route)) { const el = document.getElementById(focus); if (el) { scrollToTarget(el, true); return; } }
  go(r, { focus });
});
const reduceMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
function scrollToTarget(el, smooth) {
  const isTopic = /^(H2|H3|SECTION)$/.test(el.tagName) && /^(t-|sec-|app-)/.test(el.id || '');
  el.scrollIntoView({ block: 'start', behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
  if (el.tagName === 'DETAILS') el.open = true;
  const cls = isTopic ? 'flash-h' : 'flash';
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 1800);
  if (isTopic) setActiveTopic(el.id);
}

// ================= progress helpers =================
const INT = [0, 1, 3, 7, 14, 30];
function cardsDoc(cid) { const d = Store.get('cards-' + cid); d.c = d.c || {}; return d; }
function practiceDoc(cid) { const d = Store.get('practice-' + cid); d.p = d.p || {}; return d; }
function logDoc() { const d = Store.get('log'); d.items = d.items || []; return d; }
function plannerDoc() { const d = Store.get('planner'); d.done = d.done || {}; d.custom = d.custom || []; return d; }
function genDoc(cid) { const d = Store.get('gen-' + cid); d.s = d.s || {}; return d; }
function cardState(id) { const cid = id.slice(0, 2); return cardsDoc(cid).c[id] || null; }
function cardStats(cards) {
  const t = dayNum(); let due = 0, fresh = 0, learned = 0; const boxes = [0, 0, 0, 0, 0, 0];
  for (const k of cards) {
    const st = cardState(k.id);
    if (!st) { fresh++; boxes[0]++; continue; }
    boxes[st[0]]++;
    if (st[1] <= t) due++;
    if (st[0] >= 3) learned++;
  }
  return { due, fresh, learned, boxes, total: cards.length };
}
function gradeCard(id, g) {
  const cid = id.slice(0, 2); const d = cardsDoc(cid); const t = dayNum();
  const st = d.c[id] || [0, t, 0, 0, t];
  let box = st[0];
  if (g === 0) { box = 1; st[3]++; st[1] = t; }
  else if (g === 1) { box = Math.max(1, box); st[1] = t + 1; }
  else if (g === 2) { box = Math.min(5, box + 1); st[1] = t + INT[box]; }
  else { box = Math.min(5, box + 2); st[1] = t + INT[box]; }
  st[0] = box; st[2]++; st[4] = t;
  d.c[id] = st;
  Store.save('cards-' + cid);
}
function probState(id) { return practiceDoc(id.slice(0, 2)).p[id] || null; }
function recordProb(id, result) {
  const cid = id.slice(0, 2); const d = practiceDoc(cid);
  const st = d.p[id] || { a: 0, r: 0 };
  st.a++; if (result === 'r') st.r++; st.last = result; st.t = dayNum();
  d.p[id] = st; Store.save('practice-' + cid);
  if (result === 'w' || result === 'p') addLog({ course: cid, sec: (PROB[id] || findGen(id) || {}).sec, ref: id, kind: 'practice', text: plainText((PROB[id] || findGen(id) || {}).qText || '') });
  else resolveLogRef(id);
  refreshSide();
}
function secPracticeStats(sec) {
  const probs = sec.practice || []; let tried = 0, right = 0;
  for (const p of probs) { const st = probState(p.id); if (st) { tried++; if (st.last === 'r') right++; } }
  return { total: probs.length, tried, right };
}
function plainText(s) { const d = document.createElement('div'); d.innerHTML = s; return d.textContent.replace(/\s+/g, ' ').trim(); }
function addLog(entry) {
  const d = logDoc();
  if (entry.ref) {
    const ex = d.items.find(x => x.ref === entry.ref);
    if (ex) { ex.ts = Date.now(); ex.done = false; ex.count = (ex.count || 1) + 1; Store.save('log'); return; }
  }
  d.items.unshift(Object.assign({ id: 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ts: Date.now(), done: false, note: '', count: 1 }, entry));
  if (d.items.length > 500) d.items.length = 500;
  Store.save('log');
}
function resolveLogRef(ref) { const d = logDoc(); const ex = d.items.find(x => x.ref === ref && !x.done); if (ex) { ex.done = true; Store.save('log'); } }

// ================= weeks & dates =================
function currentWeek(cid) {
  const weeks = C[cid].meta.weeks || []; const t = today0();
  let cur = weeks[0];
  for (const w of weeks) if (parseDate(w.start) <= t) cur = w;
  return cur;
}
function allDue(cid) {
  const base = (C[cid].meta.due || []).map(d => Object.assign({ course: cid }, d));
  const custom = plannerDoc().custom.filter(x => x.course === cid);
  return base.concat(custom).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
}
function nextExam(cid) { return allDue(cid).find(d => d.kind === 'exam' && daysUntil(d.date) >= 0); }

// ================= sidebar =================
const side = $('#side');
// One button: on a laptop it collapses/expands the sidebar (remembered); on narrow screens it opens the drawer.
const wideMQ = window.matchMedia ? matchMedia('(min-width: 981px)') : { matches: true, addEventListener() { } };
const shellEl = $('#shell'), navBtn = $('#navtoggle');
function syncNavBtn() {
  const shown = wideMQ.matches ? !shellEl.classList.contains('side-collapsed') : side.classList.contains('open');
  const label = shown ? 'Hide sidebar' : 'Show sidebar';
  navBtn.setAttribute('aria-expanded', String(shown)); navBtn.setAttribute('aria-label', label); navBtn.title = label;
}
function closeNav() { side.classList.remove('open'); syncNavBtn(); }
if (lsGet('sg:sidecollapsed', false)) shellEl.classList.add('side-collapsed');
navBtn.addEventListener('click', () => {
  if (wideMQ.matches) { const c = shellEl.classList.toggle('side-collapsed'); lsSet('sg:sidecollapsed', c); }
  else side.classList.toggle('open');
  syncNavBtn();
});
wideMQ.addEventListener('change', () => { side.classList.remove('open'); syncNavBtn(); });
syncNavBtn();

function navLink(href, mark, label, sub, badge, current, extraClass) {
  return h('a', { class: 'navlink' + (extraClass ? ' ' + extraClass : ''), href, 'aria-current': current ? 'page' : undefined },
    h('span', { class: 'navmark' }, mark || ''),
    h('span', null, label, sub ? h('span', { class: 'nav-sub' }, sub) : null),
    badge ? h('span', { class: 'navbadge' + (badge.hot ? ' hot' : '') }, badge.n) : h('span'));
}
// ---------- topic dropdowns: each section's headings, listed under it in the sidebar ----------
function tocPrefs() { const p = lsGet('sg:toc', {}); return p && typeof p === 'object' ? p : {}; }
function tocIsOpen(id, current) { const p = tocPrefs(); return typeof p[id] === 'boolean' ? p[id] : !!current; }
function setTocOpen(id, v) { const p = tocPrefs(); p[id] = v; lsSet('sg:toc', p); }
function sectionTopics(s) {
  const t = (s.toc || []).slice();
  const add = (id, label) => t.push({ id, l: 2, h: escH(label), t: label });
  if (!s.isAppendix && s.vocab && s.vocab.length) t.unshift({ id: 'vocab', l: 2, h: 'Vocabulary', t: 'Vocabulary', href: `#${s.course}.sec.${s.id}.vocab` });
  if (s.isAppendix) { if (s.cards && s.cards.length) add('app-cards', 'Flashcards'); if (s.practice && s.practice.length) add('app-practice', 'Practice'); }
  else { if (s.pitfalls) add('sec-pitfalls', 'Common mistakes'); if (s.connect) add('sec-connect', 'How this connects'); }
  return t;
}
function navSection(link, s, href, isCurrent) {
  const topics = sectionTopics(s);
  if (!topics.length) return link;
  const open = tocIsOpen(s.id, isCurrent);
  const listId = 'toc-' + s.id;
  const name = s.navTitle || s.title;
  const list = h('ol', { class: 'toc', id: listId, hidden: open ? undefined : true },
    topics.map(tp => h('li', { class: 'toc-l' + tp.l + (tp.href ? ' toc-vocab' : '') }, h('a', { href: tp.href || href, 'data-focus': tp.href ? undefined : tp.id, 'data-topic': tp.id, class: tp.href && route.v === 'sec' && route.id === s.id && route.tab === 'vocab' ? 'on' : undefined, html: tp.h }))));
  const btn = h('button', { class: 'toc-toggle', type: 'button', 'aria-expanded': String(open), 'aria-controls': listId, 'aria-label': `${open ? 'Hide' : 'Show'} topics in ${name}`, title: `${topics.length} topics` }, h('span', { class: 'chev', 'aria-hidden': 'true' }));
  btn.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    const nowOpen = list.hidden;
    list.hidden = !nowOpen;
    btn.setAttribute('aria-expanded', String(nowOpen));
    btn.setAttribute('aria-label', `${nowOpen ? 'Hide' : 'Show'} topics in ${name}`);
    setTocOpen(s.id, nowOpen);
  });
  return h('div', { class: 'navitem' + (isCurrent ? ' is-current' : '') }, h('div', { class: 'navrow' }, link, btn), list);
}
// which heading is at the top of the notes right now (highlighted in the sidebar)
let activeTopic = null, spyRaf = 0;
function topicScope() {
  if (route.v === 'sec' && SEC[route.id] && (route.tab || 'notes') === 'notes') return SEC[route.id];
  if (route.v === 'app' && SEC[route.id]) return SEC[route.id];
  return null;
}
function setActiveTopic(id) {
  activeTopic = id;
  const s = topicScope(); if (!s) return;
  const list = document.getElementById('toc-' + s.id); if (!list) return;
  let on = null;
  for (const a of list.querySelectorAll('a[data-topic]')) { const hit = a.dataset.topic === id; a.classList.toggle('on', hit); if (hit) { a.setAttribute('aria-current', 'location'); on = a; } else a.removeAttribute('aria-current'); }
  if (on && !list.hidden && window.matchMedia && matchMedia('(min-width: 981px)').matches) {
    const r = on.getBoundingClientRect(), sr = side.getBoundingClientRect();
    if (r.top < sr.top + 30 || r.bottom > sr.bottom - 30) side.scrollTop += r.top - sr.top - sr.height / 3;
  }
}
function updateActiveTopic() {
  spyRaf = 0;
  const s = topicScope(); if (!s) return;
  const line = (window.matchMedia && matchMedia('(min-width: 981px)').matches ? $('.top').offsetHeight : 0) + 28;
  let cur = null;
  for (const tp of sectionTopics(s)) { const el = document.getElementById(tp.id); if (el && el.getBoundingClientRect().top <= line) cur = tp.id; }
  if (cur !== activeTopic) setActiveTopic(cur);
}
window.addEventListener('scroll', () => { if (!spyRaf) spyRaf = requestAnimationFrame(updateActiveTopic); }, { passive: true });

function refreshSide() {
  side.innerHTML = '';
  side.append(h('button', { class: 'side-close', type: 'button', onclick: closeNav }, 'Close ×'));
  const cid = route.c;
  if (cid === 'home') {
    side.append(h('p', { class: 'navgroup' }, 'Today'), navLink('#home', '', 'This week', 'Both courses', null, route.v === 'home'));
    for (const c of ['ds', 'st']) {
      const w = currentWeek(c); const cards = C[c].sections.flatMap(s => s.cards); const cs = cardStats(cards);
      const wrap = h('div', { class: 'c-' + c });
      wrap.append(h('p', { class: 'navgroup' }, COURSE_NAMES[c]));
      for (const sid of (w && w.sections) || []) { const sec = SEC[sid]; if (sec) wrap.append(navSection(navLink(`#${c}.sec.${sid}.notes`, sec.mark || ('W' + sec.week), sec.title, 'This week', null, false), sec, `#${c}.sec.${sid}.notes`, false)); }
      wrap.append(navLink(`#${c}.review`, '', 'Flashcard review', null, cs.due ? { n: cs.due, hot: true } : null, false));
      side.append(wrap);
    }
    const open = logDoc().items.filter(x => !x.done).length;
    const qn = qlogCourse(null).length;
    side.append(...[h('p', { class: 'navgroup' }, 'Everywhere'), navLink('#home.log', '', 'Mistake log', 'Both courses', open ? { n: open } : null, route.v === 'log'),
      (qn || CAP.sample) ? navLink('#home.questions', '', 'Questions asked', 'Both courses', qn ? { n: qn } : null, route.v === 'questions') : null].filter(Boolean));
  } else {
    const course = C[cid];
    side.append(h('p', { class: 'navgroup' }, 'Weeks'));
    const cw = currentWeek(cid);
    for (const s of course.sections) {
      const cs = cardStats(s.cards); const ps = secPracticeStats(s);
      const link = navLink(`#${cid}.sec.${s.id}.${route.v === 'sec' && route.tab ? route.tab : 'notes'}`, s.mark || ('W' + s.week), s.navTitle || s.title, null, cs.due ? { n: cs.due, hot: true } : null, route.v === 'sec' && route.id === s.id, cw && cw.sections && cw.sections.includes(s.id) ? 'current-week' : '');
      const pct = ps.total ? Math.round(100 * ps.tried / ps.total) : 0;
      link.children[1].append(h('div', { class: 'meter', title: `${ps.tried}/${ps.total} practice problems tried` }, h('i', { style: { width: pct + '%' } })));
      side.append(navSection(link, s, `#${cid}.sec.${s.id}.notes`, route.v === 'sec' && route.id === s.id));
    }
    const all = course.sections.flatMap(s => s.cards); const cs = cardStats(all);
    const open = logDoc().items.filter(x => !x.done && x.course === cid).length;
    side.append(...[h('p', { class: 'navgroup' }, 'Study'),
      navLink(`#${cid}.review`, '', 'Flashcard review', `${cs.fresh} new · ${cs.learned} learned`, cs.due ? { n: cs.due, hot: true } : null, route.v === 'review'),
      navLink(`#${cid}.quiz`, '', 'Practice quiz', 'Mix problems across weeks', null, route.v === 'quiz'),
      navLink(`#${cid}.log`, '', 'Mistake log', null, open ? { n: open } : null, route.v === 'log'),
      (qlogCourse(cid).length || CAP.sample) ? navLink(`#${cid}.questions`, '', 'Questions asked', 'Your Ask Claude log', qlogCourse(cid).length ? { n: qlogCourse(cid).length } : null, route.v === 'questions') : null].filter(Boolean));
    side.append(h('p', { class: 'navgroup' }, 'Reference'),
      navLink(`#${cid}.ref`, '', 'Reference sheet', course.meta.refNote || null, null, route.v === 'ref'),
      navLink(`#${cid}.tools`, '', 'Interactive tools', `${Object.values(TOOLS).filter(t => t.course === cid).length} tools`, null, route.v === 'tools' || route.v === 'tool'));
    for (const a of course.appendices) side.append(navSection(navLink(`#${cid}.app.${a.id}`, a.mark || '', a.title, a.navSub || null, null, route.v === 'app' && route.id === a.id), a, `#${cid}.app.${a.id}`, route.v === 'app' && route.id === a.id));
  }
  const [cls, label] = Store.label();
  side.append(h('div', { class: 'side-foot' }, h('div', null, h('span', { class: 'syncdot ' + cls }), label), h('div', null, 'Content updated ' + new Date(DATA.built).toLocaleDateString())));
  renderMath(side);
  if (activeTopic) setActiveTopic(activeTopic);
}
Store.onChange(() => { refreshSide(); if (['home', 'review', 'sec', 'log'].includes(route.v) && !document.querySelector('.card.flipped, .prob.answered')) softRerender(); });
let softTimer; function softRerender() { clearTimeout(softTimer); softTimer = setTimeout(() => render({ keepScroll: true }), 50); }

// ================= render =================
const main = $('#main');
function setCourse(cid) {
  $('#shell').setAttribute('data-course', cid);
  for (const t of $$('.ctab')) t.setAttribute('aria-current', t.dataset.course === cid ? 'page' : 'false');
}
function render(opts = {}) {
  const r = route;
  if (!opts.keepScroll) activeTopic = null;
  setCourse(r.c);
  const y = window.scrollY;
  main.innerHTML = '';
  let page;
  try {
    if (r.c === 'home') page = r.v === 'log' ? viewLog(null) : r.v === 'questions' ? viewQuestions(null) : r.v === 'search' ? viewSearch() : viewHome();
    else if (r.v === 'sec' && SEC[r.id]) page = viewSection(SEC[r.id], r.tab || 'notes');
    else if (r.v === 'review') page = viewReview(r.c);
    else if (r.v === 'quiz') page = viewQuiz(r.c);
    else if (r.v === 'ref') page = viewRef(r.c);
    else if (r.v === 'tools') page = viewTools(r.c);
    else if (r.v === 'tool' && TOOLS[r.id]) page = viewTool(r.c, r.id);
    else if (r.v === 'app' && SEC[r.id]) page = viewAppendix(SEC[r.id]);
    else if (r.v === 'log') page = viewLog(r.c);
    else if (r.v === 'questions') page = viewQuestions(r.c);
    else if (r.v === 'search') page = viewSearch();
    else page = viewCourseHome(r.c);
  } catch (e) { console.error(e); page = h('div', { class: 'page' }, h('p', null, 'Something went wrong rendering this view: ' + e.message)); }
  main.append(page);
  renderMath(page);
  mountToolSlots(page);
  wireCopy(page);
  refreshSide();
  if (askHooks) askHooks.onRoute();
  if (opts.focus) { const el = document.getElementById(opts.focus); if (el) { scrollToTarget(el, false); return; } }
  if (opts.keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  updateActiveTopic();
}
function wireCopy(root) {
  for (const b of $$('.copy', root)) b.addEventListener('click', async () => {
    const code = b.parentElement.querySelector('code').textContent;
    try { await navigator.clipboard.writeText(code); b.textContent = 'Copied'; }
    catch (e) { const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('code')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); b.textContent = 'Selected'; }
    setTimeout(() => b.textContent = 'Copy', 1500);
  });
}
function mountToolSlots(root) {
  for (const slot of $$('.tool-slot', root)) {
    const t = TOOLS[slot.dataset.tool];
    if (!t) { slot.replaceWith(h('p', { class: 'hint' }, `(Tool "${slot.dataset.tool}" not found.)`)); continue; }
    try { const el = t.mount(); slot.replaceWith(el); renderMath(el); } catch (e) { console.error(e); slot.replaceWith(h('p', { class: 'hint' }, 'This tool failed to load: ' + e.message)); }
  }
}
function pageHeader(eyebrowParts, title, standfirst, chips) {
  return h('header', { class: 'ph' },
    h('p', { class: 'eyebrow' }, eyebrowParts.filter(Boolean).map(p => h('span', null, p))),
    h('h1', null, title),
    standfirst ? h('p', { class: 'standfirst', html: standfirst }) : null,
    chips && chips.length ? h('div', { class: 'chips' }, chips) : null);
}

// ================= home =================
function viewHome() {
  const t = today0();
  const page = h('div', { class: 'page wide today' });
  page.append(h('p', { class: 'eyebrow' }, h('span', null, t.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })), h('span', null, 'Fall quarter 2026')));
  page.append(h('h1', null, 'This week'));
  const grid = h('div', { class: 'grid2', style: { marginTop: '18px' } });
  for (const cid of ['ds', 'st']) {
    const course = C[cid]; const w = currentWeek(cid);
    const cards = course.sections.flatMap(s => s.cards); const cs = cardStats(cards);
    let tried = 0, right = 0, total = 0;
    for (const s of course.sections) { const ps = secPracticeStats(s); tried += ps.tried; right += ps.right; total += ps.total; }
    const ex = nextExam(cid);
    const p = h('section', { class: 'panel cpanel c-' + cid });
    p.append(h('p', { class: 'eyebrow', style: { marginBottom: '4px' } }, h('span', null, course.meta.code), w ? h('span', null, w.label || ('Week ' + w.n)) : null));
    p.append(h('h2', null, COURSE_NAMES[cid]));
    const secs = ((w && w.sections) || []).map(id => SEC[id]).filter(Boolean);
    if (secs.length) p.append(h('p', { style: { margin: '6px 0 0' } }, 'Topic: ', ...secs.map((sc, i) => [i ? ' · ' : '', h('a', { href: `#${cid}.sec.${sc.id}.notes` }, sc.title)])));
    if (w && w.note) p.append(h('p', { class: 'hint', style: { margin: '4px 0 0' } }, w.note));
    p.append(h('div', { class: 'statrow' },
      h('div', { class: 'stat' }, h('span', { class: 'bignum' }, cs.due), h('span', { class: 'lbl' }, 'cards due')),
      h('div', { class: 'stat' }, h('span', { class: 'bignum' }, cs.learned + '/' + cs.total), h('span', { class: 'lbl' }, 'cards learned')),
      h('div', { class: 'stat' }, h('span', { class: 'bignum' }, tried ? Math.round(100 * right / tried) + '%' : '—'), h('span', { class: 'lbl' }, `practice right (${tried}/${total} tried)`)),
      ex ? h('div', { class: 'stat' }, h('span', { class: 'bignum countdown' }, daysUntil(ex.date)), h('span', { class: 'lbl' }, 'days to ' + ex.title)) : null));
    p.append(h('div', { class: 'btnrow' },
      h('a', { class: 'btn primary', href: `#${cid}.review` }, cs.due ? `Review ${cs.due} due cards` : 'Study new cards'),
      secs[0] ? h('a', { class: 'btn', href: `#${cid}.sec.${secs[0].id}.practice` }, 'Practice this week') : null,
      h('a', { class: 'btn ghost', href: `#${cid}.ref` }, 'Reference sheet')));
    const upcoming = allDue(cid).filter(d => daysUntil(d.date) >= 0).slice(0, 5);
    p.append(h('h3', null, 'Coming up'), timeline(upcoming, false));
    grid.append(p);
  }
  page.append(grid);

  // merged 3-week timeline
  const merged = ['ds', 'st'].flatMap(c => allDue(c)).filter(d => { const n = daysUntil(d.date); return n >= -3 && n <= 21; }).sort((a, b) => a.date.localeCompare(b.date));
  const tlPanel = h('section', { class: 'panel', style: { marginTop: '18px' } }, h('h2', null, 'Next three weeks'), h('p', { class: 'hint', style: { margin: '0 0 8px' } }, 'Tick items off as you finish them. Dates come from the syllabi and Canvas as of Sep 29; Canvas is the source of truth if they change.'), timeline(merged, true));
  const addForm = h('form', { class: 'btnrow', style: { marginTop: '10px' } });
  const fc = h('select', { class: 'inp', 'aria-label': 'Course' }, h('option', { value: 'ds' }, 'CS 450'), h('option', { value: 'st' }, 'Math 270'));
  const fd = h('input', { class: 'inp', type: 'date', 'aria-label': 'Date', required: true });
  const ft = h('input', { class: 'inp', type: 'text', placeholder: 'Add your own item (study group, office hours…)', 'aria-label': 'Title', required: true, style: { flex: '1 1 220px' } });
  addForm.append(fc, fd, ft, h('button', { class: 'btn', type: 'submit' }, 'Add'));
  addForm.addEventListener('submit', e => { e.preventDefault(); if (!fd.value || !ft.value.trim()) return; plannerDoc().custom.push({ id: 'u' + Date.now().toString(36), course: fc.value, date: fd.value, title: ft.value.trim(), kind: 'mine' }); Store.save('planner'); render({ keepScroll: true }); toast('Added'); });
  tlPanel.append(addForm);
  page.append(tlPanel);

  // weak spots + protocol
  const g2 = h('div', { class: 'grid2', style: { marginTop: '18px' } });
  const weak = h('section', { class: 'panel' }, h('h2', null, 'Weak spots'));
  const rows = [];
  for (const cid of ['ds', 'st']) for (const s of C[cid].sections) {
    const ps = secPracticeStats(s); let lapses = 0;
    for (const k of s.cards) { const st = cardState(k.id); if (st) lapses += st[3]; }
    const miss = ps.tried - ps.right;
    if (miss > 0 || lapses > 0) rows.push({ s, cid, score: miss * 2 + lapses, miss, lapses, ps });
  }
  rows.sort((a, b) => b.score - a.score);
  if (!rows.length) weak.append(h('p', { class: 'hint' }, 'Nothing yet. As you miss practice problems or forget cards, the sections that need attention show up here.'));
  else weak.append(h('ul', { class: 'tl' }, rows.slice(0, 6).map(r => h('li', { class: 'c-' + r.cid, style: { gridTemplateColumns: '22px minmax(0,1fr) auto' } }, h('span', { class: 'cdot' }), h('a', { href: `#${r.cid}.sec.${r.s.id}.practice` }, r.s.title), h('span', { class: 'd' }, `${r.miss} missed · ${r.lapses} forgotten`)))));
  const openLog = logDoc().items.filter(x => !x.done).length;
  weak.append(h('p', { style: { margin: '12px 0 0' } }, h('a', { href: '#home.log' }, `Mistake log: ${openLog} open`)));
  const proto = h('section', { class: 'panel protocol' }, h('h2', null, 'How to use this'),
    h('ol', null,
      h('li', null, h('b', null, 'Cards first, daily. '), 'Ten minutes of due flashcards beats an hour of rereading. The review queue spaces cards out as you get them right.'),
      h('li', null, h('b', null, 'Attempt before you read. '), 'Try each practice problem closed-book. Only then open the solution. Getting it wrong first is how it sticks.'),
      h('li', null, h('b', null, 'Log what you miss. '), 'Wrong answers go to the mistake log automatically. Clear the log before each exam.'),
      h('li', null, h('b', null, 'Notes are for after. '), 'Use the notes to fill a gap you found, not as the first pass. Read the plain-English summary, then the detail.'),
      h('li', null, h('b', null, 'Match the exam. '), 'Both exams are on paper with no calculator or device. Practice writing traces and doing arithmetic by hand.')));
  g2.append(weak, proto);
  page.append(g2);
  return page;
}
function timeline(items, withCheck) {
  if (!items.length) return h('p', { class: 'hint' }, 'Nothing scheduled.');
  const pd = plannerDoc();
  return h('ul', { class: 'tl' }, items.map(d => {
    const done = !!pd.done[d.id];
    const kindCls = { exam: 'k-exam', quiz: 'k-quiz', cp: 'k-cp', lab: 'k-lab', hw: 'k-hw' }[d.kind] || 'k-hw';
    const cb = withCheck ? h('input', { type: 'checkbox', checked: done ? true : undefined, 'aria-label': 'Done: ' + d.title, onchange: e => { if (e.target.checked) pd.done[d.id] = true; else delete pd.done[d.id]; Store.save('planner'); e.target.closest('li').classList.toggle('done', e.target.checked); } }) : h('span', { class: 'cdot' });
    const n = daysUntil(d.date);
    return h('li', { class: (done ? 'done ' : '') + 'c-' + d.course },
      cb,
      h('span', { class: 'd' }, shortDate(d.date)),
      h('span', { class: 't' }, withCheck ? h('b', { style: { fontWeight: 400, color: 'var(--accent-ink)' } }, d.course === 'ds' ? 'CS 450 · ' : 'Math 270 · ') : null, d.title, d.time ? h('span', { class: 'hint' }, ' ' + d.time) : null, h('span', { class: 'hint' }, ' — ' + relDays(n))),
      h('span', { class: 'k ' + kindCls }, d.kind === 'cp' ? 'checkpoint' : d.kind === 'hw' ? 'homework' : d.kind));
  }));
}

// ================= course overview =================
function viewCourseHome(cid) {
  const course = C[cid]; const m = course.meta;
  const page = h('div', { class: 'page' });
  page.append(pageHeader([m.code, m.instructor], m.title, m.tagline));
  if (m.intro) page.append(h('div', { class: 'prose', html: m.intro }));
  const cw = currentWeek(cid);
  const list = h('div', { class: 'results', style: { marginTop: '20px' } });
  for (const s of course.sections) {
    const cs = cardStats(s.cards); const ps = secPracticeStats(s);
    list.append(h('a', { class: 'result', href: `#${cid}.sec.${s.id}.notes` },
      h('div', { class: 'where' }, (s.mark || 'Week ' + s.week) + (s.dates ? ' · ' + s.dates : '') + (cw && cw.sections && cw.sections.includes(s.id) ? ' · this week' : '')),
      h('b', null, s.title), s.subtitle ? h('div', null, s.subtitle) : null,
      h('div', { class: 'hint' }, `${s.cards.length} cards (${cs.due} due) · ${ps.total} practice problems (${ps.tried} tried)`)));
  }
  page.append(list);
  return page;
}

// ================= section =================
function examChips(s) {
  const out = [];
  for (const e of s.exams || []) out.push(h('span', { class: 'chip exam' }, e));
  if (s.status) out.push(h('span', { class: 'chip warn' }, s.status));
  return out;
}
function viewSection(s, tab) {
  const cid = s.course;
  const page = h('div', { class: 'page' + (tab === 'practice' ? '' : '') });
  page.append(pageHeader([s.mark || ('Week ' + s.week), s.dates, s.book], s.title, s.subtitle ? escH(s.subtitle) : null, examChips(s)));
  const gen = (genDoc(cid).s[s.id] || []);
  const tabs = h('div', { class: 'tabs', role: 'tablist' });
  const mk = (id, label, n) => h('button', { class: 'tab', role: 'tab', type: 'button', 'data-tab': id, 'aria-selected': String(tab === id), onclick: () => go({ c: cid, v: 'sec', id: s.id, tab: id }) }, label, n !== undefined ? h('span', { class: 'n' }, n) : null);
  const cs = cardStats(s.cards);
  const hasVocab = !!(s.vocab && s.vocab.length);
  tabs.append(...[mk('notes', 'Notes'), hasVocab ? mk('vocab', 'Vocabulary', s.vocab.length) : null, mk('cards', 'Flashcards', cs.due ? `${cs.due} due` : s.cards.length), mk('practice', 'Practice', (s.practice.length + gen.length)), (qlogSec(s.id).length || CAP.sample || tab === 'questions') ? questionsTab(cid, s, tab === 'questions') : null].filter(Boolean));
  page.append(tabs);
  if (tab === 'cards') page.append(flashcardsPanel(s.cards, { scope: s.id, sectionMode: true }));
  else if (tab === 'practice') page.append(practicePanel(s));
  else if (tab === 'vocab' && hasVocab) page.append(vocabPanel(s));
  else if (tab === 'questions') page.append(questionsPanel(s));
  else {
    if (s.overview) page.append(h('div', { class: 'overview' }, h('div', { class: 'call-label' }, 'In plain English'), h('div', { class: 'prose', html: s.overview })));
    page.append(h('article', { class: 'prose', html: s.body }));
    if (s.pitfalls) page.append(h('section', { class: 'pitfalls prose', id: 'sec-pitfalls' }, h('h2', null, 'Common mistakes'), h('div', { html: s.pitfalls })));
    if (s.connect) page.append(h('section', { class: 'connect prose', id: 'sec-connect' }, h('h2', null, 'How this connects'), h('div', { html: s.connect })));
    page.append(h('div', { class: 'btnrow', style: { marginTop: '30px' } },
      h('a', { class: 'btn primary', href: `#${cid}.sec.${s.id}.cards` }, `Flashcards (${s.cards.length})`),
      h('a', { class: 'btn', href: `#${cid}.sec.${s.id}.practice` }, `Practice (${s.practice.length})`),
      s.sheet ? h('a', { class: 'btn ghost', href: `#${cid}.ref`, 'data-focus': 'ref-' + s.id }, 'On the reference sheet') : null));
  }
  const secs = C[cid].sections; const prev = secs[s.idx - 1], next = secs[s.idx + 1];
  page.append(h('nav', { class: 'pager' },
    prev ? h('a', { href: `#${cid}.sec.${prev.id}.${tab}` }, h('span', null, '← Previous'), h('b', null, prev.title)) : h('span'),
    next ? h('a', { class: 'next', href: `#${cid}.sec.${next.id}.${tab}` }, h('span', null, 'Next →'), h('b', null, next.title)) : null));
  return page;
}

// ================= vocabulary =================
function vocabPanel(s) {
  const wrap = h('div', { class: 'vocab' });
  const items = [];
  const groups = [];
  let cur = null;
  for (const v of s.vocab) {
    const L = ((plainText(v.term).match(/[A-Za-z0-9]/) || ['#'])[0]).toUpperCase();
    if (!cur || cur.L !== L) { cur = { L, dl: h('dl'), el: null }; cur.el = h('section', { class: 'vocab-group', id: 'vl-' + L }, h('h3', null, L), cur.dl); groups.push(cur); }
    const it = h('div', { class: 'vocab-item', 'data-text': (plainText(v.term) + ' ' + plainText(v.def) + ' ' + plainText(v.eg || '')).toLowerCase() },
      h('dt', { html: v.term }),
      h('dd', null, h('span', { html: v.def }), v.eg ? h('span', { class: 'vocab-eg' }, h('b', null, 'Example: '), h('span', { html: v.eg })) : null));
    cur.dl.append(it); items.push(it);
  }
  const empty = h('p', { class: 'vocab-empty', hidden: true }, 'No terms match.');
  const input = h('input', { class: 'inp vocab-filter', type: 'search', placeholder: `Filter ${s.vocab.length} terms (word or acronym)`, 'aria-label': 'Filter vocabulary' });
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase(); let shown = 0;
    for (const it of items) { const hit = !q || it.dataset.text.includes(q); it.hidden = !hit; if (hit) shown++; }
    for (const g of groups) g.el.hidden = ![...g.dl.children].some(c => !c.hidden);
    empty.hidden = shown > 0;
  });
  const letters = h('div', { class: 'vocab-letters', role: 'navigation', 'aria-label': 'Jump to letter' },
    groups.map(g => h('button', { type: 'button', onclick: () => { input.value = ''; input.dispatchEvent(new Event('input')); g.el.scrollIntoView({ block: 'start' }); } }, g.L)));
  wrap.append(h('p', { class: 'hint' }, 'Every term and acronym used on this chapter\'s page, in plain English, A to Z. Acronyms are also spelled out in the notes where they first appear; hover one to see it again.'),
    h('div', { class: 'vocab-bar' }, input, letters), empty, ...groups.map(g => g.el));
  return wrap;
}

// ================= flashcards =================
let fcKeyHandler = null;
function flashcardsPanel(cards, opts) {
  const wrap = h('div', { class: 'fc-wrap' });
  const mode = lsGet('sg:fcmode', 'study');
  const seg = h('div', { class: 'seg' },
    h('button', { type: 'button', 'aria-pressed': String(mode === 'study'), onclick: () => { lsSet('sg:fcmode', 'study'); render({ keepScroll: true }); } }, 'Study (spaced)'),
    h('button', { type: 'button', 'aria-pressed': String(mode === 'browse'), onclick: () => { lsSet('sg:fcmode', 'browse'); render({ keepScroll: true }); } }, 'Browse all'));
  const st = cardStats(cards);
  const boxes = h('div', { style: { minWidth: '200px' } },
    h('div', { class: 'boxes', title: 'Cards per box: new, then 1 day … 30 days' }, st.boxes.map(n => h('span', { style: { height: (st.total ? Math.max(2, 34 * n / Math.max(...st.boxes, 1)) : 2) + 'px' } }))),
    h('div', { class: 'boxlabels' }, ['new', '1d', '3d', '7d', '14d', '30d'].map(l => h('span', null, l))));
  wrap.append(h('div', { class: 'fc-bar' }, seg, h('span', { class: 'hint' }, `${st.due} due · ${st.fresh} new · ${st.learned} learned of ${st.total}`), boxes));
  if (!cards.length) { wrap.append(h('div', { class: 'empty' }, 'No cards here yet.')); return wrap; }
  if (mode === 'browse') {
    const list = h('div', { class: 'browse-list' });
    cards.forEach((k, i) => {
      const cst = cardState(k.id);
      list.append(h('details', { class: 'browse-item', id: 'card-' + k.id.replace(/[^a-zA-Z0-9_-]/g, '_') },
        h('summary', null, h('span', { class: 'prob-num' }, i + 1), h('div', { html: k.q }), h('span', { class: 'pill' + (cst ? ' box' : '') }, cst ? 'box ' + cst[0] : 'new')),
        h('div', { class: 'ans', html: k.a })));
    });
    wrap.append(list);
    return wrap;
  }
  // study session
  const t = dayNum();
  const due = cards.filter(k => { const c = cardState(k.id); return c && c[1] <= t; }).sort((a, b) => cardState(a.id)[1] - cardState(b.id)[1]);
  const fresh = cards.filter(k => !cardState(k.id));
  const newLimit = opts.sectionMode ? fresh.length : lsGet('sg:newlimit', 20);
  const queue = due.concat(fresh.slice(0, newLimit));
  const total = queue.length;
  let done = 0;
  const bar = h('div', { class: 'fc-progress' }, h('i', { style: { width: '0%' } }));
  const counter = h('span', { class: 'hint' });
  const stage = h('div');
  wrap.append(h('div', { class: 'fc-bar' }, bar, counter));
  wrap.append(stage);
  wrap.append(h('p', { class: 'kbdhint' }, 'Keys: ', h('kbd', null, 'Space'), ' flip · ', h('kbd', null, '1'), ' again · ', h('kbd', null, '2'), ' hard · ', h('kbd', null, '3'), ' good · ', h('kbd', null, '4'), ' easy'));
  function show() {
    counter.textContent = `${done} of ${total} done` + (queue.length > total - done ? ` · ${queue.length - (total - done)} repeat` : '');
    bar.firstChild.style.width = (total ? 100 * done / total : 100) + '%';
    stage.innerHTML = '';
    if (!queue.length) {
      const more = fresh.length - newLimit;
      stage.append(h('div', { class: 'done-panel' },
        h('h3', { style: { margin: '0 0 6px' } }, total ? 'Session done' : 'Nothing due right now'),
        h('p', { class: 'hint' }, total ? 'Cards you got right come back later on a growing schedule. Cards you missed come back tomorrow.' : 'Every card here is scheduled for a later day.'),
        more > 0 && !opts.sectionMode ? h('button', { class: 'btn', type: 'button', onclick: () => { lsSet('sg:newlimit', newLimit + 20); render({ keepScroll: true }); } }, `Add ${Math.min(20, more)} more new cards`) : null,
        h('button', { class: 'btn ghost', type: 'button', style: { marginLeft: '8px' }, onclick: () => { lsSet('sg:fcmode', 'browse'); render({ keepScroll: true }); } }, 'Browse all cards')));
      fcKeyHandler = null;
      return;
    }
    const k = queue[0];
    const cst = cardState(k.id);
    const card = h('div', { class: 'card', tabindex: '0', role: 'button', 'aria-label': 'Flashcard. Press space to flip.' },
      h('span', { class: 'face-label' }, (SEC[k.sec] ? (SEC[k.sec].mark || 'Week ' + SEC[k.sec].week) + ' · ' + SEC[k.sec].title : '') + (cst ? ` · box ${cst[0]}` : ' · new')),
      k.tag ? h('span', { class: 'pill tagpill' }, k.tag) : null,
      h('div', { class: 'face', html: k.q }));
    const grades = h('div', { class: 'grades', hidden: true },
      [['Again', 'tomorrow', 0], ['Hard', '1 day', 1], ['Good', nextLabel(cst, 2), 2], ['Easy', nextLabel(cst, 3), 3]].map(([l, sub, g]) =>
        h('button', { class: 'grade g' + g, type: 'button', onclick: () => grade(g) }, l, h('small', null, sub))));
    let flipped = false;
    function flip() {
      if (flipped) return; flipped = true;
      card.classList.add('flipped');
      const back = h('div', { class: 'back', html: k.a }); card.append(back); renderMath(back);
      grades.hidden = false; grades.querySelector('.g2').focus({ preventScroll: true });
    }
    function grade(g) {
      gradeCard(k.id, g);
      queue.shift();
      if (g === 0) { queue.push(k); addLog({ course: k.id.slice(0, 2), sec: k.sec, ref: k.id, kind: 'card', text: plainText(k.q) }); }
      else { done++; }
      refreshSide();
      show();
    }
    card.addEventListener('click', flip);
    stage.append(card, grades);
    renderMath(card);
    fcKeyHandler = e => {
      if (e.target.closest('input, textarea, select, .ask-panel')) return;
      if ((e.key === ' ' || e.key === 'Enter') && !flipped) { e.preventDefault(); flip(); }
      else if (flipped && ['1', '2', '3', '4'].includes(e.key)) { e.preventDefault(); grade(+e.key - 1); }
    };
  }
  show();
  return wrap;
}
function nextLabel(cst, g) { const box = cst ? cst[0] : 0; const nb = Math.min(5, box + (g === 3 ? 2 : 1)); const d = INT[nb]; return d + (d === 1 ? ' day' : ' days'); }
document.addEventListener('keydown', e => { if (fcKeyHandler && document.querySelector('.fc-wrap')) fcKeyHandler(e); });

// ================= practice =================
function findGen(id) { const cid = id.slice(0, 2); for (const [sid, arr] of Object.entries(genDoc(cid).s)) { const p = arr.find(x => x.id === id); if (p) return prepGen(p, sid); } return null; }
function prepGen(g, sid) {
  const stripP = x => mdLite(x).replace(/^<p>([\s\S]*)<\/p>$/, '$1');
  return {
    id: g.id, sec: sid, gen: true, type: g.type, level: g.level || 2, q: mdLite(g.q), qText: String(g.q).slice(0, 300),
    choices: g.choices ? g.choices.map(stripP) : undefined, answer: g.type === 'free' ? mdLite(g.answer) : g.answer,
    value: g.type === 'num' ? Number(g.answer) : undefined, tol: 0.01, answerHtml: g.type === 'num' ? escH(String(g.answer)) : undefined,
    solution: mdLite(g.solution || '')
  };
}
function practicePanel(s) {
  const cid = s.course;
  const wrap = h('div');
  const filter = lsGet('sg:pfilter', 'all');
  const segBtn = (v, l) => h('button', { type: 'button', 'aria-pressed': String(filter === v), onclick: () => { lsSet('sg:pfilter', v); render({ keepScroll: true }); } }, l);
  const ps = secPracticeStats(s);
  wrap.append(h('div', { class: 'filterbar' }, h('div', { class: 'seg' }, segBtn('all', 'All'), segBtn('new', 'Not tried'), segBtn('missed', 'Missed')),
    h('span', { class: 'hint' }, `${ps.tried}/${ps.total} tried · ${ps.right} right on the last try`)));
  if (s.practiceNote) wrap.append(h('p', { class: 'hint', html: s.practiceNote }));
  const gens = (genDoc(cid).s[s.id] || []).map(g => prepGen(g, s.id));
  const all = s.practice.concat(gens);
  const shown = all.filter(p => { const st = probState(p.id); return filter === 'all' || (filter === 'new' && !st) || (filter === 'missed' && st && st.last !== 'r'); });
  const list = h('div', { class: 'prob-list' });
  if (!shown.length) list.append(h('div', { class: 'empty' }, filter === 'missed' ? 'No missed problems here. Nice.' : 'Nothing matches this filter.'));
  shown.forEach(p => list.append(problemEl(p, all.indexOf(p) + 1)));
  wrap.append(list);
  wrap.append(genBox(s));
  return wrap;
}
function problemEl(p, n, hooks = {}) {
  const st = probState(p.id);
  const el = h('article', { class: 'prob' + (st ? ' state-' + ({ r: 'right', w: 'wrong', p: 'partial' }[st.last] || '') : ''), id: 'prob-' + p.id.replace(/[^a-zA-Z0-9_-]/g, '_') });
  const lvl = ['', 'warm-up', 'core', 'stretch'][p.level] || 'core';
  el.append(h('div', { class: 'prob-head' },
    h('span', { class: 'prob-num' }, '#' + n),
    h('span', { class: 'lvl' }, lvl),
    p.gen ? h('span', { class: 'lvl gen-badge', title: 'Written by Claude on request. Not checked like the built-in problems.' }, 'generated · unchecked') : null,
    hooks.secLabel ? h('span', { class: 'hint' }, hooks.secLabel) : null,
    st ? h('span', { class: 'hint', style: { marginLeft: 'auto' } }, `${st.a} tr${st.a === 1 ? 'y' : 'ies'} · last ${{ r: 'right', w: 'missed', p: 'partly' }[st.last] || '—'}`) : null));
  el.append(h('div', { class: 'prob-q', html: p.q }));
  const after = h('div');
  const solutionBox = () => {
    const box = h('div', { class: 'solution' }, h('div', { class: 'call-label' }, 'Solution'), h('div', { html: p.solution || '<p>(No worked solution.)</p>' }));
    const ex = explainButton(p);
    after.append(box); if (ex) after.append(ex);
    renderMath(after);
  };
  const done = res => { el.classList.add('answered'); recordProb(p.id, res); el.classList.remove('state-right', 'state-wrong', 'state-partial'); el.classList.add('state-' + { r: 'right', w: 'wrong', p: 'partial' }[res]); if (hooks.onAnswer) hooks.onAnswer(res); };
  if (p.type === 'mc') {
    const letters = 'ABCDEFGH';
    const box = h('div', { class: 'choices' });
    p.choices.forEach((c, i) => {
      box.append(h('button', {
        class: 'choice', type: 'button', onclick: () => {
          const btns = $$('.choice', box); btns.forEach(b => b.disabled = true);
          btns[p.answer].classList.add('right');
          const ok = i === p.answer; if (!ok) btns[i].classList.add('wrong');
          after.prepend(h('p', { class: 'verdict ' + (ok ? 'right' : 'wrong') }, ok ? 'Correct.' : `Not quite. The answer is ${letters[p.answer]}.`));
          done(ok ? 'r' : 'w'); solutionBox();
        }
      }, h('span', { class: 'letter' }, letters[i]), h('span', { html: c })));
    });
    el.append(box);
  } else if (p.type === 'num') {
    const id = 'in-' + Math.random().toString(36).slice(2, 8);
    const inp = h('input', { class: 'inp', id, type: 'text', inputmode: 'decimal', placeholder: 'e.g. 0.25, 3/16, 1-0.3^4', autocomplete: 'off' });
    const check = h('button', { class: 'btn primary small', type: 'button' }, 'Check');
    const reveal = h('button', { class: 'btn ghost small', type: 'button' }, 'Show solution');
    let answered = false;
    const doCheck = () => {
      if (answered) return;
      const ok = numMatches(inp.value, p.value, p.tol);
      if (ok === null) { toast('Enter a number or a simple expression like 5/16.'); return; }
      answered = true; inp.disabled = true; check.disabled = true; reveal.remove();
      after.prepend(h('p', { class: 'verdict ' + (ok ? 'right' : 'wrong'), html: (ok ? 'Correct. ' : 'Not quite. ') + 'Answer: ' + p.answerHtml + (p.unit ? ' ' + escH(p.unit) : '') }));
      done(ok ? 'r' : 'w'); solutionBox();
    };
    check.addEventListener('click', doCheck);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doCheck(); } });
    reveal.addEventListener('click', () => {
      if (answered) return; answered = true; inp.disabled = true; check.disabled = true; reveal.remove();
      after.prepend(h('p', { class: 'verdict partial', html: 'Answer: ' + p.answerHtml + (p.unit ? ' ' + escH(p.unit) : '') }));
      const sg = selfGrade(res => done(res), 'Did you have it before looking?');
      after.append(sg); solutionBox();
    });
    el.append(h('div', { class: 'numrow' }, h('label', { class: 'sr', for: id }, 'Your answer'), inp, check, reveal, p.unit ? h('span', { class: 'hint' }, p.unit) : null));
  } else {
    const ta = h('textarea', { class: 'inp', placeholder: 'Write your answer first (optional, not saved), then reveal.', 'aria-label': 'Your answer' });
    const reveal = h('button', { class: 'btn primary small', type: 'button' }, 'Reveal model answer');
    reveal.addEventListener('click', () => {
      reveal.remove();
      const ans = h('div', { class: 'solution', style: { background: 'var(--accent-soft)' } }, h('div', { class: 'call-label' }, 'Model answer'), h('div', { html: p.answer || '' }));
      after.append(ans);
      after.append(selfGrade(res => done(res), 'How did your answer compare?'));
      if (p.solution) solutionBox(); else { const ex = explainButton(p); if (ex) after.append(ex); renderMath(after); }
      renderMath(ans);
    });
    el.append(ta, h('div', { class: 'btnrow', style: { margin: '8px 0' } }, reveal));
  }
  el.append(after);
  return el;
}
function selfGrade(cb, prompt) {
  const box = h('div', { class: 'selfgrade' }, h('span', { class: 'hint' }, prompt));
  const mk = (l, res, cls) => h('button', { class: 'btn small ' + cls, type: 'button', onclick: () => { $$('button', box).forEach(b => b.disabled = true); box.append(h('span', { class: 'hint' }, res === 'r' ? 'Recorded.' : 'Recorded and added to your mistake log.')); cb(res); } }, l);
  box.append(mk('Got it', 'r', 'good'), mk('Partly', 'p', ''), mk('Missed it', 'w', 'bad'));
  return box;
}
function explainButton(p) {
  if (!CAP.sample) return null;
  const out = h('div', { class: 'explain-out' });
  const btn = h('button', { class: 'btn ghost small', type: 'button' }, 'Explain another way');
  let ctl = null;
  btn.addEventListener('click', async () => {
    if (ctl) { ctl.abort(); return; }
    ctl = new AbortController(); btn.textContent = 'Stop'; out.textContent = 'Thinking…';
    const sec = SEC[p.sec];
    const prompt = `You are tutoring a college student in ${sec ? COURSE_NAMES[sec.course] : 'a CS/statistics course'} (section: ${sec ? sec.title : ''}).\n` +
      `They just looked at this problem and its worked solution and want it explained differently.\n\nPROBLEM:\n${plainText(p.q)}\n\n` +
      (p.choices ? 'CHOICES:\n' + p.choices.map((c, i) => 'ABCDEFGH'[i] + ') ' + plainText(c)).join('\n') + '\n\n' : '') +
      `ANSWER: ${p.type === 'mc' ? 'ABCDEFGH'[p.answer] : plainText(p.answerHtml || p.answer || '')}\n\nWORKED SOLUTION:\n${plainText(p.solution || '')}\n\n` +
      `Explain it another way: start with a plain-English intuition or analogy, then walk through the key step that people usually get wrong, then state the method in one sentence they can reuse. ` +
      (sec && sec.course === 'st' ? 'Show arithmetic that can be done by hand (no calculator on exams). Geometric distribution here means number of trials until the first success (mean 1/p). ' : '') +
      `Use $...$ for inline math. Under 220 words. No headings.`;
    try {
      await CAP.sample(prompt, { signal: ctl.signal, onText: ({ text }) => { out.innerHTML = mdLite(text); renderMath(out); } });
    } catch (e) {
      if (e.code === 'cancelled') { /* keep partial */ }
      else if (e.code === 'not_granted' || e.code === 'sampling_disabled') { out.textContent = 'Asking Claude from this page is turned off for you.'; btn.remove(); }
      else if (e.code === 'rate_limited') out.textContent = 'Too many requests right now. Try again in a minute.';
      else out.textContent = (e.text ? '' : 'That did not work. Try again in a moment.');
      if (e.text) { out.innerHTML = mdLite(e.text); renderMath(out); }
    } finally { ctl = null; if (btn.isConnected) btn.textContent = 'Explain another way'; }
  });
  return h('div', null, h('div', { class: 'btnrow', style: { marginTop: '8px' } }, btn), out);
}
function genBox(s) {
  const cid = s.course;
  const box = h('section', { class: 'genbox' });
  box.append(h('h3', { style: { margin: '0 0 4px', fontSize: '17px' } }, 'Want more problems?'));
  if (!CAP.sample) { box.append(h('p', { class: 'hint', style: { margin: 0 } }, 'Generating new problems needs Claude, which is available when you open this page in Claude while signed in.')); return box; }
  const count = h('select', { class: 'inp', 'aria-label': 'How many' }, [3, 5].map(n => h('option', { value: n }, n + ' problems')));
  const btn = h('button', { class: 'btn primary', type: 'button' }, 'Generate with Claude');
  const status = h('p', { class: 'hint', style: { margin: '8px 0 0' } }, 'Claude writes new problems from this week\'s material. They are saved here but not checked like the built-in set, so treat an answer that looks wrong as possibly wrong. Uses your Claude usage.');
  box.append(h('div', { class: 'btnrow' }, count, btn), status);
  const existing = (genDoc(cid).s[s.id] || []);
  if (existing.length) box.append(h('button', { class: 'btn ghost small', type: 'button', style: { marginTop: '8px' }, onclick: () => { delete genDoc(cid).s[s.id]; Store.save('gen-' + cid); render({ keepScroll: true }); } }, `Delete the ${existing.length} generated problems`));
  let ctl = null;
  btn.addEventListener('click', async () => {
    if (ctl) { ctl.abort(); return; }
    ctl = new AbortController(); btn.textContent = 'Stop'; status.textContent = 'Writing problems… this usually takes 20–60 seconds.';
    const n = +count.value;
    const examples = s.practice.slice(0, 3).map(p => ({ type: p.type, q: plainText(p.q).slice(0, 300) }));
    const prompt = `Write ${n} NEW practice problems for a college course.\nCourse: ${C[cid].meta.title} (${C[cid].meta.code}).\nSection: ${s.title}${s.subtitle ? ' — ' + s.subtitle : ''}.\n\n` +
      `Material this section covers (summary):\n${(s.sheetText || s.text || '').slice(0, 5000)}\n\n` +
      `Course conventions:\n${C[cid].meta.genRules || ''}\n\n` +
      `Existing problems to avoid repeating:\n${s.practice.map(p => '- ' + plainText(p.q).slice(0, 140)).join('\n').slice(0, 3000)}\n\n` +
      `Mix difficulty and types. Reply with ONLY a JSON array. Each item: {"type": "mc" | "num" | "free", "level": 1|2|3, "q": markdown with $...$ math, "choices": [4 markdown strings] (only for mc), "answer": 0-based index for mc | a plain number for num (decimal, not a fraction) | model answer markdown for free, "solution": step-by-step worked solution in markdown}.\n` +
      `Double-check every numeric answer by working it out twice. Example shapes: ${JSON.stringify(examples).slice(0, 800)}`;
    try {
      const arr = await CAP.sample.json(prompt, { signal: ctl.signal, cache: false, modelTier: 'default' });
      const good = (Array.isArray(arr) ? arr : []).filter(x => x && typeof x.q === 'string' && ['mc', 'num', 'free'].includes(x.type) &&
        (x.type !== 'mc' || (Array.isArray(x.choices) && x.choices.length >= 2 && Number.isInteger(x.answer) && x.answer >= 0 && x.answer < x.choices.length)) &&
        (x.type !== 'num' || isFinite(Number(x.answer)))).slice(0, n);
      if (!good.length) { status.textContent = 'Claude\'s reply could not be used. Try again.'; return; }
      const d = genDoc(cid); d.s[s.id] = d.s[s.id] || [];
      for (const g of good) d.s[s.id].push({ id: `${s.id}:g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, type: g.type, level: g.level || 2, q: g.q, choices: g.choices, answer: g.type === 'num' ? Number(g.answer) : g.answer, solution: g.solution || '', ts: Date.now() });
      if (d.s[s.id].length > 40) d.s[s.id] = d.s[s.id].slice(-40);
      Store.save('gen-' + cid);
      toast(`Added ${good.length} problems`);
      render({ keepScroll: true });
    } catch (e) {
      if (e.code === 'cancelled') status.textContent = 'Stopped.';
      else if (e.code === 'not_granted' || e.code === 'sampling_disabled') { status.textContent = 'Asking Claude from this page is turned off for you.'; btn.remove(); count.remove(); }
      else if (e.code === 'rate_limited') status.textContent = 'Too many requests right now. Try again in a minute.';
      else if (e.code === 'invalid_json') status.textContent = 'Claude\'s reply was not in the expected format. Try again.';
      else status.textContent = 'That did not work. Try again in a moment.';
    } finally { ctl = null; if (btn.isConnected) btn.textContent = 'Generate with Claude'; }
  });
  return box;
}

// ================= course-wide review =================
function viewReview(cid) {
  const course = C[cid];
  const page = h('div', { class: 'page' });
  page.append(pageHeader([course.meta.code, 'Spaced review'], 'Flashcard review', 'Every due card across the weeks you pick, plus a batch of new ones. Cards you know drift out to 30 days; cards you miss come back tomorrow.'));
  const sel = lsGet('sg:rev-' + cid, null) || course.sections.map(s => s.id);
  const picker = h('details', { class: 'browse-item', style: { margin: '8px 0 18px' } }, h('summary', null, h('div', null, h('b', null, 'Weeks in this review: '), sel.length === course.sections.length ? 'all' : sel.length)));
  const cl = h('div', { class: 'checklist', style: { padding: '4px 16px 14px' } });
  for (const s of course.sections) {
    const cs = cardStats(s.cards);
    cl.append(h('label', null, h('input', { type: 'checkbox', checked: sel.includes(s.id) ? true : undefined, onchange: e => { const cur = new Set(lsGet('sg:rev-' + cid, null) || course.sections.map(x => x.id)); if (e.target.checked) cur.add(s.id); else cur.delete(s.id); lsSet('sg:rev-' + cid, [...cur]); render({ keepScroll: true }); } }), h('span', null, (s.mark || 'W' + s.week) + ' ' + s.title, h('span', { class: 'hint' }, ` · ${cs.due} due`))));
  }
  const presets = h('div', { class: 'btnrow', style: { padding: '0 16px 14px' } }, h('button', { class: 'btn small', type: 'button', onclick: () => { lsSet('sg:rev-' + cid, course.sections.map(x => x.id)); render(); } }, 'All weeks'));
  for (const [name, ids] of Object.entries(course.meta.scopes || {})) presets.append(h('button', { class: 'btn small', type: 'button', onclick: () => { lsSet('sg:rev-' + cid, ids); render(); } }, name));
  picker.append(cl, presets);
  page.append(picker);
  const cards = course.sections.filter(s => sel.includes(s.id)).flatMap(s => s.cards);
  page.append(flashcardsPanel(cards, { scope: cid }));
  return page;
}

// ================= quiz builder =================
let quizSession = null;
function viewQuiz(cid) {
  const course = C[cid];
  const page = h('div', { class: 'page' });
  page.append(pageHeader([course.meta.code, 'Mixed practice'], 'Practice quiz', 'Pull problems from several weeks at once, shuffled, the way an exam mixes them. Scores feed the same progress and mistake log as the weekly practice.'));
  if (quizSession && quizSession.cid === cid) { page.append(quizRun(quizSession)); return page; }
  const saved = lsGet('sg:quiz-' + cid, { secs: course.sections.map(s => s.id), n: 10, src: 'all', types: 'all' });
  const cl = h('div', { class: 'checklist' });
  for (const s of course.sections) cl.append(h('label', null, h('input', { type: 'checkbox', value: s.id, checked: saved.secs.includes(s.id) ? true : undefined }), h('span', null, (s.mark || 'W' + s.week) + ' ' + s.title, h('span', { class: 'hint' }, ` · ${s.practice.length}`))));
  const presets = h('div', { class: 'btnrow', style: { marginTop: '8px' } },
    h('button', { class: 'btn small', type: 'button', onclick: () => $$('input', cl).forEach(i => i.checked = true) }, 'All'),
    h('button', { class: 'btn small', type: 'button', onclick: () => $$('input', cl).forEach(i => i.checked = false) }, 'None'));
  for (const [name, ids] of Object.entries(course.meta.scopes || {})) presets.append(h('button', { class: 'btn small', type: 'button', onclick: () => $$('input', cl).forEach(i => i.checked = ids.includes(i.value)) }, name));
  const nSel = select('Number of problems', [['5', '5'], ['10', '10'], ['15', '15'], ['20', '20'], ['40', '40']], String(saved.n), () => { });
  const srcSel = select('Which problems', [['all', 'Any'], ['new', 'Not tried yet'], ['missed', 'Missed before']], saved.src, () => { });
  const typeSel = select('Types', [['all', 'All types'], ['auto', 'Auto-graded only (multiple choice, numeric)'], ['free', 'Written only (like the exam)']], saved.types, () => { });
  const start = h('button', { class: 'btn primary', type: 'button' }, 'Start quiz');
  start.addEventListener('click', () => {
    const secs = $$('input:checked', cl).map(i => i.value);
    const cfg = { secs, n: +nSel.input.value, src: srcSel.input.value, types: typeSel.input.value };
    lsSet('sg:quiz-' + cid, cfg);
    let pool = course.sections.filter(s => secs.includes(s.id)).flatMap(s => s.practice);
    for (const sid of secs) pool = pool.concat((genDoc(cid).s[sid] || []).map(g => prepGen(g, sid)));
    pool = pool.filter(p => cfg.types === 'all' || (cfg.types === 'auto' ? p.type !== 'free' : p.type === 'free'));
    pool = pool.filter(p => { const st = probState(p.id); return cfg.src === 'all' || (cfg.src === 'new' && !st) || (cfg.src === 'missed' && st && st.last !== 'r'); });
    if (!pool.length) { toast('No problems match those settings.'); return; }
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    quizSession = { cid, items: pool.slice(0, cfg.n), results: {}, started: Date.now() };
    render();
  });
  page.append(h('div', { class: 'quizsetup' },
    h('div', { class: 'panel' }, h('h2', null, 'Weeks'), cl, presets),
    h('div', { class: 'panel', style: { display: 'flex', flexDirection: 'column', gap: '12px' } }, nSel, srcSel, typeSel, start)));
  return page;
}
function quizRun(q) {
  const wrap = h('div');
  const bar = h('div', { class: 'scorebar' });
  const timer = h('span', { class: 'bignum', style: { fontSize: '22px' } });
  const upd = () => {
    const vals = Object.values(q.results); const right = vals.filter(v => v === 'r').length;
    bar.innerHTML = '';
    bar.append(h('div', { class: 'stat' }, h('span', { class: 'bignum', style: { fontSize: '22px' } }, `${vals.length}/${q.items.length}`), h('span', { class: 'lbl' }, 'answered')),
      h('div', { class: 'stat' }, h('span', { class: 'bignum', style: { fontSize: '22px' } }, vals.length ? `${right}` : '—'), h('span', { class: 'lbl' }, 'right')),
      h('div', { class: 'stat' }, timer, h('span', { class: 'lbl' }, 'elapsed')),
      h('div', { class: 'btnrow', style: { marginLeft: 'auto' } }, h('button', { class: 'btn', type: 'button', onclick: () => { quizSession = null; render(); } }, vals.length === q.items.length ? 'New quiz' : 'End quiz')));
  };
  const tick = () => { if (!timer.isConnected) return; const s = Math.floor((Date.now() - q.started) / 1000); timer.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; setTimeout(tick, 1000); };
  upd(); setTimeout(tick, 0);
  wrap.append(bar);
  const list = h('div', { class: 'prob-list' });
  q.items.forEach((p, i) => {
    const sec = SEC[p.sec];
    list.append(problemEl(p, i + 1, { secLabel: sec ? (sec.mark || 'W' + sec.week) + ' · ' + sec.title : '', onAnswer: res => { q.results[p.id] = res; upd(); } }));
  });
  wrap.append(list);
  return wrap;
}

// ================= reference sheet =================
function viewRef(cid) {
  const course = C[cid];
  const page = h('div', { class: 'page wide' });
  page.append(pageHeader([course.meta.code, 'Reference'], 'Reference sheet', course.meta.refIntro || 'The condensed version of every week: definitions, formulas, algorithms and the traps.'));
  const sel = lsGet('sg:ref-' + cid, null) || course.sections.map(s => s.id);
  const bar = h('div', { class: 'ref-toolbar' });
  const presets = [['All weeks', course.sections.map(s => s.id)]].concat(Object.entries(course.meta.scopes || {}));
  for (const [name, ids] of presets) bar.append(h('button', { class: 'btn small' + (JSON.stringify(ids) === JSON.stringify(sel) ? ' primary' : ''), type: 'button', onclick: () => { lsSet('sg:ref-' + cid, ids); render({ keepScroll: true }); } }, name));
  const dl = h('button', { class: 'btn small', type: 'button', style: { marginLeft: 'auto' } }, 'Download printable (.html)');
  dl.addEventListener('click', () => downloadSheet(cid, sel));
  if (CAP.downloads) bar.append(dl);
  page.append(bar);
  if (!CAP.downloads) page.append(h('p', { class: 'hint' }, 'Printable download is available when this page is opened in Claude.'));
  const body = h('div', { id: 'refbody' });
  for (const s of course.sections) {
    if (!sel.includes(s.id) || !s.sheet) continue;
    body.append(h('section', { class: 'ref-section', id: 'ref-' + s.id }, h('h2', null, h('span', { class: 'navmark' }, s.mark || 'W' + s.week), h('a', { href: `#${cid}.sec.${s.id}.notes`, style: { color: 'inherit', textDecoration: 'none' } }, s.title)), h('div', { class: 'ref-body prose', style: { maxWidth: 'none' }, html: s.sheet })));
  }
  for (const a of course.appendices) if (a.sheet && a.refInclude) body.append(h('section', { class: 'ref-section', id: 'ref-' + a.id }, h('h2', null, a.title), h('div', { class: 'ref-body prose', style: { maxWidth: 'none' }, html: a.sheet })));
  page.append(body);
  return page;
}
async function downloadSheet(cid, sel) {
  const course = C[cid];
  const body = $('#refbody'); if (!body) return;
  if (!window.katex) { toast('Math is still loading. Try again in a second.'); return; }
  renderMath(body);
  const katexCss = document.querySelector('style').textContent;
  const printCss = `@page{size:letter;margin:0.45in}body{font:9.2pt/1.34 "Atkinson Hyperlegible",Arial,sans-serif;color:#111;margin:0}h1{font-size:13pt;margin:0 0 4px}.cols{column-count:2;column-gap:0.28in}section{break-inside:auto;margin:0 0 6px}h2{font-size:10.5pt;margin:6px 0 2px;border-bottom:1.5px solid #111;break-after:avoid}h3,h4{font-size:9.6pt;margin:4px 0 1px}p,ul,ol{margin:0 0 3px}ul,ol{padding-left:14px}li{margin:0}table{border-collapse:collapse;width:100%;font-size:8.3pt;margin:2px 0 4px}th,td{border:1px solid #bbb;padding:1px 3px;text-align:left;vertical-align:top}th{background:#eee}code,pre{font-family:Consolas,monospace;font-size:8pt}pre{white-space:pre-wrap;margin:2px 0;background:#f4f4f4;padding:2px 4px}.copy,.code-lang{display:none}.katex{font-size:1em}.katex-display,.tex-d{margin:2px 0!important}.tablewrap{overflow:visible}a{color:inherit;text-decoration:none}.meta{font-size:8pt;color:#555;margin-bottom:6px}`;
  const secs = $$('.ref-section', body).map(sct => `<section><h2>${sct.querySelector('h2').textContent}</h2>${sct.querySelector('.ref-body').innerHTML}</section>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escH(course.meta.code)} reference sheet</title><style>${katexCss}</style><style>${printCss}</style></head><body><h1>${escH(course.meta.code)} — ${escH(course.meta.title)} reference sheet</h1><div class="meta">Generated ${new Date().toLocaleDateString()} from your study companion. Open in a browser and print (Letter, default margins). ${escH(course.meta.printNote || '')}</div><div class="cols">${secs}</div></body></html>`;
  try { await CAP.downloads.save({ filename: `${course.meta.code.replace(/\s+/g, '-').toLowerCase()}-reference-sheet.html`, data: html }); toast('Saved'); }
  catch (e) { if (e.code === 'declined') return; toast(e.code === 'rate_limited' ? 'A save prompt is already open.' : 'Download is not available here.'); }
}

// ================= tools =================
function viewTools(cid) {
  const page = h('div', { class: 'page wide' });
  page.append(pageHeader([C[cid].meta.code, 'Interactive'], 'Interactive tools', 'Each tool also appears inside the week it belongs to. Change the inputs and watch what moves.'));
  const grid = h('div', { class: 'toolgrid' });
  for (const t of Object.values(TOOLS).filter(t => t.course === cid)) grid.append(h('a', { class: 'toolcard', href: `#${cid}.tool.${t.name}` }, h('b', null, t.title), h('span', null, t.blurb), t.sec && SEC[t.sec] ? h('span', { class: 'pill' }, SEC[t.sec].mark || 'W' + SEC[t.sec].week) : null));
  page.append(grid);
  return page;
}
function viewTool(cid, name) {
  const t = TOOLS[name];
  const page = h('div', { class: 'page wide' });
  page.append(pageHeader([C[cid].meta.code, h('a', { href: `#${cid}.tools` }, 'All tools'), t.sec && SEC[t.sec] ? h('a', { href: `#${cid}.sec.${t.sec}.notes` }, SEC[t.sec].title) : null], t.title, escH(t.blurb)));
  page.append(h('div', { class: 'tool-slot', 'data-tool': name }));
  if (t.guide) page.append(h('div', { class: 'prose', html: t.guide }));
  return page;
}

// ================= appendix =================
function viewAppendix(a) {
  const page = h('div', { class: 'page' + (a.wide ? ' wide' : '') });
  page.append(pageHeader([C[a.course].meta.code, a.kicker || 'Appendix'], a.title, a.subtitle ? escH(a.subtitle) : null));
  if (a.overview) page.append(h('div', { class: 'overview' }, h('div', { class: 'call-label' }, 'In plain English'), h('div', { class: 'prose', html: a.overview })));
  page.append(h('article', { class: 'prose', html: a.body }));
  if (a.cards && a.cards.length) page.append(h('h2', { id: 'app-cards', style: { marginTop: '40px' } }, 'Flashcards'), flashcardsPanel(a.cards, { scope: a.id, sectionMode: true }));
  if (a.practice && a.practice.length) { const l = h('div', { class: 'prob-list' }); a.practice.forEach((p, i) => l.append(problemEl(p, i + 1))); page.append(h('h2', { id: 'app-practice', style: { marginTop: '40px' } }, 'Practice'), l); }
  return page;
}

// ================= mistake log =================
function viewLog(cid) {
  const page = h('div', { class: 'page wide' });
  page.append(pageHeader([cid ? C[cid].meta.code : 'Both courses', 'Mistake log'], 'Mistake log', 'Every practice problem you miss and every card you mark "Again" lands here. Add a note on what went wrong, redo it, and tick it off. Getting it right later clears it automatically.'));
  const d = logDoc();
  const showDone = lsGet('sg:logdone', false);
  const items = d.items.filter(x => (!cid || x.course === cid) && (showDone || !x.done));
  const bar = h('div', { class: 'filterbar' }, h('label', { class: 'hint' }, h('input', { type: 'checkbox', checked: showDone ? true : undefined, onchange: e => { lsSet('sg:logdone', e.target.checked); render({ keepScroll: true }); } }), ' Show cleared items'));
  const add = h('form', { class: 'btnrow', style: { marginLeft: 'auto' } });
  const inp = h('input', { class: 'inp', type: 'text', placeholder: 'Add your own note (e.g. "confused R+W>N vs W>N/2")', style: { minWidth: '280px' }, 'aria-label': 'New note' });
  add.append(inp, h('button', { class: 'btn', type: 'submit' }, 'Add'));
  add.addEventListener('submit', e => { e.preventDefault(); if (!inp.value.trim()) return; addLog({ course: cid || 'ds', kind: 'note', text: inp.value.trim() }); render({ keepScroll: true }); });
  bar.append(add);
  page.append(bar);
  if (!items.length) { page.append(h('div', { class: 'empty' }, 'Nothing here. Missed problems and forgotten cards will show up automatically.')); return page; }
  const tb = h('tbody');
  for (const it of items) {
    const sec = SEC[it.sec];
    let link = null;
    if (it.kind === 'practice' && sec) link = h('a', { href: `#${sec.course}.sec.${sec.id}.practice`, 'data-focus': 'prob-' + String(it.ref).replace(/[^a-zA-Z0-9_-]/g, '_') }, 'Redo');
    else if (it.kind === 'card' && sec) link = h('a', { href: `#${sec.course}.sec.${sec.id}.cards` }, 'Cards');
    const note = h('input', { class: 'inp', type: 'text', value: it.note || '', placeholder: 'What went wrong?', 'aria-label': 'Note' });
    note.addEventListener('change', () => { it.note = note.value; Store.save('log'); });
    tb.append(h('tr', { class: 'c-' + it.course, style: it.done ? { opacity: .55 } : null },
      h('td', null, h('input', { type: 'checkbox', checked: it.done ? true : undefined, 'aria-label': 'Cleared', onchange: e => { it.done = e.target.checked; Store.save('log'); render({ keepScroll: true }); } })),
      h('td', { style: { whiteSpace: 'nowrap' } }, h('span', { class: 'pill' }, it.kind), it.count > 1 ? h('span', { class: 'hint' }, ` ×${it.count}`) : null),
      h('td', null, sec ? h('span', { class: 'hint' }, (sec.mark || 'W' + sec.week) + ' · ' + sec.title) : null, h('div', null, (it.text || '').slice(0, 220))),
      h('td', { style: { minWidth: '200px' } }, note),
      h('td', null, link)));
  }
  page.append(h('div', { class: 'tablewrap logtable' }, h('table', null, h('thead', null, h('tr', null, ['', 'Type', 'Item', 'Your note', ''].map(x => h('th', null, x)))), tb)));
  return page;
}

// ================= search =================
let lastQuery = '';
$('#searchform').addEventListener('submit', e => { e.preventDefault(); lastQuery = $('#q').value.trim(); if (lastQuery) go({ c: route.c === 'home' ? 'home' : route.c, v: 'search' }); });
$('#q').addEventListener('input', () => { clearTimeout(window.__sq); window.__sq = setTimeout(() => { lastQuery = $('#q').value.trim(); if (lastQuery.length >= 3) { if (route.v !== 'search') go({ c: route.c === 'home' ? 'home' : route.c, v: 'search' }); else render({ keepScroll: true }); } }, 350); });
let SEARCH_INDEX = null;
function buildIndex() {
  const out = [];
  for (const [cid, c] of Object.entries(C)) for (const s of c.sections.concat(c.appendices)) {
    const base = s.isAppendix ? `#${cid}.app.${s.id}` : `#${cid}.sec.${s.id}`;
    out.push({ cid, kind: s.isAppendix ? 'appendix' : 'notes', title: s.title, where: (s.mark || (s.week ? 'Week ' + s.week : 'Appendix')), text: s.title + ' ' + (s.subtitle || '') + ' ' + s.text, href: base + (s.isAppendix ? '' : '.notes') });
    for (const k of s.cards || []) out.push({ cid, kind: 'card', title: plainText(k.q), where: s.title, text: plainText(k.q) + ' ' + plainText(k.a), href: s.isAppendix ? base : base + '.cards' });
    for (const p of s.practice || []) out.push({ cid, kind: 'problem', title: p.qText.slice(0, 140), where: s.title, text: p.qText + ' ' + plainText(p.solution || ''), href: s.isAppendix ? base : base + '.practice', focus: 'prob-' + p.id.replace(/[^a-zA-Z0-9_-]/g, '_') });
  }
  for (const t of Object.values(TOOLS)) out.push({ cid: t.course, kind: 'tool', title: t.title, where: 'Interactive tool', text: t.title + ' ' + t.blurb, href: `#${t.course}.tool.${t.name}` });
  for (const o of out) o.lc = o.text.toLowerCase();
  return out;
}
function viewSearch() {
  const page = h('div', { class: 'page' });
  const q = lastQuery || $('#q').value.trim();
  page.append(pageHeader(['Search'], q ? `Results for “${q}”` : 'Search', null));
  if (!q) { page.append(h('p', { class: 'hint' }, 'Type in the search box above.')); return page; }
  SEARCH_INDEX = SEARCH_INDEX || buildIndex();
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  let hits = SEARCH_INDEX.filter(o => terms.every(t => o.lc.includes(t)));
  const rank = o => (o.title.toLowerCase().includes(terms[0]) ? 0 : 1) + ({ notes: 0, tool: 0.2, appendix: 0.3, card: 0.5, problem: 0.7 }[o.kind] || 1) + (route.c !== 'home' && o.cid !== route.c ? 2 : 0);
  hits.sort((a, b) => rank(a) - rank(b));
  page.append(h('p', { class: 'hint' }, `${hits.length} match${hits.length === 1 ? '' : 'es'}` + (hits.length > 60 ? ' (showing 60)' : '')));
  const list = h('div', { class: 'results' });
  for (const o of hits.slice(0, 60)) {
    const i = o.lc.indexOf(terms[0]);
    const snip = i >= 0 ? (i > 60 ? '…' : '') + o.text.slice(Math.max(0, i - 60), i + 140) + '…' : '';
    const hl = escH(snip).replace(new RegExp('(' + terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), '<mark>$1</mark>');
    list.append(h('a', { class: 'result c-' + o.cid, href: o.href, 'data-focus': o.focus || undefined }, h('div', { class: 'where' }, `${o.cid === 'ds' ? 'CS 450' : 'Math 270'} · ${o.kind} · ${o.where}`), h('b', null, o.title.slice(0, 160)), h('div', { class: 'hint', html: hl })));
  }
  page.append(list);
  return page;
}

// ================= question log: what was asked through Ask Claude, per chapter =================
// One Store doc ('qlog'), so it lives where the rest of the progress does: the owner's progress/ (owner-only), a
// viewer's private data/users/<id>/, or this browser. Entries: {id, sec, course, page, q, quote?, prev?, sum, a, ts}.
const QLOG_MAX = 200;
function qlogDoc() { const d = Store.get('qlog'); d.items = d.items || []; return d; }
const qlogSec = sid => qlogDoc().items.filter(x => x.sec === sid);
const qlogCourse = cid => qlogDoc().items.filter(x => !cid || x.course === cid);
function qlogAdd(e) {
  const d = qlogDoc();
  d.items.push(Object.assign({ id: 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ts: Date.now() }, e));
  if (d.items.length > QLOG_MAX) d.items = d.items.slice(-QLOG_MAX);
  Store.save('qlog');
}
function qlogRemove(id) { const d = qlogDoc(); d.items = d.items.filter(x => x.id !== id); Store.save('qlog'); }
function qlogSaveNote() {
  return Store.mode === 'db' ? 'Saved to your account. Only you can see it.' : Store.mode === 'local' ? 'Saved in this browser only.' : 'Not being saved here.';
}
function qWhen(ts) { const d = new Date(ts); return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
const secLabel = sec => (sec.mark || (sec.week ? 'W' + sec.week : '')) ? `${sec.mark || 'W' + sec.week} · ${sec.title}` : sec.title;
function questionsTab(cid, s, selected) {
  const n = qlogSec(s.id).length;
  return h('button', { class: 'tab', role: 'tab', type: 'button', 'data-tab': 'questions', 'aria-selected': String(selected), onclick: () => go({ c: cid, v: 'sec', id: s.id, tab: 'questions' }) }, 'Questions', n ? h('span', { class: 'n' }, n) : null);
}
function syncQuestionsTab() { // add or recount the tab in place, so a new question never re-renders the notes
  if (route.v !== 'sec' || !SEC[route.id]) return;
  const tabs = $('.tabs', main); if (!tabs) return;
  const s = SEC[route.id], old = $('[data-tab="questions"]', tabs);
  if (!old && !qlogSec(s.id).length && !CAP.sample) return;
  const t = questionsTab(route.c, s, route.tab === 'questions');
  if (old) old.replaceWith(t); else tabs.append(t);
}
function qEntryEl(it, showPage) {
  const del = h('button', { class: 'btn ghost small', type: 'button' }, 'Delete');
  let armed = 0;
  del.addEventListener('click', () => {
    if (!armed) { del.textContent = 'Delete this question?'; del.classList.add('bad'); armed = setTimeout(() => { armed = 0; del.textContent = 'Delete'; del.classList.remove('bad'); }, 3000); return; }
    clearTimeout(armed); qlogRemove(it.id); refreshSide(); render({ keepScroll: true });
  });
  const ans = h('div', { class: 'qa-answer' }); ans.innerHTML = mdLite(it.a || '');
  return h('article', { class: 'qa' },
    h('p', { class: 'qa-meta' }, qWhen(it.ts), showPage && it.page ? ' · ' + it.page : ''),
    it.prev ? h('p', { class: 'qa-prev' }, 'Follow-up to: ' + it.prev) : null,
    it.quote ? h('blockquote', { class: 'qa-quote' }, it.quote) : null,
    h('h3', { class: 'qa-q' }, it.q),
    it.sum ? h('div', { class: 'qa-sum', html: mdLite(it.sum) }) : null,
    h('div', { class: 'qa-foot' }, it.a ? h('details', { class: 'qa-more' }, h('summary', null, 'Full answer'), ans) : h('span'), del));
}
function qlogMarkdown(items, title) {
  const out = [`# Questions asked: ${title}`, ''];
  for (const it of items) {
    const sec = SEC[it.sec];
    out.push(`## ${it.q}`, '', `*${qWhen(it.ts)} · ${sec ? sec.title : it.page || ''}*`, '');
    if (it.prev) out.push(`Follow-up to: ${it.prev}`, '');
    if (it.quote) out.push('> ' + it.quote.replace(/\n/g, '\n> '), '');
    if (it.sum) out.push(`**Summary:** ${it.sum}`, '');
    if (it.a) out.push(it.a, '');
  }
  return out.join('\n');
}
function qlogBar(items, title) {
  const holder = h('div');
  const copy = h('button', { class: 'btn small', type: 'button' }, 'Copy as Markdown');
  copy.addEventListener('click', async () => {
    const md = qlogMarkdown(items, title);
    try { await navigator.clipboard.writeText(md); copy.textContent = 'Copied'; setTimeout(() => copy.textContent = 'Copy as Markdown', 1600); }
    catch (e) { const t = h('textarea', { class: 'inp', readonly: true, rows: 8, 'aria-label': 'Markdown to copy' }); t.value = md; holder.replaceChildren(t); t.select(); }
  });
  return h('div', { class: 'qa-top' },
    h('div', { class: 'btnrow' }, CAP.sample ? h('button', { class: 'btn primary small', type: 'button', onclick: () => Ask.open() }, 'Ask a question') : null, items.length ? copy : null,
      h('span', { class: 'hint' }, qlogSaveNote())), holder);
}
function questionsPanel(s) {
  const items = qlogSec(s.id).slice().reverse();
  const wrap = h('div', { class: 'qa-list' });
  wrap.append(h('p', { class: 'qa-intro' }, 'What you asked Claude on this chapter, newest first, each with a one-line summary of the answer.'), qlogBar(items, s.title));
  if (!items.length) wrap.append(h('div', { class: 'empty' }, CAP.sample ? 'No questions yet. Highlight something in the notes and press the sparkle button, or use the one in the corner.' : 'No questions yet. Asking Claude works when you open this page in Claude while signed in.'));
  for (const it of items) wrap.append(qEntryEl(it, false));
  return wrap;
}
function viewQuestions(cid) {
  const page = h('div', { class: 'page' });
  page.append(pageHeader([cid ? C[cid].meta.code : 'Both courses', 'Ask Claude'], 'Questions asked', 'Everything you asked Claude, grouped by chapter, with a one-line summary of each answer and the full answer underneath.'));
  const items = qlogCourse(cid);
  page.append(qlogBar(items.slice().reverse(), cid ? `${C[cid].meta.code}, ${COURSE_NAMES[cid]}` : 'both courses'));
  if (!items.length) { page.append(h('div', { class: 'empty' }, 'Nothing asked yet. Questions you ask Claude on a chapter show up here and in that chapter\'s Questions tab.')); return page; }
  const groups = [];
  for (const c of cid ? [cid] : ['ds', 'st']) for (const sec of C[c].sections.concat(C[c].appendices)) {
    const its = items.filter(x => x.sec === sec.id);
    if (its.length) groups.push([sec, c, its]);
  }
  const other = items.filter(x => !x.sec || !SEC[x.sec]);
  if (other.length) groups.push([null, cid, other]);
  for (const [sec, c, its] of groups) {
    const head = sec ? h('a', { href: sec.isAppendix ? `#${c}.app.${sec.id}` : `#${c}.sec.${sec.id}.questions` }, secLabel(sec)) : 'Other pages';
    page.append(h('section', { class: 'qa-group' + (c ? ' c-' + c : '') }, h('h2', null, head, h('span', { class: 'qa-count' }, String(its.length))), its.slice().reverse().map(it => qEntryEl(it, !sec))));
  }
  return page;
}

// ================= ask Claude (chat box + highlight to ask) =================
// Only shown when the viewer can ask Claude (CAP.sample). The chat has no memory: the thread lives in this tab until it
// is cleared or the page reloads. Each question carries the page it was asked on, so answers stay grounded in the
// notes, and each answered question is added to the question log above (unless the viewer turns that off).
const Ask = (() => {
  const MAX_TURNS = 10, QUOTE_MAX = 1500, EXCERPT = 14000;
  let enabled = false, open = false, ctl = null, thread = [], quote = '', lastPage = null, lastQ = '';
  const sparkle = () => { const svg = s('svg', { class: 'spark', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    svg.append(s('path', { d: 'M10 2.5c.5 4.6 2.4 6.5 7 7-4.6.5-6.5 2.4-7 7-.5-4.6-2.4-6.5-7-7 4.6-.5 6.5-2.4 7-7z' }), s('path', { d: 'M18.5 13.5c.25 2.3 1.2 3.25 3.5 3.5-2.3.25-3.25 1.2-3.5 3.5-.25-2.3-1.2-3.25-3.5-3.5 2.3-.25 3.25-1.2 3.5-3.5z' }));
    return svg; };

  const fab = h('button', { class: 'ask-fab', type: 'button', hidden: true, 'aria-expanded': 'false', 'aria-controls': 'ask-panel', 'aria-label': 'Ask Claude', title: 'Ask Claude' }, sparkle());
  const pill = h('button', { class: 'ask-pill', type: 'button', hidden: true, 'aria-label': 'Ask Claude about the highlighted text', title: 'Ask Claude about this' }, sparkle());
  const where = h('p', { class: 'ask-where' });
  const log = h('div', { class: 'ask-log', 'aria-live': 'polite' });
  const quoteBox = h('div', { class: 'ask-quote', hidden: true });
  const quick = h('div', { class: 'ask-quick', hidden: true });
  const ta = h('textarea', { class: 'inp', id: 'ask-input', rows: 2, placeholder: 'Ask about this page…', 'aria-label': 'Your question' });
  const send = h('button', { class: 'btn primary', type: 'submit' }, 'Ask');
  const clearBtn = h('button', { class: 'btn ghost small', type: 'button' }, 'Clear');
  const closeBtn = h('button', { class: 'btn ghost small ask-x', type: 'button', 'aria-label': 'Close' }, '✕');
  const form = h('form', { class: 'ask-form' }, ta, send);
  const logOn = h('input', { type: 'checkbox' }); logOn.checked = lsGet('sg:qlogon', true) !== false;
  logOn.addEventListener('change', () => lsSet('sg:qlogon', logOn.checked));
  const past = h('a', { class: 'ask-past', hidden: true });
  past.addEventListener('click', () => { if (innerWidth <= 600) hide(); });
  const panel = h('aside', { class: 'ask-panel', id: 'ask-panel', hidden: true, 'aria-label': 'Ask Claude' },
    h('div', { class: 'ask-head' }, h('div', null, h('h2', null, sparkle(), 'Ask Claude'), where, past), h('div', { class: 'ask-tools' }, clearBtn, closeBtn)),
    log, quoteBox, quick, form,
    h('div', { class: 'ask-note' }, h('label', { class: 'ask-logon' }, logOn, h('span', null, 'Save my questions to the chapter\u2019s log (only I can see it)')),
      h('p', null, 'The chat itself forgets everything when cleared or reloaded. Uses your Claude usage. Answers can be wrong, so check them against the notes. For homework it explains the approach, not the answer.')));
  shellEl.append(fab, pill, panel);

  // ----- what page is this, and what material goes with the question -----
  function pageInfo() {
    const r = route;
    const sec = (r.v === 'sec' || r.v === 'app') && SEC[r.id] ? SEC[r.id] : null;
    const cid = sec ? sec.course || r.c : (r.c === 'ds' || r.c === 'st') ? r.c : null;
    const h1 = $('h1', main);
    return { key: routeToHash(r), sec, cid, title: sec ? sec.title : (h1 ? h1.textContent.trim() : 'Fall 2026 Companion') };
  }
  const norm = t => String(t || '').replace(/\s+/g, ' ').trim();
  function excerpt(full, anchor) {
    if (full.length <= EXCERPT) return full;
    let at = -1;
    if (anchor) { at = full.indexOf(anchor.slice(0, 80)); if (at < 0) at = full.indexOf(anchor.slice(0, 30)); }
    if (at < 0) return full.slice(0, EXCERPT) + ' […]';
    const from = clamp(at - EXCERPT / 2, 0, full.length - EXCERPT);
    return (from > 0 ? '[…] ' : '') + full.slice(from, from + EXCERPT) + (from + EXCERPT < full.length ? ' […]' : '');
  }
  function contextBlock(info, q) {
    const full = norm(info.sec ? (info.sec.text || plainText(info.sec.body || '')) : main.innerText);
    const heading = activeTopic && document.getElementById(activeTopic);
    const anchor = q ? norm(q) : heading ? norm(heading.textContent) : '';
    const meta = info.cid ? C[info.cid].meta : null;
    return [
      `PAGE: ${info.title}${info.sec && info.sec.subtitle ? ' (' + info.sec.subtitle + ')' : ''}${meta ? ' — ' + meta.code + ', ' + COURSE_NAMES[info.cid] : ''}`,
      info.sec && info.sec.sheetText ? `SECTION SUMMARY:\n${info.sec.sheetText.slice(0, 4000)}` : '',
      `MATERIAL ON THIS PAGE (excerpt):\n${excerpt(full, anchor)}`,
      meta && meta.genRules ? `COURSE CONVENTIONS:\n${meta.genRules}` : '',
    ].filter(Boolean).join('\n\n');
  }
  function instructions() {
    return `You are a study helper built into a student's companion site for CS 450 (Distributed Systems) and Math 270 (Probability & Stats), Fall 2026. Answer their questions about the course material. Each question comes with the page it was asked on.\n` +
      `- Ground every answer in the page material given with the question, using its terms and notation. If you go beyond it, say so in a few words. If you are unsure, say so.\n` +
      `- Spell out every acronym the first time you use it, e.g. "two-phase commit (2PC)".\n` +
      `- Math 270 exams allow no calculator: for Math 270, show arithmetic that can be done by hand and leave exact forms such as 2Φ(−1.8) or e^{-2}.\n` +
      `- The courses forbid AI-written homework and lab answers. If a question is, or looks like, an assigned homework problem or lab task, explain the idea and the approach and point to the relevant part of the material, but do not work out its final answer or write its solution code.\n` +
      `- Be direct: under 200 words unless the student asks for more. Markdown only: **bold**, lists, \`code\`, $...$ for inline math and $$...$$ for display math. No headings.\n` +
      `- End every answer with one last line that starts with SUMMARY: and gives a one-sentence gist of your answer. It is saved to the student's question log and hidden from the chat.`;
  }

  // ----- rendering -----
  function msgEl(role, text, q) {
    if (role === 'user') return h('div', { class: 'ask-msg user' }, q ? h('blockquote', null, q.length > 280 ? q.slice(0, 280) + '…' : q) : null, h('p', null, text));
    const el = h('div', { class: 'ask-msg claude' }); el.innerHTML = mdLite(text); renderMath(el); return el;
  }
  const nearBottom = () => log.scrollHeight - log.scrollTop - log.clientHeight < 60;
  // answers end with a 'SUMMARY: ...' line for the log; the chat never shows it (nor a half-streamed 'SUMM')
  const SUM_RE = /(?:^|\n)[ \t>*]*SUMMARY\**:\**[ \t]*([\s\S]*)$/;
  const visible = t => { let v = String(t || ''); const m = v.match(SUM_RE); if (m) v = v.slice(0, m.index); return v.replace(/\n[ \t*]*S(?:U(?:M(?:M(?:A(?:R(?:Y)?)?)?)?)?)?\**$/, '').trimEnd(); };
  function summaryOf(t) {
    const m = String(t || '').match(SUM_RE);
    let sm = m ? m[1].split('\n')[0].replace(/\*\*/g, '').trim() : '';
    if (!sm) { const p = plainText(mdLite(visible(t))); sm = (p.match(/^.{20,240}?[.!?](?=\s|$)/) || [p.slice(0, 200)])[0].trim(); }
    return sm.slice(0, 300);
  }
  const clipAnswer = v => v.length > 1500 ? v.slice(0, 1500).replace(/\s+\S*$/, '') + ' …' : v;
  function logged() {
    syncQuestionsTab(); refreshSide();
    if ((route.v === 'sec' && route.tab === 'questions') || route.v === 'questions') softRerender();
  }
  function setQuote(q) {
    quote = q ? q.slice(0, QUOTE_MAX) : '';
    quoteBox.hidden = quick.hidden = !quote;
    quoteBox.replaceChildren();
    quick.replaceChildren();
    if (!quote) { ta.placeholder = 'Ask about this page…'; return; }
    quoteBox.append(h('span', { class: 'ask-quote-text' }, quote.length > 220 ? quote.slice(0, 220) + '…' : quote),
      h('button', { class: 'btn ghost small', type: 'button', 'aria-label': 'Remove the highlighted text', onclick: () => { setQuote(''); ta.focus(); } }, '✕'));
    for (const [label, ask] of [['Explain this', 'Explain the highlighted text in plain terms.'], ['Give an example', 'Give a short concrete example of the highlighted idea.'], ['How is this tested?', 'How might the highlighted idea show up on the exam, and what mistake do people make with it?']])
      quick.append(h('button', { class: 'btn small', type: 'button', onclick: () => submit(ask) }, label));
    ta.placeholder = 'Ask about the highlighted text…';
  }
  function refreshWhere() {
    const info = pageInfo();
    where.textContent = 'On: ' + info.title;
    const sid = info.sec && !info.sec.isAppendix ? info.sec.id : null;
    const n = sid ? qlogSec(sid).length : 0, cn = info.cid ? qlogCourse(info.cid).length : 0;
    past.hidden = true;
    if (n && route.tab !== 'questions') { past.href = `#${info.cid}.sec.${sid}.questions`; past.textContent = `${n} earlier question${n > 1 ? 's' : ''} on this chapter`; past.hidden = false; }
    else if (!sid && cn && route.v !== 'questions') { past.href = `#${info.cid}.questions`; past.textContent = `${cn} question${cn > 1 ? 's' : ''} asked in ${C[info.cid].meta.code}`; past.hidden = false; }
    const full = thread.length >= MAX_TURNS * 2;
    ta.disabled = full;
    if (full) ta.placeholder = 'This chat is long. Clear it to ask more.';
  }

  // ----- asking -----
  async function submit(text) {
    text = norm(text);
    if (!text || ctl || !CAP.sample) return;
    if (thread.length >= MAX_TURNS * 2) return;
    const info = pageInfo();
    const q = quote, prev = thread.length ? lastQ : '';
    lastQ = text;
    // the first question carries the instructions; any question asked on a new page, or about a highlight, carries that page's material
    const needsContext = !thread.length || info.key !== lastPage || q;
    let content = '';
    if (!thread.length) content += instructions() + '\n\n';
    if (needsContext) content += contextBlock(info, q) + '\n\n';
    if (q) content += `HIGHLIGHTED BY THE STUDENT:\n"${q}"\n\n`;
    content += `QUESTION: ${text}`;
    lastPage = info.key;
    thread.push({ role: 'user', content });
    log.append(msgEl('user', text, q));
    setQuote(''); ta.value = '';
    const out = h('div', { class: 'ask-msg claude', 'aria-busy': 'true' }, h('p', { class: 'hint' }, 'Thinking…'));
    log.append(out); log.scrollTop = log.scrollHeight;
    ctl = new AbortController(); send.textContent = 'Stop'; send.type = 'button';
    let answer = '';
    const paint = t => { const stick = nearBottom(); out.innerHTML = mdLite(visible(t)); renderMath(out); if (stick) log.scrollTop = log.scrollHeight; };
    try {
      const res = await CAP.sample(thread.slice(), { signal: ctl.signal, cache: false, onText: ({ text: t }) => { answer = t; paint(t); } });
      answer = res.text; paint(answer);
      if (res.truncated) out.append(h('p', { class: 'hint' }, 'The answer was cut off. Ask it to continue.'));
      if (answer && logOn.checked) {
        qlogAdd({ sec: info.sec ? info.sec.id : null, course: info.cid, page: info.title, q: text.slice(0, 500), quote: q ? q.slice(0, 600) : undefined, prev: prev ? prev.slice(0, 160) : undefined, sum: summaryOf(answer), a: clipAnswer(visible(answer)) });
        logged();
      }
    } catch (e) {
      if (e.text) { answer = e.text; paint(answer); }
      const note = e.code === 'cancelled' ? 'Stopped.' :
        (e.code === 'not_granted' || e.code === 'sampling_disabled') ? 'Asking Claude from this page is turned off for you.' :
        e.code === 'rate_limited' ? 'Too many requests right now. Try again in a minute.' : 'That did not work. Try again in a moment.';
      if (!answer) out.replaceChildren();
      out.append(h('p', { class: 'hint' }, note));
      if (e.code === 'not_granted' || e.code === 'sampling_disabled') { CAP.sample = null; disable(); }
    } finally {
      out.removeAttribute('aria-busy');
      if (answer) thread.push({ role: 'assistant', content: answer });
      else thread.pop(); // keep turns alternating: drop the unanswered question
      ctl = null; send.textContent = 'Ask'; send.type = 'submit';
      refreshWhere();
    }
  }
  form.addEventListener('submit', e => { e.preventDefault(); submit(ta.value); });
  send.addEventListener('click', e => { if (ctl) { e.preventDefault(); ctl.abort(); } });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(ta.value); } });
  clearBtn.addEventListener('click', () => { if (ctl) ctl.abort(); thread = []; lastPage = null; lastQ = ''; log.replaceChildren(); setQuote(''); refreshWhere(); ta.focus(); });

  // ----- open / close -----
  function show(q) {
    if (!enabled) return;
    if (q !== undefined) setQuote(q);
    open = true; panel.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true'); hidePill();
    refreshWhere();
    if (!log.childElementCount) log.append(h('p', { class: 'ask-empty' }, 'Ask anything about this page, or highlight text in the notes and press the sparkle button that appears next to it.'));
    ta.focus();
  }
  function hide() {
    open = false; panel.hidden = true; fab.hidden = !enabled; fab.setAttribute('aria-expanded', 'false');
    if (enabled) fab.focus();
  }
  fab.addEventListener('click', () => show());
  closeBtn.addEventListener('click', hide);
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); hide(); } });

  // ----- highlight to ask -----
  let selTimer = 0, selRange = null, selText = '';
  function hidePill() { pill.hidden = true; selRange = null; selText = ''; }
  function placePill() {
    if (!selRange) return;
    const rects = selRange.getClientRects(); const r = rects.length ? rects[rects.length - 1] : selRange.getBoundingClientRect();
    if (!r || (!r.width && !r.height)) { hidePill(); return; }
    const w = pill.offsetWidth || 140, hgt = pill.offsetHeight || 36;
    let top = r.bottom + 8; if (top + hgt > innerHeight - 8) top = r.top - hgt - 8;
    pill.style.left = clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px';
    pill.style.top = clamp(top, 8, innerHeight - hgt - 8) + 'px';
  }
  function checkSelection() {
    const sel = getSelection();
    if (!enabled || !sel || sel.isCollapsed || !sel.rangeCount) { hidePill(); return; }
    const range = sel.getRangeAt(0);
    const node = range.commonAncestorContainer; const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !main.contains(el) || el.closest('input, textarea, select, .ask-panel')) { hidePill(); return; }
    const text = norm(sel.toString());
    if (text.length < 2) { hidePill(); return; }
    selRange = range; selText = text; pill.hidden = false; placePill();
  }
  document.addEventListener('selectionchange', () => { clearTimeout(selTimer); selTimer = setTimeout(checkSelection, 180); });
  addEventListener('scroll', () => { if (!pill.hidden) placePill(); }, { passive: true });
  addEventListener('resize', () => { if (!pill.hidden) placePill(); });
  pill.addEventListener('pointerdown', e => e.preventDefault()); // keep the selection when the pill is pressed
  pill.addEventListener('click', () => { const t = selText; if (t) show(t); });

  function enable() { enabled = true; document.body.classList.add('has-ask'); if (!open) fab.hidden = false; }
  function disable() { enabled = false; document.body.classList.remove('has-ask'); fab.hidden = true; hidePill(); }
  askHooks = { onRoute() { if (open) refreshWhere(); hidePill(); } };
  return { enable, open: show };
})();

// ================= boot =================
Store.init();
(function boot() {
  const r = parseHash(location.hash) || lsGet('sg:route', null) || { c: 'home', v: 'home' };
  if (r.v === 'search') { r.c = r.c || 'home'; r.v = r.c === 'home' ? 'home' : 'overview'; }
  route = r;
  render();
  if (window.claude && typeof window.claude.use === 'function') {
    window.claude.use('sample').then(sm => { if (sm) { CAP.sample = sm; Ask.enable(); if (route.v === 'sec' && route.tab === 'practice') render({ keepScroll: true }); } }).catch(() => { });
    window.claude.use('downloads').then(d => { if (d) { CAP.downloads = d; if (route.v === 'ref') render({ keepScroll: true }); } }).catch(() => { });
  }
})();

