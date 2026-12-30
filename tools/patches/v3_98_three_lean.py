#!/usr/bin/env python3
r"""v3.98 (Neil 29 Dec 23:20: yes to the two three.js wins): the same picture for less work.
1. PROBE_OFF: three r128 adds a light probe to every lit pixel's (Lambert: vertex's) ambient light: nine weighted terms that are all zero, as the game has no light probe. The line is taken out of its two shader chunks. ?nolightlean puts it back.
2. GB_JOIN: the ground's strips in view go to the chip as one range where they sit next to each other in the index list: the same triangles in the same order, about half the draws in the multi-draw. ?nogbjoin = as before. Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def edit(f, tag, reps):
    P = os.path.join(H, f); s = open(P, encoding='utf-8').read()
    if tag in s: return
    for a, b, n in reps:
        assert s.count(a) == n, (f, s.count(a), a[:100]); s = s.replace(a, b)
    open(P, 'w', encoding='utf-8').write(s)
edit('src/js/gm-flags.js', 'PROBE_OFF', [("const TINT_FAST = ", """const PROBE_OFF = !/[?&]nolightlean\\b/.test(location.search) ? (() => { /* v3.98 PROBE_OFF (tools/patches/v3_98_three_lean.py): r128's light-probe sum (nine terms, all zero here: the game has no light probe) out of the lit shaders. ?nolightlean = as before */
  const C = THREE.ShaderChunk; let n = 0; for (const [k, L] of [['lights_fragment_begin', ['irradiance += getLightProbeIrradiance( lightProbe, geometry );']], ['lights_lambert_vertex', ['vIndirectFront += getLightProbeIrradiance( lightProbe, geometry );', 'vIndirectBack += getLightProbeIrradiance( lightProbe, backGeometry );']]]) for (const l of L) if (typeof C[k] === 'string' && C[k].includes(l)) { C[k] = C[k].replace(l, ''); n++; } return n; })() : 0;
const GB_JOIN = !/[?&]nogbjoin\\b/.test(location.search); /* v3.98 GB_JOIN: ground strips next to each other in the index list drawn as one range (the same triangles, about half the draws). ?nogbjoin = as before */
const TINT_FAST = """, 1)])
edit('src/js/gm-course.js', 'GB_JOIN', [
    ("n = (e - f) * wd * 6; L.c[k] = n; L.o[k++] = (L.at[i] + f * wd * 6) * L.sz; idx += n; } }", "n = (e - f) * wd * 6, st = (L.at[i] + f * wd * 6) * L.sz; if (GB_JOIN && k && L.o[k - 1] + L.c[k - 1] * L.sz === st) L.c[k - 1] += n; else { L.c[k] = n; L.o[k++] = st; } idx += n; } }", 1),
    ("  const b = u.bl, Q = b.Q, PL = F.planes, B = b.B; let sum = 0;", "  const b = u.bl, Q = b.Q, PL = F.planes, B = b.B, k0 = k; let sum = 0;", 1),
    ("- f) * wd * 6; L.c[k] = n; L.o[k++] = (b.at[i] + f * wd * 6) * 2; sum += n; } }", "- f) * wd * 6, st = (b.at[i] + f * wd * 6) * 2; if (GB_JOIN && k > k0 && L.o[k - 1] + L.c[k - 1] * 2 === st) L.c[k - 1] += n; else { L.c[k] = n; L.o[k++] = st; } sum += n; } }", 1)])
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 3.98: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v3.98'"))
