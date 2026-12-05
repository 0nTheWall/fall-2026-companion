"""Figures for the Math 270 Exam 2 review page (src/ex2.md).
Run: python3 ex2-figs.py  -> writes figA.html, figB.html (one line each), pasted into ex2.md.
Colors use the site's CSS variables so both themes work."""
import numpy as np
from scipy import stats

SVG_STYLE = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
INK = 'fill:var(--body);font-size:13px'
def f(x): return f'{x:.1f}'

# ---------- Figure A: uniform on the rectangle [0,4] x [0,2] ----------
W, H = 600, 268
L, BOT, U = 44, 226, 100           # left edge, bottom edge, pixels per unit
X = lambda x: L + U * x
Y = lambda y: BOT - U * y
def poly(pts): return 'M' + ' L'.join(f'{f(X(a))},{f(Y(b))}' for a, b in pts) + ' Z'
ticks = ''.join(f'<text x="{f(X(v))}" y="{BOT + 20}" text-anchor="middle" style="{TXT}">{v}</text>' for v in range(5))
ticks += ''.join(f'<text x="{L - 10}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{v}</text>' for v in range(3))
figA = f'''<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="A 4 by 2 rectangle. Event A, X plus Y less than 2, is the triangle in the lower left corner with area 2. Event B, Y less than 1, is the bottom half with area 4. They overlap in a trapezoid of area 1.5." style="{SVG_STYLE}">
<path d="{poly([(0,0),(4,0),(4,1),(0,1)])}" style="fill:var(--muted);fill-opacity:.16"/>
<path d="{poly([(0,0),(2,0),(0,2)])}" style="fill:var(--st);fill-opacity:.22"/>
<path d="{poly([(0,0),(2,0),(1,1),(0,1)])}" style="fill:var(--st);fill-opacity:.38"/>
<path d="{poly([(0,0),(4,0),(4,2),(0,2)])}" style="stroke:var(--body);stroke-width:1.5"/>
<line x1="{f(X(0))}" y1="{f(Y(2))}" x2="{f(X(2))}" y2="{f(Y(0))}" style="stroke:var(--st);stroke-width:2"/>
<line x1="{f(X(0))}" y1="{f(Y(1))}" x2="{f(X(4))}" y2="{f(Y(1))}" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 4"/>
{ticks}
<text x="{f(X(4))}" y="{H - 4}" text-anchor="end" style="{TXT}">x</text>
<text x="{L - 22}" y="{f(Y(2) + 4)}" text-anchor="end" style="{TXT}">y</text>
<text x="{f(X(0.18))}" y="{f(Y(0.42))}" style="{INK}">A ∩ B</text>
<text x="{f(X(0.18))}" y="{f(Y(0.42) + 17)}" style="{TXT}">area 3/2</text>
<text x="{f(X(0.1))}" y="{f(Y(1.38))}" style="{INK}">A only</text>
<text x="{f(X(2.6))}" y="{f(Y(0.42))}" style="{INK}">B only</text>
<text x="{f(X(1.25))}" y="{f(Y(1.25))}" style="{TXT}">x + y = 2</text>
<text x="{f(X(4) + 8)}" y="{f(Y(1) + 4)}" style="{TXT}">y = 1</text>
<text x="{f(X(2.3))}" y="{f(Y(1.62))}" style="{INK}">Rectangle: area 8, density 1/8</text>
<text x="{f(X(2.3))}" y="{f(Y(1.62) + 18)}" style="{TXT}">A (triangle): area 2</text>
<text x="{f(X(2.3))}" y="{f(Y(1.62) + 36)}" style="{TXT}">B (bottom half): area 4</text>
</svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Uniform on a region means every probability is an area divided by the total area. The darkest piece, where A and B overlap, is a trapezoid: parallel sides 2 and 1, height 1, so area (2 + 1)/2 = 3/2.</figcaption></figure>'''

# ---------- Figure B: one wait time vs averages of 4 and of 100 ----------
mu, sd = 20.0, 12.0
k, th = (mu / sd) ** 2, sd ** 2 / mu          # gamma shape and scale with mean 20, SD 12
W, PH, GAP, T0, LBL = 600, 84, 18, 10, 154    # width, panel height, gap, top, left label column
x0, x1 = 0, 60
R = 16
XB = lambda v: LBL + (v - x0) / (x1 - x0) * (W - LBL - R)
xs = np.linspace(0.01, 60, 721)
panels = [('A: one wait time', 'right-skewed', 1, 12.0),
          ('B: average of n = 4', 'still a bit skewed', 4, 6.0),
          ('C: average of n = 100', 'close to normal', 100, 1.2)]
out = []
for i, (title, shape, n, s) in enumerate(panels):
    top = T0 + i * (PH + GAP); base = top + PH
    dens = stats.gamma.pdf(xs, n * k, scale=th / n)
    peak = dens.max()
    Yp = lambda d: base - d / peak * (PH - 8)
    keep = dens > peak * 2e-3                      # drop the flat tails (they sit on the axis line)
    lo, hi = np.argmax(keep), len(keep) - np.argmax(keep[::-1]) - 1
    step = 2 if n < 100 else 1                    # the narrow curve needs every point
    idx = list(range(lo, hi + 1, step)) + ([hi] if (hi - lo) % step else [])
    pts = [(XB(xs[j]), Yp(dens[j])) for j in idx]
    line = 'M' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts)
    area = f'M{f(pts[0][0])},{f(base)} L' + ' L'.join(f'{f(a)},{f(b)}' for a, b in pts) + f' L{f(pts[-1][0])},{f(base)} Z'
    out.append(f'<line x1="{LBL}" y1="{base}" x2="{W - R}" y2="{base}" style="stroke:var(--rule);stroke-width:1"/>')
    out.append(f'<path d="{area}" style="fill:var(--st);fill-opacity:.16"/>')
    out.append(f'<path d="{line}" style="stroke:var(--st);stroke-width:2"/>')
    # ±1 SD bracket under the curve
    yb = base - 6
    out.append(f'<line x1="{f(XB(mu - s))}" y1="{yb}" x2="{f(XB(mu + s))}" y2="{yb}" style="stroke:var(--body);stroke-width:1.5"/>')
    for e in (mu - s, mu + s):
        out.append(f'<line x1="{f(XB(e))}" y1="{yb - 4}" x2="{f(XB(e))}" y2="{yb + 4}" style="stroke:var(--body);stroke-width:1.5"/>')
    out.append(f'<text x="4" y="{top + 30}" style="{INK}">{title}</text>')
    out.append(f'<text x="4" y="{top + 48}" style="{TXT}">mean 20, SD {s:g}</text>')
    out.append(f'<text x="4" y="{top + 66}" style="{TXT}">{shape}</text>')
yend = T0 + 3 * PH + 2 * GAP
out.append(f'<line x1="{f(XB(mu))}" y1="{T0 - 4}" x2="{f(XB(mu))}" y2="{yend}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/>')
out.append(''.join(f'<text x="{f(XB(v))}" y="{yend + 20}" text-anchor="middle" style="{TXT}">{v}</text>' for v in range(0, 61, 10)))
H = yend + 42
out.append(f'<text x="{W - R}" y="{H - 4}" text-anchor="end" style="{TXT}">minutes</text>')
figB = (f'<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="Three curves on the same 0 to 60 minute axis, all centered at 20. One wait time is right-skewed and spreads from 0 past 50. The average of 4 is narrower and slightly skewed. The average of 100 is a narrow symmetric bell between about 16 and 24." style="{SVG_STYLE}">'
        + ''.join(out) + '</svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The sketch the instructor\'s practice problem asks for, drawn exactly (a gamma population with mean 20 and SD 12, whose averages are also gamma). Same horizontal scale, each panel scaled to its own height. The black bar under each curve spans ±1 SD. The center never moves; the spread shrinks by √n; only C is close to normal.</figcaption></figure>')

for name, s in (('figA', figA), ('figB', figB)):
    s = s.replace('\n', '')
    assert '\n' not in s
    open(name + '.html', 'w').write(s)
# checks used in the text
print('gamma shape', k, 'scale', th)
print('n=4 skewness', 2 / np.sqrt(4 * k), ' n=100 skewness', 2 / np.sqrt(100 * k), ' population skewness', 2 / np.sqrt(k))
