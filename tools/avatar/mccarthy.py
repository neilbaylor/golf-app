"""McCarthy (adult, full copper beard, dark brown hair) - sticker-book avatar in Neil's style, two versions: no hat / cream A-frame cap
with a navy brim band and a navy crest (a griffin rampant on a coronet) over "1912". Drawn by hand in the 100-unit frame
(eyes 42/58, y=51 shown) from Neil's photos (the no-hat hair follows the front photo): NO photo pixels go into the art (the skin is a
procedural tint + painted shading, not a warped photo as for Hunter / Sean).
v2 (Neil 16 Dec, "keep refining"): shorter messier hair (swoop up and to the viewer's left, receding right temple, short tapered
sides), a fuller copper beard and moustache, a longer square jaw, fairer skin with freckles, hooded eyes, straighter lighter brows,
a warmer oatmeal hoodie with softer hood lines, and a heraldic crest that reads as a creature on a crown.
v3 (Neil: "the V1 hat is better but I like this face better", "V2 hat logo is better"): the v1 cap exactly (crown, seams, the navy
brim band with stitching) with the v2 crest scaled onto its front panel, on the v2 face.
Writes avatars/mccarthy/{avatar.svg, avatar-hat.svg, av-presets.js} (or $MCC_OUT); scratch files go to $MCC_TMP (default /tmp/mccarthy_av/).
$MCC_HAIR = A (default: the swoop) | B (the same swoop, choppier tufts and a higher quiff).
usage: python3 tools/avatar/mccarthy.py   then python3 tools/crew_integrate.py && python3 tools/build.py"""
import math, random, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
_mk = os.makedirs; os.makedirs = lambda *a, **k: None   # avlib makes its old work folder at import: not wanted here
import avlib
from avlib import *
os.makedirs = _mk

R = os.path.dirname(os.path.dirname(HERE))
WHO = 'mccarthy'; OUTD = os.environ.get('MCC_OUT') or os.path.join(R, 'avatars', WHO); OUTD = OUTD.rstrip('/') + '/'; os.makedirs(OUTD, exist_ok=True)
T = os.environ.get('MCC_TMP', '/tmp/mccarthy_av/'); os.makedirs(T, exist_ok=True); avlib.T = T
HAIR_OPT = os.environ.get('MCC_HAIR', 'A').upper()
def _render(svg_path, png, w, h, transparent=False):
    run(['node', os.path.join(HERE, 'render.js'), svg_path, png, str(w), str(h)] + (['1'] if transparent else []))
avlib.render = _render

BOX = (17, 10, 66, 77)
MBOX = (37, 61.5, 26, 10)          # the moustache overlay (drawn over #avMouth, as JT's)
EYE_DY = -3; EYE_S = .66; HEAD_DY = -1.5
NAVY = '#1b2440'; CREAM = '#e9e1d0'; BRIM = '#161a26'

# ------------------------------------------------------------------ palette
SKIN = (246, 198, 172); SKIN_HI = (254, 224, 204); SKIN_S1 = (232, 170, 142); SKIN_S2 = (206, 138, 112)
FLUSH = (234, 112, 100); FRECK = '#c47a5c'
H_BASE = ('#5e412c', '#4d3524', '#3f2b1d')          # dark brown, warm highlights
H_DD = '#26180f'; H_D = '#3e2a1c'; H_M = '#5f422d'; H_L = '#86613f'; H_LL = '#a87f56'; H_SIDE = '#7a5f4a'
BROW = '#c7834c'
B_DD = '#8a3f18'; B_D = '#b0562a'; B_M = '#cc7036'; B_L = '#e0904e'; B_LL = '#efc08a'; B_W = '#f7deb0'   # copper beard, strawberry blonde at the chin

# ------------------------------------------------------------------ geometry (head-local units)
# a longer face with a broad, square jaw under the full beard (chin y84.4 local, clear of the name tag)
_J = [(29.9, 54), (29.7, 61.0), (29.9, 67.4), (30.9, 73.6), (33.2, 78.8), (37.6, 82.6), (43.6, 84.2), (50, 84.4)]
JAW_PTS = _J + mirror(_J[-2::-1])
FACE_PTS = [(30.4, 40), (29.9, 47)] + _J[1:] + mirror(_J[-2:0:-1]) + [(70.1, 47), (69.6, 40), (67.4, 31), (50, 27.4), (32.6, 31)]
EAR_L_PTS = [(30.0, 50.0), (27.9, 48.4), (25.7, 48.4), (24.2, 49.9), (23.8, 52.7), (24.0, 55.7), (24.9, 58.5), (26.3, 60.8), (28.1, 62.0), (30.0, 61.6)]
EAR_R_PTS = mirror(EAR_L_PTS)
EAR_IN_L = [(27.0, 51.4), (26.1, 53.6), (26.3, 56.4), (27.4, 58.4), (28.8, 58.9)]
EAR_IN_L2 = [(25.5, 50.8), (27.1, 50.1), (28.9, 50.8)]

# hair (the front photo): short, a messy swoop up and over to the viewer's left, the front lifting into a loose quiff on the left;
# a clear receding temple on the viewer's right; the left side lower, tight above the ear; short sides close to the head
if HAIR_OPT == 'B':
    _TOP = [(30.4, 27.0), (31.6, 23.6), (33.4, 21.0), (35.2, 20.4), (36.4, 18.6), (39.0, 18.4), (40.6, 19.6), (42.6, 18.8), (45.2, 19.6),
            (46.8, 20.8), (49.0, 20.4), (51.8, 21.8), (54.0, 21.6), (56.6, 22.8), (58.8, 22.4), (61.0, 23.8), (63.2, 23.0), (65.4, 25.0), (67.4, 26.0)]
else:
    _TOP = [(30.4, 27.0), (32.0, 24.0), (34.2, 21.8), (36.8, 20.6), (39.6, 20.0), (42.6, 20.0), (45.6, 20.6), (48.6, 21.6), (51.6, 22.2),
            (54.6, 22.6), (57.4, 23.2), (60.0, 24.0), (62.4, 24.4), (64.6, 25.4), (66.6, 26.2)]
HAIR_OUT = [(30.6, 52.0), (30.0, 48.0), (29.6, 43.4), (29.2, 38.6), (29.0, 34.4), (29.4, 30.4)] + _TOP + \
           [(68.2, 28.0), (69.4, 30.6), (70.2, 34.0), (70.6, 38.4), (70.6, 43.4), (70.2, 48.0), (69.6, 52.0)]
HAIR_IN = [(69.6, 52.0), (69.3, 48.0), (68.9, 44.0), (68.6, 40.6), (68.0, 37.4), (66.8, 34.4), (65.0, 32.6), (62.8, 33.0), (60.2, 33.8),
           (57.4, 34.6), (54.4, 35.6), (51.2, 36.0), (48.0, 37.0), (44.8, 37.8), (41.6, 38.6), (38.6, 39.6), (36.0, 41.0), (34.0, 42.8),
           (32.4, 45.2), (31.2, 48.2), (30.6, 52.0)]
HAIR_LINES = ('M62.6 33.4 C60.4 29.0 55.2 25.2 47.6 22.8 M56.6 34.8 C54.4 30.6 49.6 27.2 42.0 24.8 M50.4 36.2 C48.2 32.4 43.6 28.8 36.6 26.8 '
              'M44.2 37.8 C42.0 34.6 38.6 32.0 33.4 30.8 M66.0 30.4 C65.2 28.4 63.6 27.0 61.6 26.2 M38.0 39.4 C36.2 37.4 34.0 36.2 31.2 36.0')
FLY = ('M40.4 20.2 Q39.4 17.4 36.6 16.8 M46.6 20.8 Q46.6 18.2 44.6 16.8 M57.6 23.3 Q58.8 20.8 61.2 20.4 M64.2 25.0 Q66.8 22.8 69.4 23.4'
       if HAIR_OPT != 'B' else
       'M39.0 18.4 Q38.0 15.6 35.0 15.2 M45.2 19.6 Q45.4 16.8 43.2 15.6 M56.6 22.8 Q57.8 20.2 60.4 19.8 M63.2 23.0 Q65.8 20.6 68.6 21.2 M33.4 21.0 Q31.0 19.6 28.8 20.6')
SIDE_FADE = 'M31.0 45.0 Q30.4 47.8 30.8 50.6 M69.0 45.0 Q69.6 47.8 69.2 50.6'

LIDS = 'M37.6 50.4 Q42 48.1 46.4 50.0 M53.6 50.0 Q58 48.1 62.4 50.4'
HOOD = 'M37.0 48.7 Q42 46.9 47.0 48.5 M53.0 48.5 Q58 46.9 63.0 48.7'     # a soft fold above the lids: slightly hooded eyes
CROW = 'M36.2 51.0 l-1.8 -1.0 M36.2 52.4 l-2.1 .1 M36.4 53.8 l-1.7 1.0 M63.8 51.0 l1.8 -1.0 M63.8 52.4 l2.1 .1 M63.6 53.8 l1.7 1.0'
UNDER = 'M38.6 53.6 Q42 54.8 45.4 53.4 M54.6 53.4 Q58 54.8 61.4 53.6'
CHEEKS = 'M39.0 56.2 Q42.2 57.8 45.4 56.4 M54.6 56.4 Q57.8 57.8 61.0 56.2'
NOSE = ('M52.8 55.4 Q53.3 57.2 53.5 58.8 '
        'M46.8 59.8 Q43.7 60.3 43.8 62.1 Q44.4 63.7 46.9 63.3 '
        'M53.2 59.8 Q56.3 60.3 56.2 62.1 Q55.6 63.7 53.1 63.3 '
        'M47.3 63.6 Q50 64.7 52.7 63.6')

BROWS = {   # ginger, fairly straight
    'neutral': 'M35.8 46.8 Q40.8 45.9 46.2 46.3 M53.8 46.3 Q59.2 45.9 64.2 46.8',
    'focus':   'M35.8 46.2 Q40.8 45.9 46.2 47.4 M53.8 47.4 Q59.2 45.9 64.2 46.2',
    'up':      'M35.8 45.0 Q40.8 43.6 46.2 44.0 M53.8 44.0 Q59.2 43.6 64.2 45.0',
    'sad':     'M35.8 47.4 Q40.8 47.2 46.2 45.4 M53.8 45.4 Q59.2 47.2 64.2 47.4',
    'happy':   'M35.8 46.0 Q40.8 44.8 46.2 45.1 M53.8 45.1 Q59.2 44.8 64.2 46.0',
}
# the mouth sits under the moustache (the same frame as JT's): rest = the big friendly grin, top teeth showing
MOUTH = {
    'rest':   ('M40.0 67.4 Q50 69.4 60.0 67.0 Q58.4 72.8 50.0 73.2 Q41.6 72.9 40.0 67.4Z', 'url(#avTe)'),
    'closed': ('M43.2 69.4 Q50 71.6 56.8 69.0', 'none'),
    'small':  ('M45.5 69.7 Q50 75 54.5 69.7 Q50 70.8 45.5 69.7Z', 'url(#avMo)'),
    'wide':   ('M42.4 68.9 Q50 80.7 57.6 68.9 Q50 71 42.4 68.9Z', 'url(#avMo)'),
    'o':      ('M47.1 71.8 a2.9 3.6 0 1 0 5.8 0 a2.9 3.6 0 1 0 -5.8 0Z', 'url(#avMo)'),
    'ee':     ('M42.8 69.1 Q50 75.4 57.2 69.1 Q50 70.7 42.8 69.1Z', 'url(#avMo)'),
    'grin':   ('M39.0 66.8 Q50 69.0 61.0 66.4 Q59.4 75.0 50.0 75.4 Q40.8 75.0 39.0 66.8Z', 'url(#avGr)'),
    'frown':  ('M43.9 73.3 Q50 68.8 56.1 73.3', 'none'),
    'shock':  ('M46 72.7 a4 5.1 0 1 0 7.9 0 a4 5.1 0 1 0 -7.9 0Z', 'url(#avMo)'),
    'tight':  ('M44.1 70.8 Q47.3 69.9 50 70.7 T55.9 70.3', 'none'),
    'wobble': ('M42.8 71 q1.8 -1.9 3.6 0 t3.6 0 t3.6 0 t3.6 0', 'none'),
}
MOUTH = {k: MOUTH[k] for k in NEIL_MOUTH}

# ------------------------------------------------------------------ hat (v3, Neil 16 Dec: "the V1 hat is better"): the v1 cap exactly -
# a cream A-frame (one front panel, no centre seam), a navy brim band with stitching curving down at the sides; the v2 crest on it
CROWN = [(29.2, 41.0), (28.9, 34.6), (30.6, 29.0), (34.6, 24.6), (41.4, 21.6), (50.0, 20.8), (58.6, 21.6), (65.4, 24.6), (69.4, 29.0), (71.1, 34.6), (70.8, 41.0)]
SEAM_D = 'M29.2 41 Q50 35.2 70.8 41'
BRIM_OUT = 'M29.2 41 Q25.6 42.8 25.6 48.2 C31 44.4 39.6 42.6 50 42.6 C60.4 42.6 69 44.4 74.4 48.2 Q74.4 42.8 70.8 41'
BRIM_D = BRIM_OUT + ' Q50 35.2 29.2 41Z'
CAP_SEAMS = 'M40.8 22.0 Q37.0 29.6 36.4 38.6 M59.2 22.0 Q63.0 29.6 63.6 38.6'
BRIM_STITCH = 'M28.0 43.8 C34.4 41.4 41.8 40.6 50 40.6 C58.2 40.6 65.6 41.4 72.0 43.8 M27.0 46.0 C33.0 42.8 40.6 41.4 50 41.2 C59.4 41.4 67.0 42.8 73.0 46.0'
BUTTON = 'M48.4 21.0 Q50 18.9 51.6 21.0'
# the crest: a griffin rampant facing the viewer's left (beak, a big curled wing up behind, forelegs raised, a tail curling down at
# the right) standing on a coronet with five cream pearls, "1912" in small serif figures under it; all navy embroidery.
# drawn on a 10-unit grid, then scaled onto the front panel
_CS = .9; _CX = 50 - 4.9 * _CS; _CY = 21.8
def _cp(d): return ptrans(d, lambda x, y: (_CX + x * _CS, _CY + y * _CS), nd=2)
CREST_FILL = _cp('M1.6 1.7 C2.0 1.1 2.8 0.9 3.4 1.3 L3.6 0.3 L4.2 1.4 C4.6 2.0 4.6 2.9 4.1 3.5 L3.4 4.3 L2.4 4.0 C2.4 3.6 2.2 3.3 1.8 3.1 '
                 'L1.0 3.3 C1.2 3.0 1.3 2.8 1.2 2.6 C0.8 2.6 0.3 2.8 -0.2 3.2 C-0.1 2.4 0.6 1.8 1.6 1.7 Z '          # head: an open hooked beak to the left, an ear tuft
                 'M2.2 3.9 C3.4 3.3 5.2 3.7 6.1 4.8 C6.9 5.8 6.9 7.1 6.2 7.8 C5.3 8.2 3.9 7.8 3.3 6.9 C2.7 6.1 2.2 5.1 2.2 3.9 Z '   # body
                 'M4.0 3.8 C3.6 2.2 4.4 0.6 6.0 0.1 C7.6 -0.3 9.4 0.4 9.6 1.8 C9.7 2.8 8.8 3.3 8.2 2.8 C8.8 2.6 8.9 1.8 8.3 1.5 L8.4 2.4 '
                 'L7.6 1.8 L7.4 2.9 L6.8 2.3 L6.4 3.4 L5.9 2.8 L5.7 4.0 L6.2 4.6 Z '                                # the wing: rising up behind, curling over, feathered underneath
                 'M7.5 8.6 L8.1 9.6 L7.2 9.3 L6.9 9.9 L6.6 9.0 Z')                                                   # the tail's tuft
CREST_LIMBS = _cp('M3.0 4.5 L1.5 4.7 L1.0 4.1 M3.3 5.3 L1.8 5.9 L1.3 5.4 M4.1 7.3 L3.5 8.9 L2.6 9.1 M5.6 7.5 L6.0 8.9 L5.1 9.1 '
                  'M6.2 6.8 C7.8 6.6 8.9 7.4 8.8 8.3 C8.7 8.9 8.1 9.1 7.6 8.9')
CREST_CUTS = _cp('M4.9 2.8 C5.0 1.5 6.2 0.8 7.6 0.9 M5.4 3.4 C5.6 2.4 6.4 1.8 7.4 1.7 M3.0 3.0 L3.7 2.6 M3.1 3.6 L3.9 3.2')   # cream: feather lines along the wing, neck feathers
CREST_EYE = (round(_CX + 2.6 * _CS, 2), round(_CY + 2.0 * _CS, 2))
CREST_CROWN = 'M45.2 30.2 Q46.9 31.4 47.7 30.0 Q48.9 31.4 50 29.8 Q51.1 31.4 52.3 30.0 Q53.1 31.4 54.8 30.2 L54.2 32.6 Q50 33.4 45.8 32.6Z'
CREST_ORBS = [(45.2, 30.0), (47.7, 29.8), (50.0, 29.6), (52.3, 29.8), (54.8, 30.0)]
CREST_PEARLS = [(47.0, 31.9), (48.5, 32.1), (50.0, 32.2), (51.5, 32.1), (53.0, 31.9)]
def year_d(x0=47.25, y0=34.6, h=1.8, w=1.05, gap=.4):
    """'1912' as stroked serif figures (strokes, like JT's cap wordmark): flagged 1s with a foot, a 9 with a tail, a 2 with a base bar"""
    one = lambda x: f'M{x + .16:.2f} {y0 + .42:.2f} L{x + .6:.2f} {y0:.2f} V{y0 + h:.2f} M{x + .14:.2f} {y0 + h:.2f} H{x + 1.06:.2f}'
    nine = lambda x: (f'M{x + w:.2f} {y0 + .62:.2f} C{x + w:.2f} {y0 + .02:.2f} {x + .04:.2f} {y0 + .02:.2f} {x + .04:.2f} {y0 + .62:.2f} '
                      f'C{x + .04:.2f} {y0 + 1.18:.2f} {x + w:.2f} {y0 + 1.16:.2f} {x + w:.2f} {y0 + .62:.2f} C{x + w:.2f} {y0 + 1.3:.2f} {x + .66:.2f} {y0 + h:.2f} {x + .1:.2f} {y0 + h - .08:.2f}')
    two = lambda x: (f'M{x + .08:.2f} {y0 + .5:.2f} C{x + .2:.2f} {y0 - .08:.2f} {x + w:.2f} {y0 - .02:.2f} {x + w - .04:.2f} {y0 + .56:.2f} '
                     f'C{x + w - .1:.2f} {y0 + .98:.2f} {x + .32:.2f} {y0 + 1.3:.2f} {x + .06:.2f} {y0 + h:.2f} H{x + w + .08:.2f} V{y0 + h - .3:.2f}')
    xs = [x0 + i * (w + gap) for i in range(4)]
    return ' '.join([one(xs[0]), nine(xs[1]), one(xs[2]), two(xs[3])])
# v3 (Neil: "V2 hat logo is better"): the v2 crest scaled to .926 onto the v1 crown's front panel (clear of its top ink), "1912" just above the brim band
CREST_T = "translate(50 36.7) scale(.926) translate(-50 -36.4)"
HL_OUT = [(29.4, 44.0), (29.0, 46.6), (29.6, 49.6), (30.4, 52.2)]
HL_IN = [(30.4, 52.2), (30.8, 49.2), (31.4, 46.6), (32.4, 44.6)]
HR_OUT = mirror(HL_OUT); HR_IN = mirror(HL_IN)

FACE_D, FACE_POLY = cr(FACE_PTS, True)
JAW_D, _ = cr(JAW_PTS)
EAR_L_D, EAR_L_POLY = cr(EAR_L_PTS); EAR_R_D, EAR_R_POLY = cr(EAR_R_PTS)
EAR_IN_D = ' '.join(cr(p)[0] for p in [EAR_IN_L, mirror(EAR_IN_L), EAR_IN_L2, mirror(EAR_IN_L2)])
HO_D, HO_POLY = cr(HAIR_OUT, t=.9); HI_D, HI_POLY = cr(HAIR_IN, t=.8)
HAIR_D = HO_D + ' L' + HI_D[1:] + 'Z'; HAIR_POLY = np.vstack([HO_POLY, HI_POLY])
HAIRLINE_D = cr(HAIR_IN[2:-2], t=.8)[0]
CROWN_D = cr(CROWN)[0] + ' Q50 35.2 29.2 41Z'

# beard: full, up the cheeks into the sideburns, thick along the jaw and under the chin; lips cut out
_BT = [(29.6, 48.6), (30.2, 52.6), (31.4, 56.4), (33.4, 59.6), (36.2, 62.0), (39.6, 63.2), (42.8, 63.2), (45.4, 62.9), (48.0, 62.7), (50.0, 62.8)]
BEARD_TOP = _BT + mirror(_BT[-2::-1])
BT_D, BT_POLY = cr(BEARD_TOP)
BEARD_POLY = np.vstack([BT_POLY, [(71.5, 87), (50, 89), (28.5, 87)]])
LIPCUT = 'M40.6 67.2 Q50 68.8 59.4 66.8 Q58.4 73.6 50 74.3 Q41.6 73.9 40.6 67.2Z'
BEARD_D = BT_D + ' L71.5 87 L50 89 L28.5 87Z ' + LIPCUT
# a full moustache that joins the beard at the corners
_MO = [(39.0, 70.4), (39.6, 67.0), (41.6, 64.6), (44.6, 63.3), (47.6, 63.0), (50.0, 63.5), (52.4, 63.0), (55.4, 63.3), (58.4, 64.6), (60.4, 66.8), (61.0, 70.0),
       (59.2, 68.4), (56.2, 67.4), (53.0, 67.6), (50.0, 68.0), (47.0, 67.6), (43.8, 67.6), (40.8, 68.6)]
MO_D, MO_POLY = cr(_MO, True, t=.8)

# ------------------------------------------------------------------ texture bake
rnd = random.Random(1912)

def skin_png(out):
    """procedural toon skin: flat SKIN with a faint smooth mottle (no photo)"""
    P = PPU; rng = np.random.default_rng(11)
    lo = cv2.GaussianBlur(rng.standard_normal((100 * P, 100 * P)).astype(np.float32), (0, 0), 1.6 * P); lo /= lo.std() + 1e-6
    hi = cv2.GaussianBlur(rng.standard_normal((100 * P, 100 * P)).astype(np.float32), (0, 0), .2 * P); hi /= hi.std() + 1e-6
    col = np.zeros((100 * P, 100 * P, 3), np.float32) + SKIN
    col = np.clip(col * (1 + .025 * lo + .012 * hi)[..., None], 0, 255)
    em = mask([EAR_L_POLY, EAR_R_POLY])
    col = col * (1 - em[..., None] * .24) + np.array(FLUSH, np.float32) * em[..., None] * .24
    alpha = np.maximum(mask([FACE_POLY]), em)
    Image.fromarray(np.dstack([col, alpha * 255]).astype(np.uint8), 'RGBA').save(out)

def hair_flow(x, y):
    if y > 40 and (x < 33 or x > 67): dx, dy = (x - 50) * .01, -1          # short sides, combed up
    elif x > 60 and y < 31: dx, dy = .35, -1                                  # the messy bit over the right temple sticks up
    elif y > 27: dx, dy = -.7 - (64 - x) * .012, -1                           # front: swept up and over to the viewer's left
    else: dx, dy = -1, (x - 42) * .06                                         # top: lying over to the left, the quiff curling down
    L = math.hypot(dx, dy); return dx / L, dy / L

def hair_strands(poly, n=1.0, bbox=(28, 16, 72, 53)):
    L = [(H_DD, .5, int(55 * n), (2.4, 4.8), (.6, 1.1), 0), (H_D, .6, int(55 * n), (2.4, 4.6), (.6, 1.1), 0), (H_M, .75, int(60 * n), (2.2, 4.4), (.6, 1.0), 0),
         (H_L, .8, int(52 * n), (2, 4), (.45, .9), 1), (H_LL, .75, int(32 * n), (1.6, 3.2), (.3, .6), 1)]
    F = [(H_DD, .35, .3, int(70 * n), (1.2, 2.6)), (H_LL, .45, .26, int(55 * n), (1.2, 2.6))]
    def acc(bias, x, y, r):      # warm highlights ride the top of the swoop
        if 32 < x < 68 or y < 40: return bias == 0 or r.random() < (1.0 if y < 30 else .4)
        return bias == 0 and r.random() < .5                               # thinner on the short sides
    return strands(rnd, poly, hair_flow, L, F, bbox, acc)

def beard_flow(x, y):
    if y < 64 and abs(x - 50) > 13: dx, dy = (x - 50) * .02, 1                # cheeks / sideburns: straight down
    else: dx, dy = (x - 50) * .045, 1                                         # jaw and chin: down and a little out
    L = math.hypot(dx, dy); return dx / L, dy / L

def _lips(x, y): return abs(x - 50) < 10.4 - max(0, y - 71) * 1.4 and 66.2 < y < 74.6
def beard_strands():
    def acc(bias, x, y, r):
        if _lips(x, y): return False
        if bias == 1: return r.random() < max(0, (y - 69) / 9) + (.25 if abs(x - 50) < 9 else 0)       # blonder at the chin and under the lip
        if bias == 2: return r.random() < max(0, (y - 73) / 7) + (.2 if abs(x - 50) < 6 and y > 74 else 0)
        if bias == 3: return r.random() > max(0, (y - 74) / 9)                                         # deeper copper up the cheeks
        return True
    L = [(B_DD, .45, 130, (2.4, 4.6), (.45, .9), 3), (B_D, .62, 190, (2.4, 4.4), (.45, .9), 0), (B_M, .78, 210, (2.2, 4.2), (.4, .85), 0),
         (B_L, .82, 170, (2, 3.8), (.35, .7), 0), (B_LL, .85, 150, (1.8, 3.4), (.3, .6), 1), (B_W, .8, 90, (1.4, 2.8), (.25, .5), 2)]
    F = [(B_DD, .4, .26, 170, (1.2, 2.6)), (B_W, .55, .22, 160, (1.2, 2.4))]
    return strands(rnd, BEARD_POLY, beard_flow, L, F, (28, 47, 72, 89), acc)

def stubble_edge():
    """loose hairs over the beard's upper edge so it reads soft, not cut out"""
    out = []
    for _ in range(190):
        i = rnd.randrange(len(BT_POLY)); x, y = BT_POLY[i]; x += rnd.gauss(0, .5); y += rnd.uniform(-1.0, .8)
        if abs(x - 50) < 11 and y < 64.6: continue
        ux, uy = beard_flow(x, y); ln = rnd.uniform(.8, 1.8)
        out.append(f'M{x:.2f} {y:.2f} l{ux * ln:.2f} {uy * ln:.2f}')
    return f'<path d="{" ".join(out)}" stroke="{B_M}" stroke-opacity=".55" stroke-width=".3" stroke-linecap="round" fill="none"/>'

def freckles():
    out = []
    for cx, cy, rx, ry, n in [(40.4, 57.4, 5.0, 2.2, 16), (59.6, 57.4, 5.0, 2.2, 16), (50.0, 58.4, 2.6, 2.2, 7), (50, 43.0, 8, 2.4, 6)]:
        k = 0
        while k < n:
            a = rnd.uniform(0, 2 * math.pi); r = math.sqrt(rnd.random())
            x, y = cx + rx * r * math.cos(a), cy + ry * r * math.sin(a)
            if abs(x - 50) < 2.6 and y > 59.6: continue
            k += 1
            out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{rnd.uniform(.18, .3):.2f}" fill-opacity="{rnd.uniform(.18, .38):.2f}"/>')
    return f'<g fill="{FRECK}">' + ''.join(out) + '</g>'

def face_shading(fringe_shadow=True, brim_shadow=False):
    S1, S2, HI, FL = rgb(SKIN_S1), rgb(SKIN_S2), rgb(SKIN_HI), rgb(FLUSH)
    return f'''<g clip-path="url(#cf)">
 <ellipse cx="68.4" cy="56" rx="3.6" ry="12" fill="{S1}" opacity=".3" filter="url(#b2)"/>
 {f'<path d="{HAIRLINE_D}" fill="none" stroke="#c07a5e" stroke-width="2.4" opacity=".35" filter="url(#b1)"/>' if fringe_shadow else ''}
 {'<path d="M28 40 Q50 36 72 40 L72 45 Q50 46.6 28 45Z" fill="#6a2c22" opacity=".34" filter="url(#b1)"/>' if brim_shadow else ''}
 <ellipse cx="49" cy="40.6" rx="10" ry="2.6" fill="{HI}" opacity=".45" filter="url(#b1)"/>
 <ellipse cx="42" cy="50.0" rx="5.4" ry="2.4" fill="{S2}" opacity=".3" filter="url(#b1)"/>
 <ellipse cx="58" cy="50.0" rx="5.4" ry="2.4" fill="{S2}" opacity=".34" filter="url(#b1)"/>
 <ellipse cx="46.8" cy="50.4" rx="1.8" ry="1.5" fill="{S2}" opacity=".45" filter="url(#b05)"/>
 <ellipse cx="53.2" cy="50.4" rx="1.8" ry="1.5" fill="{S2}" opacity=".5" filter="url(#b05)"/>
 <ellipse cx="39" cy="57.6" rx="4.4" ry="2.4" fill="{HI}" opacity=".5" filter="url(#b1)"/>
 <ellipse cx="61" cy="57.6" rx="4.2" ry="2.3" fill="{HI}" opacity=".4" filter="url(#b1)"/>
 <ellipse cx="37.8" cy="59.2" rx="5.2" ry="3.4" fill="{FL}" opacity=".48" filter="url(#b2)"/>
 <ellipse cx="62.2" cy="59.2" rx="5.2" ry="3.4" fill="{FL}" opacity=".48" filter="url(#b2)"/>
 <ellipse cx="50" cy="61.2" rx="3.8" ry="2.6" fill="{FL}" opacity=".6" filter="url(#b1)"/>
 <path d="M53.2 54.4 Q54.0 57.6 54.2 60.4" stroke="{S1}" stroke-width="2.4" fill="none" opacity=".5" filter="url(#b05)"/>
 <path d="M50.4 53.4 Q50.6 57.6 50.6 60.4" stroke="{HI}" stroke-width="1.8" fill="none" opacity=".6" filter="url(#b05)"/>
 <ellipse cx="49.6" cy="61.4" rx="2.0" ry="1.3" fill="#fff4ea" opacity=".5" filter="url(#b05)"/>
 {freckles()}
 <path d="{BEARD_D}" fill="url(#gbeard)" fill-rule="evenodd" filter="url(#b03)"/>
 <ellipse cx="50" cy="72.4" rx="6.6" ry="1.9" fill="#de8a7e" opacity=".85" filter="url(#b03)"/>
 <ellipse cx="50" cy="71.9" rx="3.6" ry=".7" fill="#f4b6a8" opacity=".6" filter="url(#b03)"/>
 {beard_strands()}
 {stubble_edge()}
 <path d="M30.6 66 Q31.4 76 37 81.6 M69.4 66 Q68.6 76 63 81.6" stroke="{B_DD}" stroke-width="2.6" fill="none" opacity=".22" filter="url(#b1)"/>
 <ellipse cx="50" cy="79.6" rx="7.4" ry="2.8" fill="{B_W}" opacity=".36" filter="url(#b1)"/>
 <ellipse cx="50" cy="76.2" rx="3.4" ry="1.4" fill="{B_W}" opacity=".4" filter="url(#b05)"/>
</g>'''

def bake_svg(hat):
    skin = du(T + 'm_skin.png')
    if not hat:
        clip_hair = f'<clipPath id="ch"><path d="{HAIR_D}"/></clipPath>'
        hair = f'''<path d="{HAIR_D}" fill="url(#ghair)"/>
<g clip-path="url(#ch)" fill="none" stroke-linecap="round">
 <path d="{HAIRLINE_D}" stroke="{H_DD}" stroke-width="2" opacity=".4" filter="url(#b05)"/>
 <ellipse cx="38" cy="23.6" rx="9" ry="3.4" fill="{H_L}" opacity=".5" filter="url(#b2)"/>
 <ellipse cx="55" cy="26" rx="7" ry="2.6" fill="{H_L}" opacity=".35" filter="url(#b2)"/>
 {hair_strands(HAIR_POLY)}
 <ellipse cx="30.2" cy="47" rx="2.2" ry="6.4" fill="{H_SIDE}" opacity=".75" filter="url(#b1)"/>
 <ellipse cx="69.8" cy="47" rx="2.2" ry="6.4" fill="{H_SIDE}" opacity=".75" filter="url(#b1)"/>
 <ellipse cx="30.6" cy="50" rx="1.6" ry="3.4" fill="{rgb(SKIN_S1)}" opacity=".45" filter="url(#b05)"/>
 <ellipse cx="69.4" cy="50" rx="1.6" ry="3.4" fill="{rgb(SKIN_S1)}" opacity=".45" filter="url(#b05)"/>
</g>'''
        return _bake_wrap(skin, clip_hair, face_shading(True), hair, '')
    lo, lop = cr(HL_OUT); li, lip = cr(HL_IN); ro, rop = cr(HR_OUT); ri, rip = cr(HR_IN)
    hd = lo + ' L' + li[1:] + 'Z ' + ro + ' L' + ri[1:] + 'Z'
    clip_hair = f'<clipPath id="ch"><path d="{hd}"/></clipPath><clipPath id="cc"><path d="{CROWN_D}"/></clipPath>'
    hair = f'''<path d="{hd}" fill="{H_SIDE}"/>
<g clip-path="url(#ch)" fill="none" stroke-linecap="round">
 {strands(rnd, np.vstack([lop, lip, rop, rip]), hair_flow, [(H_D, .55, 34, (1.4, 2.6), (.3, .6), 0), (H_M, .6, 30, (1.4, 2.6), (.3, .6), 0), (H_LL, .5, 18, (1.2, 2.2), (.25, .5), 0)],
            [(H_D, .35, .26, 30, (1, 2))], (28, 43, 72, 53))}
 <ellipse cx="30.6" cy="50.6" rx="1.4" ry="2.4" fill="{rgb(SKIN_S1)}" opacity=".45" filter="url(#b05)"/>
 <ellipse cx="69.4" cy="50.6" rx="1.4" ry="2.4" fill="{rgb(SKIN_S1)}" opacity=".45" filter="url(#b05)"/>
</g>'''
    cap = f'''<path d="{CROWN_D}" fill="url(#gcap)"/>
<g clip-path="url(#cc)">
 <ellipse cx="46" cy="27" rx="12" ry="6" fill="#fffaf0" opacity=".55" filter="url(#b2)"/>
 <path d="M28 30 Q29 41 33 40 M72 28 Q72 41 67 40" stroke="#9c8f74" stroke-width="5" fill="none" opacity=".45" filter="url(#b2)"/>
 <path d="{SEAM_D}" stroke="#8a7c62" stroke-width="2" fill="none" opacity=".45" filter="url(#b05)"/>
 <path d="M30 36 l40 -12 M30 40 l40 -12 M32 30 l36 -10" stroke="#b8ab8e" stroke-width=".25" opacity=".25"/>
</g>
<path d="{BRIM_D}" fill="url(#gbrim)"/>
<path d="M30 41.4 Q50 36.2 70 41.4" stroke="#080b12" stroke-width="1.6" fill="none" opacity=".5" filter="url(#b05)"/>
<ellipse cx="44" cy="43.2" rx="11" ry="1.1" fill="#6c7aa0" opacity=".35" filter="url(#b1)"/>
<ellipse cx="50" cy="20.4" rx="1.8" ry="1.2" fill="#e6dcc4"/>'''
    defs_extra = '''<linearGradient id="gcap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9cfb7"/><stop offset=".35" stop-color="#efe7d4"/><stop offset=".65" stop-color="#ece3cf"/><stop offset="1" stop-color="#d3c8ae"/></linearGradient>
 <linearGradient id="gbrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3349"/><stop offset=".55" stop-color="#222a3d"/><stop offset="1" stop-color="#161b28"/></linearGradient>'''
    return _bake_wrap(skin, clip_hair, face_shading(False, True), hair, cap, defs_extra)

def _bake_wrap(skin, clip_hair, face, hair, cap, defs_extra=''):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{' '.join(map(str, BOX))}">
<defs>
 {BAKE_DEFS}
 <clipPath id="cf"><path d="{FACE_D}"/></clipPath>
 {clip_hair}
 <linearGradient id="ghair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{H_BASE[0]}"/><stop offset=".5" stop-color="{H_BASE[1]}"/><stop offset="1" stop-color="{H_BASE[2]}"/></linearGradient>
 <linearGradient id="gbeard" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="85"><stop offset="0" stop-color="#b45a26"/><stop offset=".42" stop-color="#c9733a"/><stop offset=".76" stop-color="#dc9a5a"/><stop offset="1" stop-color="#ecc48e"/></linearGradient>
 {defs_extra}
</defs>
<image href="{skin}" x="0" y="0" width="100" height="100"/>
<path d="M{EAR_L_D[1:]} M{EAR_R_D[1:]}" fill="none" stroke="{rgb(SKIN_S2)}" stroke-width="1.6" opacity=".4" filter="url(#b05)"/>
{face}
{hair}
{cap}
</svg>'''

def moustache_svg():
    x, y, w, h = MBOX
    def acc(bias, px, py, r): return True
    def mflow(px, py):
        s = 1 if px >= 50 else -1; dx, dy = s * (.5 + abs(px - 50) * .05), 1
        L = math.hypot(dx, dy); return dx / L, dy / L
    st = strands(rnd, MO_POLY, mflow, [(B_DD, .5, 50, (1.6, 3), (.35, .7), 0), (B_D, .7, 70, (1.6, 3), (.35, .7), 0), (B_M, .8, 70, (1.4, 2.8), (.3, .6), 0),
                                       (B_L, .85, 54, (1.2, 2.4), (.25, .5), 0), (B_LL, .8, 26, (1, 2), (.2, .4), 0)],
                 [(B_W, .5, .2, 46, (1, 2))], (38, 62, 62, 71.5), acc)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}">
<defs>{BAKE_DEFS}<clipPath id="cm"><path d="{MO_D}"/></clipPath>
<linearGradient id="gm" gradientUnits="userSpaceOnUse" x1="0" y1="63" x2="0" y2="70"><stop offset="0" stop-color="#b45a26"/><stop offset="1" stop-color="#d07c40"/></linearGradient></defs>
<path d="{MO_D}" fill="url(#gm)" filter="url(#b03)"/>
<g clip-path="url(#cm)">{st}</g>
<path d="M44 67.8 Q50 68.6 56 67.6" stroke="#7a3616" stroke-width=".6" fill="none" opacity=".4" filter="url(#b03)"/>
</svg>'''

# ------------------------------------------------------------------ final svg
DEFS = '''<radialGradient id="avIris" fx=".4" fy=".36"><stop offset=".08" stop-color="#fff"/><stop offset=".13" stop-color="#141a1f"/><stop offset=".38" stop-color="#141a1f"/><stop offset=".48" stop-color="#4f6c7e"/><stop offset=".7" stop-color="#8099a8"/><stop offset=".86" stop-color="#93a8b3"/><stop offset="1" stop-color="#29353d"/></radialGradient>
<linearGradient id="avTe" x2="0" y2="1"><stop offset=".64" stop-color="#fffaf0"/><stop offset=".74" stop-color="#7a2e2a"/></linearGradient>
<linearGradient id="avGr" x2="0" y2="1"><stop offset=".4" stop-color="#fffaf0"/><stop offset=".48" stop-color="#4a1b1b"/><stop offset=".74" stop-color="#4a1b1b"/><stop offset=".86" stop-color="#c8564d"/></linearGradient>
<linearGradient id="avMo" x2="0" y2="1"><stop offset=".22" stop-color="#fffaf0"/><stop offset=".28" stop-color="#4a1b1b"/><stop offset=".7" stop-color="#4a1b1b"/><stop offset=".8" stop-color="#c8564d"/></linearGradient>'''
# heathered oatmeal hoodie: a thick hood bunched round the neck, a white tee showing, one snap at the placket
_HEATHER = ' '.join(f'M{x:.1f} {y:.1f} l{dx:.1f} {dy:.1f}' for x, y, dx, dy in
                    [(14, 96, 1.4, .5), (20, 93, 1.2, -.4), (24, 100, 1.4, .3), (11, 101, 1.2, -.3), (76, 95, -1.3, .5), (82, 99, 1.2, .4),
                     (88, 101, -1.2, -.3), (70, 100, 1.3, -.2), (17, 89.6, 1.0, .3), (85, 92, -1.1, .4), (8, 98, 1.0, .3), (91, 97, -1.0, .3)])
BODY = f'''<path d="M5 104 Q7 89.6 29 86.6 Q40 85.6 50 85.6 Q60 85.6 71 86.6 Q93 89.6 95 104Z" fill="#ddd5c5" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="{_HEATHER}" stroke="#b3a996" stroke-width="1" stroke-linecap="round" opacity=".7"/>
<path d="M29.6 88.2 Q22.4 94 18.6 104 M70.4 88.2 Q77.6 94 81.4 104" fill="none" stroke="#b0a692" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
<path d="M38.4 73 L37.8 88.4 Q50 93.8 62.2 88.4 L61.6 73Z" fill="#e3a68b" stroke="{INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M38.2 81.4 Q50 86.4 61.8 81.4 L62.0 87.4 Q50 92.2 38.0 87.4Z" fill="#c4826a" opacity=".42"/>
<path d="M37.0 87.0 Q50 95.6 63.0 87.0 L63.6 89.0 Q50 98.4 36.4 89.0Z" fill="#f7f4ec" stroke="{INK}" stroke-width="1.7" stroke-linejoin="round"/>
<path d="M28.0 81.8 Q23.6 89.8 29.6 95.6 Q39.0 102.2 50 103.6 L50 98.6 Q41.0 97.0 36.4 90.8 Q34.0 87.4 34.6 82.4 Q31.4 80.6 28.0 81.8Z M72.0 81.8 Q76.4 89.8 70.4 95.6 Q61.0 102.2 50 103.6 L50 98.6 Q59.0 97.0 63.6 90.8 Q66.0 87.4 65.4 82.4 Q68.6 80.6 72.0 81.8Z" fill="#d4cbb9" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>
<path d="M28.6 86.4 Q31.0 94.6 44.0 99.6 M71.4 86.4 Q69.0 94.6 56.0 99.6 M31.6 83.6 Q30.6 88.6 34.6 92.6 M68.4 83.6 Q69.4 88.6 65.4 92.6" fill="none" stroke="#ada38f" stroke-width=".7" stroke-linecap="round" opacity=".6"/>
<path d="M50 100.4 V104" stroke="#958b78" stroke-width="1.2"/>
<circle cx="50" cy="101.2" r="1.5" fill="#6b6d72" stroke="{INK}" stroke-width=".9"/><circle cx="49.6" cy="100.8" r=".5" fill="#c9cbcd"/>'''

def head_inner(hat):
    m = MOUTH['rest']
    eyes = (f'<g id="avEyes" transform="translate(0 {EYE_DY}) translate(0 54) scale(1 {EYE_S}) translate(0 -54)">'
            f'<ellipse id="avEyeL" cx="42" cy="54" rx="2.15" ry="2.9" fill="url(#avIris)"/><ellipse id="avEyeR" cx="58" cy="54" rx="2.15" ry="2.9" fill="url(#avIris)"/></g>')
    mo = bake(moustache_svg(), 'm_mo', MBOX, tppu=10, q=80)
    feats = f'''<path d="{CROW}" fill="none" stroke="#9a4c3c" stroke-width=".75" stroke-linecap="round" opacity=".5"/>
<path d="{UNDER}" fill="none" stroke="#6e3428" stroke-width="1" stroke-linecap="round" opacity=".42"/>
<path d="{CHEEKS}" fill="none" stroke="#9a4c3c" stroke-width=".8" stroke-linecap="round" opacity=".22"/>
<path d="{HOOD}" fill="none" stroke="#9a4c3c" stroke-width=".8" stroke-linecap="round" opacity=".4"/>
{eyes}
<path d="{LIDS}" fill="none" stroke="{INK}" stroke-width="1.9" stroke-linecap="round"/>
<path d="{NOSE}" fill="none" stroke="{INK}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/>
<path id="avBrows" d="{BROWS['neutral']}" fill="none" stroke="{BROW}" stroke-width="2.6" stroke-linecap="round"/>'''
    x, y, w, h = MBOX
    tail = f'''<path id="avMouth" d="{m[0]}" fill="{m[1]}" stroke="{INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<image href="data:image/webp;base64,{base64.b64encode(mo).decode()}" x="{x}" y="{y}" width="{w}" height="{h}"/>
<path id="avSweat" d="{'M66.6 45.6 q2.4 4.0 0 5.6 q-2.4 -1.6 0 -5.6z' if hat else 'M66.4 37.6 q2.4 4.0 0 5.6 q-2.4 -1.6 0 -5.6z'}" fill="#8fd3ff" stroke="{INK}" stroke-width="1.4" opacity="0"/>'''
    ear_in = f'<path d="{EAR_IN_D}" fill="none" stroke="{INK}" stroke-width="1" stroke-linecap="round" opacity=".4"/>'
    if not hat:
        return f'''<path d="{EAR_L_D} {EAR_R_D} {JAW_D} {HO_D}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{HAIRLINE_D}" fill="none" stroke="{INK}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
{ear_in}
<path d="{HAIR_LINES}" fill="none" stroke="{H_DD}" stroke-width=".85" stroke-linecap="round" opacity=".65"/>
<path d="{SIDE_FADE}" fill="none" stroke="{H_D}" stroke-width=".6" stroke-linecap="round" opacity=".5"/>
<path d="{FLY}" fill="none" stroke="{INK}" stroke-width="1.3" stroke-linecap="round"/>
{feats}
{tail}'''
    lo, ro = cr(HL_OUT)[0], cr(HR_OUT)[0]; li, ri = cr(HL_IN)[0], cr(HR_IN)[0]
    orbs = ''.join(f'<circle cx="{a}" cy="{b}" r=".45"/>' for a, b in CREST_ORBS)
    pearls = ''.join(f'<circle cx="{a}" cy="{b}" r=".32"/>' for a, b in CREST_PEARLS)
    return f'''<path d="{EAR_L_D} {EAR_R_D} {JAW_D} {lo} {ro}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{li} {ri}" fill="none" stroke="{INK}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
{ear_in}
{feats}
<path d="{cr(CROWN)[0]} {BRIM_OUT} {BUTTON}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{SEAM_D}" fill="none" stroke="{INK}" stroke-width="1.4" stroke-linecap="round" opacity=".85"/>
<path d="{CAP_SEAMS}" fill="none" stroke="{INK}" stroke-width="1" stroke-linecap="round" opacity=".38"/>
<path d="{BRIM_STITCH}" fill="none" stroke="#5d6b92" stroke-width=".5" stroke-dasharray="1 .8" stroke-linecap="round" opacity=".5"/>
<g transform="{CREST_T}">
<g fill="{NAVY}"><path d="{CREST_FILL}"/><path d="{CREST_CROWN}"/>{orbs}</g>
<path d="{CREST_LIMBS}" fill="none" stroke="{NAVY}" stroke-width="{.55 * _CS:.2f}" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{CREST_CUTS}" fill="none" stroke="{CREAM}" stroke-width=".2" stroke-linecap="round"/>
<circle cx="{CREST_EYE[0]}" cy="{CREST_EYE[1]}" r=".17" fill="{CREAM}"/>
<g fill="{CREAM}">{pearls}</g>
<path d="{year_d()}" fill="none" stroke="{NAVY}" stroke-width=".46" stroke-linecap="butt" stroke-linejoin="round"/>
</g>
{tail}'''

def build():
    skin_png(T + 'm_skin.png')
    res = {}
    for hat in (False, True):
        tag = 'm_hat' if hat else 'm'
        webp = bake(bake_svg(hat), tag, BOX, tppu=int(os.environ.get('TPPU', 5)), q=int(os.environ.get('Q', 76)))
        svg = avatar_svg(DEFS, BODY, head_inner(hat), webp, BOX, HEAD_DY)
        open(OUTD + ('avatar-hat.svg' if hat else 'avatar.svg'), 'w').write(svg)
        res[tag] = dict(webp=len(webp), **stats(svg))
    open(OUTD + 'av-presets.js', 'w').write(presets_js('McCarthy', MOUTH, BROWS,
        'Face: eyes 42/58 at y=51 (static #avEyes transform, slightly hooded), brows ~y45-47, mouth ~y67-73 under the moustache overlay image, beard chin ~y84.4; rest = the big friendly grin.'))
    print(HAIR_OPT, json.dumps(res))

if __name__ == '__main__':
    build()
