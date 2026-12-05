"""Figures for the Math 270 Week 8, 9 and 10 teaching pages (rewritten 12/3).
Writes w8-10-figs.out: one `key<TAB>figure` per line. Paste a line's figure back into
08-w8.md / 09-w9.md / 10-w10.md (each figure sits on its own line there) to change one.
Same drawing conventions as w7-figs.py: theme colors through CSS variables, no acronyms in <text>.
"""
import numpy as np, math
from scipy import stats

SVG_STYLE = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
INK = 'fill:var(--body);font-size:13px'
CAP = 'font-size:13px;color:var(--muted);margin-top:6px'
def f(x): return f'{x:.1f}'
def poly(pts): return 'M' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts)
def fig(w, h, aria, inner, cap):
    inner = ' '.join(line.strip() for line in inner.strip().splitlines())
    return (f'<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {w} {h}" role="img" aria-label="{aria}" style="{SVG_STYLE}">'
            f'{inner}</svg><figcaption style="{CAP}">{cap}</figcaption></figure>')
def area(X, Y, xs, base):
    return f'M{f(X(xs[0]))},{f(base)} L' + ' L'.join(f'{f(X(x))},{f(Y(x))}' for x in xs) + f' L{f(X(xs[-1]))},{f(base)} Z'

FIGS = {}

# ---------- Week 8, figure 1: the two-sided p-value of lesson 8.1 ----------
W, H, L, R, T, B = 600, 260, 16, 16, 34, 40
x0, x1 = -4, 4
X = lambda z: L + (z - x0) / (x1 - x0) * (W - L - R)
pk = stats.norm.pdf(0)
Yn = lambda z: H - B - stats.norm.pdf(z) / pk * (H - B - T)
zs = np.linspace(x0, x1, 401)
zobs = -2.14
lt = [z for z in zs if z <= zobs] + [zobs]
rt = [-zobs] + [z for z in zs if z >= -zobs]
crit = ''.join(f'<line x1="{f(X(c))}" y1="{H - B}" x2="{f(X(c))}" y2="{T + 46}" style="stroke:var(--muted);stroke-width:1;stroke-dasharray:4 4"/>' for c in (-1.96, 1.96))
ticks = ''.join(f'<text x="{f(X(v))}" y="{H - B + 18}" text-anchor="middle" style="{TXT}">{v}</text>' for v in range(-3, 4))
FIGS['w8-pvalue'] = fig(W, H,
    'A standard normal curve. Both tails beyond z equals minus 2.14 and plus 2.14 are shaded; each tail holds 0.0162, so the two-sided p-value is 0.0324. Dashed lines at plus and minus 1.96 mark where a result becomes significant at the 5 percent level.',
    f'''
<path d="{area(X, Yn, lt, H - B)}" style="fill:var(--st);fill-opacity:.35"/>
<path d="{area(X, Yn, rt, H - B)}" style="fill:var(--st);fill-opacity:.35"/>
<path d="{poly([(X(z), Yn(z)) for z in zs])}" style="stroke:var(--st);stroke-width:2"/>
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{crit}{ticks}
<line x1="{f(X(zobs))}" y1="{H - B}" x2="{f(X(zobs))}" y2="{T + 70}" style="stroke:var(--body);stroke-width:2"/>
<text x="{f(X(zobs) - 8)}" y="{T + 84}" text-anchor="end" style="{INK}">observed</text><text x="{f(X(zobs) - 8)}" y="{T + 101}" text-anchor="end" style="{INK}">z = −2.14</text>
<text x="{f(X(-3.35))}" y="{H - B - 22}" text-anchor="middle" style="{INK}">0.0162</text>
<text x="{f(X(3.35))}" y="{H - B - 22}" text-anchor="middle" style="{INK}">0.0162</text>
<text x="{f(X(1.96))}" y="{T + 40}" text-anchor="middle" style="{TXT}">1.96</text>
<text x="{f(X(-1.96))}" y="{T + 40}" text-anchor="middle" style="{TXT}">−1.96</text>
<text x="{f(X(0))}" y="{T - 14}" text-anchor="middle" style="{INK}">if H₀ is true (p = 0.70), z is about standard normal</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">z = (p̂ − 0.70) / standard error</text>
''',
    'Lesson 8.1\'s poll: 93 of 150 is p̂ = 0.62, which is 2.14 standard errors below the claimed 0.70. The p-value is the shaded area, both tails because the alternative is p ≠ 0.70: 2 × 0.0162 = 0.0324. It is below 0.05, so the result lands outside the dashed ±1.96 lines and H₀ is rejected.')

# ---------- Week 8, figure 2: one-sided vs two-sided on the final's battery problem ----------
W, H, L, R, T, B = 600, 290, 16, 16, 62, 40
x0, x1 = -4, 4
X = lambda z: L + (z - x0) / (x1 - x0) * (W - L - R)
td = stats.t(24)
pk = td.pdf(0)
Yt = lambda z: H - B - td.pdf(z) / pk * (H - B - T)
zs = np.linspace(x0, x1, 401)
tobs = -2.0
lt = [z for z in zs if z <= tobs] + [tobs]
rt = [-tobs] + [z for z in zs if z >= -tobs]
ticks = ''.join(f'<text x="{f(X(v))}" y="{H - B + 18}" text-anchor="middle" style="{TXT}">{v}</text>' for v in range(-3, 4))
FIGS['w8-sides'] = fig(W, H,
    'A t curve with 24 degrees of freedom. The left tail below t equals minus 2 is shaded solid and labeled 0.028, the one-sided p-value. The matching right tail above plus 2 is shaded lighter; adding it gives the two-sided p-value 0.057.',
    f'''
<path d="{area(X, Yt, lt, H - B)}" style="fill:var(--st);fill-opacity:.45"/>
<path d="{area(X, Yt, rt, H - B)}" style="fill:var(--st);fill-opacity:.15"/>
<path d="{poly([(X(z), Yt(z)) for z in zs])}" style="stroke:var(--st);stroke-width:2"/>
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{ticks}
<line x1="{f(X(tobs))}" y1="{H - B}" x2="{f(X(tobs))}" y2="{T + 70}" style="stroke:var(--body);stroke-width:2"/>
<text x="{f(X(tobs) - 8)}" y="{T + 84}" text-anchor="end" style="{INK}">t = −2.00</text>
<text x="{f(X(-3.2))}" y="{H - B - 24}" text-anchor="middle" style="{INK}">0.028</text>
<text x="{f(X(3.2))}" y="{H - B - 24}" text-anchor="middle" style="{TXT}">+ 0.028</text>
<text x="{L + 4}" y="16" style="{INK}">H_A: μ &lt; 40 → p = 0.028 (reject at 0.05)</text>
<text x="{L + 4}" y="34" style="{TXT}">H_A: μ ≠ 40 → p = 0.057 (fail to reject)</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">t with 24 degrees of freedom</text>
''',
    'The Final Exam page\'s battery problem (n = 25, x̄ = 37.8, s = 5.5, claim 40 hours). The same t = −2.00 gives a p-value of 0.028 if the alternative is "less than 40" and 0.057 if it is "different from 40", so the conclusion at α = 0.05 flips. That is why the alternative has to come from the question\'s wording, decided before you look at the data.')

# ---------- Week 9, figure 1: flat prior and the posterior after H, H ----------
W, H, L, R, T, B = 600, 260, 40, 16, 20, 40
X = lambda t: L + t * (W - L - R)
ymax = 3.2
Y = lambda d: H - B - d / ymax * (H - B - T)
ts = np.linspace(0, 1, 201)
post = lambda t: 3 * t * t
sh = [t for t in ts if t >= 0.5]
yt = ''.join(f'<text x="{L - 8}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{v}</text>' for v in (0, 1, 2, 3))
xt = ''.join(f'<text x="{f(X(v))}" y="{H - B + 18}" text-anchor="middle" style="{TXT}">{v:g}</text>' for v in (0, 0.25, 0.5, 0.75, 1))
FIGS['w9-flat'] = fig(W, H,
    'Two densities on theta from 0 to 1. The flat prior is a horizontal line at height 1. The posterior after two heads is the curve 3 theta squared, rising from 0 to 3. The area under the posterior to the right of 0.5 is shaded and equals 7 eighths.',
    f'''
<path d="{area(X, lambda t: Y(post(t)), sh, H - B)}" style="fill:var(--st);fill-opacity:.25"/>
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
<line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{yt}{xt}
<line x1="{X(0)}" y1="{f(Y(1))}" x2="{X(1)}" y2="{f(Y(1))}" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/>
<path d="{poly([(X(t), Y(post(t))) for t in ts])}" style="stroke:var(--st);stroke-width:2.5"/>
<text x="{f(X(0.04))}" y="{f(Y(1) - 8)}" style="{TXT}">prior f(θ) = 1</text>
<text x="{f(X(0.6))}" y="{f(Y(2.7))}" style="{INK}">posterior 3θ² after H, H</text>
<text x="{f(X(0.75))}" y="{f(Y(0.45))}" text-anchor="middle" style="{INK}">area 7/8</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">θ = probability of heads</text>
''',
    'Lesson 9.3\'s first problem. Before the flips every θ is equally plausible, so P(θ > 0.5) = 1/2. Two heads multiply the prior by θ², which pushes weight to the right; after dividing by the area (1/3) the posterior is 3θ², and the shaded area is P(θ > 0.5 | H, H) = 1 − (1/2)³ = 7/8.')

# ---------- Week 9, figure 2: Beta(2,2) prior to Beta(10,4) posterior ----------
W, H, L, R, T, B = 600, 260, 40, 16, 20, 40
X = lambda t: L + t * (W - L - R)
ymax = 3.4
Y = lambda d: H - B - d / ymax * (H - B - T)
ts = np.linspace(0, 1, 301)
pr, po = stats.beta(2, 2), stats.beta(10, 4)
marks = ''
for v, lab, col, dy in ((0.5, 'prior mean 0.5', 'var(--muted)', 0), (10 / 14, 'posterior mean 0.714', 'var(--st)', 0), (0.8, 'data 8/10', 'var(--body)', 16)):
    marks += f'<line x1="{f(X(v))}" y1="{H - B}" x2="{f(X(v))}" y2="{H - B + 6}" style="stroke:{col};stroke-width:2"/>'
yt = ''.join(f'<text x="{L - 8}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{v}</text>' for v in (0, 1, 2, 3))
xt = ''.join(f'<text x="{f(X(v))}" y="{H - B + 20}" text-anchor="middle" style="{TXT}">{v:g}</text>' for v in (0, 0.25, 0.5, 1))
FIGS['w9-beta'] = fig(W, H,
    'Two beta densities. The Beta 2, 2 prior is a low hump centered at 0.5. The Beta 10, 4 posterior is taller and narrower, peaking near 0.75, with its mean 0.714 marked between the prior mean 0.5 and the sample proportion 0.8.',
    f'''
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
<line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{yt}{xt}
<path d="{poly([(X(t), Y(pr.pdf(t))) for t in ts])}" style="stroke:var(--muted);stroke-width:2;stroke-dasharray:6 4"/>
<path d="{poly([(X(t), Y(po.pdf(t))) for t in ts])}" style="stroke:var(--st);stroke-width:2.5"/>
<line x1="{f(X(10 / 14))}" y1="{H - B}" x2="{f(X(10 / 14))}" y2="{f(Y(po.pdf(10 / 14)))}" style="stroke:var(--st);stroke-width:1;stroke-dasharray:3 3"/>
<line x1="{f(X(0.8))}" y1="{H - B}" x2="{f(X(0.8))}" y2="{T + 2}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:3 3"/>
{marks}
<text x="{f(X(0.08))}" y="{f(Y(1.62))}" style="{TXT}">prior Beta(2, 2)</text>
<text x="{f(X(0.36))}" y="{f(Y(2.45))}" style="{INK}">posterior Beta(10, 4)</text>
<text x="{L + 10}" y="{T + 12}" style="{INK}">dotted line: the data, 8 of 10 = 0.8</text>
<text x="{f(X(10 / 14) - 6)}" y="{H - B - 6}" text-anchor="end" style="{INK}">mean 10/14 ≈ 0.714</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">θ</text>
''',
    'The Final Exam page\'s first Bayesian problem. The prior acts like 2 heads and 2 tails already seen; adding the 8 heads and 2 tails gives Beta(10, 4). Its mean 10/14 sits between the prior\'s 0.5 and the data\'s 0.8, closer to the data because 10 real flips outweigh 4 imaginary ones.')

# ---------- Week 9, figure 3: weak vs strong prior, same data ----------
W, H, L, R, T, B = 600, 260, 40, 16, 20, 40
X = lambda t: L + t * (W - L - R)
ymax = 10.5
Y = lambda d: H - B - d / ymax * (H - B - T)
ts = np.linspace(0, 1, 401)
cs = [(stats.beta(1, 1), 'var(--muted)', ';stroke-dasharray:2 4', 2), (stats.beta(20, 20), 'var(--muted)', ';stroke-dasharray:6 4', 2),
      (stats.beta(61, 41), 'var(--st)', '', 2.5), (stats.beta(80, 60), 'var(--body)', '', 2.5)]
paths = ''.join(f'<path d="{poly([(X(t), Y(d.pdf(t))) for t in ts])}" style="stroke:{c};stroke-width:{w}{dash}"/>' for d, c, dash, w in cs)
yt = ''.join(f'<text x="{L - 8}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{v}</text>' for v in (0, 5, 10))
xt = ''.join(f'<text x="{f(X(v))}" y="{H - B + 18}" text-anchor="middle" style="{TXT}">{v:g}</text>' for v in (0, 0.25, 0.5, 0.75, 1))
leg = ''
for k, (lab, c, dash) in enumerate((('A prior: Beta(1, 1)', 'var(--muted)', ';stroke-dasharray:2 4'), ('B prior: Beta(20, 20)', 'var(--muted)', ';stroke-dasharray:6 4'),
                                     ('A posterior: Beta(61, 41)', 'var(--st)', ''), ('B posterior: Beta(80, 60)', 'var(--body)', ''))):
    y = T + 12 + k * 18
    leg += f'<line x1="{L + 8}" y1="{y - 4}" x2="{L + 30}" y2="{y - 4}" style="stroke:{c};stroke-width:2{dash}"/><text x="{L + 36}" y="{y}" style="fill:var(--body);font-size:12px">{lab}</text>'
FIGS['w9-priors'] = fig(W, H,
    'Four densities. Statistician A has a flat prior and statistician B a hump centered at 0.5. After 60 heads in 100 flips, A\'s posterior is centered near 0.6 and B\'s posterior is centered a little lower, near 0.57, and is slightly narrower.',
    f'''
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
<line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{yt}{xt}{paths}{leg}
<text x="{f(X(0.6) + 18)}" y="{f(Y(8.6))}" style="fill:var(--st);font-size:12px">mean 0.598</text>
<text x="{f(X(0.571) - 16)}" y="{f(Y(9.8))}" text-anchor="end" style="fill:var(--body);font-size:12px">mean 0.571</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">θ</text>
''',
    'Same data (60 heads in 100), two priors. B\'s Beta(20, 20) is worth 40 imaginary flips at 50/50, so it pulls B\'s posterior from 0.6 toward 0.5; A\'s flat prior is worth almost nothing. With 1,000 real flips instead of 100 the two posteriors would nearly coincide.')

# ---------- Week 10, figure 1: the weather chain's transition diagram ----------
W, H = 600, 210
cS, cR, cy, r = (190, 300), (410, 300), 118, 34
def node(cx, lab, sub):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" style="fill:var(--surface);stroke:var(--st);stroke-width:2"/>'
            f'<text x="{cx}" y="{cy + 5}" text-anchor="middle" style="fill:var(--body);font-size:16px;font-weight:700">{lab}</text>'
            f'<text x="{cx}" y="{cy + r + 22}" text-anchor="middle" style="{TXT}">{sub}</text>')
arrow = 'marker-end:url(#w10-ah)'
loopS = f'M{cS[0] - 22},{cy - 26} C{cS[0] - 90},{cy - 110} {cS[0] + 30},{cy - 120} {cS[0] + 4},{cy - r - 2}'
loopR = f'M{cR[0] + 22},{cy - 26} C{cR[0] + 90},{cy - 110} {cR[0] - 30},{cy - 120} {cR[0] - 4},{cy - r - 2}'
toR = f'M{cS[0] + r},{cy - 12} Q300,{cy - 52} {cR[0] - r - 4},{cy - 14}'
toS = f'M{cR[0] - r},{cy + 12} Q300,{cy + 52} {cS[0] + r + 4},{cy + 14}'
FIGS['w10-diagram'] = fig(W, H,
    'Two circles, Sunny and Rainy. Sunny has a loop back to itself labeled 0.8 and an arrow to Rainy labeled 0.2. Rainy has a loop back to itself labeled 0.4 and an arrow to Sunny labeled 0.6.',
    f'''
<defs><marker id="w10-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" style="fill:var(--body)"/></marker></defs>
<path d="{loopS}" style="stroke:var(--body);stroke-width:1.6;{arrow}"/>
<path d="{loopR}" style="stroke:var(--body);stroke-width:1.6;{arrow}"/>
<path d="{toR}" style="stroke:var(--body);stroke-width:1.6;{arrow}"/>
<path d="{toS}" style="stroke:var(--body);stroke-width:1.6;{arrow}"/>
{node(cS[0], 'S', 'Sunny')}{node(cR[0], 'R', 'Rainy')}
<text x="{cS[0] - 62}" y="{cy - 78}" style="{INK}">0.8</text>
<text x="{cR[0] + 46}" y="{cy - 78}" style="{INK}">0.4</text>
<text x="300" y="{cy - 46}" text-anchor="middle" style="{INK}">0.2</text>
<text x="300" y="{cy + 58}" text-anchor="middle" style="{INK}">0.6</text>
<text x="{W - 16}" y="{H - 4}" text-anchor="end" style="{TXT}">the arrows out of each state sum to 1</text>
''',
    'Lesson 10.1\'s weather chain. Each arrow is a conditional probability "tomorrow given today", so the arrows leaving a state add to 1 (0.8 + 0.2 and 0.6 + 0.4). The arrows into a state don\'t have to.')

# ---------- Week 10, figure 2: two starts, one long run ----------
W, H, L, R, T, B = 600, 250, 46, 16, 16, 40
N = 8
X = lambda n: L + 14 + n / N * (W - L - R - 14)
Y = lambda p: H - B - p * (H - B - T)
A = np.array([[.8, .2], [.6, .4]])
def run(v):
    out = [v[0]]
    for _ in range(N):
        v = v @ A; out.append(v[0])
    return out
s1, s2 = run(np.array([1., 0.])), run(np.array([0., 1.]))
dots = ''
for seq, col in ((s1, 'var(--st)'), (s2, 'var(--body)')):
    dots += f'<path d="{poly([(X(n), Y(p)) for n, p in enumerate(seq)])}" style="stroke:{col};stroke-width:2"/>'
    dots += ''.join(f'<circle cx="{f(X(n))}" cy="{f(Y(p))}" r="3.5" style="fill:{col};stroke:var(--surface);stroke-width:1"/>' for n, p in enumerate(seq))
lab1 = ''.join(f'<text x="{f(X(n))}" y="{f(Y(p) - 9)}" text-anchor="middle" style="{TXT}">{p:g}</text>' for n, p in list(enumerate(s1))[1:4])
lab2 = ''.join(f'<text x="{f(X(n))}" y="{f(Y(p) + 19)}" text-anchor="middle" style="{TXT}">{round(p, 3):g}</text>' for n, p in list(enumerate(s2))[1:4])
yt = ''.join(f'<text x="{L - 8}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{v:g}</text>' for v in (0, 0.25, 0.5, 0.75, 1))
xt = ''.join(f'<text x="{f(X(n))}" y="{H - B + 18}" text-anchor="middle" style="{TXT}">{n}</text>' for n in range(N + 1))
FIGS['w10-converge'] = fig(W, H,
    'Probability that day n is sunny, for n from 0 to 8. Starting sunny, the values go 1, 0.8, 0.76, 0.752 and level off at 0.75. Starting rainy, they go 0, 0.6, 0.72, 0.744 and also level off at 0.75. A dashed line marks 0.75.',
    f'''
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
<line x1="{L}" y1="{T}" x2="{L}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
<line x1="{L}" y1="{f(Y(.75))}" x2="{W - R}" y2="{f(Y(.75))}" style="stroke:var(--muted);stroke-width:1;stroke-dasharray:5 4"/>
{yt}{xt}{dots}{lab1}{lab2}
<text x="{W - R}" y="{f(Y(.75) - 8)}" text-anchor="end" style="{INK}">stationary: 0.75</text>
<text x="{f(X(4.6))}" y="{f(Y(.97))}" style="fill:var(--st);font-size:13px">start sunny, v₀ = (1, 0)</text>
<text x="{f(X(4.6))}" y="{f(Y(.42))}" style="{INK}">start rainy, v₀ = (0, 1)</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">day n</text>
''',
    'P(day n is sunny) for the weather chain, from two different starts. The gap to 0.75 shrinks by a factor of 5 every day (0.25, 0.05, 0.01, …), so after a week the start no longer matters. The rows of Aⁿ converge to the same vector (0.75, 0.25), which is what a limiting distribution means.')

# ---------- Week 10, figure 3: a Metropolis move uphill and downhill ----------
W, H, L, R, T, B = 600, 270, 40, 16, 58, 40
x0, x1 = -1.8, 1.8
X = lambda x: L + (x - x0) / (x1 - x0) * (W - L - R)
Y = lambda d: H - B - d / 1.08 * (H - B - T)
xs = np.linspace(x0, x1, 361)
g = lambda x: math.exp(-x ** 4)
xt = ''.join(f'<text x="{f(X(v))}" y="{H - B + 18}" text-anchor="middle" style="{TXT}">{v:g}</text>' for v in (-1.5, -1, -0.5, 0, 0.5, 1, 1.5))
pts = ''
for v, lab, anchor, dx in ((1.0, 'x: e^(−1) ≈ 0.368', 'start', 6), (0.5, 'y: e^(−0.0625) ≈ 0.939', 'end', -6)):
    pts += (f'<line x1="{f(X(v))}" y1="{H - B}" x2="{f(X(v))}" y2="{f(Y(g(v)))}" style="stroke:var(--st);stroke-width:1.5;stroke-dasharray:4 3"/>'
            f'<circle cx="{f(X(v))}" cy="{f(Y(g(v)))}" r="5" style="fill:var(--st);stroke:var(--surface);stroke-width:1.5"/>'
            f'<text x="{f(X(v) + dx)}" y="{f(Y(0.5 if v == 1 else 0.3))}" text-anchor="{anchor}" style="{INK}">{lab}</text>')
FIGS['w10-metropolis'] = fig(W, H,
    'The unnormalized density e to the minus x to the fourth, a flat-topped hump centered at 0. Two points are marked: x equals 1, height about 0.368, and y equals 0.5, height about 0.939. A move from 1 to 0.5 goes uphill and is always accepted; a move from 0.5 to 1 goes downhill and is accepted with probability about 0.392.',
    f'''
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{xt}
<path d="{poly([(X(x), Y(g(x))) for x in xs])}" style="stroke:var(--body);stroke-width:2"/>
{pts}
<text x="{L + 4}" y="16" style="{INK}">x = 1 → y = 0.5 (uphill): ratio e^(0.9375) &gt; 1, always accept</text>
<text x="{L + 4}" y="34" style="{TXT}">0.5 → 1 (downhill): ratio e^(−0.9375) ≈ 0.392, accept 39% of the time</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">unnormalized density e^(−x⁴); the constant C never appears</text>
''',
    'Lesson 10.3\'s Metropolis problem. Only the ratio of the two heights matters, so the unknown constant C cancels. Uphill moves are always taken; downhill moves are taken with probability equal to the ratio, which is what lets the chain spend time in the tails in proportion to the density instead of climbing to the peak and staying there.')

with open('w8-10-figs.out', 'w') as fh:
    for k, v in FIGS.items():
        assert '\n' not in v and '\t' not in v
        fh.write(f'{k}\t{v}\n')
print('wrote', len(FIGS), 'figures:', ', '.join(FIGS))
