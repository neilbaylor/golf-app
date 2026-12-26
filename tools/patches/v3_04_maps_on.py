#!/usr/bin/env python3
"""v3.04: ready-made maps on for everyone (Neil 26 Dec "Yes sure", after ?prof reports from his phone and both tablets:
same or better speed, 45-150 MB less on the chip, none late, none failed). MAP_READY_ALL = true; ?nomaps = without them for that load.
And the one-time look at a map (MR_LOOK) has its checker made and run once under the loading screen (mrLookWarm):
on the Mali tablet the first look cost 141 ms on the home screen, later ones 19 ms. Idempotent."""
import re, os
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); R = os.path.join(T, 'src')
def rd(p, r=R): return open(os.path.join(r, p), encoding='utf-8').read()
def wr(p, s, r=R): open(os.path.join(r, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (a[:70], s.count(a))
    return s.replace(a, b)
f = rd('js/gm-flags.js')
f = sub(f, "const MAP_READY_ALL = false; /* MAP_READY for everyone: once Neil has seen it on his phone and tablet */", "const MAP_READY_ALL = true; /* MAP_READY for everyone (v3.04, Neil 26 Dec, after his phone's and both tablets' reports); ?nomaps = without them for that load. false = by ?maps only, as v3.03 */")
wr('js/gm-flags.js', f)
s = rd('js/gm-scenery.js')
a = "  if (MRH.gl !== renderer.properties) { MRH.gl = renderer.properties;"
i = s.index(a) if "function mrLookProg(gl)" not in s else -1
if i >= 0:
    j = s.index("MRH.vao = gl.createVertexArray(); }", i) + len("MRH.vao = gl.createVertexArray(); }")
    blk = s[i:j]
    s = s[:i] + "  mrLookProg(gl);" + s[j:]
    k = s.index("function mrLook(gl, ct, r) {")
    warm = ("function mrLookProg(gl) { /* (v3.04: its own function, for mrLookWarm) */\n" + blk + " }\n"
            "function mrLookWarm() { /* v3.04: under the loading screen, while maps are still looked at on this device (the first three): the checker made and run once on a 1 x 1 picture, so the first real look on the home screen doesn't pay for it */\n"
            "  try { if (!MAP_READY || !MR_LOOK || MRH.warm !== undefined || !akExt() || mrHow() >= 3 || MRH.n >= 3) return; MRH.warm = -1; const gl = renderer.getContext(), t0 = performance.now(), S = astcSave(gl); let tx = null; try { gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1); } finally { astcBack(gl, S); }\n"
            "    try { mrLook(gl, tx, { lv: 1, mw: 1, mh: 1, mini: new Uint8Array(4) }); } finally { gl.deleteTexture(tx); } MRH.warm = performance.now() - t0; } catch (e) { MRH.warm = -2; } }\n")
    s = s[:k] + warm + s[k:]
wr('js/gm-scenery.js', s)
l = rd('js/gm-loop.js')
l = sub(l, "BMARK('builds done');\n}; /* the opening hole's scene */", "BMARK('builds done'); mrLookWarm(); /* v3.04 */\n}; /* the opening hole's scene */")
wr('js/gm-loop.js', l)
p = rd('js/gm-prof.js')
m = re.search(r"maps sent: ", p); assert m
if "MRH.warm" not in p:
    a = "'  maps sent: '"; 
    if p.count(a) == 1: p = p.replace(a, "'  maps sent: ' + (MRH.warm > 0 ? 'checker warmed under the loading screen in ' + Math.round(MRH.warm) + ' ms · ' : '')")
    else:
        a = "`  maps sent: "; assert p.count(a) == 1, p.count(a)
        p = p.replace(a, "`  maps sent: ${MRH.warm > 0 ? 'checker warmed under the loading screen in ' + Math.round(MRH.warm) + ' ms · ' : ''}")
wr('js/gm-prof.js', p)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.04: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.04'", h, count=1))
c = rd('CLAUDE.md', T)
c = sub(c, "- Maps by link only (Neil 25 Dec, v2.91): `teeparty.fun/?maps` uses the ready-made maps in that tab (`?nomaps` ends it); everyone else is without them (`MAP_READY_ALL = false`) until Neil decides from tablet `?prof` reports.",
           "- Maps on for everyone (Neil 26 Dec, v3.04, after `?prof` reports from his phone and both tablets): `MAP_READY_ALL = true`; `?nomaps` loads without them (was by `?maps` only since v2.91).")
wr('CLAUDE.md', c, T)
d = rd('docs/MAPS.md', T)
d = sub(d, "**v2.91 (Neil 25 Dec): back by link only.**", "**v3.04 (Neil 26 Dec): on for everyone.** `MAP_READY_ALL = true` after `?prof` reports from his iPhone, the Adreno 619 tablet and the Mali-G615 tablet (same or better speed, 45-150 MB less on the chip, none late, none failed). `?nomaps` loads without them. The compressor stays off.\n\n**v2.91 (Neil 25 Dec): back by link only.**")
wr('docs/MAPS.md', d, T)
print('ok')
