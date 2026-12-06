# Figures for the CS 450 final review page (ds-fin.md).
# Run: python3 ds-fin-figs.py  -> writes ds-fin-figs.out, one figure per line (key<TAB>figure); paste a line into ds-fin.md.
# Keep acronyms (ACK, DNS, NFS, HTTP, ID...) out of SVG <text>: the page's acronym pass would wrap them in <abbr>,
# which SVG does not render. Same helpers and conventions as ch8-figs.txt.
import math, re
SVG = 'width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit'
TXT = 'fill:var(--muted);font-size:13px'
SMALL = 'fill:var(--muted);font-size:11.5px'
INK = 'fill:var(--body);font-size:13px'
INKB = 'fill:var(--ink);font-size:13px;font-weight:700'
ACC = 'fill:var(--ds-ink);font-size:12px;font-weight:700'
MONO = 'fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)'
MONOA = 'fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700'
BAD = 'fill:var(--bad);font-size:12px;font-weight:700'
def f(x): return f'{x:.1f}'

def sub(t):
    t = re.sub(r'_\{([^}]*)\}', lambda m: f'<tspan dy="4" style="font-size:10px">{m.group(1)}</tspan><tspan dy="-4">​</tspan>', t)
    return t

def text(x, y, t, st=INK, anchor='start'):
    a = '' if anchor == 'start' else f' text-anchor="{anchor}"'
    return f'<text x="{f(x)}" y="{f(y)}"{a} style="{st}">{sub(t)}</text>'

def marker(mid, color):
    return (f'<marker id="{mid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M0,1 L10,5 L0,9 Z" style="fill:{color}"/></marker>')

def msg(x1, y1, x2, y2, mid, color='var(--ds)', w=1.6, dash=None, gap=5):
    # a message arrow from one event dot to another, trimmed so the head touches the dot
    dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy) or 1
    sx, sy = x1 + dx / L * 4, y1 + dy / L * 4
    ex, ey = x2 - dx / L * gap, y2 - dy / L * gap
    d = f' stroke-dasharray:{dash};' if dash else ''
    return f'<line x1="{f(sx)}" y1="{f(sy)}" x2="{f(ex)}" y2="{f(ey)}" marker-end="url(#{mid})" style="stroke:{color};stroke-width:{w};{d}"/>'

def lost(x1, y1, x2, y2, color='var(--muted)'):
    dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy) or 1
    px, py = -dy / L * 6, dx / L * 6
    return (f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" style="stroke:{color};stroke-width:1.5;stroke-dasharray:8 3 2 3"/>'
            f'<line x1="{f(x2 - px)}" y1="{f(y2 - py)}" x2="{f(x2 + px)}" y2="{f(y2 + py)}" style="stroke:{color};stroke-width:1.8"/>')

def crash(x, y):
    s = ''
    for a in range(0, 360, 45):
        r1, r2 = (11, 5) if a % 90 == 0 else (8, 5)
        s += f'<line x1="{f(x + r2 * math.cos(math.radians(a)))}" y1="{f(y + r2 * math.sin(math.radians(a)))}" x2="{f(x + r1 * math.cos(math.radians(a)))}" y2="{f(y + r1 * math.sin(math.radians(a)))}" style="stroke:var(--bad);stroke-width:2"/>'
    return s

def dot(x, y): return f'<circle cx="{f(x)}" cy="{f(y)}" r="4" style="fill:var(--ink)"/>'
def local(x, y, acc=False):
    st = 'fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.5' if acc else 'fill:var(--surface);stroke:var(--ink);stroke-width:1.3'
    return f'<rect x="{f(x - 5)}" y="{f(y - 5)}" width="10" height="10" style="{st}"/>'
def val(x, y, v, acc=False):
    st = 'fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2' if acc else 'fill:var(--surface);stroke:var(--rule);stroke-width:1.2'
    return (f'<rect x="{f(x - 13)}" y="{f(y - 11)}" width="26" height="20" rx="4" style="{st}"/>'
            + text(x, y + 4, str(v), 'fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)', 'middle'))
def line(y, x1=46, x2=588):
    return f'<line x1="{x1}" y1="{f(y)}" x2="{x2}" y2="{f(y)}" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/>'
def legend(items, y, x0=60):
    s, x = '', x0
    for label, color, dash in items:
        d = f'stroke-dasharray:{dash};' if dash else ''
        s += f'<line x1="{x}" y1="{f(y)}" x2="{x + 34}" y2="{f(y)}" marker-end="url(#lg)" style="stroke:{color};stroke-width:1.6;{d}"/>'
        s += text(x + 42, y + 4, label, SMALL)
        x += 50 + 7.2 * len(label) + 18
    return s

def figure(svg, cap, label, vb):
    return (f'<figure class="fig" style="margin:22px 0"><svg viewBox="{vb}" role="img" aria-label="{label}" style="{SVG}">{svg}</svg>'
            f'<figcaption style="font-size:13px;color:var(--muted);margin-top:6px">{cap}</figcaption></figure>')

figs = {}
AX = marker('axis', 'var(--body)') + marker('lg', 'var(--muted)')

# ---------- Figure 1: the practice exam's Ricart & Agrawala trace, with Lamport values ----------
Y = {1: 72, 2: 168, 3: 264}
X = lambda X0: 20 + X0 * 0.52            # positions measured from the Canvas figure (1100 px wide)
ev = {  # name: (process, x, value, kind)  kind: s = send/receive dot, l = local event
    'a1': (1, X(250), 3, 's'), 'a2': (1, X(315), 4, 's'), 'a3': (1, X(478), 5, 's'), 'a4': (1, X(590), 6, 's'),
    'a5': (1, X(653), 7, 's'), 'a6': (1, X(716), 8, 'l'), 'a7': (1, X(780), 9, 's'),
    'b1': (2, X(103), 1, 'l'), 'b2': (2, X(187), 2, 's'), 'b3': (2, X(432), 5, 's'), 'b4': (2, X(512), 6, 's'),
    'c1': (3, X(250), 3, 's'), 'c2': (3, X(348), 4, 's'), 'c3': (3, X(455), 5, 's'), 'c4': (3, X(668), 7, 's'),
    'c5': (3, X(865), 10, 's'), 'c6': (3, X(948), 11, 'l'),
}
P = lambda n: (ev[n][1], Y[ev[n][0]])
s = '<defs>' + AX + marker('rq', 'var(--ds)') + marker('om', 'var(--muted)') + '</defs>'
for p, y in Y.items():
    s += text(16, y + 5, f'P{p}', INKB) + line(y)
# messages first, so the dots sit on top
for a, b in [('b2', 'a1'), ('b2', 'c1')]:
    s += msg(*P(a), *P(b), 'om', 'var(--muted)', 1.4, '2 3')
for a, b in [('a2', 'b3'), ('a2', 'c3'), ('c2', 'a3'), ('c2', 'b4')]:
    s += msg(*P(a), *P(b), 'rq', 'var(--ds)', 1.6)
for a, b in [('b3', 'a4'), ('c3', 'a5'), ('b4', 'c4'), ('a7', 'c5')]:
    s += msg(*P(a), *P(b), 'rq', 'var(--ds)', 1.6, '6 4')
for n, (p, x, v, k) in ev.items():
    y = Y[p]
    hot = n in ('a2', 'c2', 'a6', 'c6')
    s += local(x, y, hot) if k == 'l' else dot(x, y)
    if p == 1:   s += val(x, y - 30, v, hot) + text(x, y + 20, n[0] + '_{' + n[1] + '}', SMALL, 'middle')
    elif p == 2: s += val(x + (16 if n in ('b3', 'b4') else 0), y - 26, v) + text(x, y + 20, n[0] + '_{' + n[1] + '}', SMALL, 'middle')
    else:        s += val(x, y + 30, v, hot) + text(x, y + 56, n[0] + '_{' + n[1] + '}', SMALL, 'middle')
s += text(X(716), Y[1] - 50, 'enters', ACC, 'middle') + text(X(948), Y[3] + 74, 'enters', ACC, 'middle')
s += text(X(478), Y[1] - 50, 'defers', BAD, 'middle')
s += legend([('ordinary message', 'var(--muted)', '2 3'), ('REQUEST', 'var(--ds)', None), ('REPLY', 'var(--ds)', '6 4')], 360)
figs['ra'] = figure(s,
    'The practice exam\'s Question 3 with every Lamport value filled in (start at 0, add 1 before each event, a receive takes max(own, message) + 1). '
    'Both REQUESTs (highlighted, at a<sub>2</sub> and c<sub>2</sub>) carry timestamp 4, one step after receiving m, which carries 2. The tie goes to the lower process number, so P1 '
    'defers P3\'s request at a<sub>3</sub>, enters at a<sub>6</sub>, and its REPLY at a<sub>7</sub> is what lets P3 in at c<sub>6</sub>. The figure draws each receive-and-reply as one event, so a REPLY carries the receiving event\'s value.',
    'Three process timelines. P2 sends an ordinary message m (timestamp 2) to P1 and P3. P1 and P3 each send a REQUEST with timestamp 4. P2 replies to both at once; P3 replies to P1 at once; P1 defers P3, enters, then replies. Lamport values: a1 3, a2 4, a3 5, a4 6, a5 7, a6 8, a7 9; b1 1, b2 2, b3 5, b4 6; c1 3, c2 4, c3 5, c4 7, c5 10, c6 11.',
    '0 0 600 372')

# ---------- Figure 2: the practice exam's two-phase commit, completed ----------
Y = {1: 58, 2: 150, 3: 242}
s = '<defs>' + AX + marker('given', 'var(--muted)') + marker('add', 'var(--ds)') + marker('lg', 'var(--muted)') + '</defs>'
for p, y in Y.items():
    s += text(16, y + 5, f'P{p}', INKB) + line(y)
s += text(16, Y[1] - 20, 'coordinator', SMALL)
# given: VOTE_REQUEST
s += msg(100, Y[1], 160, Y[2], 'given', 'var(--muted)', 1.5) + msg(100, Y[1], 190, Y[3], 'given', 'var(--muted)', 1.5)
s += text(96, Y[1] - 12, 'VOTE_REQUEST (given)', SMALL)
# added: votes
s += msg(215, Y[2], 268, Y[1], 'add', 'var(--ds)', 1.8, '6 4') + msg(240, Y[3], 300, Y[1], 'add', 'var(--ds)', 1.8, '6 4')
s += text(266, Y[2] + 44, 'VOTE_COMMIT', MONOA, 'start')
# coordinator logs the decision, then sends it
s += local(330, Y[1], True) + text(330, Y[1] - 14, 'log COMMIT', ACC, 'middle')
s += msg(345, Y[1], 410, Y[2], 'add', 'var(--ds)', 1.8, '10 3 2 3') + msg(345, Y[1], 440, Y[3], 'add', 'var(--ds)', 1.8, '10 3 2 3')
s += text(386, Y[2] - 50, 'GLOBAL_COMMIT', MONOA, 'start')
# acknowledgments, as in the slides' state machine
s += msg(470, Y[2], 520, Y[1], 'given', 'var(--muted)', 1.3, '2 3') + msg(495, Y[3], 545, Y[1], 'given', 'var(--muted)', 1.3, '2 3')
s += text(540, Y[1] - 14, 'acks', SMALL, 'middle')
for x, y in [(100, Y[1]), (160, Y[2]), (190, Y[3]), (215, Y[2]), (240, Y[3]), (268, Y[1]), (300, Y[1]), (345, Y[1]),
             (410, Y[2]), (440, Y[3]), (470, Y[2]), (495, Y[3]), (520, Y[1]), (545, Y[1])]:
    s += dot(x, y)
# states
for (x, y, t, acc) in [(70, Y[1] + 20, 'INIT', False), (200, Y[1] + 20, 'WAIT', True), (420, Y[1] + 20, 'COMMIT', False),
                       (110, Y[2] + 20, 'INIT', False), (300, Y[2] + 20, 'READY', True), (470, Y[2] + 20, 'COMMIT', False),
                       (120, Y[3] + 20, 'INIT', False), (330, Y[3] + 20, 'READY', True), (510, Y[3] + 20, 'COMMIT', False)]:
    s += text(x, y, t, MONOA if acc else MONO, 'middle')
s += legend([('given in the question', 'var(--muted)', None), ('vote', 'var(--ds)', '6 4'), ('global decision', 'var(--ds)', '10 3 2 3')], 294)
figs['2pc'] = figure(s,
    'Question 5(a) completed. P2 and P3 can both commit, so each answers VOTE_COMMIT and enters READY. Once both votes are in, P1 <strong>logs</strong> COMMIT, then sends GLOBAL_COMMIT to both. '
    'The slides\' participant state machine also acknowledges the decision (the gray dotted acks); the question\'s legend has only votes and the decision, so the acks are optional. '
    'The state names under each line are the two-phase commit states from Chapter 8; READY (highlighted) is where a participant has given up the right to decide alone.',
    'Three timelines. P1 sends VOTE_REQUEST to P2 and P3 (given). P2 and P3 send VOTE_COMMIT back. P1 logs COMMIT and sends GLOBAL_COMMIT to P2 and P3, who acknowledge. States: P1 INIT, WAIT, COMMIT; P2 and P3 INIT, READY, COMMIT.',
    '0 0 600 306')

# ---------- Figure 3: the coordinator crashes mid-decision ----------
Y = {1: 50, 2: 136, 3: 222}
s = '<defs>' + AX + marker('add', 'var(--ds)') + marker('lg', 'var(--muted)') + '</defs>'
for p, y in Y.items():
    s += text(16, y + 5, f'P{p}', INKB) + (line(y) if p != 1 else f'<line x1="46" y1="{Y[1]}" x2="206" y2="{Y[1]}" style="stroke:var(--body);stroke-width:1.4"/>')
s += msg(150, Y[1], 215, Y[2], 'add', 'var(--ds)', 1.8, '10 3 2 3') + dot(150, Y[1]) + dot(215, Y[2])
s += text(226, Y[2] - 30, 'GLOBAL_COMMIT', MONOA, 'start')
s += lost(180, Y[1], 250, Y[3] - 46) + dot(180, Y[1]) + crash(212, Y[1]) + text(226, Y[1] + 5, 'P1 crashes', BAD)
s += text(60, Y[2] + 22, 'READY', MONO, 'middle') + text(300, Y[2] + 22, 'COMMIT', MONOA, 'middle')
s += text(60, Y[3] + 22, 'READY', MONO, 'middle') + text(260, Y[3] + 22, 'still READY: may not decide alone', SMALL, 'middle')
s += f'<rect x="368" y="{Y[3] - 9}" width="18" height="18" rx="9" style="fill:var(--surface);stroke:var(--ds);stroke-width:1.4"/>' + text(377, Y[3] + 4, 't', ACC, 'middle')
s += text(377, Y[3] + 26, 'timeout', SMALL, 'middle')
s += msg(390, Y[3], 440, Y[2], 'add', 'var(--ds)', 1.6) + dot(390, Y[3]) + dot(440, Y[2])
s += text(402, Y[2] + 52, '“what was decided?”', SMALL, 'end')
s += msg(450, Y[2], 500, Y[3], 'add', 'var(--ds)', 1.6) + dot(450, Y[2]) + dot(500, Y[3])
s += text(512, Y[2] + 52, '“COMMIT”', SMALL, 'middle')
s += text(548, Y[3] + 22, 'COMMIT', MONOA, 'middle')
figs['2pccrash'] = figure(s,
    'Question 5(b). P3 voted VOTE_COMMIT, so it is in READY: it promised to commit if told to, and it can\'t know which way P1 decided. On its own it may neither commit nor abort. '
    'It can time out and ask the other participant: P2 is in COMMIT, so P3 commits. Had P2 still been READY too, both would block until P1 recovers and reads its log.',
    'P1 sends GLOBAL_COMMIT to P2, then crashes; the copy for P3 never arrives. P3 stays in READY, times out, asks P2 what was decided, P2 answers COMMIT, and P3 commits.',
    '0 0 600 262')

with open('ds-fin-figs.out', 'w') as out:
    for k, v in figs.items():
        out.write(k + '\t' + v + '\n')
print('wrote', len(figs), 'figures:', ', '.join(figs))
