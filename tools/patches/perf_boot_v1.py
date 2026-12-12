# perf_boot_v1 (boot + home perf agent, 12 Dec): faster boot builds with nothing on screen changed.
# Each change sits behind its own flag; every flag's comment ends "null/false = as before".
import sys
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'src'
def sub(p, old, new, n=1):
    f = R / p; s = f.read_text(); c = s.count(old)
    assert c == n, (p, old[:90], c); f.write_text(s.replace(old, new))

# ---------------------------------------------------------------------------------------------
# READ_FAST: the green-reading grid (READ.make, built with every hole: at boot for every course's first hole) was ~18% of a hole's
# whole build. Its 'within 10 yds of the green' test walked the green's full outline twice per grid point (greenGap's outlineGap, then its own
# 120-point walk), and mkGrid asked ok() (that test + the lie) twice for every point of the contour lines (each segment's end is the next one's start).
# Now: the outline walks only visit the segments that can be within 10 yds (a 2-yd cell index with a 10.01-yd margin, as CADDIE_FAST's gapTo does
# for 2.6 yds: the same sums on the same segments, so the same answer whenever it is <= 10, and still > 10 otherwise), and mkGrid reuses a
# segment end's ok() and height for the next segment. Bit-identical output (hashes of every READ.make result compared, base vs patched).
sub('js/gm-shot.js', "let READ_ZS = 1;\n",
    "let READ_ZS = 1;\n"
    "const READ_FAST = true; /* READ_FAST (perf-boot, 12 Dec): the green-reading grid's outline-distance tests through a cell index of the segments within 10.01 yds (exact for the 10-yd test), and mkGrid's shared segment ends asked once. null/false = as before */\n"
    "function rfIdx(P, m) { /* READ_FAST: the outline's segments (j = i - 1 -> i, as outlineGap walks them) bucketed on a 2-yd grid, each into every cell within m of its box */\n"
    "  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; for (const q of P) { u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); }\n"
    "  const c = 2; u0 -= m; v0 -= m; const nx = Math.ceil((u1 + m - u0) / c) + 1, ny = Math.ceil((v1 + m - v0) / c) + 1, cells = new Array(nx * ny).fill(null);\n"
    "  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a0 = Math.floor((Math.min(P[i][0], P[j][0]) - m - u0) / c), a1 = Math.floor((Math.max(P[i][0], P[j][0]) + m - u0) / c), b0 = Math.floor((Math.min(P[i][1], P[j][1]) - m - v0) / c), b1 = Math.floor((Math.max(P[i][1], P[j][1]) + m - v0) / c);\n"
    "    for (let y = Math.max(0, b0); y <= Math.min(ny - 1, b1); y++) for (let x = Math.max(0, a0); x <= Math.min(nx - 1, a1); x++) (cells[y * nx + x] = cells[y * nx + x] || []).push(i); }\n"
    "  return { u0, v0, c, nx, ny, cells }; }\n"
    "function rfD2(I, P, u, v) { /* READ_FAST: the squared distance to the outline, from only the segments that can be within m (the same sums as outlineGap's / near10's walks): exact whenever the true distance is <= m, else some value > m*m (Infinity: none near) */\n"
    "  const x = Math.floor((u - I.u0) / I.c), y = Math.floor((v - I.v0) / I.c); if (x < 0 || y < 0 || x >= I.nx || y >= I.ny) return Infinity; const L = I.cells[y * I.nx + x]; if (!L) return Infinity;\n"
    "  let d2 = 1e18; for (let k = 0; k < L.length; k++) { const i = L[k], j = i === 0 ? P.length - 1 : i - 1, ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - ax - bx * t, dy = v - ay - by * t; d2 = Math.min(d2, dx * dx + dy * dy); } return d2; }\n")
sub('js/gm-shot.js',
    "const GP = elPts(GREEN, 120), GB = GREEN.sm && GREEN.box, near10 = (u, v) => { if (GB && (u < GB[0] - 10 || u > GB[1] + 10 || v < GB[2] - 10 || v > GB[3] + 10)) return false; /* over 10 yd outside the green's box: also over 10 yd from its outline (the same answer, without the outline walk) */ if (greenGap(u, v) > 10) return false; if (inEl(u, v, GREEN)) return true; let d2 = 1e9;",
    "const GP = elPts(GREEN, 120), GB = GREEN.sm && GREEN.box, RF = READ_FAST && GREEN.sm ? [rfIdx(GREEN.sm, 10.01), rfIdx(GP, 10.01)] : null, near10 = (u, v) => { if (GB && (u < GB[0] - 10 || u > GB[1] + 10 || v < GB[2] - 10 || v > GB[3] + 10)) return false; /* over 10 yd outside the green's box: also over 10 yd from its outline (the same answer, without the outline walk) */ if (RF) { if (!inPoly(u, v, GREEN.sm) && Math.sqrt(rfD2(RF[0], GREEN.sm, u, v)) > 10) return false; } else /* READ_FAST: greenGap's outlineGap (0 inside, else the outline distance), from the near segments */ if (greenGap(u, v) > 10) return false; if (inEl(u, v, GREEN)) return true; if (RF) return rfD2(RF[1], GP, u, v) <= 100; /* READ_FAST: the walk below, from the near segments */ let d2 = 1e9;")
sub('js/gm-shot.js',
    "for (let u = U0; u <= U1; u += step) { let c = 0; for (let v = V0; v < V1; v += .75) { if (ok(u, v) && ok(u, v + .75)) segs.push(u, groundHeight(u, v) + lift, -v, u, groundHeight(u, v + .75) + lift, -(v + .75)); if (SLICE_MORE && BUILD_CHUNK2 && ++c % 30 === 0) yield; } if (++n % (BUILD_CHUNK2 ? 1 : 4) === 0) yield; }",
    "for (let u = U0; u <= U1; u += step) { let c = 0, qk = NaN, qo = false, hk = NaN, hv = 0; for (let v = V0; v < V1; v += .75) { if (READ_FAST) { const v2 = v + .75, o1 = v === qk ? qo : ok(u, v); qk = NaN; if (o1) { const o2 = ok(u, v2); qk = v2; qo = o2; if (o2) { const h1 = v === hk ? hv : groundHeight(u, v), h2 = groundHeight(u, v2); hk = v2; hv = h2; segs.push(u, h1 + lift, -v, u, h2 + lift, -v2); } } } /* READ_FAST: this segment's far end is the next one's near end (the same v: v += .75 is v + .75): its ok() and height asked once */ else if (ok(u, v) && ok(u, v + .75)) segs.push(u, groundHeight(u, v) + lift, -v, u, groundHeight(u, v + .75) + lift, -(v + .75)); if (SLICE_MORE && BUILD_CHUNK2 && ++c % 30 === 0) yield; } if (++n % (BUILD_CHUNK2 ? 1 : 4) === 0) yield; }")
sub('js/gm-shot.js',
    "for (let v = V0; v <= V1; v += step) { let c = 0; for (let u = U0; u < U1; u += .75) { if (ok(u, v) && ok(u + .75, v)) segs.push(u, groundHeight(u, v) + lift, -v, u + .75, groundHeight(u + .75, v) + lift, -v); if (SLICE_MORE && BUILD_CHUNK2 && ++c % 30 === 0) yield; } if (++n % (BUILD_CHUNK2 ? 1 : 4) === 0) yield; }",
    "for (let v = V0; v <= V1; v += step) { let c = 0, qk = NaN, qo = false, hk = NaN, hv = 0; for (let u = U0; u < U1; u += .75) { if (READ_FAST) { const u2 = u + .75, o1 = u === qk ? qo : ok(u, v); qk = NaN; if (o1) { const o2 = ok(u2, v); qk = u2; qo = o2; if (o2) { const h1 = u === hk ? hv : groundHeight(u, v), h2 = groundHeight(u2, v); hk = u2; hv = h2; segs.push(u, h1 + lift, -v, u2, h2 + lift, -v); } } } /* READ_FAST: as above, along the rows */ else if (ok(u, v) && ok(u + .75, v)) segs.push(u, groundHeight(u, v) + lift, -v, u + .75, groundHeight(u + .75, v) + lift, -v); if (SLICE_MORE && BUILD_CHUNK2 && ++c % 30 === 0) yield; } if (++n % (BUILD_CHUNK2 ? 1 : 4) === 0) yield; }")

print('perf_boot_v1 applied')
