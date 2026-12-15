"""CUP_DRAPE (cup agent, 14 Dec; Neil, iPhone, Palisade 4 putt view: "the hole looks cut in half here; if I zoom out I can see it again").
Cause: the cup's disc and rim were flat, on the plane through groundHeight(pin) + .012 yd tilted to the slope there, but the green is drawn
from the ground tiles' triangles (a ~1.5 yd grid sampled from the course's height data), and between grid points that surface sits up to
~1.2 cm off groundHeight (much more on a steep fold). On Palisade 4's pin the drawn triangle under the cup was 1.1 cm above groundHeight,
so the .012 lift was used up and the disc and the green were within a millimetre of each other: they z-fought, and the green won on one
side of the line where its triangle crosses the disc's plane (the straight diagonal edge in his picture). The polygon offset (-4/-8) is in
depth units, worth almost nothing at putting range (~0.04 mm at 5 yd) and growing with the square of the distance (~1.3 mm at 30 yd): so
zooming out brought the cup back. Not the v0.11 SWING_DRAWS order, the ground LOD/morph or the depth set-up (24-bit, near .3, no log depth).
Fix: the disc (now 4 rings of 40, not a 40-spoke fan) and the ink rim are draped onto the ground as drawn: each vertex is moved straight up or
down to CUP_DRAPE.lift yd over the full-detail tile's triangle under it (the same triangles the GPU draws). Then each disc and rim
triangle is checked exactly against the ground under it (the ground and the disc are both flat pieces, so the closest the ground comes is
where a grid line or cell diagonal crosses the triangle's edges, or at a grid point inside it); a triangle the ground comes within lift of is
raised by the shortfall. So the green never comes through the disc or rim, and the cup floats only lift (.006 yd, 5.5 mm; was .012 over
groundHeight) over it, up to ~11 mm over a sharp fold. The inner wall's columns hang from the draped rim, so the white liner still starts at the edge. The polygon offset stays (it
still helps far off, over the half-detail tiles). Built once per hole (~400 small triangles). No tile under a vertex (never seen): it stays
in the plane (as before). The ball-in-cup stencil, the draw order, materials and draw count are unchanged.
CUP_DRAPE: { lift } = on; null = as v0.30.
Usage: python3 v0_31_cup_cut.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
SCEN = R / 'src/js/gm-scenery.js'
PAGE = R / 'src/index.html'
LABEL = 'v0.31'
def edit(f, a, b):
    s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (f.name, a[:80], s.count(a))
    f.write_text(s.replace(a, b))

# 1. the switch and the helpers, before buildCup
A1 = "function buildCup() { return (() => { /* the cup (per hole: HOLESYS keeps it in CUPMESH) */\n"
edit(SCEN, A1,
 "const CUP_DRAPE = { lift: .006 }; /* CUP_DRAPE (Neil 14 Dec, Palisade 4 putt view: \"the hole looks cut in half here; if I zoom out I can see it again\"): the cup's disc and rim lay flat at groundHeight + .012 on the slope's plane, but the green is drawn from the ground tiles' ~1.5 yd triangles, up to ~1.2 cm off groundHeight between grid points (more on a fold): where a triangle came up through the disc the two z-fought and the green cut it along the triangle's line (the polygon offset is worth ~0.04 mm at 5 yd and grows as the camera pulls back: zooming out brought it back). Now the disc and rim are draped onto the drawn triangles, at least lift yd over them everywhere; the wall's columns hang from the rim. null = as v0.30 */\n"
 "function cupTiles() { if (!HS) return []; return (HS.ud && HS.ud.gtiles ? HS.ud.gtiles.map(T => T.fine) : HS.group.children.filter(m => m.userData && m.userData.courseTile)).filter(m => { const P = m && m.geometry && m.geometry.parameters, pa = m && m.geometry && m.geometry.attributes.position; return !!(P && pa && P.widthSegments != null && m.rotation.x === -Math.PI / 2 && !m.rotation.y && !m.rotation.z && pa.count === (P.widthSegments + 1) * (P.heightSegments + 1)); }); } /* CUP_DRAPE: the hole's full-detail ground tiles (PlaneGeometry grids laid flat, as terrainSteps makes them) */\n"
 "function cupCell(m, u, v, free) { const P = m.geometry.parameters, x = u - m.position.x, y = v + m.position.z; if (!free && (x < -P.width / 2 - 1e-6 || x > P.width / 2 + 1e-6 || y < -P.height / 2 - 1e-6 || y > P.height / 2 + 1e-6)) return null; return [(x + P.width / 2) / (P.width / P.widthSegments), (P.height / 2 - y) / (P.height / P.heightSegments)]; } /* CUP_DRAPE: u, v in the tile's cell units (columns, rows down from its top edge); null off the tile unless free (a micron's slack: a point on a seam between tiles is on both) */\n"
 "function cupTileH(m, fx, fy) { const P = m.geometry.parameters, gx = P.widthSegments, g1 = gx + 1, pa = m.geometry.attributes.position, ix = Math.min(gx - 1, Math.max(0, Math.floor(fx))), iy = Math.min(P.heightSegments - 1, Math.max(0, Math.floor(fy))), sx = fx - ix, ty = fy - iy;\n"
 "  const ha = pa.getZ(ix + g1 * iy), hb = pa.getZ(ix + g1 * (iy + 1)), hq = pa.getZ(ix + 1 + g1 * (iy + 1)), hd = pa.getZ(ix + 1 + g1 * iy); return m.position.y + (sx + ty <= 1 ? ha + sx * (hd - ha) + ty * (hb - ha) : hq + (1 - sx) * (hb - hq) + (1 - ty) * (hd - hq)); } /* CUP_DRAPE: the tile's height there, on the triangle the GPU draws (faces a-b-d and b-c-d of each cell, as GROUND_MORPH reads them) */\n"
 "function cupGroundH(L, u, v) { let b = null; for (const m of L) { const c = cupCell(m, u, v); if (!c) continue; const h = cupTileH(m, c[0], c[1]); if (b === null || h > b) b = h; } return b; } /* CUP_DRAPE: the drawn ground's height at u, v (on a seam between tiles: the higher, the same edge); null where no tile covers it */\n"
 "function cupDrape(g, n, flat, wall) { /* CUP_DRAPE: the cup's disc and rim (flat: indexed geometries at height 0 in the group's tilted frame) moved straight up or down to lift yd over the drawn ground; the wall's columns moved as the rim above them */\n"
 "  const pu = g.position.x, pv = -g.position.z, L = cupTiles().filter(m => { const P = m.geometry.parameters, mu = m.position.x, mv = -m.position.z; return Math.abs(pu - mu) <= P.width / 2 + .5 && Math.abs(pv - mv) <= P.height / 2 + .5; }), lift = CUP_DRAPE.lift, w = new THREE.Vector3(), K = new Map(); /* (only the tiles within half a yard of the pin) */\n"
 "  const at = (x, z) => { const k = Math.round(x * 1e5) + ',' + Math.round(z * 1e5); let o = K.get(k); if (!o) { w.set(x, 0, z).applyQuaternion(g.quaternion).add(g.position); const h = cupGroundH(L, w.x, -w.z); o = { k, u: w.x, v: -w.z, y0: w.y, y: h === null ? null : h + lift, up: 0 }; K.set(k, o); } return o; }; /* per spot (shared by the disc's edge, the rim's inner edge and the wall's columns): its world place, its height in the plane, its draped height (null: no tile, left in the plane) and how much its triangles need it raised */\n"
 "  const box = (m, C) => { const P = m.geometry.parameters; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of C) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); } return x1 >= 0 && x0 <= P.widthSegments && y1 >= 0 && y0 <= P.heightSegments; }; /* (the points' box meets the tile) */\n"
 "  const EC = new Map(), edge = (a, b) => { const ek = a.k < b.k ? a.k + '|' + b.k : b.k + '|' + a.k; let d = EC.get(ek); if (d !== undefined) return d; d = 0; /* how far the ground comes above (draped height - lift) along an edge: at its crossings of every tile's grid lines and cell diagonals (between them both are straight); once per edge */\n"
 "    for (const m of L) { const ca = cupCell(m, a.u, a.v, true), cb = cupCell(m, b.u, b.v, true); if (!box(m, [ca, cb])) continue; /* (every tile under it: a cup on a seam between tiles crosses both grids) */\n"
 "      for (let f = 0; f < 3; f++) { const s0 = f === 2 ? ca[0] + ca[1] : ca[f], s1 = f === 2 ? cb[0] + cb[1] : cb[f]; if (s0 === s1) continue;\n"
 "        for (let k = Math.ceil(Math.min(s0, s1)); k <= Math.floor(Math.max(s0, s1)); k++) { const s = (k - s0) / (s1 - s0), h = cupGroundH(L, a.u + (b.u - a.u) * s, a.v + (b.v - a.v) * s); if (h !== null) d = Math.max(d, h + lift - (a.y + (b.y - a.y) * s)); } } }\n"
 "    EC.set(ek, d); return d; };\n"
 "  for (const geo of flat) { const pa = geo.attributes.position, ix = geo.index, O = []; for (let i = 0; i < pa.count; i++) O.push(at(pa.getX(i), pa.getZ(i)));\n"
 "    for (let t = 0; t + 2 < ix.count; t += 3) { const T = [O[ix.getX(t)], O[ix.getX(t + 1)], O[ix.getX(t + 2)]]; if (T[0].y === null || T[1].y === null || T[2].y === null) continue; /* each triangle against the ground's breaks under it: its edges' crossings and the grid points inside it */\n"
 "      let d = Math.max(edge(T[0], T[1]), edge(T[1], T[2]), edge(T[2], T[0]));\n"
 "      for (const m of L) { const C = T.map(o => cupCell(m, o.u, o.v, true)); if (!box(m, C)) continue; const P = m.geometry.parameters, [p, q, r] = C, D = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]); if (Math.abs(D) < 1e-12) continue;\n"
 "        for (let i = Math.max(0, Math.ceil(Math.min(p[0], q[0], r[0]))); i <= Math.min(P.widthSegments, Math.floor(Math.max(p[0], q[0], r[0]))); i++) for (let j = Math.max(0, Math.ceil(Math.min(p[1], q[1], r[1]))); j <= Math.min(P.heightSegments, Math.floor(Math.max(p[1], q[1], r[1]))); j++) {\n"
 "          const lb = ((q[0] - i) * (r[1] - j) - (r[0] - i) * (q[1] - j)) / D, lc = ((r[0] - i) * (p[1] - j) - (p[0] - i) * (r[1] - j)) / D, la = 1 - lb - lc; if (la < 0 || lb < 0 || lc < 0) continue;\n"
 "          d = Math.max(d, cupTileH(m, i, j) + lift - (la * T[0].y + lb * T[1].y + lc * T[2].y)); } }\n"
 "      if (d > 0) for (const o of T) o.up = Math.max(o.up, d); } } /* (raised by the shortfall: the whole triangle then clears the ground by lift) */\n"
 "  const e = new THREE.Vector3(0, 1, 0).applyQuaternion(g.quaternion.clone().invert()); /* straight up in the world, in the group's frame: each spot moves only up or down, never sideways (on a steep fold a move along the tilted up drifted cm) */\n"
 "  for (const geo of wall ? flat.concat([wall]) : flat) { const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const o = at(pa.getX(i), pa.getZ(i)); if (o.y === null) continue; const d = o.y + o.up - o.y0; pa.setXYZ(i, pa.getX(i) + e.x * d, pa.getY(i) + e.y * d, pa.getZ(i) + e.z * d); } pa.needsUpdate = true; geo.computeBoundingSphere(); } }\n"
 + A1)

# 2. the disc: a polar grid (4 rings of 40), so it can bend with the ground
edit(SCEN, "  const hole = new THREE.Mesh(new THREE.CircleGeometry(CUP.R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({",
           "  const hole = new THREE.Mesh(CUP_DRAPE ? new THREE.RingGeometry(0, CUP.R, 40, 4).rotateX(-Math.PI / 2) : new THREE.CircleGeometry(CUP.R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ /* (CUP_DRAPE: rings, so the disc can bend with the ground's triangles) */")

# 3. drape the disc, the rim and the wall once all three are made
edit(SCEN, "  g.add(hole, wall, rim); HS.add(g);\n",
           "  if (CUP_DRAPE) cupDrape(g, n, [hole.geometry, rim.geometry], wall.geometry); /* CUP_DRAPE */\n  g.add(hole, wall, rim); HS.add(g);\n")

# 4. the build label
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = '" + LABEL + "'", h))
print('v0_31_cup_cut: ok')
