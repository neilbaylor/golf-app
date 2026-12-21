#!/usr/bin/env python3
"""v1.66: Peach National 16 feeds down to the Sunday pin (Neil 20 Dec 20:08: "If you land your tee shot above the hole (like right of the pin) on 16 it
would be cool if it fed down to the hole like it actually does at Augusta").
AUG16_FEED (gm-flags; aug16Feed in gm-holes' buildDataHoleG, only for augusta 16): a broad, smooth swale on hole 16's green: an elliptical dish (depth
D * (1 - r^2)^2, no edge and no gutter) 0.23 yd (21 cm) deep at its bottom, 1.5 yd short of the Sunday pin, reaching 12 yd up toward the back-right shelf (40 deg
from +u toward +v), 7 yd the other way, 13 / 9 yd wide on the back / front side: a broad tilt from the shelf down to the lower left with a shallow bowl round the
pin. Added after the green's own softening (GREEN_K), so the numbers are the real change. Every other hole and course is unchanged (the hook is only built for
augusta 16); AUG16_FEED null = as v1.62.
Measured with the game's own physics (planShot / perfectFlight / PHYS.ground, cross-checked against launch(); 1092 calm tee shots, 7i-9i and one club up,
flush and 80% strikes): landing 1-6 yd right of / above the pin, inside 6 ft 1% -> 44%, inside 10 ft 3% -> 94%, inside 15 ft 21% -> 96%, holed 0 -> 5 of 90,
median 20 -> 6 ft; landing long (more than 7 yd past or 9 yd right) still leaves 15 ft+ 98% of the time. Slope in the changed area p99 6.4% (PIN_SLOPE_MAX 6.5%);
the pin's spot and slope are unchanged; putts from 8-40 ft all finish (the caddie's read and break arrows follow the new slope).
Physics note (no physics changed): a stopped ball holds on up to 5.05% and only slows below 4.59%, so a fed ball trickles slowly (median ~14 s of roll, ~11 s on
screen) and ~4% of tee shots on 16 are still creeping when the roll's 20 s step cap ends them, 6-17 ft from the hole.
Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); FL = P('src', 'js', 'gm-flags.js'); HO = P('src', 'js', 'gm-holes.js')

edit(FL, "const SOFT_SLOPES = {", "const AUG16_FEED = { c: [-9.84, 149.36], a: [.7660444431, .6427876097], D: .23, La: 12, Lb: 7, Wb: 13, Wf: 9 }; /* v1.66 (Neil 20 Dec 20:08, 'if you land your tee shot above the hole (like right of the pin) on 16 it would be cool if it fed down to the hole like it actually does at Augusta'): Peach 16's green gets a broad, smooth swale: an elliptical dish D yd deep at c (1.5 yd short of the Sunday pin), reaching La yd up toward the back-right shelf along a (40 deg from +u toward +v), Lb yd the other way, Wb / Wf yd wide on the back / front side, its depth (1 - r^2)^2 (no edge, no gutter); added after GREEN_K (aug16Feed in gm-holes). Balls landing right of / above the pin gather down toward it. null = as v1.65 */\nconst SOFT_SLOPES = {")
edit(HO, "function* buildDataHoleG(d) {", "function aug16Feed(F, r0) { const c = F.a[0], s = F.a[1]; /* AUG16_FEED: hole 16's relief plus the swale (the same height wherever it's asked: physics, ground mesh, caddie, every phone) */\n  return (u, v, h) => { const du = u - F.c[0], dv = v - F.c[1], a = du * c + dv * s, t = dv * c - du * s, x = a / (a > 0 ? F.La : F.Lb), y = t / (t > 0 ? F.Wb : F.Wf), q = 1 - x * x - y * y; return q > 0 ? r0(u, v, h) - F.D * q * q : r0(u, v, h); }; }\nfunction* buildDataHoleG(d) {")
edit(HO, "  const relief = (u, v, h) => { if (RW.k === 1 && !ORO) return h;", "  const relief0 = (u, v, h) => { if (RW.k === 1 && !ORO) return h;")
edit(HO, "return h + w * (h - RW.hc); };\n", "return h + w * (h - RW.hc); }, relief = AN === 16 && AUG16_FEED ? aug16Feed(AUG16_FEED, relief0) : relief0; /* AUG16_FEED: Peach 16's swale down to the Sunday pin */\n")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.66'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
print('v1.66 peach16 feed applied')
