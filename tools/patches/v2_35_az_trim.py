#!/usr/bin/env python3
"""AZ_TRIM (Neil 23 Dec 12:38, 'Yes 12 and 13 show first'): Peach National 12 and 13, the two holes with the most triangles (466k, 375k): their azalea mounds change to the simple dome (72 triangles, was 210) past `near` yd, not 120
(with LOD_FADE's cross-fade, as every swap), and the green mound under the blossom isn't drawn past `mound` yd, where the blossom covers it. Same bushes, colours, places, outlines. null = as v2.34. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def edit(f, a, b, n=1):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == n, (f, s.count(a), a[:90]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
C, S = 'src/js/gm-course.js', 'src/js/gm-scenery.js'
edit(C, "fcut2: opt.farCut ? opt.farCut * opt.farCut : 0, crown:", "fcut2: opt.farCut ? opt.farCut * opt.farCut : 0, fd2: opt.lodD ? opt.lodD * opt.lodD : 0 /* AZ_TRIM */, crown:", 2)
edit(C, "FD2c = d * d; } } /* FLY_LOD: the fly-over's reach", "FD2c = d * d; } } if (lodC && C.fd2 && C.fd2 < FD2c) FD2c = C.fd2; /* AZ_TRIM */ /* FLY_LOD: the fly-over's reach")
edit(S, "  const done1G = function* () { if (mound.length) { yield* cullInstG(domeI, toon(0xffffff, { map: lt }), mound, { lod: far && far.domeI }); yield* cullInstG(domeI, toon(0xffffff, { map: ft, alphaTest: .5 }), cap, { lod: far && far.domeI }); yield* cullInstG(dome, inkMat, ink, { lod: far && far.dome, farCut: AZ_INK_CUT }); }",
 "  const azT = AZ_TRIM && (AZ_TRIM.holes[CID] || []).includes(HOLE.n) ? AZ_TRIM : null, lodD = azT ? azT.near : 0; /* AZ_TRIM */\n  const done1G = function* () { if (mound.length) { yield* cullInstG(domeI, toon(0xffffff, { map: lt }), mound, { lod: far && far.domeI, lodD, farCut: azT ? azT.mound : 0 }); yield* cullInstG(domeI, toon(0xffffff, { map: ft, alphaTest: .5 }), cap, { lod: far && far.domeI, lodD }); yield* cullInstG(dome, inkMat, ink, { lod: far && far.dome, lodD, farCut: AZ_INK_CUT }); }")
edit(S, "const BUSH_SLICE = true;", "const AZ_TRIM = { holes: { augusta: [12, 13] }, near: 45, mound: 100 }; /* AZ_TRIM (Neil 23 Dec): 12's and 13's azaleas in the simple dome past near yd (120 elsewhere), their green underlayer not drawn past mound yd. null = as v2.34 */\nconst BUSH_SLICE = true;")
p = os.path.join(R, 'src/index.html'); t = open(p, encoding='utf-8').read(); u = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v2.35'", t, count=1)
if u != t: open(p, 'w', encoding='utf-8').write(u)
print('AZ_TRIM applied')
