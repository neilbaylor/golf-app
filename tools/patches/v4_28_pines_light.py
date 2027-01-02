#!/usr/bin/env python3
r"""v4.28 (Neil 1 Jan 23:46, "Yes" to: Fox Nine pines on, Peach National pines deleted, Clover Links soft light on; "should 3 be
more expensive?").
- HUNT_OPINE is on and no longer a switch: holes 7 (right), 8 and 9 (left) of The Fox Nine trade nine trees each for Ontario pines.
- AUG_OPINE and its code are gone.
- CD_FINE_LIGHT is on: Clover Links' greens get a faint relief light, so their slopes show. Cost: one more shader, 28 KB a green, and the green's full mesh
  (about 14,200 triangles) also from 22-60 yd, where the others draw a shorter list (8,400): FINE_FAR stays off with the light, as
  the light in the list would keep 11,900 of them. Nothing at all further than 60 yd from a green, nor on the other courses.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:100]); return s.replace(a, b)
s = rd('js/gm-holes.js')
if 'HUNT_OPINE' in s or 'AUG_OPINE' in s:
    i = s.index('const HUNT_OPINE = false;'); j = s.index('const OPINE_HUNT = {'); s = s[:i] + s[j:]
    s = one(s, "/* HUNT_OPINE: per hole, the side (+1 right of the line, -1 left) and how many */", "/* OPINE_HUNT (Neil 17 Nov 19:19 \"add some of those at the hunt too: right side of 7, left side of 8, left side of 9; trade a few existing trees for those\"; on since v4.28, Neil 1 Jan): OslerBrook's Ontario white and red pines (opinePine) in clumps, in place of trees already there. Per hole, the side (+1 right of the line, -1 left) and how many */")
    i = s.index('const OPINE_AUG = {'); j = s.index('function opineTrees(d, TREES)'); s = s[:i] + s[j:]
    s = one(s, "/* HUNT_OPINE / AUG_OPINE: which existing trees become Ontario pines", "/* OPINE_HUNT: which existing trees become Ontario pines")
    s = one(s, "const n = d.HOLE.n, hunt = d.course === 'hunt', S = hunt ? HUNT_OPINE && OPINE_HUNT[n] : d.course === 'augusta' && AUG_OPINE && OPINE_AUG[n]; if (!S) return;", "const n = d.HOLE.n, S = d.course === 'hunt' && OPINE_HUNT[n]; if (!S) return;")
    s = one(s, "R = rng(7700 + n * 31 + (hunt ? 0 : 5000))", "R = rng(7700 + n * 31)")
    i = s.index("  if (Array.isArray(S)) { for (const [u, v, k, sp] of S)"); j = s.index("\n", i) + 1; s = s[:i] + s[j:]
    wr('js/gm-holes.js', s)
s = rd('js/gm-scenery.js')
if 'HUNT_OPINE' in s:
    s = one(s, "if ((HUNT_OPINE || AUG_OPINE) && AUGD && !TREES._opine)", "if (AUGD && !TREES._opine)"); s = one(s, "/* HUNT_OPINE / AUG_OPINE: a few trees become", "/* OPINE_HUNT: a few trees become"); wr('js/gm-scenery.js', s)
s = rd('js/gm-flags.js')
if 'const CD_FINE_LIGHT = null;' in s:
    i = s.index('const CD_FINE_LIGHT = null;'); j = s.index('*/\n', i) + 3
    s = s[:i] + "const CD_FINE_LIGHT = { shade: 7, hp: 7, smax: .2, band: 15 }; /* on since v4.28 (Neil 1 Jan, from pictures): the ground is unlit, so the fine greens' humps barely showed; CD_FINE's green mesh gets a faint relief light: the fine surface's high-pass (two box passes of hp cells) slope toward the sun x shade, at most smax, faded with the grid's weight and over band yd of distance. Clover Links only. */\n" + s[j:]
    s, n = re.subn(r", light: null \}", " }", s); print('light: null taken out:', n)
    s = s.replace(", light: CD_FINE_LIGHT's relief light for that course (null)", ""); wr('js/gm-flags.js', s)
s = rd('js/gm-course.js')
if 'function fgLight() {' in s:
    i = s.index('function fgLight() {'); j = s.index('\n', i) + 1; s = s[:i] + "const fgLight = () => AUGD && AUGD.GFC === CD_FINE ? CD_FINE_LIGHT : null; /* the relief light of this hole's fine green (Clover Links only) */\n" + s[j:]
    s = one(s, "HS.ud.cdFine = { m, mat, cm, far,", "HS.ud.cdFine = { m, mat, cm, far, lt: fgLight(),")
    s = one(s, "if (near && fgLight()) F.mat.uniforms.gshK.value = clamp((F.nr - d) / fgLight().band, 0, 1);", "if (near && F.lt) F.mat.uniforms.gshK.value = clamp((F.nr - d) / F.lt.band, 0, 1);")
    wr('js/gm-course.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 4.28: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v4.28'", h, count=1))
