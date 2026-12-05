"""Figures for the Math 270 Week 1-4 teaching pages (rewritten 12/4).
Writes w1-4-figs.out: one `key<TAB>figure` per line. Each figure sits on its own line in
01-w1.md / 02-w2.md / 03-w3.md / 04-w4.md; paste a line's figure back in to change one.
Same drawing conventions as w8-10-figs.py: theme colors through CSS variables, no acronyms in <text>
(the acronym pass would wrap them in <abbr>, which SVG doesn't render), no ids (several figures share a page).
"""
import math
import numpy as np
from scipy import stats

SVG_STYLE = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
INK = 'fill:var(--body);font-size:13px'
BIG = 'fill:var(--body);font-size:15px;font-weight:600'
CAP = 'font-size:13px;color:var(--muted);margin-top:6px'
LINE = 'stroke:var(--rule);stroke-width:1'
ST = 'stroke:var(--st);stroke-width:2'
def f(x): return f'{x:.1f}'
def poly(pts): return 'M' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts)
def fig(w, h, aria, inner, cap):
    inner = ' '.join(line.strip() for line in inner.strip().splitlines())
    return (f'<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{aria}" style="{SVG_STYLE}">'
            f'{inner}</svg><figcaption style="{CAP}">{cap}</figcaption></figure>')
def area(X, Y, xs, base):
    return f'M{f(X(xs[0]))},{f(base)} L' + ' L'.join(f'{f(X(x))},{f(Y(x))}' for x in xs) + f' L{f(X(xs[-1]))},{f(base)} Z'
def text(x, y, s, style=INK, anchor='middle', extra=''):
    return f'<text x="{f(x)}" y="{f(y)}" text-anchor="{anchor}" style="{style}"{extra}>{s}</text>'
def circle(cx, cy, r, style):
    return f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" style="{style}"/>'
def circ_path(cx, cy, r):  # a circle as a path, so several can share one evenodd fill
    return f'M{f(cx - r)},{f(cy)} a{f(r)},{f(r)} 0 1,0 {f(2 * r)},0 a{f(r)},{f(r)} 0 1,0 {f(-2 * r)},0 Z'
def bars(X, Y, ks, vals, base, bw, style):
    return ''.join(f'<rect x="{f(X(k) - bw / 2)}" y="{f(Y(v))}" width="{f(bw)}" height="{f(base - Y(v))}" style="{style}"/>' for k, v in zip(ks, vals))

FIGS = {}

# ---------- Week 1, figure 1: 36 ordered pairs, sums not equally likely ----------
W, H = 600, 300
cell, gx, gy = 36, 150, 44
g = ''
for i in range(1, 7):        # first die = column
    for j in range(1, 7):    # second die = row
        s = i + j
        x, y = gx + (i - 1) * cell, gy + (j - 1) * cell
        fill = 'fill:var(--st);fill-opacity:.38' if s == 7 else ('fill:var(--st);fill-opacity:.14' if s == 12 else 'fill:none')
        g += f'<rect x="{x}" y="{y}" width="{cell}" height="{cell}" style="{fill};stroke:var(--rule);stroke-width:1"/>'
        g += text(x + cell / 2, y + cell / 2 + 5, s, INK if s in (7, 12) else TXT)
g += ''.join(text(gx + (i - 0.5) * cell, gy - 8, i, TXT) for i in range(1, 7))
g += ''.join(text(gx - 12, gy + (j - 0.5) * cell + 5, j, TXT) for j in range(1, 7))
g += text(gx + 3 * cell, 14, 'first die →', TXT)
g += f'<text x="{gx - 34}" y="{gy + 3 * cell}" text-anchor="middle" style="{TXT}" transform="rotate(-90 {gx - 34} {gy + 3 * cell})">second die →</text>'
lx = gx + 6 * cell + 30
g += text(lx, 80, 'sum 7: 6 of 36 cells', INK, 'start') + text(lx, 100, 'P = 6/36 = 1/6', INK, 'start')
g += text(lx, 150, 'sum 12: 1 of 36 cells', INK, 'start') + text(lx, 170, 'P = 1/36', INK, 'start')
g += text(lx, 220, 'each cell is equally likely;', TXT, 'start') + text(lx, 238, 'each sum is not', TXT, 'start')
FIGS['w1-dice'] = fig(W, H,
    'A six by six grid of the 36 ordered pairs from rolling two dice, each cell labeled with its sum. The six cells on the diagonal with sum 7 are shaded; the single cell with sum 12 is lightly shaded.',
    g, 'Two dice: the 36 ordered pairs are the equally likely outcomes. A sum of 7 fills a whole diagonal (6 cells), a sum of 12 only the corner, so counting sums 2 to 12 as 11 equally likely outcomes would be wrong.')

# ---------- Week 1, figure 2: two-set Venn regions, "exactly one" shaded ----------
W, H = 600, 270
cxA, cxB, cy, r = 245, 355, 140, 92
g = f'<rect x="60" y="22" width="480" height="232" rx="6" style="{LINE}"/>' + text(78, 44, 'Ω', BIG, 'start')
g += f'<path d="{circ_path(cxA, cy, r)} {circ_path(cxB, cy, r)}" style="fill:var(--st);fill-opacity:.30;fill-rule:evenodd"/>'
g += circle(cxA, cy, r, ST) + circle(cxB, cy, r, ST)
g += text(cxA - 58, cy - 72, 'A', BIG) + text(cxB + 58, cy - 72, 'B', BIG)
g += text(cxA - 42, cy + 5, 'A ∩ Bᶜ') + text(300, cy + 5, 'A ∩ B') + text(cxB + 42, cy + 5, 'Aᶜ ∩ B')
g += text(470, 240, '(A ∪ B)ᶜ', TXT)
FIGS['w1-venn2'] = fig(W, H,
    'Two overlapping circles A and B inside a rectangle Omega. The four regions are labeled A and not B, A and B, not A and B, and outside both. The two crescent regions that belong to exactly one circle are shaded.',
    g, 'The four regions two events cut the sample space into. Shaded: "exactly one of A, B", which is (A ∩ Bᶜ) ∪ (Aᶜ ∩ B), or equally (A ∪ B) ∩ (A ∩ B)ᶜ: everything in the union except the overlap.')

# ---------- Week 1, figure 3: three-set Venn with region counts ----------
W, H = 600, 330
r = 90
cA, cB, cC = (250, 130), (350, 130), (300, 215)
g = f'<rect x="80" y="18" width="440" height="300" rx="6" style="{LINE}"/>' + text(96, 40, 'Ω (100 people)', TXT, 'start')
for (cx, cy) in (cA, cB, cC):
    g += circle(cx, cy, r, 'fill:var(--st);fill-opacity:.10;' + ST)
g += text(150, 70, 'A (60)', INK) + text(452, 70, 'B (45)', INK) + text(178, 290, 'C (30)', INK)
counts = [((215, 118), 25), ((385, 118), 15), ((300, 262), 10), ((300, 104), 20), ((258, 192), 10), ((342, 192), 5), ((300, 160), 5)]
g += ''.join(text(x, y, n, BIG) for (x, y), n in counts)
g += text(470, 300, '10 in none', TXT)
FIGS['w1-venn3'] = fig(W, H,
    'Three overlapping circles A, B and C inside a rectangle of 100 people. The seven regions hold 25 in A only, 15 in B only, 10 in C only, 20 in A and B only, 10 in A and C only, 5 in B and C only, and 5 in all three; 10 are outside every circle.',
    g, 'A made-up survey of 100 people: 60 use service A, 45 use B, 30 use C, with 25, 15 and 10 in the pairwise overlaps and 5 in all three. Inclusion–exclusion gives 60 + 45 + 30 − 25 − 15 − 10 + 5 = 90, which matches the seven region counts (25 + 15 + 10 + 20 + 10 + 5 + 5 = 90). The 5 in the center are added three times, subtracted three times, and added back once.')

# ---------- Week 1, figure 4: the birthday curve ----------
W, H, L, R, T, B = 600, 280, 52, 20, 18, 42
ns = list(range(1, 61))
pb = [1 - math.prod((365 - i) / 365 for i in range(n)) for n in ns]
X = lambda n: L + (n - 0) / 60 * (W - L - R)
Y = lambda p: H - B - p * (H - B - T)
g = f'<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="{LINE}"/><line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" style="{LINE}"/>'
g += ''.join(text(X(n), H - B + 18, n, TXT) for n in (0, 10, 20, 30, 40, 50, 60))
g += ''.join(text(L - 8, Y(p) + 4, p, TXT, 'end') for p in (0, 0.25, 0.5, 0.75, 1))
g += f'<path d="{poly([(X(n), Y(p)) for n, p in zip(ns, pb)])}" style="{ST}"/>'
for n, lab in ((23, '23 people: 0.507'), (36, '36 people: 0.832')):
    p = pb[n - 1]
    g += f'<line x1="{f(X(n))}" y1="{H - B}" x2="{f(X(n))}" y2="{f(Y(p))}" style="stroke:var(--muted);stroke-width:1;stroke-dasharray:4 4"/>'
    g += f'<line x1="{L}" y1="{f(Y(p))}" x2="{f(X(n))}" y2="{f(Y(p))}" style="stroke:var(--muted);stroke-width:1;stroke-dasharray:4 4"/>'
    g += circle(X(n), Y(p), 4, 'fill:var(--st)') + text(X(n) + 8, Y(p) + 16, lab, INK, 'start')
g += text((L + W - R) / 2, H - 4, 'number of people n', TXT)
g += f'<text x="14" y="{(T + H - B) / 2}" text-anchor="middle" style="{TXT}" transform="rotate(-90 14 {(T + H - B) / 2})">P(some shared birthday)</text>'
FIGS['w1-birthday'] = fig(W, H,
    'A rising curve of the probability that at least two of n people share a birthday, for n from 1 to 60. It crosses one half at n equals 23, where it is 0.507, and reaches 0.832 at n equals 36.',
    g, '1 − (365 · 364 ⋯ (365 − n + 1))/365ⁿ. It passes 50% at 23 people because 23 people already make C(23, 2) = 253 pairs, and each pair is a chance for a match.')

# ---------- Week 2, figure 1: conditioning = keep one column; independence = same share in every column ----------
W, H = 600, 320
x0, y0, side = 60, 30, 230
wI = side * 50 / 400          # injured column: 50 of 400
hS = side * 160 / 400         # sport band: 40%
g = text(x0 + side / 2, 20, '400 students', TXT)
g += f'<rect x="{x0}" y="{y0}" width="{side}" height="{side}" style="{LINE}"/>'
g += f'<rect x="{x0}" y="{y0 + side - hS}" width="{side}" height="{hS}" style="fill:var(--st);fill-opacity:.18"/>'
g += f'<rect x="{x0}" y="{y0}" width="{f(wI)}" height="{side}" style="fill:none;stroke:var(--st);stroke-width:2"/>'
g += f'<line x1="{x0}" y1="{f(y0 + side - hS)}" x2="{x0 + side}" y2="{f(y0 + side - hS)}" style="{LINE}"/>'
g += text(x0 + wI / 2, y0 + side + 18, 'I', INK) + text(x0 + wI + (side - wI) / 2, y0 + side + 18, 'Iᶜ (no injury)', TXT)
g += text(x0 + wI / 2, y0 + side - hS / 2 + 5, '20', INK) + text(x0 + wI / 2, y0 + (side - hS) / 2 + 5, '30', TXT)
g += text(x0 + wI + (side - wI) / 2, y0 + side - hS / 2 + 5, '140 play a sport (S)', INK) + text(x0 + wI + (side - wI) / 2, y0 + (side - hS) / 2 + 5, '210', TXT)
# right panel: zoom into I
rx, rw = 390, 120
g += text(rx + rw / 2, 20, 'given I: only the 50 injured', TXT)
g += f'<rect x="{rx}" y="{y0}" width="{rw}" height="{side}" style="fill:none;stroke:var(--st);stroke-width:2"/>'
g += f'<rect x="{rx}" y="{f(y0 + side - hS)}" width="{rw}" height="{f(hS)}" style="fill:var(--st);fill-opacity:.18"/>'
g += f'<line x1="{rx}" y1="{f(y0 + side - hS)}" x2="{rx + rw}" y2="{f(y0 + side - hS)}" style="{LINE}"/>'
g += text(rx + rw / 2, y0 + side - hS / 2 + 5, '20 of 50', INK) + text(rx + rw / 2, y0 + (side - hS) / 2 + 5, '30 of 50', TXT)
g += text(rx + rw + 10, y0 + side - hS / 2 + 5, '40%', BIG, 'start')
g += text(300, 312, 'P(S | I) = 20/50 = 0.4 = P(S) = 160/400', INK)
FIGS['w2-cond'] = fig(W, H,
    'Left: a square of 400 students split into a narrow injured column and a wide uninjured column, with the bottom 40 percent of the square shaded as playing a sport. Right: the injured column alone, stretched out; the sport share is still 40 percent, 20 of 50.',
    g, 'Lesson 2.2\'s survey. Conditioning on I throws away everything outside the injured column and renormalizes: P(S | I) = 20/50. The shaded band takes up 40% of every column, which is exactly what independence of S and I looks like.')

# ---------- Week 2, figure 2: the urn tree of lesson 2.3 ----------
W, H = 600, 270
def node(x, y, s, style=INK): return text(x, y + 5, s, style)
def edge(x1, y1, x2, y2, lab, ly=None, hi=False):
    # label sits beside the left half of the line, on the side away from it (ly is ignored, kept for call sites)
    st = 'stroke:var(--st);stroke-width:2' if hi else 'stroke:var(--muted);stroke-width:1'
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    ty = my - 8 if y2 < y1 else my + 18
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" style="{st}"/>' + text(mx - 2, ty, lab, INK if hi else TXT, 'end')
g = node(60, 135, 'start', TXT)
g += edge(88, 135, 210, 70, '5/7', 92, True) + edge(88, 135, 210, 200, '2/7', 182, True)
g += node(236, 70, 'O₁') + node(236, 200, 'B₁')
g += text(224, 46, '4 orange, 3 blue left', TXT, 'end') + text(224, 232, '6 orange, 1 blue left', TXT, 'end')
g += edge(258, 70, 380, 35, '4/7', 42, True) + edge(258, 70, 380, 105, '3/7', 100)
g += edge(258, 200, 380, 165, '6/7', 172, True) + edge(258, 200, 380, 235, '1/7', 230)
leaves = [(35, 'O₂', '5/7 · 4/7 = 20/49', True), (105, 'B₂', '15/49', False), (165, 'O₂', '2/7 · 6/7 = 12/49', True), (235, 'B₂', '2/49', False)]
for y, lab, val, hi in leaves:
    g += node(398, y, lab) + text(422, y + 5, val, INK if hi else TXT, 'start')
g += text(560, 270 - 8, 'P(O₂) = 20/49 + 12/49 = 32/49', INK, 'end')
FIGS['w2-urn'] = fig(W, H,
    'A probability tree. The first draw is orange with probability 5/7 or blue with 2/7. After orange, the second draw is orange with probability 4/7; after blue, 6/7. The two paths ending in orange have probabilities 20/49 and 12/49, adding to 32/49.',
    g, 'Lesson 2.3\'s urn (5 orange, 2 blue; the drawn ball is replaced by one of the other color). Multiply along each branch, then add the branches that end in orange: P(O₂) = 32/49. Bayes then asks what share of that 32/49 came through the top branch: 20/32 = 5/8.')

# ---------- Week 2, figure 3: natural frequencies for a rare condition ----------
W, H = 600, 250
g = text(70, 128, '10,000', BIG) + text(70, 146, 'people', TXT)
g += edge(110, 125, 220, 62, '1% have it', 80) + edge(110, 125, 220, 190, '99% don\'t', 172)
g += text(250, 66, '100', BIG) + text(250, 194, '9,900', BIG)
g += edge(282, 62, 392, 30, '90% test +', 36, True) + edge(282, 62, 392, 96, '10% test −', 92)
g += edge(290, 190, 392, 158, '5% test +', 166, True) + edge(290, 190, 392, 222, '95% test −', 218)
g += text(420, 34, '90', BIG) + text(446, 34, 'true positives', TXT, 'start')
g += text(420, 100, '10', INK) + text(446, 100, 'false negatives', TXT, 'start')
g += text(420, 162, '495', BIG) + text(446, 162, 'false positives', TXT, 'start')
g += text(420, 226, '9,405', INK) + text(450, 226, 'true negatives', TXT, 'start')
g += text(300, 248, 'P(has it | +) = 90 / (90 + 495) = 90/585 ≈ 0.15', INK)
FIGS['w2-freq'] = fig(W, H,
    'A tree of counts. Of 10,000 people, 100 have the condition and 9,900 do not. Of the 100, 90 test positive and 10 negative. Of the 9,900, 495 test positive and 9,405 negative. Only 90 of the 585 positives have the condition, about 15 percent.',
    g, 'Natural frequencies for prevalence 1%, sensitivity 90%, specificity 95%. The healthy group is 99 times larger, so its 5% false-positive rate produces 495 false alarms against only 90 true positives.')

# ---------- Week 3, figure 1: the max of two dice, PMF bars and CDF steps ----------
W, H = 600, 260
def panel(x0, wdt, ttl):
    return x0, wdt, text(x0 + wdt / 2, 16, ttl, TXT)
T, B = 30, 40
Yb = lambda v: H - B - v / (12 / 36) * (H - B - T)
X1 = lambda k: 40 + (k - 0.5) * 40
g = text(40 + 120, 16, 'P(M = a) = (2a − 1)/36', TXT)
g += f'<line x1="30" y1="{H - B}" x2="290" y2="{H - B}" style="{LINE}"/>'
g += bars(X1, Yb, range(1, 7), [(2 * a - 1) / 36 for a in range(1, 7)], H - B, 26, 'fill:var(--st);fill-opacity:.55')
g += ''.join(text(X1(a), H - B + 18, a, TXT) + text(X1(a), Yb((2 * a - 1) / 36) - 6, f'{2 * a - 1}/36', INK) for a in range(1, 7))
g += text(160, H - 6, 'a', TXT)
Yc = lambda v: H - B - v * (H - B - T)
X2 = lambda x: 340 + (x - 0) / 7 * 240
g += text(460, 16, 'F(a) = P(M ≤ a) = a²/36', TXT)
g += f'<line x1="330" y1="{H - B}" x2="590" y2="{H - B}" style="{LINE}"/>'
for a in range(0, 7):
    v = a * a / 36
    g += f'<line x1="{f(X2(a))}" y1="{f(Yc(v))}" x2="{f(X2(a + 1))}" y2="{f(Yc(v))}" style="{ST}"/>'
    if a >= 1:
        g += circle(X2(a), Yc(v), 3.5, 'fill:var(--st)') + circle(X2(a), Yc((a - 1) ** 2 / 36), 3.5, 'fill:none;stroke:var(--st);stroke-width:1.5')
g += ''.join(text(X2(a), H - B + 18, a, TXT) for a in range(1, 7))
g += text(X2(6) + 4, Yc(1) - 8, '1', TXT) + text(X2(3) - 6, Yc(9 / 36) - 8, '9/36', INK, 'end')
FIGS['w3-max'] = fig(W, H,
    'Left: bars of the probability that the larger of two dice equals a, rising from 1/36 at a equals 1 to 11/36 at a equals 6. Right: the cumulative probability as a staircase, a squared over 36, jumping at each whole number and reaching 1 at 6.',
    g, 'Lesson 3.1\'s M = max of two dice. The staircase is easier to find first (M ≤ a means both dice ≤ a, so a²/36), and each bar is the height of a step: (a² − (a − 1)²)/36 = (2a − 1)/36. Filled dots mark where each step\'s value is taken.')

# ---------- Week 3, figure 2: Binomial(5, 1/4) ----------
W, H, L, R, T, B = 600, 250, 50, 20, 26, 40
vals = [stats.binom.pmf(k, 5, 0.25) for k in range(6)]
X = lambda k: L + (k + 0.5) / 6 * (W - L - R)
Y = lambda v: H - B - v / 0.45 * (H - B - T)
g = f'<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="{LINE}"/>'
g += bars(X, Y, range(6), vals, H - B, 56, 'fill:var(--st);fill-opacity:.55')
labs = ['243/1024', '405/1024', '270/1024', '90/1024', '15/1024', '1/1024']
g += ''.join(text(X(k), H - B + 18, k, TXT) + text(X(k), Y(v) - 20, f'{v:.4f}', INK) + text(X(k), Y(v) - 6, labs[k], TXT) for k, v in enumerate(vals))
g += f'<line x1="{f(X(1.25))}" y1="{H - B}" x2="{f(X(1.25))}" y2="{f(Y(vals[1]) + 10)}" style="stroke:var(--body);stroke-width:1.5;stroke-dasharray:5 4"/>' + text(X(1.25) + 6, H - B - 8, 'mean np = 1.25', INK, 'start')
g += text((L + W - R) / 2, H - 4, 'number correct out of 5', TXT)
FIGS['w3-binom'] = fig(W, H,
    'Bar chart of the binomial distribution with n equals 5 and p equals one quarter: probabilities 0.2373, 0.3955, 0.2637, 0.0879, 0.0146 and 0.0010 for 0 through 5 correct, with a dashed line at the mean 1.25.',
    g, 'Lesson 3.3\'s guesser: 5 questions, 4 choices each. Each bar is C(5, k)(1/4)ᵏ(3/4)⁵⁻ᵏ; the numerators are C(5, k) · 3⁵⁻ᵏ over 4⁵ = 1024. P(at least one right) = 1 − 243/1024 ≈ 0.763.')

# ---------- Week 3, figure 3: Poisson(3), P(X <= 2) shaded ----------
W, H, L, R, T, B = 600, 240, 40, 20, 26, 40
ks = list(range(0, 11))
vals = [stats.poisson.pmf(k, 3) for k in ks]
X = lambda k: L + (k + 0.5) / 11 * (W - L - R)
Y = lambda v: H - B - v / 0.26 * (H - B - T)
g = f'<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="{LINE}"/>'
g += bars(X, Y, ks[:3], vals[:3], H - B, 34, 'fill:var(--st);fill-opacity:.75')
g += bars(X, Y, ks[3:], vals[3:], H - B, 34, 'fill:var(--st);fill-opacity:.25')
g += ''.join(text(X(k), H - B + 18, k, TXT) for k in ks)
g += ''.join(text(X(k), Y(v) - 6, f'{v:.3f}', INK if k < 3 else TXT) for k, v in zip(ks, vals) if k <= 7)
g += text(X(1), T - 8, 'P(X ≤ 2) = e⁻³(1 + 3 + 9/2) ≈ 0.423', INK)
g += text((L + W - R) / 2, H - 4, 'orders in one minute (rate 3 per minute)', TXT)
FIGS['w3-pois'] = fig(W, H,
    'Bar chart of the Poisson distribution with mean 3 for counts 0 through 10. The bars for 0, 1 and 2 are dark and sum to about 0.423. The tallest bars are at 2 and 3, each about 0.224.',
    g, 'Lesson 3.3\'s coffee shop: X ~ Poisson(3). The dark bars are P(X ≤ 2) = 8.5e⁻³ ≈ 0.423. The peak sits at 2 and 3 (equal heights, since P(3)/P(2) = λ/3 = 1), and the mean and the variance are both 3.')

# ---------- Week 4, figure 1: f(x) = 2x, area and CDF ----------
W, H = 600, 250
T, B = 30, 40
Xa = lambda x: 50 + x * 220
Ya = lambda y: H - B - y / 2.1 * (H - B - T)
xs = np.linspace(0, 1, 101)
half = np.linspace(0, 0.5, 51)
g = text(160, 16, 'density f(x) = 2x: probability is area', TXT)
g += f'<line x1="40" y1="{H - B}" x2="290" y2="{H - B}" style="{LINE}"/><line x1="50" y1="{T}" x2="50" y2="{H - B}" style="{LINE}"/>'
g += f'<path d="{area(Xa, lambda x: Ya(2 * x), half, H - B)}" style="fill:var(--st);fill-opacity:.40"/>'
g += f'<path d="{poly([(Xa(x), Ya(2 * x)) for x in xs])}" style="{ST}"/>'
g += f'<line x1="{f(Xa(1))}" y1="{f(Ya(2))}" x2="{f(Xa(1))}" y2="{H - B}" style="stroke:var(--st);stroke-width:1;stroke-dasharray:3 3"/>'
g += ''.join(text(Xa(v), H - B + 18, v, TXT) for v in (0, 0.5, 1)) + ''.join(text(42, Ya(v) + 4, v, TXT, 'end') for v in (1, 2))
g += text(Xa(0.36), Ya(0.3) + 2, '0.25', BIG)
g += text(Xa(1) - 4, Ya(2) - 6, 'height 2 > 1 is fine', TXT, 'end')
Xc = lambda x: 360 + x * 220
Yc = lambda y: H - B - y * (H - B - T)
g += text(470, 16, 'cumulative F(x) = x²', TXT)
g += f'<line x1="350" y1="{H - B}" x2="590" y2="{H - B}" style="{LINE}"/><line x1="360" y1="{T}" x2="360" y2="{H - B}" style="{LINE}"/>'
g += f'<path d="{poly([(Xc(x), Yc(x * x)) for x in xs])}" style="{ST}"/>'
g += f'<line x1="{f(Xc(0.5))}" y1="{H - B}" x2="{f(Xc(0.5))}" y2="{f(Yc(0.25))}" style="stroke:var(--muted);stroke-width:1;stroke-dasharray:4 4"/>'
g += f'<line x1="360" y1="{f(Yc(0.25))}" x2="{f(Xc(0.5))}" y2="{f(Yc(0.25))}" style="stroke:var(--muted);stroke-width:1;stroke-dasharray:4 4"/>'
g += circle(Xc(0.5), Yc(0.25), 4, 'fill:var(--st)') + text(Xc(0.5) + 10, Yc(0.25) + 20, 'F(0.5) = 0.25', INK, 'start')
g += ''.join(text(Xc(v), H - B + 18, v, TXT) for v in (0, 0.5, 1)) + ''.join(text(352, Yc(v) + 4, v, TXT, 'end') for v in (0.25, 1))
FIGS['w4-2x'] = fig(W, H,
    'Left: the line f of x equals 2x from 0 to 1, with the triangle under it from 0 to one half shaded and labeled 0.25. Right: the cumulative curve x squared rising from 0 to 1, with the point one half, 0.25 marked.',
    g, 'Lesson 4.1\'s f(x) = 2x on [0, 1]. P(X < 0.5) is the shaded triangle, ½ · 0.5 · 1 = 0.25, and it is also the height of the cumulative curve at 0.5. The density reaches 2, which is fine: only areas are probabilities.')

# ---------- Week 4, figure 2: which graphs can be a CDF ----------
W, H = 600, 210
T, B = 34, 40
pw = 170
def frame(x0, ttl, ok):
    s = text(x0 + pw / 2, 18, ttl, INK if ok else TXT)
    s += f'<line x1="{x0}" y1="{H - B}" x2="{x0 + pw}" y2="{H - B}" style="{LINE}"/><line x1="{x0}" y1="{T}" x2="{x0}" y2="{H - B}" style="{LINE}"/>'
    s += f'<line x1="{x0}" y1="{T}" x2="{x0 + pw}" y2="{T}" style="stroke:var(--rule);stroke-width:1;stroke-dasharray:2 4"/>' + text(x0 - 4, T + 4, '1', TXT, 'end')
    return s
Yp = lambda v: H - B - v * (H - B - T)
g = ''
x0 = 30
g += frame(x0, 'valid: discrete (jumps)', True)
steps = [(0, 0.2, 0), (0.2, 0.45, 0.3), (0.45, 0.75, 0.7), (0.75, 1.0, 1.0)]
for a, b, v in steps:
    g += f'<line x1="{f(x0 + a * pw)}" y1="{f(Yp(v))}" x2="{f(x0 + b * pw)}" y2="{f(Yp(v))}" style="{ST}"/>'
for (a, b, v), (_, _, vp) in zip(steps[1:], steps[:-1]):
    g += circle(x0 + a * pw, Yp(v), 3.5, 'fill:var(--st)') + circle(x0 + a * pw, Yp(vp), 3.5, 'fill:none;stroke:var(--st);stroke-width:1.5')
x0 = 225
g += frame(x0, 'valid: continuous', True)
xs = np.linspace(0, 1, 81)
g += f'<path d="{poly([(x0 + x * pw, Yp(1 / (1 + math.exp(-10 * (x - 0.5))))) for x in xs])}" style="{ST}"/>'
x0 = 420
g += frame(x0, 'not valid: it goes down', False)
g += f'<path d="{poly([(x0 + x * pw, Yp(0.15 + 0.8 * math.sin(math.pi * x) ** 2 * (1 - 0.3 * x))) for x in xs])}" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/>'
g += text(300, H - 8, 'never decreases · stays between 0 and 1 · 0 far left, 1 far right', TXT)
FIGS['w4-cdfs'] = fig(W, H,
    'Three small graphs. A rising staircase with filled dots on the upper end of each jump, labeled valid and discrete. A smooth S-shaped curve from 0 to 1, labeled valid and continuous. A curve that rises and then falls, labeled not a cumulative distribution function.',
    g, 'The checks behind Homework 4 #5. A staircase is a discrete variable (each jump is P(X = a), with the filled dot on top because F(a) = P(X ≤ a) includes a). A curve with no jumps is continuous; flat stretches are allowed. Anything that ever goes down is not a cumulative distribution function.')

# ---------- Week 4, figure 3: exponential densities ----------
W, H, L, R, T, B = 600, 250, 46, 20, 20, 42
X = lambda x: L + x / 5 * (W - L - R)
Y = lambda y: H - B - y / 2.1 * (H - B - T)
xs = np.linspace(0, 5, 201)
g = f'<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="{LINE}"/><line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" style="{LINE}"/>'
styles = {2: 'stroke:var(--st);stroke-width:2.5', 1: 'stroke:var(--st);stroke-width:2;stroke-dasharray:7 4', 0.5: 'stroke:var(--muted);stroke-width:2'}
for lam, st in styles.items():
    g += f'<path d="{poly([(X(x), Y(lam * math.exp(-lam * x))) for x in xs])}" style="{st}"/>'
g += text(X(0.12), Y(2) + 4, 'λ = 2 (mean 0.5)', INK, 'start') + text(X(0.55), Y(0.75), 'λ = 1 (mean 1)', INK, 'start') + text(X(2.4), Y(0.2), 'λ = 0.5 (mean 2)', TXT, 'start')
g += ''.join(text(X(v), H - B + 18, v, TXT) for v in range(6)) + ''.join(text(L - 8, Y(v) + 4, v, TXT, 'end') for v in (0.5, 1, 1.5, 2))
g += text((L + W - R) / 2, H - 4, 'waiting time x', TXT)
FIGS['w4-expo'] = fig(W, H,
    'Three exponential density curves on 0 to 5. With rate 2 the curve starts at height 2 and drops fastest; with rate 1 it starts at 1; with rate one half it starts at one half and decays slowly.',
    g, 'Exponential(λ) starts at height λ and decays like e^(−λx). A bigger rate means shorter waits: the mean is 1/λ. That is lesson 4.5\'s question "what happens when λ gets larger?"')

# ---------- Week 4, figure 4: 68-95-99.7 ----------
W, H, L, R, T, B = 600, 260, 16, 16, 30, 40
X = lambda z: L + (z + 4) / 8 * (W - L - R)
pk = stats.norm.pdf(0)
Y = lambda z: H - B - stats.norm.pdf(z) / pk * (H - B - T - 30)
zs = np.linspace(-4, 4, 401)
g = ''
for k, op in ((3, .10), (2, .18), (1, .30)):
    g += f'<path d="{area(X, Y, [z for z in zs if -k <= z <= k], H - B)}" style="fill:var(--st);fill-opacity:{op}"/>'
g += f'<path d="{poly([(X(z), Y(z)) for z in zs])}" style="{ST}"/>'
g += f'<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="{LINE}"/>'
g += ''.join(text(X(v), H - B + 18, (f'μ {"+" if v > 0 else "−"} {abs(v)}σ' if v else 'μ'), TXT) for v in (-3, -2, -1, 0, 1, 2, 3))
for k, lab, y in ((1, '68%', H - B - 60), (2, '95%', T + 4), (3, '99.7%', T - 12)):
    g += f'<line x1="{f(X(-k))}" y1="{y}" x2="{f(X(k))}" y2="{y}" style="stroke:var(--body);stroke-width:1"/>' + text(X(0), y - 4, lab, INK)
FIGS['w4-normal'] = fig(W, H,
    'A bell curve with nested shaded bands. About 68 percent of the area lies within one standard deviation of the mean, 95 percent within two, and 99.7 percent within three.',
    g, 'For any normal distribution: about 68% within 1σ of μ, 95% within 2σ (1.96σ exactly), 99.7% within 3σ. Each tail beyond 2σ holds about 2.3%, which is lesson 4.3\'s P(height > 76) = 0.0228 for N(70, 3²).')

with open('w1-4-figs.out', 'w') as out:
    for k, v in FIGS.items():
        assert '\n' not in v and '\t' not in v
        out.write(f'{k}\t{v}\n')
print(len(FIGS), 'figures:', ', '.join(FIGS))
