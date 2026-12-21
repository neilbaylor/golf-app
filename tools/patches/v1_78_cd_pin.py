#!/usr/bin/env python3
"""v1.78: Clover Links' pin like the real one (Neil 21 Dec 14:25, his photo of the course's pin: white from the flag down to about the middle, then dark navy
down to the cup). CD_PIN (index.html): 'half' = white top half, navy (#0e224e, the tee sign's navy, CD_SIGN) lower half; 'band' = white with one navy band
a fifth of the stick high, a little above the ground; null = the plain white pin, as v1.72. The flag itself is unchanged (CD_FLAG_CREST, pinW).
gm-scenery's flag: ptCD, a 4x64 canvas texture like Coniferous's striped ptPV (canvas top = the pole's top), used by setHole on Clover Links in place of ptW.
Other courses unchanged. Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); SC = P('src', 'js', 'gm-scenery.js')
MODE = os.environ.get('CD_PIN_MODE', 'half')
s = open(IDX, encoding='utf-8').read()
if 'const CD_PIN = ' not in s:
    edit(IDX, "const CD_SIGN = CD_FLAG_CREST ?", "const CD_PIN = %s; /* v1.78 (Neil 21 Dec 14:25, his photo of the real pin): Clover Links' flagstick: 'half' = white top half, navy (CD_SIGN) lower half; 'band' = white with one navy band a fifth of the stick high, a little above the ground; null = plain white, as v1.72 */\nconst CD_SIGN = CD_FLAG_CREST ?" % ("null" if MODE == 'null' else repr(MODE)))
else:
    s2 = re.sub(r"const CD_PIN = (null|'half'|'band');", "const CD_PIN = %s;" % ("null" if MODE == 'null' else repr(MODE)), s, count=1)
    if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
edit(SC, " /* PV_CREST (Neil 6 Dec 11:57, his photo ref/pin_style.jpg): a white stick, its lower part a burgundy band (canvas top = the pole's top) */",
 " /* PV_CREST (Neil 6 Dec 11:57, his photo ref/pin_style.jpg): a white stick, its lower part a burgundy band (canvas top = the pole's top) */ const ptCD = CD_ON && CD_PIN ? (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 4, 64); x.fillStyle = CD_SIGN; if (CD_PIN === 'half') x.fillRect(0, 32, 4, 32); else x.fillRect(0, 45, 4, 13); return new THREE.CanvasTexture(c); })() : null; /* CD_PIN (v1.78): Clover Links' stick, white with its navy lower half ('half') or one navy band a fifth of it high, 6 px (0.4 yd) off the ground ('band') */")
edit(SC, "const m = FLAG_ART && (FLAG_ART.plain || FLAG_ART.pinW) ? ptW :", "const m = ptCD && CID === 'countydown' && FLAG_ART && FLAG_ART.pinW ? ptCD : /* (CD_PIN: Clover Links' navy-banded stick) */ FLAG_ART && (FLAG_ART.plain || FLAG_ART.pinW) ? ptW :")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.78'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.78 CD_PIN applied:', MODE)
