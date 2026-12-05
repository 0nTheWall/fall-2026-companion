"""Figures for the Week 5 teaching page (Math 270). Run: python3 w5-figs.py → fig1..fig4.html
Each figure is one line of inline SVG that uses the site's color variables, so it follows light/dark mode."""
import numpy as np, math
SVG_STYLE = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
INK = 'fill:var(--body);font-size:13px'
CAP = 'font-size:13px;color:var(--muted);margin-top:6px'
def f(x): return f'{x:.1f}'

# ---------- Figure 1: the 36 rolls behind the joint table (lesson 5.1) ----------
W, H = 330, 300
gx, gy, c = 50, 40, 44                      # grid origin and cell size
cells = []
for a in range(1, 7):                       # rows: first die
    for b in range(1, 7):                   # columns: second die
        s, d = a + b, abs(a - b)
        x, y = gx + (b - 1) * c, gy + (a - 1) * c
        hit = s == 7 and d >= 3
        on7 = s == 7
        fill = 'fill:var(--st);fill-opacity:.85' if hit else ('fill:var(--st);fill-opacity:.2' if on7 else 'fill:var(--surface)')
        ink = 'fill:var(--surface)' if hit else 'fill:var(--body)'
        cells.append(f'<rect x="{x}" y="{y}" width="{c}" height="{c}" style="{fill};stroke:var(--rule);stroke-width:1"><title>first die {a}, second die {b}: sum {s}, difference {d}</title></rect>'
                     f'<text x="{x + c / 2}" y="{y + c / 2 + 5}" text-anchor="middle" style="{ink};font-size:13px">{s},{d}</text>')
heads = ''.join(f'<text x="{gx + (b - 0.5) * c}" y="{gy - 8}" text-anchor="middle" style="{TXT}">{b}</text>' for b in range(1, 7))
heads += ''.join(f'<text x="{gx - 10}" y="{gy + (a - 0.5) * c + 4}" text-anchor="end" style="{TXT}">{a}</text>' for a in range(1, 7))
fig1 = (f'<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="A 6 by 6 grid of two-dice rolls, each labeled with its sum and absolute difference. The six rolls on the sum-7 diagonal are lightly shaded; the four with difference at least 3, namely (1,6), (2,5), (5,2) and (6,1), are dark." style="{SVG_STYLE};max-width:380px;margin:0 auto">'
        f'<text x="{gx + 3 * c}" y="14" text-anchor="middle" style="{TXT}">second die</text>'
        f'<text x="14" y="{gy + 3 * c}" text-anchor="middle" transform="rotate(-90 14 {gy + 3 * c})" style="{TXT}">first die</text>'
        + heads + ''.join(cells) +
        f'</svg><figcaption style="{CAP}">The 36 equally likely rolls, each labeled (sum, difference). The shaded diagonal is every roll with sum 7; the four dark squares also have difference at least 3, so P(X = 7, Y ≥ 3) = 4/36 = 1/9. One cell of the joint table collects every square with the same label: the cell for (7, 5) holds (1,6) and (6,1), so it is 2/36. Hover a square for its roll.</figcaption></figure>')

# ---------- Figure 2: uniform on a triangle, two events (lesson 5.2) ----------
def tri_panel(event, title, prob):
    w, h, l, b, t, r = 280, 250, 34, 30, 30, 12
    S = (w - l - r)                                  # pixels per unit
    S = min(S, h - t - b)
    X = lambda u: l + u * S
    Y = lambda v: h - b - v * S
    tri = f'M{f(X(0))},{f(Y(0))} L{f(X(1))},{f(Y(0))} L{f(X(0))},{f(Y(1))} Z'
    if event == 'square':
        ev = f'M{f(X(0))},{f(Y(0))} L{f(X(.5))},{f(Y(0))} L{f(X(.5))},{f(Y(.5))} L{f(X(0))},{f(Y(.5))} Z'
    else:
        ev = f'M{f(X(0))},{f(Y(0))} L{f(X(.5))},{f(Y(0))} L{f(X(0))},{f(Y(.5))} Z'
    ticks = ''.join(f'<text x="{f(X(u))}" y="{h - b + 18}" text-anchor="middle" style="{TXT}">{lab}</text>' for u, lab in ((0, '0'), (.5, '0.5'), (1, '1')))
    ticks += ''.join(f'<text x="{l - 8}" y="{f(Y(v) + 4)}" text-anchor="end" style="{TXT}">{lab}</text>' for v, lab in ((.5, '0.5'), (1, '1')))
    return (f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{title}: the event covers {prob} of the triangle\'s probability" style="{SVG_STYLE};flex:0 1 270px">'
            f'<text x="{l}" y="16" style="{INK}">{title}</text>'
            f'<line x1="{l}" y1="{f(Y(0))}" x2="{f(X(1.08))}" y2="{f(Y(0))}" style="stroke:var(--rule);stroke-width:1"/>'
            f'<line x1="{l}" y1="{f(Y(0))}" x2="{l}" y2="{f(Y(1.08))}" style="stroke:var(--rule);stroke-width:1"/>'
            f'<path d="{tri}" style="fill:var(--st);fill-opacity:.14;stroke:var(--st);stroke-width:1.5"/>'
            f'<path d="{ev}" style="fill:var(--st);fill-opacity:.6"/>'
            f'<text x="{f(X(.5))}" y="{f(Y(.9))}" style="{INK}">{prob}</text>'
            f'<text x="{f(X(.5))}" y="{f(Y(.9) + 18)}" style="{TXT}">f = 2 on the whole</text>'
            f'<text x="{f(X(.5))}" y="{f(Y(.9) + 34)}" style="{TXT}">light triangle</text>'
            + ticks + '</svg>')
fig2 = ('<figure class="fig" style="margin:22px 0"><div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:space-around">'
        + tri_panel('square', 'X ≤ 0.5 and Y ≤ 0.5', 'area 1/4 × 2 = 1/2')
        + tri_panel('small', 'X + Y ≤ 0.5', 'area 1/8 × 2 = 1/4')
        + f'</div><figcaption style="{CAP}">The density is a flat lid of height 2 over the triangle (area 1/2, so the total volume is 1). The probability of an event is the volume over its shaded region, which for a flat lid is just shaded area times 2. No integral needed.</figcaption></figure>')

# ---------- Figure 3: why covariance has a sign ----------
rng = np.random.default_rng(5)
n = 70
z1, z2 = rng.standard_normal(n), rng.standard_normal(n)
rho = 0.65
xs = 50 + 10 * z1
ys = 30 + 6 * (rho * z1 + math.sqrt(1 - rho ** 2) * z2)
mx, my = xs.mean(), ys.mean()
W, H, L, R, T, B = 520, 300, 34, 14, 20, 36
x0, x1 = mx - 32, mx + 32
y0, y1 = my - 19, my + 19
X = lambda v: L + (v - x0) / (x1 - x0) * (W - L - R)
Y = lambda v: H - B - (v - y0) / (y1 - y0) * (H - B - T)
quad = {True: 0, False: 0}
pts = []
for a, b in zip(xs, ys):
    pos = (a - mx) * (b - my) > 0
    quad[pos] += 1
    pts.append(f'<circle cx="{f(X(a))}" cy="{f(Y(b))}" r="4" style="fill:{"var(--st)" if pos else "var(--muted)"};fill-opacity:{.85 if pos else .6}"><title>product of deviations {(a - mx) * (b - my):+.0f}</title></circle>')
rect = lambda xa, ya, xb, yb: f'<rect x="{f(min(X(xa), X(xb)))}" y="{f(min(Y(ya), Y(yb)))}" width="{f(abs(X(xb) - X(xa)))}" height="{f(abs(Y(yb) - Y(ya)))}" style="fill:var(--st);fill-opacity:.07"/>'
fig3 = (f'<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 {W} {H}" role="img" aria-label="A scatter of {n} points that rise from lower left to upper right, split into four quadrants by dashed lines at the two means. {quad[True]} points sit in the upper-right and lower-left quadrants, where the product of deviations is positive; {quad[False]} sit in the other two." style="{SVG_STYLE}">'
        + rect(mx, my, x1, y1) + rect(x0, y0, mx, my)
        + f'<line x1="{f(X(mx))}" y1="{T}" x2="{f(X(mx))}" y2="{H - B}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/>'
        + f'<line x1="{L}" y1="{f(Y(my))}" x2="{W - R}" y2="{f(Y(my))}" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/>'
        + ''.join(pts)
        + f'<text x="{W - R - 6}" y="{T + 16}" text-anchor="end" style="{INK}">both above their means:</text>'
        + f'<text x="{W - R - 6}" y="{T + 33}" text-anchor="end" style="{TXT}">(x − μ<tspan dy="4" style="font-size:10px">X</tspan><tspan dy="-4">)(y − μ</tspan><tspan dy="4" style="font-size:10px">Y</tspan><tspan dy="-4">) &gt; 0</tspan></text>'
        + f'<text x="{L + 6}" y="{H - B - 26}" style="{INK}">both below: product &gt; 0 too</text>'
        + f'<text x="{L + 6}" y="{T + 16}" style="{TXT}">one up, one down: product &lt; 0</text>'
        + f'<text x="{W - R - 6}" y="{H - B - 10}" text-anchor="end" style="{TXT}">product &lt; 0</text>'
        + f'<text x="{f(X(mx) + 5)}" y="{H - B + 18}" style="{TXT}">μ<tspan dy="4" style="font-size:10px">X</tspan></text>'
        + f'<text x="{L - 6}" y="{f(Y(my) + 4)}" text-anchor="end" style="{TXT}">μ<tspan dy="4" style="font-size:10px">Y</tspan></text>'
        + f'</svg><figcaption style="{CAP}">Covariance is the average of the products (x − μ<sub>X</sub>)(y − μ<sub>Y</sub>). Dashed lines mark the means. Here {quad[True]} of the {n} points (dark) sit in the two shaded quadrants where the product is positive, and they outweigh the {quad[False]} light points, so the covariance is positive. Hover a point for its product.</figcaption></figure>')

# ---------- Figure 4: what correlation does and doesn't measure ----------
def rpanel(kind, seed):
    g = np.random.default_rng(seed)
    m = 40
    u = g.uniform(-1, 1, m)
    e = g.standard_normal(m)
    if kind == 'steep':   x, y = u, 2.0 * u + 0.18 * e
    elif kind == 'flat':  x, y = u, 0.25 * u + 0.0225 * e
    elif kind == 'mid':   x, y = u, 0.6 * u + 0.6 * e
    elif kind == 'none':  x, y = u, 0.6 * e
    elif kind == 'neg':   x, y = u, -u + 0.35 * e
    else:
        x = np.linspace(-1, 1, m); y = 1.6 * x ** 2 - 0.55 + 0.12 * e
    r = np.corrcoef(x, y)[0, 1]
    w, h, l, rr, t, b = 200, 170, 10, 10, 30, 10
    ylo, yhi = -2.3, 2.3
    Xp = lambda v: l + (v + 1.1) / 2.2 * (w - l - rr)
    Yp = lambda v: h - b - (min(max(v, ylo), yhi) - ylo) / (yhi - ylo) * (h - b - t)
    dots = ''.join(f'<circle cx="{f(Xp(a))}" cy="{f(Yp(c))}" r="3" style="fill:var(--st);fill-opacity:.75"/>' for a, c in zip(x, y))
    lab = {'steep': 'steep line', 'flat': 'shallow line', 'mid': 'loose cloud', 'none': 'no pattern', 'neg': 'falling', 'curve': 'a curve'}[kind]
    return r, (f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{lab}, r = {r:.2f}" style="{SVG_STYLE};border:1px solid var(--rule);border-radius:6px">'
               f'<text x="{l}" y="18" style="{INK}">r = {r:.2f}</text><text x="{w - rr}" y="18" text-anchor="end" style="{TXT}">{lab}</text>'
               + dots + '</svg>')
panels = [rpanel(k, s) for k, s in (('steep', 11), ('flat', 11), ('mid', 3), ('neg', 8), ('none', 2), ('curve', 3))]
rs = [p[0] for p in panels]
fig4 = ('<figure class="fig" style="margin:22px 0"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(max(140px,30%),1fr));gap:12px">'
        + ''.join(p[1] for p in panels)
        + f'</div><figcaption style="{CAP}">Six simulated data sets of 40 points, each labeled with its sample correlation r. The first two have nearly the same r but very different slopes: r measures how tightly the points hug a straight line, not how steep the line is. The last one is a perfect-looking curve with r near 0, because correlation only sees straight-line patterns.</figcaption></figure>')

for name, s in (('fig1', fig1), ('fig2', fig2), ('fig3', fig3), ('fig4', fig4)):
    s = s.replace('\n', '')
    open(name + '.html', 'w').write(s)
print('quadrants', quad, 'cov', np.mean((xs - mx) * (ys - my)))
print('r values', [round(r, 3) for r in rs])
