"""Ryan (adult, shaved bald head, short trimmed ginger-brown beard) - sticker-book avatar in Neil's style, two versions: no hat (the bald
head, with a soft shine and a faint stubble shadow at the sides) / Piggy's black cap with its tilted iced strawberry drink (v877,
tools/art/piggy_drink.webp, placed exactly where it sat on Piggy's cap). Ryan replaces Piggy (v1.35, Neil 17 Dec: "He can replace Piggy
in the game. Give him Piggy's hat"): the golfer keeps the internal id 'piggy' (saved picks, tour saves, course records and MP rooms keep
working and now show Ryan); his art lives in avatars/ryan/ and crew_integrate.py embeds it under that id.
Drawn by hand in the 100-unit frame (eyes 42/58, y=51 shown), after mccarthy.py: NO photo pixels go into the art (the skin is a
procedural tint + painted shading). The cap is Piggy's own outline (the same ink paths, copied from his avatar-hat.svg), its black
crown and grey-black brim painted here in the colours of Piggy's baked cap.
v2 (Neil: "Top of his head looks too tall. Keep refining overall"): a low, broad, round bald top (y22.8, was 18.7) with the shine kept;
wider cheeks and jaw under the beard and a shorter rounded chin; a mid ginger-brown beard (less orange), strawberry blond at the chin
and moustache; lower, softer light brown brows; a more visible (still subtle) stubble band at the sides; a simpler collar (navy zip
collar, one burgundy collar inside, a hint of pink); the same cap. $RYAN_SMILE = A (default: the crew's grin with teeth, a little
narrower) | B (a warm closed smile, a fuller upward curve).
Writes avatars/ryan/{avatar.svg, avatar-hat.svg, av-presets.js} (or $RYAN_OUT); scratch files go to $RYAN_TMP (default /tmp/ryan_av/).
usage: python3 tools/avatar/ryan.py   then python3 tools/crew_integrate.py && python3 tools/build.py"""
import math, random, json, os, sys, base64
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
_mk = os.makedirs; os.makedirs = lambda *a, **k: None   # avlib makes its old work folder at import: not wanted here
import avlib
from avlib import *
os.makedirs = _mk

R = os.path.dirname(os.path.dirname(HERE))
WHO = 'ryan'; OUTD = os.environ.get('RYAN_OUT') or os.path.join(R, 'avatars', WHO); OUTD = OUTD.rstrip('/') + '/'; os.makedirs(OUTD, exist_ok=True)
T = os.environ.get('RYAN_TMP', '/tmp/ryan_av/'); os.makedirs(T, exist_ok=True); avlib.T = T
def _render(svg_path, png, w, h, transparent=False):
    run(['node', os.path.join(HERE, 'render.js'), svg_path, png, str(w), str(h)] + (['1'] if transparent else []))
avlib.render = _render
SMILE = os.environ.get('RYAN_SMILE', 'B').upper()     # v2: A = the crew's grin with teeth, B = a warmer closed smile (default: Neil 17 Dec picked B)

BOX = (17, 10, 66, 77)
MBOX = (37, 61.5, 26, 10)          # the moustache overlay (drawn over #avMouth, as McCarthy's)
EYE_DY = -3; EYE_S = .62; HEAD_DY = -1.5

# ------------------------------------------------------------------ palette
SKIN = (244, 196, 170); SKIN_HI = (255, 228, 210); SKIN_S1 = (228, 164, 138); SKIN_S2 = (204, 136, 112)
FLUSH = (232, 116, 102)
STUB = '#8a7466'                    # the shaved sides: a cool grey-brown shadow
BROW = '#a8845f'
B_DD = '#5c3b24'; B_D = '#7c5433'; B_M = '#986a41'; B_L = '#b58757'; B_LL = '#d0a674'; B_W = '#e6c99e'   # v2: a mid ginger-brown (less orange), strawberry blond at the chin

# ------------------------------------------------------------------ geometry (head-local units)
# v2: a broad, round face, fuller cheeks and a wider jaw under the beard, a fairly short rounded chin (y82.8)
_J = [(29.7, 54), (28.9, 60.0), (28.9, 66.0), (29.9, 71.6), (32.3, 76.6), (36.5, 80.4), (42.9, 82.4), (50, 82.8)]
JAW_PTS = _J + mirror(_J[-2::-1])
# v2 (Neil: "top of his head looks too tall"): a low, broad, rounded bald top (y22.8, was 18.7), the upper skull a little wider
_DL = [(29.8, 50.4), (28.9, 46.0), (28.3, 41.0), (28.5, 37.6), (29.6, 34.1), (32.2, 30.1), (36.1, 26.8), (40.8, 24.4), (45.6, 23.1)]   # (the top: an elliptical arc, centre 50/40, 21.7 x 17.2)
TOP = (50, 22.8)
DOME_PTS = _DL + [TOP] + mirror(_DL[::-1])
FACE_PTS = _J + mirror(_J[-2:0:-1]) + mirror(_DL) + [TOP] + _DL[::-1][:-1]
EAR_L_PTS = [(30.0, 50.0), (27.9, 48.4), (25.7, 48.4), (24.2, 49.9), (23.8, 52.7), (24.0, 55.7), (24.9, 58.5), (26.3, 60.8), (28.1, 62.0), (30.0, 61.6)]
EAR_R_PTS = mirror(EAR_L_PTS)
EAR_IN_L = [(27.0, 51.4), (26.1, 53.6), (26.3, 56.4), (27.4, 58.4), (28.8, 58.9)]
EAR_IN_L2 = [(25.5, 50.8), (27.1, 50.1), (28.9, 50.8)]

SHINE = 'M35.8 30.8 Q38.2 27.4 43.0 25.8'        # the bald head's shine: one soft white stroke up on the dome
SHINE2 = 'M45.2 25.2 L46.2 25.0'
LIDS = 'M37.6 50.4 Q42 48.3 46.4 50.0 M53.6 50.0 Q58 48.3 62.4 50.4'
CROW = 'M36.2 51.2 l-1.7 -.9 M36.3 52.6 l-1.9 .2 M36.6 53.8 l-1.5 .9 M63.8 51.2 l1.7 -.9 M63.7 52.6 l1.9 .2 M63.4 53.8 l1.5 .9'
UNDER = 'M38.6 53.2 Q42 54.4 45.4 53.0 M54.6 53.0 Q58 54.4 61.4 53.2'     # smiling lower lids, cheeks lifted
CHEEKS = 'M38.2 55.8 Q41.6 57.4 45.0 56.0 M55.0 56.0 Q58.4 57.4 61.8 55.8'
FOREHEAD = 'M41.6 38.2 Q50 37.0 58.4 38.2 M43.6 41.0 Q50 40.2 56.4 41.0'
NOSE = ('M52.8 55.4 Q53.4 57.4 53.6 59.0 '
        'M46.6 59.8 Q43.3 60.4 43.4 62.2 Q44.0 63.8 46.8 63.4 '
        'M53.4 59.8 Q56.7 60.4 56.6 62.2 Q56.0 63.8 53.2 63.4 '
        'M47.2 63.7 Q50 64.8 52.8 63.7')

BROWS = {   # v2: light brown, a touch lower and softer, a gentle lift at the outer ends
    'neutral': 'M36.0 47.5 Q40.8 46.4 46.0 47.0 M54.0 47.0 Q59.2 46.4 64.0 47.5',
    'focus':   'M36.0 47.0 Q40.8 46.4 46.0 48.0 M54.0 48.0 Q59.2 46.4 64.0 47.0',
    'up':      'M36.0 45.8 Q40.8 44.4 46.0 44.9 M54.0 44.9 Q59.2 44.4 64.0 45.8',
    'sad':     'M36.0 48.0 Q40.8 47.7 46.0 46.2 M54.0 46.2 Q59.2 47.7 64.0 48.0',
    'happy':   'M36.0 46.8 Q40.8 45.5 46.0 46.0 M54.0 46.0 Q59.2 45.5 64.0 46.8',
}
# the mouth sits under the moustache (McCarthy's frame): rest = A the crew's grin, a little narrower (gentle, lips closing at the corners), or B a warm closed smile
MOUTH = {
    'rest':   ('M41.4 67.8 Q50 69.6 58.6 67.4 Q57.0 72.6 50.0 73.0 Q43.0 72.8 41.4 67.8Z', 'url(#avTe)') if SMILE == 'A' else ('M41.4 67.6 Q50 73.6 58.6 67.2', 'none'),
    'closed': ('M43.2 69.4 Q50 71.6 56.8 69.0', 'none'),
    'small':  ('M45.5 69.7 Q50 75 54.5 69.7 Q50 70.8 45.5 69.7Z', 'url(#avMo)'),
    'wide':   ('M42.4 68.9 Q50 80.7 57.6 68.9 Q50 71 42.4 68.9Z', 'url(#avMo)'),
    'o':      ('M47.1 71.8 a2.9 3.6 0 1 0 5.8 0 a2.9 3.6 0 1 0 -5.8 0Z', 'url(#avMo)'),
    'ee':     ('M42.8 69.1 Q50 75.4 57.2 69.1 Q50 70.7 42.8 69.1Z', 'url(#avMo)'),
    'grin':   ('M39.6 67.2 Q50 69.4 60.4 66.8 Q58.8 75.0 50.0 75.4 Q41.4 75.0 39.6 67.2Z', 'url(#avGr)'),
    'frown':  ('M43.9 73.3 Q50 68.8 56.1 73.3', 'none'),
    'shock':  ('M46 72.7 a4 5.1 0 1 0 7.9 0 a4 5.1 0 1 0 -7.9 0Z', 'url(#avMo)'),
    'tight':  ('M44.1 70.8 Q47.3 69.9 50 70.7 T55.9 70.3', 'none'),
    'wobble': ('M42.8 71 q1.8 -1.9 3.6 0 t3.6 0 t3.6 0 t3.6 0', 'none'),
}
MOUTH = {k: MOUTH[k] for k in NEIL_MOUTH}

# ------------------------------------------------------------------ Piggy's cap (v877): his exact outline, copied from avatars/piggy/avatar-hat.svg
CAP_INK = ('M28.7 41.2 C28.7 40.2 28.4 37.0 29.0 35.0 C29.5 33.0 30.5 31.0 32.0 29.4 C33.4 27.8 34.9 26.2 37.9 25.2 C40.9 24.2 46.0 23.6 50.0 23.6 '
           'C54.0 23.6 59.1 24.2 62.1 25.2 C65.1 26.2 66.6 27.8 68.0 29.4 C69.5 31.0 70.5 33.0 71.0 35.0 C71.6 37.0 71.3 40.2 71.3 41.2 '
           'M28.66 41.2 Q25.14 43 25.14 48.2 C30.64 44 39.22 41.8 50 41.8 C60.78 41.8 69.36 44 74.86 48.2 Q74.86 43 71.34 41.2 M48.24 23.8 Q50 21.6 51.76 23.8')
CAP_SEAM = 'M28.66 41.2 Q50 35.8 71.34 41.2'
CAP_PANELS = 'M40.76 24.6 Q37.24 31.4 36.58 38.8 M59.24 24.6 Q62.76 31.4 63.42 38.8'
CAP_STITCH = 'M42.3 24.8 Q39 31.4 38.34 38.4 M57.7 24.8 Q61 31.4 61.66 38.4'
BRIM_STITCH = 'M29.1 43.2 C34.6 41.4 41.86 40.8 50 40.8 C58.14 40.8 65.4 41.4 70.9 43.2'
CROWN_FILL = CAP_INK.split(' M28.66')[0] + ' Q50 35.8 28.7 41.2Z'
BRIM_FILL = 'M28.66 41.2 Q25.14 43 25.14 48.2 C30.64 44 39.22 41.8 50 41.8 C60.78 41.8 69.36 44 74.86 48.2 Q74.86 43 71.34 41.2 Q50 35.8 28.66 41.2Z'
BUTTON_FILL = 'M48.24 23.8 Q50 21.6 51.76 23.8Z'
LOGO = (45.25, 24.57, 9.52, 11.66)     # where v877 put the drink on Piggy's cap
LOGO_SRC = os.path.join(R, 'tools/art/piggy_drink.webp')
# the head's sides under the cap: Piggy's own lines from the brim down to the ear (no hair: only a faint stubble shadow)
CAP_SIDES = ('M28.6 42.6 C28.6 43.2 28.2 44.8 28.3 45.8 C28.4 46.7 28.6 47.7 28.9 48.4 C29.2 49.1 29.8 49.9 30.0 50.2 '
             'M71.4 42.6 C71.5 43.2 71.8 44.8 71.7 45.8 C71.7 46.7 71.4 47.7 71.1 48.4 C70.8 49.1 70.2 49.9 70.0 50.2')

FACE_D, FACE_POLY = cr(FACE_PTS, True)
JAW_D, _ = cr(JAW_PTS)
DOME_D, DOME_POLY = cr(DOME_PTS)
EAR_L_D, EAR_L_POLY = cr(EAR_L_PTS); EAR_R_D, EAR_R_POLY = cr(EAR_R_PTS)
EAR_IN_D = ' '.join(cr(p)[0] for p in [EAR_IN_L, mirror(EAR_IN_L), EAR_IN_L2, mirror(EAR_IN_L2)])

# beard: short and neat, a clean cheek line from the sideburn down to the moustache's corners, full along the jaw and under the chin
_BT = [(29.6, 50.6), (30.3, 54.6), (31.7, 58.4), (33.8, 61.4), (36.4, 63.5), (39.4, 64.6), (42.4, 64.4), (45.2, 63.6), (48.0, 63.5), (50.0, 63.6)]
BEARD_TOP = _BT + mirror(_BT[-2::-1])
BT_D, BT_POLY = cr(BEARD_TOP)
BEARD_POLY = np.vstack([BT_POLY, [(71.5, 87), (50, 89), (28.5, 87)]])
LIPCUT = ('M41.4 67.8 Q50 69.8 58.6 67.4 Q57.0 74.4 50 74.8 Q43.0 74.6 41.4 67.8Z' if SMILE == 'A' else
          'M42.0 68.6 Q50 72.2 58.0 68.2 Q56.2 74.2 50 74.6 Q43.8 74.4 42.0 68.6Z')      # only the mouth and lower lip show through
BEARD_D = BT_D + ' L71.5 87 L50 89 L28.5 87Z ' + LIPCUT
# a trimmed moustache that joins the beard at the corners
_MO = [(39.8, 70.0), (40.4, 66.8), (42.2, 64.9), (45.0, 64.0), (47.8, 63.9), (50.0, 64.3), (52.2, 63.9), (55.0, 64.0), (57.8, 64.9), (59.6, 66.6), (60.2, 69.6),
       (58.6, 68.2), (55.8, 67.6), (53.0, 67.8), (50.0, 68.2), (47.0, 67.8), (44.2, 67.8), (41.4, 68.6)]
MO_D, MO_POLY = cr(_MO, True, t=.8)

# ------------------------------------------------------------------ texture bake
rnd = random.Random(1936)

def skin_png(out):
    """procedural toon skin: flat SKIN with a faint smooth mottle (no photo)"""
    P = PPU; rng = np.random.default_rng(17)
    lo = cv2.GaussianBlur(rng.standard_normal((100 * P, 100 * P)).astype(np.float32), (0, 0), 1.6 * P); lo /= lo.std() + 1e-6
    hi = cv2.GaussianBlur(rng.standard_normal((100 * P, 100 * P)).astype(np.float32), (0, 0), .2 * P); hi /= hi.std() + 1e-6
    col = np.zeros((100 * P, 100 * P, 3), np.float32) + SKIN
    col = np.clip(col * (1 + .022 * lo + .01 * hi)[..., None], 0, 255)
    em = mask([EAR_L_POLY, EAR_R_POLY])
    col = col * (1 - em[..., None] * .26) + np.array(FLUSH, np.float32) * em[..., None] * .26
    alpha = np.maximum(mask([FACE_POLY]), em)
    Image.fromarray(np.dstack([col, alpha * 255]).astype(np.uint8), 'RGBA').save(out)

def stubble(y0, y1, n, x_in=4.2):
    """the shaved sides: tiny dots just inside the head's edge, thinning towards the front"""
    out = []
    for side in (-1, 1):
        k = 0
        while k < n:
            y = rnd.uniform(y0, y1)
            pts = DOME_POLY[(DOME_POLY[:, 0] - 50) * side > 0]
            ex = pts[np.argmin(np.abs(pts[:, 1] - y))][0]
            d = abs(rnd.gauss(0, x_in * .5))
            if d > x_in: continue
            x = ex - side * (d + .3); k += 1
            out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rnd.uniform(.1, .17):.2f}" fill-opacity="{(1 - d / x_in) * rnd.uniform(.25, .5):.2f}"/>')
    return f'<g fill="#5d4a40">' + ''.join(out) + '</g>'

def face_shading(hat):
    S1, S2, HI, FL = rgb(SKIN_S1), rgb(SKIN_S2), rgb(SKIN_HI), rgb(FLUSH)
    if hat:
        top = f'''<path d="M27 40 Q50 35.4 73 40 L73 46 Q50 47.2 27 46Z" fill="#5a2a22" opacity=".36" filter="url(#b1)"/>
 <ellipse cx="29.8" cy="46" rx="2.2" ry="4.2" fill="{STUB}" opacity=".42" filter="url(#b05)"/>
 <ellipse cx="70.2" cy="46" rx="2.2" ry="4.2" fill="{STUB}" opacity=".42" filter="url(#b05)"/>
 {stubble(42.5, 51, 40, 3.0)}'''
    else:
        top = f'''<ellipse cx="30.4" cy="36" rx="3.6" ry="11" fill="{S1}" opacity=".42" filter="url(#b2)"/>
 <ellipse cx="69.6" cy="36" rx="3.6" ry="11" fill="{S1}" opacity=".5" filter="url(#b2)"/>
 <path d="M28.2 34 Q29.4 44 31.0 50.6 L35.0 50.6 Q33.6 44 33.4 34 Q31.6 30.4 28.2 34Z M71.8 34 Q70.6 44 69.0 50.6 L65.0 50.6 Q66.4 44 66.6 34 Q68.4 30.4 71.8 34Z" fill="{STUB}" opacity=".5" filter="url(#b1)"/>
 {stubble(33, 51, 230, 5.4)}
 <ellipse cx="45.6" cy="29.0" rx="11" ry="4.6" fill="{HI}" opacity=".7" filter="url(#b2)"/>
 <ellipse cx="44.0" cy="27.4" rx="4.4" ry="1.8" fill="#fff6ee" opacity=".55" filter="url(#b05)"/>
 <ellipse cx="50" cy="37.4" rx="13" ry="3.0" fill="{S1}" opacity=".14" filter="url(#b2)"/>'''
    return f'''<g clip-path="url(#cf)">
 <ellipse cx="68.6" cy="58" rx="3.6" ry="12" fill="{S1}" opacity=".3" filter="url(#b2)"/>
 {top}
 <ellipse cx="42" cy="50.0" rx="5.4" ry="2.4" fill="{S2}" opacity=".26" filter="url(#b1)"/>
 <ellipse cx="58" cy="50.0" rx="5.4" ry="2.4" fill="{S2}" opacity=".3" filter="url(#b1)"/>
 <ellipse cx="46.8" cy="50.4" rx="1.8" ry="1.5" fill="{S2}" opacity=".42" filter="url(#b05)"/>
 <ellipse cx="53.2" cy="50.4" rx="1.8" ry="1.5" fill="{S2}" opacity=".46" filter="url(#b05)"/>
 <ellipse cx="38.6" cy="56.2" rx="4.8" ry="2.5" fill="{HI}" opacity=".5" filter="url(#b1)"/>
 <ellipse cx="61.4" cy="56.2" rx="4.6" ry="2.4" fill="{HI}" opacity=".4" filter="url(#b1)"/>
 <ellipse cx="37.2" cy="58.6" rx="5.8" ry="3.6" fill="{FL}" opacity=".54" filter="url(#b2)"/>
 <ellipse cx="62.8" cy="58.6" rx="5.8" ry="3.6" fill="{FL}" opacity=".54" filter="url(#b2)"/>
 <ellipse cx="50" cy="61.4" rx="4.0" ry="2.6" fill="{FL}" opacity=".62" filter="url(#b1)"/>
 <path d="M53.2 54.4 Q54.0 57.6 54.2 60.4" stroke="{S1}" stroke-width="2.4" fill="none" opacity=".5" filter="url(#b05)"/>
 <path d="M50.4 53.4 Q50.6 57.6 50.6 60.4" stroke="{HI}" stroke-width="1.8" fill="none" opacity=".6" filter="url(#b05)"/>
 <ellipse cx="49.6" cy="61.6" rx="2.0" ry="1.3" fill="#fff4ea" opacity=".5" filter="url(#b05)"/>
 <path d="{BEARD_D}" fill="url(#gbeard)" fill-rule="evenodd" filter="url(#b03)"/>
 <ellipse cx="50" cy="{73.6 if SMILE == 'A' else 72.4}" rx="6.0" ry="1.6" fill="#d98a82" opacity=".9" filter="url(#b03)"/>
 <ellipse cx="50" cy="{73.3 if SMILE == 'A' else 72.0}" rx="3.4" ry=".6" fill="#f2b8ae" opacity=".6" filter="url(#b03)"/>
 {beard_strands()}
 {stubble_edge()}
 <path d="M30.6 66 Q31.4 76 37 81.6 M69.4 66 Q68.6 76 63 81.6" stroke="{B_DD}" stroke-width="2.6" fill="none" opacity=".26" filter="url(#b1)"/>
 <ellipse cx="50" cy="78.2" rx="7.0" ry="2.6" fill="{B_W}" opacity=".32" filter="url(#b1)"/>
 <ellipse cx="50" cy="76.0" rx="3.0" ry="1.2" fill="{B_W}" opacity=".36" filter="url(#b05)"/>
</g>'''

def beard_flow(x, y):
    if y < 64 and abs(x - 50) > 13: dx, dy = (x - 50) * .02, 1                # cheeks / sideburns: straight down
    else: dx, dy = (x - 50) * .045, 1                                         # jaw and chin: down and a little out
    L = math.hypot(dx, dy); return dx / L, dy / L

def _lips(x, y): return abs(x - 50) < 8.2 - max(0, y - 71) * 1.4 and 68.2 < y < 73.4
def beard_strands():
    """short and trimmed: many small strands, a lighter strawberry blond at the chin"""
    def acc(bias, x, y, r):
        if _lips(x, y): return False
        if bias == 1: return r.random() < max(0, (y - 70) / 9) + (.25 if abs(x - 50) < 8 else 0)
        if bias == 2: return r.random() < max(0, (y - 74) / 7) + (.2 if abs(x - 50) < 6 and y > 74 else 0)
        if bias == 3: return r.random() > max(0, (y - 74) / 9)
        return True
    L = [(B_DD, .45, 170, (1.4, 2.6), (.35, .7), 3), (B_D, .6, 230, (1.4, 2.6), (.35, .7), 0), (B_M, .75, 250, (1.3, 2.4), (.3, .65), 0),
         (B_L, .8, 200, (1.2, 2.2), (.28, .55), 0), (B_LL, .82, 160, (1.0, 2.0), (.25, .5), 1), (B_W, .78, 90, (.9, 1.8), (.2, .4), 2)]
    F = [(B_DD, .4, .24, 200, (.8, 1.6)), (B_W, .5, .2, 160, (.8, 1.6))]
    return strands(rnd, BEARD_POLY, beard_flow, L, F, (28, 48, 72, 89), acc)

def stubble_edge():
    """short hairs over the beard's upper edge: neat but soft"""
    out = []
    for _ in range(170):
        i = rnd.randrange(len(BT_POLY)); x, y = BT_POLY[i]; x += rnd.gauss(0, .4); y += rnd.uniform(-.6, .6)
        if abs(x - 50) < 11 and y < 65: continue
        ux, uy = beard_flow(x, y); ln = rnd.uniform(.5, 1.1)
        out.append(f'M{x:.2f} {y:.2f} l{ux * ln:.2f} {uy * ln:.2f}')
    return f'<path d="{" ".join(out)}" stroke="{B_M}" stroke-opacity=".5" stroke-width=".28" stroke-linecap="round" fill="none"/>'

def bake_svg(hat):
    skin = du(T + 'r_skin.png')
    cap = ''; defs_extra = ''
    if hat:   # Piggy's cap, painted: a black crown (lighter at the top, darkest above the brim), a grey-black brim, a dark button
        cap = f'''<path d="{CROWN_FILL}" fill="url(#gcrown)"/>
<g clip-path="url(#cc)">
 <path d="{CROWN_FILL}" fill="url(#gcrownx)"/>
 <ellipse cx="45" cy="27.4" rx="11" ry="3.6" fill="#55545c" opacity=".45" filter="url(#b2)"/>
</g>
<path d="{BRIM_FILL}" fill="url(#gbrim)"/>
<g clip-path="url(#cb)"><path d="{BRIM_FILL}" fill="url(#gbrimx)"/><ellipse cx="46" cy="39.8" rx="10" ry="1.0" fill="#6e6f78" opacity=".45" filter="url(#b05)"/></g>
<path d="{BUTTON_FILL}" fill="#242329"/>'''
        defs_extra = f'''<clipPath id="chat"><path d="{CROWN_FILL}"/><rect x="0" y="39" width="100" height="61"/></clipPath><clipPath id="cc"><path d="{CROWN_FILL}"/></clipPath><clipPath id="cb"><path d="{BRIM_FILL}"/></clipPath>
 <linearGradient id="gcrown" gradientUnits="userSpaceOnUse" x1="0" y1="23.6" x2="0" y2="41"><stop offset="0" stop-color="#313036"/><stop offset=".25" stop-color="#2c2b32"/><stop offset=".5" stop-color="#25242a"/><stop offset=".75" stop-color="#17161a"/><stop offset="1" stop-color="#121114"/></linearGradient>
 <linearGradient id="gcrownx" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="72" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".22" stop-color="#000" stop-opacity=".1"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
 <linearGradient id="gbrim" gradientUnits="userSpaceOnUse" x1="0" y1="36.5" x2="0" y2="44"><stop offset="0" stop-color="#3b3b43"/><stop offset=".5" stop-color="#3c3d44"/><stop offset="1" stop-color="#2a2a30"/></linearGradient>
 <linearGradient id="gbrimx" gradientUnits="userSpaceOnUse" x1="25" y1="0" x2="75" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset=".16" stop-color="#000" stop-opacity=".2"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".84" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>'''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{' '.join(map(str, BOX))}">
<defs>
 {BAKE_DEFS}
 <clipPath id="cf"><path d="{FACE_D}"/></clipPath>
 <linearGradient id="gbeard" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="85"><stop offset="0" stop-color="#7c5333"/><stop offset=".4" stop-color="#93663f"/><stop offset=".74" stop-color="#b08256"/><stop offset="1" stop-color="#cfa577"/></linearGradient>
 {defs_extra}
</defs>
<g{' clip-path="url(#chat)"' if hat else ''}>
<image href="{skin}" x="0" y="0" width="100" height="100"/>
<path d="M{EAR_L_D[1:]} M{EAR_R_D[1:]}" fill="none" stroke="{rgb(SKIN_S2)}" stroke-width="1.6" opacity=".4" filter="url(#b05)"/>
{face_shading(hat)}
</g>
{cap}
</svg>'''

def moustache_svg():
    x, y, w, h = MBOX
    def mflow(px, py):
        s = 1 if px >= 50 else -1; dx, dy = s * (.5 + abs(px - 50) * .05), 1
        L = math.hypot(dx, dy); return dx / L, dy / L
    st = strands(rnd, MO_POLY, mflow, [(B_DD, .45, 50, (1.2, 2.2), (.3, .6), 0), (B_D, .65, 70, (1.2, 2.2), (.3, .6), 0), (B_M, .8, 80, (1.1, 2.0), (.28, .55), 0),
                                       (B_L, .85, 70, (1.0, 1.8), (.24, .46), 0), (B_LL, .85, 46, (.8, 1.6), (.2, .4), 0)],
                 [(B_W, .5, .2, 50, (.8, 1.6))], (38, 63, 62, 71), lambda *a: True)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}">
<defs>{BAKE_DEFS}<clipPath id="cm"><path d="{MO_D}"/></clipPath>
<linearGradient id="gm" gradientUnits="userSpaceOnUse" x1="0" y1="64" x2="0" y2="69"><stop offset="0" stop-color="#ae875f"/><stop offset="1" stop-color="#d0aa80"/></linearGradient></defs>
<path d="{MO_D}" fill="url(#gm)" filter="url(#b03)"/>
<g clip-path="url(#cm)">{st}</g>
<path d="M44 68.0 Q50 68.8 56 67.8" stroke="#6a4222" stroke-width=".5" fill="none" opacity=".35" filter="url(#b03)"/>
</svg>'''

# ------------------------------------------------------------------ final svg
DEFS = '''<radialGradient id="avIris" fx=".4" fy=".36"><stop offset=".08" stop-color="#fff"/><stop offset=".13" stop-color="#141a1f"/><stop offset=".38" stop-color="#141a1f"/><stop offset=".48" stop-color="#4d6a7c"/><stop offset=".7" stop-color="#7f97a6"/><stop offset=".86" stop-color="#94a7b1"/><stop offset="1" stop-color="#29353d"/></radialGradient>
<linearGradient id="avTe" x2="0" y2="1"><stop offset=".64" stop-color="#fffaf0"/><stop offset=".74" stop-color="#7a2e2a"/></linearGradient>
<linearGradient id="avGr" x2="0" y2="1"><stop offset=".4" stop-color="#fffaf0"/><stop offset=".48" stop-color="#4a1b1b"/><stop offset=".74" stop-color="#4a1b1b"/><stop offset=".86" stop-color="#c8564d"/></linearGradient>
<linearGradient id="avMo" x2="0" y2="1"><stop offset=".22" stop-color="#fffaf0"/><stop offset=".28" stop-color="#4a1b1b"/><stop offset=".7" stop-color="#4a1b1b"/><stop offset=".8" stop-color="#c8564d"/></linearGradient>'''
# a navy quarter-zip, open at the neck (v2, simpler so it reads small): the navy zip collar, one burgundy collar inside it, a hint of pink shirt
NAVY = '#26304f'; NAVY_D = '#1a2139'; NAVY_L = '#36426a'; BURG = '#7c1e2c'; PINK = '#c99aa8'; PINK_D = '#a87888'
BODY = f'''<path d="M5 104 Q7 89.6 29 86.6 Q40 85.6 50 85.6 Q60 85.6 71 86.6 Q93 89.6 95 104Z" fill="{NAVY}" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M29.6 88.2 Q22.4 94 18.6 104 M70.4 88.2 Q77.6 94 81.4 104" fill="none" stroke="{NAVY_D}" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
<path d="M8 96 Q14 91 24 88.6 M92 96 Q86 91 76 88.6" fill="none" stroke="{NAVY_L}" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
<path d="M38.4 73 L37.8 88.4 Q50 93.8 62.2 88.4 L61.6 73Z" fill="#e3a68b" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M38.2 81.4 Q50 86.4 61.8 81.4 L62.0 87.4 Q50 92.2 38.0 87.4Z" fill="#c4826a" opacity=".42"/>
<path d="M36.6 84.2 Q50 92.2 63.4 84.2 L65.2 90.6 Q50 99.6 34.8 90.6Z" fill="{BURG}" stroke="{INK}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M37.8 86.6 L35.0 94.8 Q42.4 97.8 48.2 99.6 L50 95.0Z M62.2 86.6 L65.0 94.8 Q57.6 97.8 51.8 99.6 L50 95.0Z" fill="{BURG}" stroke="{INK}" stroke-width="1.7" stroke-linejoin="round"/>
<path d="M47.6 97.4 L50 95.2 L52.4 97.4 L51.4 101.4 L48.6 101.4Z" fill="{PINK}" opacity=".9"/>
<path d="M27.6 82.0 Q23.6 90.0 29.4 96.0 Q38.6 102.4 48.8 104 L49.4 100.6 Q40.8 98.6 35.8 92.4 Q33.2 88.4 33.8 83.0 Q30.8 81.0 27.6 82.0Z M72.4 82.0 Q76.4 90.0 70.6 96.0 Q61.4 102.4 51.2 104 L50.6 100.6 Q59.2 98.6 64.2 92.4 Q66.8 88.4 66.2 83.0 Q69.2 81.0 72.4 82.0Z" fill="{NAVY}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>
<path d="M28.6 86.6 Q31.0 94.8 43.6 99.8 M71.4 86.6 Q69.0 94.8 56.4 99.8" fill="none" stroke="{NAVY_D}" stroke-width=".8" stroke-linecap="round" opacity=".8"/>
<path d="M34.8 85.6 Q34.8 90.6 38.8 95.0 Q43.0 98.8 49.0 100.6 M65.2 85.6 Q65.2 90.6 61.2 95.0 Q57.0 98.8 51.0 100.6" fill="none" stroke="#a2aac0" stroke-width=".6" stroke-linecap="round" opacity=".6"/>'''

def head_inner(hat):
    m = MOUTH['rest']
    eyes = (f'<g id="avEyes" transform="translate(0 {EYE_DY}) translate(0 54) scale(1 {EYE_S}) translate(0 -54)">'
            f'<ellipse id="avEyeL" cx="42" cy="54" rx="2.15" ry="2.9" fill="url(#avIris)"/><ellipse id="avEyeR" cx="58" cy="54" rx="2.15" ry="2.9" fill="url(#avIris)"/></g>')
    mo = bake(moustache_svg(), 'r_mo', MBOX, tppu=10, q=80)
    feats = f'''<path d="{CROW}" fill="none" stroke="#9a4c3c" stroke-width=".7" stroke-linecap="round" opacity=".3"/>
<path d="{UNDER}" fill="none" stroke="#6e3428" stroke-width="1" stroke-linecap="round" opacity=".42"/>
<path d="{CHEEKS}" fill="none" stroke="#9a4c3c" stroke-width=".8" stroke-linecap="round" opacity=".22"/>
{eyes}
<path d="{LIDS}" fill="none" stroke="{INK}" stroke-width="1.9" stroke-linecap="round"/>
<path d="{NOSE}" fill="none" stroke="{INK}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
<path id="avBrows" d="{BROWS['neutral']}" fill="none" stroke="{BROW}" stroke-width="2.3" stroke-linecap="round"/>'''
    x, y, w, h = MBOX
    tail = f'''<path id="avMouth" d="{m[0]}" fill="{m[1]}" stroke="{INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<image href="data:image/webp;base64,{base64.b64encode(mo).decode()}" x="{x}" y="{y}" width="{w}" height="{h}"/>
<path id="avSweat" d="{'M66.4 43.0 q2.4 4.0 0 5.6 q-2.4 -1.6 0 -5.6z' if hat else 'M66.4 35.6 q2.4 4.0 0 5.6 q-2.4 -1.6 0 -5.6z'}" fill="#8fd3ff" stroke="{INK}" stroke-width="1.4" opacity="0"/>'''
    ear_in = f'<path d="{EAR_IN_D}" fill="none" stroke="{INK}" stroke-width="1" stroke-linecap="round" opacity=".4"/>'
    if not hat:
        return f'''<path d="{EAR_L_D} {EAR_R_D} {JAW_D} {DOME_D}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
{ear_in}
<path d="{FOREHEAD}" fill="none" stroke="#9a4c3c" stroke-width=".7" stroke-linecap="round" opacity=".12"/>
<path d="{SHINE}" fill="none" stroke="#fffaf2" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>
<path d="{SHINE2}" fill="none" stroke="#fffaf2" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>
{feats}
{tail}'''
    lx, ly, lw, lh = LOGO
    logo = base64.b64encode(open(LOGO_SRC, 'rb').read()).decode()
    return f'''<path d="{EAR_L_D} {EAR_R_D} {JAW_D} {CAP_SIDES}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
{ear_in}
{feats}
<path d="{CAP_INK}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{CAP_SEAM}" fill="none" stroke="{INK}" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
<path d="{CAP_PANELS}" fill="none" stroke="{INK}" stroke-width="1.1" stroke-linecap="round" opacity=".75"/>
<path d="{CAP_STITCH}" fill="none" stroke="#4a4a52" stroke-width=".45" stroke-dasharray="1 .8" stroke-linecap="round" opacity=".55"/>
<path d="{BRIM_STITCH}" fill="none" stroke="#4a4a52" stroke-width=".5" stroke-dasharray="1 .8" stroke-linecap="round" opacity=".55"/>
<image href="data:image/webp;base64,{logo}" x="{lx}" y="{ly}" width="{lw}" height="{lh}" preserveAspectRatio="xMidYMid meet"/>
{tail}'''

def build():
    skin_png(T + 'r_skin.png')
    res = {}
    for hat in (False, True):
        tag = 'r_hat' if hat else 'r'
        webp = bake(bake_svg(hat), tag, BOX, tppu=int(os.environ.get('TPPU', 5)), q=int(os.environ.get('Q', 76)))
        svg = avatar_svg(DEFS, BODY, head_inner(hat), webp, BOX, HEAD_DY)
        open(OUTD + ('avatar-hat.svg' if hat else 'avatar.svg'), 'w').write(svg)
        res[tag] = dict(webp=len(webp), **stats(svg))
    js = presets_js('Ryan', MOUTH, BROWS,
        'Face: eyes 42/58 at y=51 (static #avEyes transform, a smiling squint), brows ~y44.4-48 (clear of the cap bill), mouth ~y67-73 under the moustache overlay image, beard chin ~y82.8; rest = ' + ('the crew grin (A).' if SMILE == 'A' else 'his warm closed smile (B).'))
    js = js.replace("AV.addArt('ryan',", "AV.addArt('piggy',")   # the golfer id stays 'piggy' (v1.35)
    open(OUTD + 'av-presets.js', 'w').write(js)
    print(json.dumps(res))

if __name__ == '__main__':
    build()
