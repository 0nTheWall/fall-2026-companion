import numpy as np, math
from scipy import stats
SVG_STYLE = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
INK = 'fill:var(--body);font-size:13px'
def f(x): return f'{x:.1f}'

# ---------- Figure 1: one apple vs the average of 25 ----------
W, H, L, R, T, B = 600, 250, 16, 16, 18, 40
x0, x1 = 90, 210
X = lambda g: L + (g - x0) / (x1 - x0) * (W - L - R)
peak = stats.norm.pdf(0, 0, 4)
Y = lambda d: H - B - d / peak * (H - B - T)
xs = np.linspace(x0, x1, 481)
def path(sd, lo=None):
    pts = [(X(g), Y(stats.norm.pdf(g, 150, sd))) for g in xs if lo is None or g >= lo]
    return 'M' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts)
def area(sd, lo=None):
    gs = [g for g in xs if lo is None or g >= lo]
    pts = [(X(g), Y(stats.norm.pdf(g, 150, sd))) for g in gs]
    return f'M{f(X(gs[0]))},{f(Y(0))} L' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts) + f' L{f(X(gs[-1]))},{f(Y(0))} Z'
ticks = ''.join(f'<text x="{f(X(g))}" y="{H - B + 20}" text-anchor="middle" style="{TXT}">{g}</text>' for g in range(90, 211, 20))
fig1 = f'''<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="Two bell curves centered at 150 grams. Single apples spread from about 90 to 210 grams; averages of 25 apples are a tall narrow curve from about 138 to 162 grams. 31 percent of single apples exceed 160 grams, but only 0.6 percent of averages do." style="{SVG_STYLE}">
<line x1="{L}" y1="{f(Y(0))}" x2="{W - R}" y2="{f(Y(0))}" style="stroke:var(--rule);stroke-width:1"/>
{ticks}
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">grams</text>
<path d="{area(20, 160)}" style="fill:var(--muted);fill-opacity:.22"/>
<path d="{path(20)}" style="stroke:var(--muted);stroke-width:2"/>
<path d="{area(4)}" style="fill:var(--st);fill-opacity:.14"/>
<path d="{area(4, 160)}" style="fill:var(--st);fill-opacity:.55"/>
<path d="{path(4)}" style="stroke:var(--st);stroke-width:2"/>
<line x1="{f(X(160))}" y1="{T - 4}" x2="{f(X(160))}" y2="{f(Y(0))}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/>
<text x="{f(X(160) + 6)}" y="{T + 8}" style="{INK}">160 g</text>
<text x="{f(X(139))}" y="{f(Y(peak) + 40)}" text-anchor="end" style="{INK}">average of 25 apples</text>
<text x="{f(X(139))}" y="{f(Y(peak) + 57)}" text-anchor="end" style="{TXT}">spread σ/√25 = 4 g</text>
<text x="{f(X(178))}" y="{f(Y(stats.norm.pdf(178,150,20)) - 30)}" style="{INK}">one apple</text>
<text x="{f(X(178))}" y="{f(Y(stats.norm.pdf(178,150,20)) - 13)}" style="{TXT}">spread σ = 20 g</text>
<text x="{f(X(164))}" y="{T + 40}" style="{INK}">Over 160 g:</text>
<text x="{f(X(164))}" y="{T + 58}" style="{TXT}">31% of single apples</text>
<text x="{f(X(164))}" y="{T + 76}" style="{TXT}">0.6% of averages of 25</text>
</svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Same population, same 160 g cutoff. A single apple over 160 g is common (the shaded tail of the flat curve, 31%). An average of 25 apples over 160 g is rare (the sliver under the tall curve, 0.6%), because averages cluster 5 times more tightly.</figcaption></figure>'''

# ---------- Figure 2: sums of 1, 2, 3 dice ----------
from itertools import product
def panel(k):
    c = {}
    for t in product(range(1, 7), repeat=k): c[sum(t)] = c.get(sum(t), 0) + 1
    sums = sorted(c); tot = 6 ** k
    w, h, l, r, t, b = 210, 170, 8, 8, 30, 30
    n = len(sums); gap = 2; bw = (w - l - r - gap * (n - 1)) / n
    ymax = 0.175
    out = []
    for i, s in enumerate(sums):
        p = c[s] / tot; x = l + i * (bw + gap); y = h - b - p / ymax * (h - b - t); y0 = h - b
        rr = min(3, bw / 2, y0 - y)
        d = f'M{f(x)},{f(y0)} L{f(x)},{f(y + rr)} Q{f(x)},{f(y)} {f(x + rr)},{f(y)} L{f(x + bw - rr)},{f(y)} Q{f(x + bw)},{f(y)} {f(x + bw)},{f(y + rr)} L{f(x + bw)},{f(y0)} Z'
        out.append(f'<path d="{d}" style="fill:var(--st)"><title>sum {s}: {c[s]} of {tot} ways ({p:.3f})</title></path>')
    lab = [sums[0], sums[len(sums) // 2] if n % 2 else None, sums[-1]]
    labs = ''
    for s in (sums[0], sums[-1]) + ((sums[n // 2],) if n % 2 else ()):
        i = sums.index(s); x = l + i * (bw + gap) + bw / 2
        labs += f'<text x="{f(x)}" y="{h - b + 18}" text-anchor="middle" style="{TXT}">{s}</text>'
    title = {1: 'one die', 2: 'sum of 2 dice', 3: 'sum of 3 dice'}[k]
    return (f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{title}: probabilities of each total" style="{SVG_STYLE};flex:0 1 172px">'
            f'<text x="{l}" y="16" style="{INK}">{title}</text>'
            f'<line x1="{l}" y1="{h - b}" x2="{w - r}" y2="{h - b}" style="stroke:var(--rule);stroke-width:1"/>' + ''.join(out) + labs + '</svg>')
fig2 = ('<figure class="fig" style="margin:22px 0"><div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:space-between">'
        + panel(1) + panel(2) + panel(3) +
        '</div><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Probability of each total, same vertical scale in all three. One die is flat. Two dice make a triangle: 7 can happen 6 ways, 2 only 1 way. Three dice already curve into a bell. Hover a bar for its exact count.</figcaption></figure>')

# ---------- Figure 3: the wedge (simulated counties) ----------
rng = np.random.default_rng(7)
nC = 180
pops = np.exp(rng.uniform(np.log(2000), np.log(2_000_000), nC))
rate = 0.0005
counts = rng.poisson(pops * rate)
rates = counts / pops * 1e5
W, H, L, R, T, B = 600, 290, 44, 16, 30, 42
lx0, lx1 = math.log10(2000), math.log10(2_000_000)
X = lambda p: L + (math.log10(p) - lx0) / (lx1 - lx0) * (W - L - R)
ymax = 200
Y = lambda v: H - B - min(v, ymax) / ymax * (H - B - T)
order = np.argsort(rates)
extreme = set(order[:8]) | set(order[-8:])
pts = []
for i in range(nC):
    p, v = pops[i], rates[i]
    hi = i in extreme
    pts.append(f'<circle cx="{f(X(p))}" cy="{f(Y(v))}" r="{4 if hi else 3.2}" style="fill:var(--st);fill-opacity:{1 if hi else .45};stroke:var(--surface);stroke-width:{1.5 if hi else 0}"><title>population {int(p):,} · {v:.0f} per 100,000</title></circle>')
gp = np.exp(np.linspace(np.log(2000), np.log(2_000_000), 120))
up = 'M' + ' L'.join(f'{f(X(p))},{f(Y(50 + 2 * math.sqrt(rate / p) * 1e5))}' for p in gp)
dn = 'M' + ' L'.join(f'{f(X(p))},{f(Y(max(0, 50 - 2 * math.sqrt(rate / p) * 1e5)))}' for p in gp)
xt = ''.join(f'<text x="{f(X(p))}" y="{H - B + 20}" text-anchor="middle" style="{TXT}">{lab}</text>' for p, lab in [(2000, '2k'), (20000, '20k'), (200000, '200k'), (2000000, '2M')])
yt = ''.join(f'<text x="{L - 8}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{v}</text>' for v in (0, 50, 100, 150, 200))
fig3 = f'''<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="Scatter plot of 180 simulated counties, rate against population. Small counties scatter from 0 to 200 per 100,000; large counties sit close to 50. The points form a wedge that narrows to the right." style="{SVG_STYLE}">
<line x1="{L}" y1="{f(Y(0))}" x2="{W - R}" y2="{f(Y(0))}" style="stroke:var(--rule);stroke-width:1"/>
{xt}{yt}
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">county population (log scale)</text>
<text x="4" y="14" style="{TXT}">rate per 100,000</text>
<path d="{up}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 4"/>
<path d="{dn}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 4"/>
<line x1="{L}" y1="{f(Y(50))}" x2="{W - R}" y2="{f(Y(50))}" style="stroke:var(--body);stroke-width:1"/>
{''.join(pts)}
<text x="{W - R}" y="{f(Y(76))}" text-anchor="end" style="{INK}">solid line: the true rate, 50</text>
<text x="{f(X(9000))}" y="{f(Y(50 + 2 * math.sqrt(rate / 9000) * 1e5) - 8)}" style="{TXT}">±2 standard errors</text>
</svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Simulated: 180 counties that all have exactly the same true rate (50 per 100,000). The darker dots are the 8 highest and 8 lowest observed rates, and all 16 are counties under 10,000 people. Rates above 200 are drawn at 200.</figcaption></figure>'''
for name, s in (('fig1', fig1), ('fig2', fig2), ('fig3', fig3)):
    s = s.replace('\n', '')
    assert '\n\n' not in s
    open(name + '.html', 'w').write(s)
small = sorted(range(nC), key=lambda i: rates[i])
print('extremes pops:', sorted(int(pops[i]) for i in extreme))
print('clamped', int((rates > 200).sum()), 'max', rates.max())
