import numpy as np, math, itertools
from scipy import stats
SVG_STYLE = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
INK = 'fill:var(--body);font-size:13px'
CAP = 'font-size:13px;color:var(--muted);margin-top:6px'
def f(x): return f'{x:.1f}'
def poly(pts): return 'M' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts)

# ---------- Figure 1: running the Central Limit Theorem backwards ----------
W, H, L, R = 600, 336, 16, 16
cx, unit = 300, 60            # x of mu, pixels per standard error
X = lambda z: cx + z * unit
base, top = 162, 36
peak = stats.norm.pdf(0)
Yc = lambda d: base - d / peak * (base - top)
zs = np.linspace(-4.2, 4.2, 337)
curve = poly([(X(z), Yc(stats.norm.pdf(z))) for z in zs])
mid = [z for z in zs if -1.96 <= z <= 1.96]
area = f'M{f(X(mid[0]))},{base} L' + ' L'.join(f'{f(X(z))},{f(Yc(stats.norm.pdf(z)))}' for z in mid) + f' L{f(X(mid[-1]))},{base} Z'
samples = [(-1.2, 'sample 1'), (0.5, 'sample 2'), (1.6, 'sample 3'), (-0.4, 'sample 4'), (2.3, 'sample 5 (misses)')]
rows = ''
for i, (z, lab) in enumerate(samples):
    y = 198 + i * 25
    hit = abs(z) <= 1.96
    col = 'var(--st)' if hit else 'var(--bad)'
    rows += (f'<line x1="{f(X(z - 1.96))}" y1="{y}" x2="{f(X(z + 1.96))}" y2="{y}" style="stroke:{col};stroke-width:2.5;stroke-linecap:round"/>'
             f'<circle cx="{f(X(z))}" cy="{y}" r="4.5" style="fill:{col};stroke:var(--surface);stroke-width:1.5"/>'
             f'<text x="{L}" y="{y + 4}" style="{TXT if hit else "fill:var(--bad);font-size:13px"}">{lab}</text>')
ticks = ''.join(f'<line x1="{f(X(z))}" y1="{base}" x2="{f(X(z))}" y2="{base + 5}" style="stroke:var(--rule);stroke-width:1"/>' for z in (-1.96, 1.96))
fig1 = f'''<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="Top: the bell curve of the sample mean, centered on mu, with the middle 95 percent shaded between mu minus 1.96 standard errors and mu plus 1.96 standard errors. Bottom: five samples, each drawn as its sample mean with an arm of 1.96 standard errors on each side. The four sample means inside the shaded middle have arms that reach mu; the fifth, out in the tail, has an arm that falls short of mu." style="{SVG_STYLE}">
<path d="{area}" style="fill:var(--st);fill-opacity:.16"/>
<path d="{curve}" style="stroke:var(--st);stroke-width:2"/>
<line x1="{L}" y1="{base}" x2="{W - R}" y2="{base}" style="stroke:var(--rule);stroke-width:1"/>
{ticks}
<text x="{f(X(-1.96))}" y="{base + 18}" text-anchor="middle" style="{TXT}">μ − 1.96 σ/√n</text>
<text x="{f(X(1.96))}" y="{base + 18}" text-anchor="middle" style="{TXT}">μ + 1.96 σ/√n</text>
<text x="{f(X(0) + 8)}" y="{top - 18}" style="{INK}">μ (fixed, unknown)</text>
<text x="{f(X(-3.9))}" y="{top + 40}" style="{INK}">where x̄ can land</text>
<text x="{f(X(-3.9))}" y="{top + 57}" style="{TXT}">middle 95% shaded</text>
<line x1="{X(0)}" y1="{top - 30}" x2="{X(0)}" y2="{H - 8}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/>
{rows}
</svg><figcaption style="{CAP}">Each sample gives one x̄ (a dot) and the interval x̄ ± 1.96 σ/√n (its arms). The arm reaches μ exactly when x̄ landed in the shaded middle 95%, so 95% of samples produce an interval that catches μ. Sample 5 landed in the tail; its interval misses, and nothing about it tells you so.</figcaption></figure>'''

# ---------- Figure 2: t distributions vs the normal ----------
W, H, L, R, T, B = 600, 270, 16, 16, 20, 40
x0, x1 = -5.2, 5.2
X = lambda x: L + (x - x0) / (x1 - x0) * (W - L - R)
pk = stats.norm.pdf(0)
Y = lambda d: H - B - d / pk * (H - B - T)
xs = np.linspace(x0, x1, 417)
curves = [(stats.norm, 'var(--body)', '', 'normal (z)', 1.960),
          (stats.t(5), 'var(--st)', '', 't, 5 df (n = 6)', stats.t.ppf(.975, 5)),
          (stats.t(2), 'var(--muted)', ';stroke-dasharray:6 4', 't, 2 df (n = 3)', stats.t.ppf(.975, 2))]
paths, marks = '', ''
for k, (d, col, dash, lab, c) in enumerate(curves):
    paths += f'<path d="{poly([(X(x), Y(d.pdf(x))) for x in xs])}" style="stroke:{col};stroke-width:2{dash}"/>'
    for s in (-1, 1):
        marks += f'<line x1="{f(X(s * c))}" y1="{H - B}" x2="{f(X(s * c))}" y2="{H - B - 14 - 8 * k}" style="stroke:{col};stroke-width:2{dash}"/>'
leg = ''
for k, (d, col, dash, lab, c) in enumerate(curves):
    y = T + 10 + k * 19
    leg += f'<line x1="{W - R - 214}" y1="{y - 4}" x2="{W - R - 186}" y2="{y - 4}" style="stroke:{col};stroke-width:2{dash}"/><text x="{W - R - 178}" y="{y}" style="{INK}">{lab}: ±{c:.2f}</text>'
ticks = ''.join(f'<text x="{f(X(v))}" y="{H - B + 20}" text-anchor="middle" style="{TXT}">{v}</text>' for v in range(-4, 5, 2))
fig2 = f'''<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="Three bell-shaped curves centered at 0: the standard normal, a t distribution with 5 degrees of freedom, and a t distribution with 2 degrees of freedom. The t curves are lower in the middle and fatter in the tails. Marks show the 95 percent cutoffs: 1.96 for the normal, 2.57 for t with 5 degrees of freedom, and 4.30 for t with 2 degrees of freedom." style="{SVG_STYLE}">
<line x1="{L}" y1="{H - B}" x2="{W - R}" y2="{H - B}" style="stroke:var(--rule);stroke-width:1"/>
{ticks}{paths}{marks}{leg}
<text x="{W - R - 214}" y="{T + 10 + 3 * 19}" style="{TXT}">tick marks: the 95% cutoffs</text>
<text x="{W - R}" y="{H - 2}" text-anchor="end" style="{TXT}">standard errors from the center</text>
</svg><figcaption style="{CAP}">The fewer the data, the fatter the tails, so the cutoff that leaves 2.5% in each tail moves out: 1.96 for the normal, 2.57 with 5 degrees of freedom, 4.30 with 2. Same idea, wider interval.</figcaption></figure>'''

# ---------- Figure 3: the exact bootstrap distribution for lesson 7.4's toy sample ----------
samp = [4, 5, 6, 8, 12]
n = len(samp)
SMALL = 'fill:var(--muted);font-size:12px'
counts = {}
for t in itertools.product(samp, repeat=n):
    counts[sum(t)] = counts.get(sum(t), 0) + 1
tot = n ** n
sums = sorted(counts)
cum, lo, hi = 0, None, None
for s in sums:
    cum += counts[s]
    if lo is None and cum / tot >= .025: lo = s / n
    if hi is None and cum / tot >= .975: hi = s / n
W, H, L, R = 600, 366, 16, 16
# top: original sample and three resamples
chip = lambda x, y, v, strong: (f'<rect x="{f(x)}" y="{f(y)}" width="34" height="26" rx="6" style="fill:{"var(--st)" if strong else "var(--st-soft)"};stroke:var(--st);stroke-width:1"/>'
                                f'<text x="{f(x + 17)}" y="{f(y + 18)}" text-anchor="middle" style="fill:{"var(--surface)" if strong else "var(--body)"};font-size:13px;font-weight:600">{v}</text>')
top = f'<text x="{L}" y="18" style="{INK}">sample, x̄ = 7</text>'
top += ''.join(chip(L + i * 40, 26, v, True) for i, v in enumerate(samp))
res = [[5, 12, 4, 4, 8], [6, 4, 5, 6, 4], [12, 8, 12, 6, 5]]
for j, r in enumerate(res):
    x0r = 232 + j * 122
    top += f'<text x="{x0r}" y="18" style="{SMALL}">resample {j + 1}: <tspan style="fill:var(--body)">x̄* = {sum(r) / n:g}</tspan></text>'
    for i, v in enumerate(r):
        top += chip(x0r + (i % 3) * 37, 26 + (i // 3) * 30, v, False)
top += f'<path d="M{L + 204},39 L{222},39" style="stroke:var(--muted);stroke-width:1.5"/><path d="M{216},34 L{222},39 L{216},44" style="stroke:var(--muted);stroke-width:1.5"/>'
# bottom: bar chart of exact bootstrap means
cl, cr, ct, cb = 16, 584, 132, 326
mx0, mx1 = 3.8, 12.2
XM = lambda m: cl + (m - mx0) / (mx1 - mx0) * (cr - cl)
pmax = max(counts.values()) / tot
YM = lambda p: cb - p / pmax * (cb - ct - 18)
bw = (XM(4.2) - XM(4.0)) * 0.78
bars = ''
for s in sums:
    m, p = s / n, counts[s] / tot
    inside = lo <= m <= hi
    bars += f'<rect x="{f(XM(m) - bw / 2)}" y="{f(YM(p))}" width="{f(bw)}" height="{f(cb - YM(p))}" style="fill:var(--st);fill-opacity:{1 if inside else .35}"><title>x̄* = {m:.1f}: {counts[s]} of {tot} resamples ({p:.3f})</title></rect>'
xt = ''.join(f'<text x="{f(XM(v))}" y="{cb + 18}" text-anchor="middle" style="{TXT}">{v}</text>' for v in range(4, 13, 2))
vl = ''
for v, lab, anchor, dx in ((lo, f'2.5th percentile {lo:g}', 'start', -4), (hi, f'97.5th percentile {hi:g}', 'end', 4)):
    vl += f'<line x1="{f(XM(v))}" y1="{ct - 4}" x2="{f(XM(v))}" y2="{cb}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/><text x="{f(XM(v) + dx)}" y="{ct - 10}" text-anchor="{anchor}" style="{INK}">{lab}</text>'
vl += f'<line x1="{f(XM(7))}" y1="{ct + 22}" x2="{f(XM(7))}" y2="{cb}" style="stroke:var(--body);stroke-width:1.5"/><text x="{f(XM(7) + 5)}" y="{ct + 34}" style="{TXT}">x̄ = 7</text>'
fig3 = f'''<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="Top: the original sample 4, 5, 6, 8, 12 with mean 7, and three resamples drawn from it with replacement, with means 6.6, 5 and 8.6. Bottom: a bar chart of the means of all 3125 possible resamples, ranging from 4 to 12 and peaking near 6.6 to 7. Dashed lines at 4.8 and 9.6 mark the 2.5th and 97.5th percentiles, the 95 percent bootstrap interval." style="{SVG_STYLE}">
{top}
<line x1="{cl}" y1="{cb}" x2="{cr}" y2="{cb}" style="stroke:var(--rule);stroke-width:1"/>
{bars}{xt}{vl}
<text x="{cr}" y="{H - 2}" text-anchor="end" style="{TXT}">bootstrap mean x̄*</text>
</svg><figcaption style="{CAP}">Lesson 7.4's toy sample has only 5<sup>5</sup> = 3,125 equally likely resamples, so this is the <em>exact</em> bootstrap distribution, not a simulation. Its middle 95% (the solid bars) runs from 4.8 to 9.6, the same interval the lesson's 10,000 random resamples printed. More resamples only get you closer to this picture; they can't make it narrower. Hover a bar for its count.</figcaption></figure>'''

for name, s in (('fig1', fig1), ('fig2', fig2), ('fig3', fig3)):
    s = s.replace('\n', '')
    assert '\n\n' not in s
    open(name + '.html', 'w').write(s)
print('bootstrap percentiles', lo, hi, 'total', tot)
