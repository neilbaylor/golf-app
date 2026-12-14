"""Mae (six, Neil's daughter) — v2 likeness pass (13 Dec), two versions: no hat (home) / mouse-ear headband (in game).
Drawn by hand in the crew's style (no photo goes into the art): a baked hair/skin texture WebP under vector ink lines,
the same rig as everyone (#avEyeL/#avEyeR ellipses at 42/58,54, #avBrows, #avMouth, #avSweat in #avHead).
What makes it her: short choppy baby bangs that sit high (a band of forehead shows above the brows), honey-blonde
shoulder-length hair, darker at the roots and sun-lighter at the ends, tousled and flicking out at the shoulders,
side pieces that hide the ears; a round face with full apple cheeks, rosy blush, blue eyes, light brows, a small
button nose, pink lips and a big toothy grin.  The body (pink ruffle top) and the headband are kept from v1
(tools/art/mae_body.svgfrag, tools/art/mae_headband.svgfrag).
usage: python3 tools/avatar/mae.py [outdir]   (default: avatars/mae/ in this repo; writes avatar.svg, avatar-hat.svg, av-presets.js)
Needs node + playwright (/opt/npm-tools) for the bake (tools/avatar/render.js)."""
import math, random, json, os, sys, io, base64, re, subprocess, tempfile
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUTD = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'avatars/mae'); os.makedirs(OUTD, exist_ok=True)
T = os.environ.get('MAE_TMP') or tempfile.mkdtemp(prefix='mae_'); os.makedirs(T, exist_ok=True)
INK = '#1d2a1a'
BOX = (12, 2, 76, 90); HEAD_DY = -1.5; TPPU = int(os.environ.get('TPPU', 5)); Q = int(os.environ.get('Q', 80))

# ------------------------------------------------------------------ helpers (as avlib.py)
def cr(pts, closed=False, t=1.0):
    P = [np.array(p, float) for p in pts]; n = len(P)
    segs = range(n if closed else n - 1)
    get = (lambda i: P[i % n]) if closed else (lambda i: P[min(max(i, 0), n - 1)])
    d = f'M{P[0][0]:.1f} {P[0][1]:.1f}'; poly = []
    for i in segs:
        p0, p1, p2, p3 = get(i - 1), get(i), get(i + 1), get(i + 2)
        c1 = p1 + (p2 - p0) / 6 * t; c2 = p2 - (p3 - p1) / 6 * t
        d += f' C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}'
        for s in np.linspace(0, 1, 24, endpoint=False):
            poly.append(((1 - s) ** 3) * p1 + 3 * s * (1 - s) ** 2 * c1 + 3 * s * s * (1 - s) * c2 + s ** 3 * p2)
    if closed: d += 'Z'
    else: poly.append(P[-1])
    return d, np.array(poly)
def mirror(pts): return [(round(100 - x, 2), y) for x, y in pts]
def rgb(c): return 'rgb(%d,%d,%d)' % tuple(c)
def inside(poly, x, y): return cv2.pointPolygonTest(np.asarray(poly, np.float32).reshape(-1, 1, 2), (float(x), float(y)), False) > 0
def lens(rnd, flow, x, y, ln, w, jitter=.2, bend=.35):
    ux, uy = flow(x, y); a = math.atan2(uy, ux) + rnd.gauss(0, jitter)
    ux, uy = math.cos(a), math.sin(a); nx, ny = -uy, ux
    x2, y2 = x + ux * ln, y + uy * ln; b = rnd.gauss(0, bend)
    mx, my = (x + x2) / 2 + nx * b, (y + y2) / 2 + ny * b
    return f'M{x:.2f} {y:.2f} Q{mx + nx * w:.2f} {my + ny * w:.2f} {x2:.2f} {y2:.2f} Q{mx - nx * w:.2f} {my - ny * w:.2f} {x:.2f} {y:.2f}Z'
def strands(rnd, poly, flow, layers, fine, bbox, accept=None):
    out = []; x0, y0, x1, y1 = bbox
    def pick():
        while True:
            x = rnd.uniform(x0, x1); y = rnd.uniform(y0, y1)
            if inside(poly, x, y): return x, y
    for col, op, n, lr, wr, bias in layers:
        k = 0; paths = []
        while k < n:
            x, y = pick()
            if accept and not accept(bias, x, y, rnd): continue
            k += 1; paths.append(lens(rnd, flow, x, y, rnd.uniform(*lr), rnd.uniform(*wr)))
        out.append(f'<path d="{" ".join(paths)}" fill="{col}" fill-opacity="{op}"/>')
    for col, op, sw, n, lr in fine:
        fs = []
        for _ in range(n):
            x, y = pick(); ux, uy = flow(x, y); a = math.atan2(uy, ux) + rnd.gauss(0, .3); ln = rnd.uniform(*lr)
            fs.append(f'M{x:.2f} {y:.2f} l{math.cos(a) * ln:.2f} {math.sin(a) * ln:.2f}')
        out.append(f'<path d="{" ".join(fs)}" fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="{sw}" stroke-linecap="round"/>')
    return '\n'.join(out)
def bake(svg_text, tag):
    BX, BY, BW, BH = BOX; sup = 3
    open(f'{T}/bake_{tag}.svg', 'w').write(svg_text)
    r = subprocess.run(['node', os.path.join(HERE, 'render.js'), f'{T}/bake_{tag}.svg', f'{T}/bake_{tag}_big.png', str(BW * TPPU * sup), str(BH * TPPU * sup), '1'], capture_output=True, text=True)
    if r.returncode or 'PAGEERR' in r.stdout: print(r.stdout, r.stderr); sys.exit(1)
    im = Image.open(f'{T}/bake_{tag}_big.png').convert('RGBA').resize((BW * TPPU, BH * TPPU), Image.LANCZOS); im.save(f'{T}/bake_{tag}.png')
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=Q, method=6, alpha_quality=50); return buf.getvalue()
BAKE_DEFS = '''<filter id="b03" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".3"/></filter>
 <filter id="b05" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".5"/></filter>
 <filter id="b1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1"/></filter>
 <filter id="b2" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter>'''

# ------------------------------------------------------------------ palette
SKIN = (252, 218, 196); SKIN_HI = (255, 236, 222); SKIN_S1 = (240, 188, 160); SKIN_S2 = (224, 162, 136)
FLUSH = (244, 126, 128)
H_BASE = ('#957347', '#b99960', '#e1ca98')          # roots (darker) -> sun-lighter ends
H_BACK = ('#82633a', '#9e8053', '#bfa26f')          # the hair behind the face, in shade
H_DD = '#634a2b'; H_D = '#87683f'; H_M = '#b59460'; H_L = '#e0c994'; H_LL = '#f3e7c2'
BROW = '#b08654'; FRECK = '#d08a68'; LINE = '#c0705c'

# ------------------------------------------------------------------ geometry (head-local units; the head layer sits 1.5 up)
_J = [(29.4, 56.6), (29.8, 62.2), (31.2, 67.6), (34.2, 72.0), (39.0, 75.5), (44.6, 77.4), (50, 77.9)]
JAW_PTS = _J + mirror(_J[-2::-1])
FACE_PTS = [(31.6, 33.6), (30.2, 41.0), (29.6, 49.0)] + _J + mirror(_J[-2::-1]) + [(70.4, 49.0), (69.8, 41.0), (68.4, 33.6), (61.0, 28.4), (50, 26.8), (39.0, 28.4)]

# outer silhouette: the crown (kept where the headband sits), wavy sides, then the ends: clumps that flick out
# (more on her left, the viewer's right), back in along the bottom to the neck
_OL = [(50.4, 15.4), (44.6, 15.9), (38.8, 17.7), (33.6, 21.0), (29.6, 25.6), (26.8, 30.8), (25.1, 36.4), (23.9, 42.0), (22.7, 47.8),
       (22.4, 53.0), (21.3, 58.2), (21.0, 63.2), (19.6, 68.0), (17.2, 72.2), (14.6, 75.2), (12.2, 76.4)]
_BL = [(15.4, 78.0), (19.4, 77.6), (21.8, 81.4), (25.4, 78.6), (29.0, 82.2), (32.6, 79.0), (36.4, 81.2), (40.2, 78.6), (43.0, 79.0), (45.3, 77.1)]
_OR = [(50.4, 15.4), (55.6, 15.6), (61.0, 17.4), (66.2, 20.8), (70.2, 25.4), (73.1, 30.8), (74.9, 36.4), (76.2, 42.0), (77.4, 47.8),
       (77.4, 53.2), (78.6, 58.4), (79.2, 63.2), (81.0, 67.6), (83.8, 71.2), (86.8, 73.4), (88.4, 73.6)]
_BR = [(85.8, 75.8), (81.8, 76.6), (79.4, 80.8), (75.6, 78.2), (71.6, 82.0), (67.6, 78.8), (63.8, 81.2), (60.0, 78.6), (57.0, 79.0), (54.7, 77.1)]
OUT_PTS = _BL[::-1] + _OL[::-1][:-1] + _OR + _BR       # one open path: bottom-left (inner) -> round the top -> bottom-right (inner)

# the hairline the face shows through: wavy side pieces from the shoulders up to the temples, then the short blunt fringe
rb = random.Random(4)
FR_X0, FR_X1 = 34.6, 65.4
NOTCH = (6, 13, 19)                                   # where the fringe parts into pieces
def fringe():
    pts = []; xs = np.linspace(FR_X0, FR_X1, 25)
    for i, x in enumerate(xs):
        y = 40.0 + .0042 * (x - 50) ** 2 + max(0, x - 56) * .12 + rb.uniform(-.28, .28)   # a touch longer on her left
        if i in NOTCH: y -= 1.25
        elif i - 1 in NOTCH or i + 1 in NOTCH: y += .25
        pts.append((round(x, 2), round(y, 2)))
    return pts
FRINGE = fringe()
FR_SPLITS = ' '.join(f'M{FRINGE[i][0]:.1f} {FRINGE[i][1]:.1f} Q{FRINGE[i][0] - .2:.1f} {FRINGE[i][1] - 2:.1f} {FRINGE[i][0] - .9 + (FRINGE[i][0] - 50) * .03:.1f} {FRINGE[i][1] - 4.2:.1f}' for i in NOTCH)
IN_L = [(34.6, 80.4), (33.0, 75.6), (32.4, 70.6), (31.2, 65.8), (30.6, 60.6), (30.8, 54.6), (30.6, 48.6), (31.6, 44.8), (33.6, 42.0)]
IN_R = [(66.6, 43.0), (68.4, 44.8), (69.4, 48.6), (69.2, 54.6), (69.4, 60.6), (68.8, 65.8), (67.6, 70.6), (67.0, 75.6), (65.4, 80.4)]
IN_PTS = IN_L + FRINGE + IN_R

FACE_D, FACE_POLY = cr(FACE_PTS, True)
JAW_D, JAW_POLY = cr(JAW_PTS)
OUT_D, OUT_POLY = cr(OUT_PTS, t=.9)
SIL_D = OUT_D + 'Z'                                     # the whole silhouette (the back hair)
IN_D, IN_POLY = cr(IN_PTS, t=.85)
# front hair: the side pieces and the top, round the face window (one closed shape)
FRONT_PTS = [p for p in _BL if p[0] < 34.0][::-1] + _OL[::-1][:-1] + _OR + [p for p in _BR if p[0] > 66.4] + IN_PTS[::-1]
FRONT_D, FRONT_POLY = cr(FRONT_PTS, True, t=.85)
def visible(poly, cover, m=.35):
    """the run of a dense polyline that is not under the front hair (vector ink sits on top of the baked hair)"""
    c = np.asarray(cover, np.float32).reshape(-1, 1, 2)
    keep = [cv2.pointPolygonTest(c, (float(x), float(y)), True) < -m for x, y in poly]
    i0 = keep.index(True); i1 = len(keep) - keep[::-1].index(True)
    return 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in poly[i0:i1:2])
JAW_INK = visible(JAW_POLY, FRONT_POLY)
FRINGE_D = cr([IN_L[-1]] + FRINGE + [IN_R[0]], t=.85)[0]
SIDE_D = cr(IN_L[1:], t=.85)[0] + " " + cr(IN_R[:-1], t=.85)[0]   # (the lock edges stop short of the ends: they melt into the hair behind)

# hair ink: the strand groups that give the waves and the parting of the bangs
HAIR_LINES = ('M43.6 17.2 C41.6 22.0 40.4 27.4 40.0 33.0 M46.4 16.6 C49.0 21.6 50.2 27.6 50.6 34.0 M49.6 16.2 C54.4 20.6 57.8 26.4 59.4 33.6 '
              'M38.4 19.6 C33.6 24.4 30.2 31.0 28.4 38.6 M61.8 19.4 C66.6 24.2 69.8 30.8 71.6 38.4 '
              'M27.2 43.0 C25.4 49.6 27.6 55.0 25.6 61.4 C24.4 65.6 22.6 69.4 19.0 73.6 M28.6 63.0 C27.6 68.0 29.6 72.6 28.2 78.0 '
              'M72.8 43.0 C74.6 49.6 72.4 55.0 74.4 61.4 C75.6 65.4 78.0 68.8 82.2 71.6 M71.4 63.0 C72.6 68.0 70.4 72.6 72.0 78.2 '
              + FR_SPLITS)
HAIR_FINE = ('M42.0 22.6 Q40.4 28.6 41.2 34.6 M46.8 21.0 Q45.6 27.2 46.0 34.0 M53.6 21.0 Q54.4 27.4 54.2 34.2 M58.4 22.4 Q60.2 28.4 59.2 34.6 '
             'M34.6 26.4 Q32.0 31.6 31.2 37.8 M65.4 26.4 Q68.0 31.6 68.8 37.8 M24.8 47.0 Q23.6 53.4 23.4 60.2 M75.2 47.0 Q76.4 53.4 76.6 60.2 '
             'M23.6 65.6 Q21.4 71.0 17.0 75.6 M76.6 64.6 Q79.4 69.6 85.0 73.2 M31.4 72.0 Q32.0 76.0 31.6 80.0 M68.6 72.0 Q68.0 76.0 68.6 80.4')
FLY_TOP = 'M48.6 15.6 Q47.6 12.4 49.6 10.6 M52.4 15.6 Q54.4 12.8 57.2 13.0 M44.0 16.2 Q41.6 13.8 42.2 11.8'
FLY_SIDE = 'M13.4 76.2 Q11.0 75.4 10.8 72.8 M87.6 73.0 Q89.6 71.4 89.0 68.8 M21.4 60.6 Q18.8 61.8 18.4 64.6 M78.8 60.6 Q81.4 61.6 81.8 64.4 M24.4 80.2 Q23.6 82.8 21.6 83.6'

# features (eyes 40.6/59.4 at y=51 after the #avEyes transform; ry 2.9 * 1.1)
EYE_T = 'translate(0 -3.4) translate(50 54) scale(1.15 1.02) translate(-50 -54)'; EYE_RX = 2.9
LIDFILL = 'M36.6 50.4 Q40.8 46.4 45.0 49.4 Q40.8 43.8 36.6 50.4Z M63.4 50.4 Q59.2 46.4 55.0 49.4 Q59.2 43.8 63.4 50.4Z'
LIDS = 'M36.6 50.4 Q40.8 46.4 45.0 49.4 M55.0 49.4 Q59.2 46.4 63.4 50.4'
LOWLID = 'M38.4 53.6 Q40.8 54.6 43.2 53.7 M61.6 53.6 Q59.2 54.6 56.8 53.7'
NOSE = 'M48.0 60.2 Q48.8 61.9 50 62.0 Q51.2 61.9 52.0 60.2'
NOSTRIL = 'M48.4 60.9 a.55 .36 0 1 0 1.1 0 a.55 .36 0 1 0 -1.1 0Z M50.5 60.9 a.55 .36 0 1 0 1.1 0 a.55 .36 0 1 0 -1.1 0Z'

BROWS = {
    'neutral': 'M36.8 45.0 Q40.8 43.6 44.8 44.4 M55.2 44.4 Q59.2 43.6 63.2 45.0',
    'focus':   'M37.0 44.2 Q40.8 44.4 44.8 45.8 M55.2 45.8 Q59.2 44.4 63.0 44.2',
    'up':      'M36.8 43.6 Q40.8 42.2 44.8 43.0 M55.2 43.0 Q59.2 42.2 63.2 43.6',
    'sad':     'M37.0 45.4 Q40.8 45.2 44.8 43.2 M55.2 43.2 Q59.2 45.2 63.0 45.4',
    'happy':   'M36.8 44.6 Q40.8 43.0 44.8 43.8 M55.2 43.8 Q59.2 43.0 63.2 44.6',
}
MOUTH = {
    'rest':   ('M43.6 65.0 Q50 67.0 56.4 65.0 Q55.0 69.6 50 69.8 Q45.0 69.6 43.6 65.0Z', 'url(#avLp)'),
    'closed': ('M44.0 66.0 Q50 69.0 56.0 66.0', 'none'),
    'small':  ('M46 66.6 Q50 71.6 54 66.6 Q50 67.6 46 66.6Z', 'url(#avMo)'),
    'wide':   ('M43.3 65.8 Q50 76.8 56.7 65.8 Q50 67.8 43.3 65.8Z', 'url(#avMo)'),
    'o':      ('M47.4 68.6 a2.6 3.3 0 1 0 5.1 0 a2.6 3.3 0 1 0 -5.1 0Z', 'url(#avMo)'),
    'ee':     ('M43.6 66.0 Q50 71.8 56.4 66.0 Q50 67.4 43.6 66.0Z', 'url(#avMo)'),
    'grin':   ('M40.8 64.0 Q50 67.8 59.2 64.0 Q57.6 74.0 50 74.4 Q42.4 74.0 40.8 64.0Z', 'url(#avGr)'),
    'frown':  ('M44.6 70.0 Q50 65.8 55.4 70.0', 'none'),
    'shock':  ('M46.5 69.4 a3.5 4.6 0 1 0 7 0 a3.5 4.6 0 1 0 -7 0Z', 'url(#avMo)'),
    'tight':  ('M44.7 67.6 Q47.6 66.8 50 67.4 T55.3 67.1', 'none'),
    'wobble': ('M43.6 67.8 q1.6 -1.7 3.2 0 t3.2 0 t3.2 0 t3.2 0', 'none'),
}

# ------------------------------------------------------------------ texture bake
rnd = random.Random(5)
def flow(x, y):
    if 34 < x < 66 and y < 40:                      # crown + fringe: from the crown swirl, down and a little out
        dx, dy = (x - 44.0) * .55 + 1.2, y - 11
    elif y < 40:                                    # round the top of the head
        dx, dy = x - 50, y - 12
    elif y < 66:                                    # sides: straight down with a slight wave
        dx, dy = math.sin(y * .32) * .22 + (x - 50) * .004, 1
    else:                                           # the ends flick out
        s = 1 if x > 50 else -1; dx, dy = s * (.25 + (y - 66) * .05), 1
    L = math.hypot(dx, dy); return dx / L, dy / L

def hair_strands(poly, n=1.0, bbox=(14, 10, 87, 82), seed=None):
    r = random.Random(seed) if seed is not None else rnd
    L = [(H_DD, .45, int(70 * n), (3, 6.5), (.5, 1.0), 0), (H_D, .55, int(80 * n), (3, 6), (.6, 1.1), 0),
         (H_M, .7, int(90 * n), (3, 6), (.6, 1.2), 0), (H_L, .8, int(90 * n), (2.6, 5.2), (.5, 1.0), 1),
         (H_LL, .8, int(46 * n), (1.8, 3.6), (.3, .6), 2)]
    F = [(H_DD, .35, .3, int(140 * n), (1.4, 3.2)), (H_LL, .5, .28, int(130 * n), (1.4, 3.2))]
    def acc(bias, x, y, rr):   # light strands: more on the lit crown and the sun-lighter ends
        if bias == 0: return True
        lit = max(0, 1 - abs(y - 24) / 12) * .8 + max(0, (y - 62) / 18)
        return rr.random() < (.35 if bias == 1 else .2) + lit * .6
    out = []
    for col, op, k, lr, wr, b in L:
        out.append(strands(r, poly, flow, [(col, op, k, lr, wr, b)], [], bbox, acc))
    out.append(strands(r, poly, flow, [], F, bbox))
    return '\n'.join(out)

def freckles():
    out = []; r = random.Random(3)
    for cx, cy, rx, ry, n in [(42.4, 57.6, 3.6, 1.8, 6), (57.6, 57.6, 3.6, 1.8, 6), (50.0, 57.4, 1.6, 1.2, 3)]:
        k = 0
        while k < n:
            a = r.uniform(0, 2 * math.pi); rr = math.sqrt(r.random()); x, y = cx + rx * rr * math.cos(a), cy + ry * rr * math.sin(a)
            k += 1; out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r.uniform(.2, .3):.2f}" fill-opacity="{r.uniform(.18, .32):.2f}"/>')
    return f'<g fill="{FRECK}">' + ''.join(out) + '</g>'

def bake_svg(hat):
    S1, S2, HI, FL = rgb(SKIN_S1), rgb(SKIN_S2), rgb(SKIN_HI), rgb(FLUSH)
    back = f'''<path d="{SIL_D}" fill="url(#gback)"/>
<g clip-path="url(#cs)">
 <ellipse cx="50" cy="70" rx="17" ry="10" fill="#5e4222" opacity=".55" filter="url(#b2)"/>
 {hair_strands(OUT_POLY, .55, seed=21)}
 <ellipse cx="50" cy="66" rx="19" ry="14" fill="#4a3318" opacity=".35" filter="url(#b2)"/>
</g>'''
    skin = f'''<path d="{FACE_D}" fill="{rgb(SKIN)}"/>
<g clip-path="url(#cf)">
 <path d="{JAW_D}" fill="none" stroke="{S2}" stroke-width="4" opacity=".3" filter="url(#b2)"/>
 <path d="M31 41.4 Q50 38.2 69 41.4" fill="none" stroke="#b9765a" stroke-width="3.2" opacity=".42" filter="url(#b1)"/>
 <ellipse cx="45.6" cy="50.6" rx="1.5" ry="1.2" fill="{S2}" opacity=".3" filter="url(#b05)"/>
 <ellipse cx="54.4" cy="50.6" rx="1.5" ry="1.2" fill="{S2}" opacity=".3" filter="url(#b05)"/>
 <ellipse cx="50" cy="43.4" rx="9" ry="1.6" fill="{HI}" opacity=".5" filter="url(#b1)"/>
 <ellipse cx="38.6" cy="57.2" rx="3.2" ry="1.6" fill="{HI}" opacity=".55" filter="url(#b1)"/>
 <ellipse cx="61.4" cy="57.2" rx="3.2" ry="1.6" fill="{HI}" opacity=".45" filter="url(#b1)"/>
 <ellipse cx="38.4" cy="61.6" rx="5.2" ry="3.6" fill="{FL}" opacity=".42" filter="url(#b2)"/>
 <ellipse cx="61.6" cy="61.6" rx="5.2" ry="3.6" fill="{FL}" opacity=".42" filter="url(#b2)"/>
 <ellipse cx="50" cy="60.6" rx="1.9" ry="1.3" fill="{FL}" opacity=".22" filter="url(#b1)"/>
 <ellipse cx="49.6" cy="59.4" rx="1.1" ry=".8" fill="#fff6ee" opacity=".7" filter="url(#b05)"/>
 <ellipse cx="50" cy="63.4" rx="2.6" ry=".7" fill="{S2}" opacity=".4" filter="url(#b05)"/>
 <ellipse cx="50" cy="72.6" rx="3.6" ry="1.0" fill="#e48a8c" opacity=".26" filter="url(#b05)"/>
 <ellipse cx="50" cy="75.0" rx="4" ry="1.3" fill="{HI}" opacity=".5" filter="url(#b05)"/>
 <path d="M33 47 Q32 58 36 66" fill="none" stroke="{S1}" stroke-width="2.6" opacity=".45" filter="url(#b1)"/>
 <path d="M67 47 Q68 58 64 66" fill="none" stroke="{S1}" stroke-width="2.6" opacity=".45" filter="url(#b1)"/>
 {freckles()}
</g>'''
    front = f'''<path d="{FRONT_D}" fill="url(#ghair)"/>
<g clip-path="url(#ch)">
 {hair_strands(OUT_POLY, 1.0)}
 <path d="{FRINGE_D}" fill="none" stroke="{H_DD}" stroke-width="1.8" opacity=".35" filter="url(#b05)"/>
 <path d="{SIDE_D}" fill="none" stroke="{H_DD}" stroke-width="2" opacity=".35" filter="url(#b05)"/>
 <ellipse cx="46" cy="23.4" rx="12" ry="3.6" fill="#f6e6bc" opacity=".5" filter="url(#b2)"/>
 <ellipse cx="25.2" cy="50" rx="2.2" ry="9" fill="{H_D}" opacity=".35" filter="url(#b1)"/>
 <ellipse cx="74.8" cy="50" rx="2.2" ry="9" fill="{H_D}" opacity=".35" filter="url(#b1)"/>
 {'<path d="M26 33 Q50 20 74 33" fill="none" stroke="#5e4222" stroke-width="3" opacity=".35" filter="url(#b1)"/>' if hat else ''}
</g>'''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{' '.join(map(str, BOX))}">
<defs>
 {BAKE_DEFS}
 <clipPath id="cf"><path d="{FACE_D}"/></clipPath>
 <clipPath id="cs"><path d="{SIL_D}"/></clipPath>
 <clipPath id="ch"><path d="{FRONT_D}"/></clipPath>
 <linearGradient id="ghair" x1="0" x2="0" y1="14" y2="82" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{H_BASE[0]}"/><stop offset=".45" stop-color="{H_BASE[1]}"/><stop offset="1" stop-color="{H_BASE[2]}"/></linearGradient>
 <linearGradient id="gback" x1="0" x2="0" y1="14" y2="82" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="{H_BACK[0]}"/><stop offset=".5" stop-color="{H_BACK[1]}"/><stop offset="1" stop-color="{H_BACK[2]}"/></linearGradient>
</defs>
{back}
{skin}
{front}
</svg>'''

# ------------------------------------------------------------------ final svg
DEFS = '''<radialGradient id="avIris" fx=".4" fy=".36"><stop offset=".09" stop-color="#fff"/><stop offset=".14" stop-color="#18222a"/><stop offset=".38" stop-color="#18222a"/><stop offset=".5" stop-color="#557b9c"/><stop offset=".78" stop-color="#97b5cc"/><stop offset="1" stop-color="#33495e"/></radialGradient>
<linearGradient id="avTe" x2="0" y2="1"><stop offset=".56" stop-color="#fffaf0"/><stop offset=".68" stop-color="#9c3f3c"/><stop offset="1" stop-color="#c25a56"/></linearGradient>
<linearGradient id="avLp" x2="0" y2="1"><stop offset=".46" stop-color="#fffaf0"/><stop offset=".5" stop-color="#7a2e2a"/><stop offset=".6" stop-color="#7a2e2a"/><stop offset=".66" stop-color="#ec8a98"/><stop offset="1" stop-color="#d9707f"/></linearGradient>
<linearGradient id="avGr" x2="0" y2="1"><stop offset=".38" stop-color="#fffaf0"/><stop offset=".46" stop-color="#4a1b1b"/><stop offset=".72" stop-color="#4a1b1b"/><stop offset=".86" stop-color="#e06a72"/></linearGradient>
<linearGradient id="avMo" x2="0" y2="1"><stop offset=".22" stop-color="#fffaf0"/><stop offset=".28" stop-color="#4a1b1b"/><stop offset=".7" stop-color="#4a1b1b"/><stop offset=".8" stop-color="#e06a72"/></linearGradient>'''
HILL = f'<path d="M0 78 Q30 66 52 74 T100 70 V100 H0Z" fill="#5fae3c" stroke="{INK}" stroke-width="2.5"/>'
BODY = open(os.path.join(ROOT, 'tools/art/mae_body.svgfrag')).read()
HEADBAND = open(os.path.join(ROOT, 'tools/art/mae_headband.svgfrag')).read()

def head_inner(hat):
    m = MOUTH['rest']
    return f'''<path d="{OUT_D}" fill="none" stroke="{INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{JAW_INK}" fill="none" stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{FRINGE_D} {SIDE_D}" fill="none" stroke="{INK}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{HAIR_LINES}" fill="none" stroke="{H_DD}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>
<path d="{HAIR_FINE}" fill="none" stroke="#7d5c33" stroke-width=".42" stroke-linecap="round" opacity=".6"/>
<path d="{FLY_SIDE if hat else FLY_TOP + ' ' + FLY_SIDE}" fill="none" stroke="#8a6438" stroke-width=".5" stroke-linecap="round" opacity=".85"/>
<path d="M45.5 76.9 L45.5 78.4 M54.5 76.9 L54.5 78.4" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round"/>
<path d="{LOWLID}" fill="none" stroke="{LINE}" stroke-width=".7" stroke-linecap="round" opacity=".35"/>
<g id="avEyes" transform="{EYE_T}"><ellipse id="avEyeL" cx="42" cy="54" rx="{EYE_RX}" ry="2.9" fill="url(#avIris)"/><ellipse id="avEyeR" cx="58" cy="54" rx="{EYE_RX}" ry="2.9" fill="url(#avIris)"/></g>
<path d="{LIDFILL}" fill="{rgb(SKIN)}"/>
<path d="{LIDS}" fill="none" stroke="{INK}" stroke-width="1.25" stroke-linecap="round"/>
<path d="{NOSE}" fill="none" stroke="{INK}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{NOSTRIL}" fill="#8a3e34" opacity=".25"/>
<path id="avBrows" d="{BROWS['neutral']}" fill="none" stroke="{BROW}" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
{HEADBAND if hat else ''}<path id="avMouth" d="{m[0]}" fill="{m[1]}" stroke="{INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
<path id="avSweat" d="M64.8 41.4 q2.2 3.8 0 5.4 q-2.2 -1.6 0 -5.4z" fill="#8fd3ff" stroke="{INK}" stroke-width="1.4" opacity="0"/>'''

def avatar_svg(webp, inner):
    BX, BY, BW, BH = BOX
    return f'''<svg viewBox="0 0 100 100" aria-hidden="true">
<defs>
{DEFS}
</defs>
<rect width="100" height="100" fill="#8fd3ff"/>
{HILL}
<g id="avBody">
{BODY}</g>
<g id="avHead"><g transform="translate(0 {HEAD_DY})">
<image href="data:image/webp;base64,{base64.b64encode(webp).decode()}" x="{BX}" y="{BY}" width="{BW}" height="{BH}"/>
{inner}
</g></g>
</svg>'''

def presets_js():
    mo = ',\n    '.join(f"{k}: ['{d}', '{f}']" for k, (d, f) in MOUTH.items())
    br = ',\n    '.join(f"{k}: '{d}'" for k, d in BROWS.items())
    return f'''// Mae avatar — expression tables for the AV module (same format as Neil's av-presets.js). v2 likeness pass, 13 Dec (tools/avatar/mae.py).
// Face: eyes 40.6/59.4 at y=51 (static #avEyes transform, round blue eyes, rx 3.1 ry 2.9 scaled 1.18/1.1), light brows ~y42.6-45.8 under her high baby bangs (~y38),
// mouth ~y64-74.4, chin ~y77.7; rest = her smile with lips and small top teeth (avLp), happy = big open grin (avGr). In game: mouse-ear headband (no hat).
// Shared by avatar.svg (no hat) and avatar-hat.svg.
//
// INTEGRATION: pass these to AV.addArt('mae', html, MOUTH, BROWS), or, to replace the active
// tables, swap them for `let MOUTH = {{ ... }};` / `let BROWS = {{ ... }};` inside `const AV = (() => {{`.
  let MOUTH = {{
    {mo}
  }};
  let BROWS = {{
    {br}
  }};
'''

def build():
    res = {}
    for hat in (False, True):
        tag = 'hat' if hat else 'nohat'
        webp = bake(bake_svg(hat), tag)
        svg = avatar_svg(webp, head_inner(hat))
        assert not re.search(r'<(filter|mask|clipPath)\b|filter=|mask=|clip-path=', svg)
        open(os.path.join(OUTD, 'avatar-hat.svg' if hat else 'avatar.svg'), 'w').write(svg)
        res[tag] = dict(webp=len(webp), bytes=len(svg))
    open(os.path.join(OUTD, 'av-presets.js'), 'w').write(presets_js())
    print(json.dumps(res), 'tmp', T)

if __name__ == '__main__':
    build()
