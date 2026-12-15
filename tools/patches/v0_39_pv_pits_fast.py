# v0.39 PV_PITS_FAST (Neil approved, 15 Dec, via the map-freeze follow-up): Coniferous's (pinevalley) native-sand pits and their lit rims.
# Each pit was a rotated ellipse added to one long path; Chrome adds a rotated ellipse by transforming the whole path built so far into the
# ellipse's frame and back, so every pit cost as much as the path before it (quadratic: ~50 s of the map worker's time on Pine Valley 16 at 1x).
# Now each pit (its moveTo and its ellipse) is built in its own small Path2D and appended to one Path2D, which is filled once: the same pits,
# the same random numbers in the same order, the same colours, one fill each for the pits and the rims. The earlier pits are no longer nudged
# by float rounding from every later pit's round trip, so a small share of the map's channel values move by a few levels (Neil accepted:
# measured per hole, see the v0.39 report). The map worker gets one new op (58: a pit appended to a recorded Path2D); MAPW_LIVE and
# MAP_FB_SLICE work as before (the loops still pause on the slice clock). PV_PITS_FAST = false gives v0.37's exact calls.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:90], s.count(a)); f.write_text(s.replace(a, b))
C = 'src/js/gm-course.js'
edit(C, "const MAP_FB_SLICE = { ms: 8 };",
     "const PV_PITS_FAST = true; /* v0.39 (Neil approved 15 Dec): Coniferous's sand pits and rims, each pit built in its own Path2D and appended to one (pitAdd), not added as a rotated ellipse to one long path (Chrome re-transforms the whole path for each: quadratic, ~50 s of map-worker time on Pine Valley 16 at 1x). The same pits and fills; a small share of channel values move a few levels (no longer nudged by every later pit's round trip). false = v0.37's exact calls */\n"
     "function pitAdd(B, mx, my, x, y, rx, ry, rot) { if (B.pit) { B.pit(mx, my, x, y, rx, ry, rot); return; } const p = new Path2D(); p.moveTo(mx, my); p.ellipse(x, y, rx, ry, rot, 0, 7); B.addPath(p); } /* PV_PITS_FAST: one pit appended to the Path2D B (written down for the map worker: op 58, which does the very same) */\n"
     "const MAP_FB_SLICE = { ms: 8 };")
edit(C, "57: 1, 60: 1 }; for (const k in OPL)", "57: 1, 58: 8, 60: 1 }; for (const k in OPL)")
edit(C, "case 57: O.get(n[i++]).closePath(); break;",
        "case 57: O.get(n[i++]).closePath(); break;\n        case 58: { const p = new Path2D(); p.moveTo(n[i + 1], n[i + 2]); p.ellipse(n[i + 3], n[i + 4], n[i + 5], n[i + 6], n[i + 7], 0, 7); O.get(n[i]).addPath(p); i += 8; break; } /* PV_PITS_FAST: pitAdd's pit, appended to a recorded Path2D */")
edit(C, "closePath() { this.rc.n.push(57, this.id); } }",
        "closePath() { this.rc.n.push(57, this.id); } pit(mx, my, x, y, rx, ry, rot) { this.rc.n.push(58, this.id, mx, my, x, y, rx, ry, rot); } } /* (PV_PITS_FAST: pit, pitAdd's pit) */")
edit(C, "if (LAB_PV_LOOK && AUGD.LAB.sandTex) { const T = AUGD.LAB.sandTex, n = A * (+T.pits || 0); g.fillStyle = T.col; g.beginPath(); const H2 = [];",
        "if (LAB_PV_LOOK && AUGD.LAB.sandTex) { const T = AUGD.LAB.sandTex, n = A * (+T.pits || 0); if (PV_PITS_FAST) { const B = new P2D(), H2 = []; for (let i = 0; i < n; i++) { const x = rx(), y = ry(), r = (.16 + Rw() * .2) * yd, an = Rw() * 3.14; pitAdd(B, x + r, y, x, y, r, r * .62, an); H2.push(x - .1 * yd, y - .09 * yd, r * .7, an); if (slT()) yield; } g.fillStyle = T.col; g.fill(B); g.fillStyle = T.hi; const B2 = new P2D(); for (let i = 0; i < H2.length; i += 4) { pitAdd(B2, H2[i] + H2[i + 2], H2[i + 1], H2[i], H2[i + 1], H2[i + 2], H2[i + 2] * .5, H2[i + 3]); if (slT()) yield; } g.fill(B2); } /* PV_PITS_FAST */ else { g.fillStyle = T.col; g.beginPath(); const H2 = [];")
edit(C, "if (slT()) yield; } g.fill(); /* (MAP_FB_SLICE: the paths built across slices",
        "if (slT()) yield; } g.fill(); } /* (PV_PITS_FAST false: v0.37's calls) */ /* (MAP_FB_SLICE: the paths built across slices")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.39'", s, count=1)
if s2 != s: f.write_text(s2)
