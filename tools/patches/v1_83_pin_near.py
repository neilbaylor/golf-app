#!/usr/bin/env python3
"""v1.83 PIN_NEAR (21 Dec; Neil's slope limit for pins, 28 Nov: PIN_SLOPE_MAX): a rotating pin (the Hunt, OslerBrook) whose third has no spot under the limit used to
take the flattest of its first 16 tries, over the limit (OslerBrook 3's back third: 8 of 1,047 deals, the worst 8.3%). Now it looks on from that third toward the
green's middle, a tenth of the green's depth at a time, and takes the first legal spots it meets; only if the whole green has none, the flattest of all it tried.
Every deal that found a legal spot before is unchanged (the extra draws come only after the old search has failed). false = as v1.82. Idempotent."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = lambda *a: os.path.join(R, *a)
def edit(p, a, b):
    s = open(p, encoding='utf-8').read()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70]); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
H = P('src', 'js', 'gm-holes.js')
edit(H, "const AUG_SUNDAY_PINS = true, HUNT_PIN_ROT = true;", "const PIN_NEAR = true; /* v1.83 PIN_NEAR: no legal spot in the pin's third: look on toward the green's middle, a tenth of its depth at a time (was: the flattest of the first 16, over PIN_SLOPE_MAX). false = as v1.82 */\nconst AUG_SUNDAY_PINS = true, HUNT_PIN_ROT = true;")
edit(H, "      if (ok.length) C = ok; else { C.sort((p, q) => p.s - q.s); C = C.slice(0, 1); } } /* (still none: the flattest spot found) */",
"""      if (PIN_NEAR && !ok.length) { const dir = k === 2 ? -1 : 1, st = (b - a) / 10; let near = dir > 0 ? hi : lo; /* PIN_NEAR */
        for (let g = 0; g < 7 && !ok.length; g++, near += dir * st) for (let j = 0; j < 160 && ok.length < 8; j++) { const t = near + dir * R() * st, s = s0 + R() * (s1 - s0), u = f[0] * t + r[0] * s, v = f[1] * t + r[1] * s; if (edgeD(P, u, v) < 2) continue; const q = { u, v, s: Math.round(slopeAt(u, v) * 1e4) }; C.push(q); if (q.s <= cap) ok.push(q); } }
      if (ok.length) C = ok; else { C.sort((p, q) => p.s - q.s); C = C.slice(0, 1); } } /* (still none: the flattest spot found) */""")
p = P('src', 'index.html'); s = open(p, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.83'", s, count=1)
if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
print('v1.83 PIN_NEAR applied')
