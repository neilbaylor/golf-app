'use strict'; /* Tee Party: game code, part 'scenery' (SPLIT_MORE: definitions only; game.<hash>.js runs them) */
function opinePlateGeo(ws, hs) { /* OPINE: a pad of pine needles: a lens with a scalloped edge, a bumpy top and a flatter underside (unit size; stretched per pad) */
  const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), n = 1 + .14 * Math.sin(a * 5 + .7) + .08 * Math.sin(a * 8 + 2.1), b = 1 + .26 * Math.sin(x * 4.3 + z * 3.1 + 1); p.setXYZ(i, x * n, y * (y > 0 ? b : .55), z * n); }
  g.computeVertexNormals(); return g; }
function opinePine(t, ti, tw, Rp, trunks, crowns, plates) { /* OPINE (osler2, Neil 17 Nov): the Ontario pines, one model for every course that has them (t.osq: 'white' | 'red'). Seeded per tree (Rp); the height from the data.
  white (eastern white pine): a tall straight dark trunk, bare for its lower half; 3-5 open, flat, irregular layers of needle pads with sky between them, the lower ones either side of the trunk, all reaching
    further downwind (east: the prevailing westerlies; OslerBrook knows its bearing, elsewhere the hole's frame); a flattish, lopsided, windswept top; deep blue-green.
  red (red pine): a tall clean trunk, grey-brown low and orange-red up high; a compact, rounded, tufted crown at the top only; a darker yellow-green.
  The same instancing and ink hulls as the other trees: pads and tufts go in plates (OslerBrook: their own scalloped pad mesh) or, where that would add draws, the crown mesh; the hit test is what is drawn (t.blobs) and the leaning trunk (t.lx) */
  const F = AUGD && AUGD.osl, wd = (F ? -F.brg * Math.PI / 180 : 0) + (Rp() - .5) * .7, h = t.h, r = t.r, Y = new THREE.Vector3(0, 1, 0); /* wd: downwind, in the scene's x/z */
  const red = t.osq === 'red', L = red ? Rp() * .025 : .015 + Rp() * .04, la = wd + (Rp() - .5) * .8, lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); t.lx = lx; t.lv = -lz; /* the lean (with the wind) */
  const tq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.sin(la), 0, -Math.cos(la)), L);
  const at = (x, y, z) => tw.clone().add(new THREE.Vector3(x + lx * y, y, z + lz * y));
  if (!red) { const G = ['#2c5a48', '#31604c', '#28533f', '#376752', '#2f5c50'];
    trunks.push({ p: tw.clone(), s: [.62, h * .93, .62], q: tq, tid: ti, c: '#4a3c33' });
    const pad = (a, o, y, rl, rw, vh, c) => { const x = Math.cos(a) * o, z = Math.sin(a) * o, p = at(x, y, z); /* a pad o yd out from the trunk toward a: rl long (radially), rw wide, vh half-thick */
      plates.push({ p, s: [rl, vh, rw], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + (Rp() < .5 ? Math.PI : 0), (Rp() - .5) * .22, 'YXZ')), c, r: 0, tid: ti }); /* (a slight tilt: no two pads quite level) */
      const ca = Math.cos(a), sa = Math.sin(a), d = Math.max(0, rl - rw) * .7, px = p.x - tw.x, pz = p.z - tw.z; for (const k of [-1, 1]) t.blobs.push([px + ca * d * k, y, -(pz + sa * d * k), rw * 1.02, vh / rw * 1.1]); };
    const f0 = .45 + Rp() * .1, f1 = .86, nT = Math.max(3, Math.min(5, Math.floor((f1 - f0) * h / 2.8 + Rp() * .9))), a0 = Rp() * 6.28;
    for (let i = 0; i < nT; i++) { const k = i / (nT - 1), hh = h * (f0 + (f1 - f0) * Math.min(1, Math.max(0, k + (i && i < nT - 1 ? (Rp() - .5) * .4 / (nT - 1) : 0)))); /* the tiers: up the top half, a little irregular */
      const reach = r * (1.25 - .5 * k) * (.85 + Rp() * .3), vh = .68 + Rp() * .26 + h * .008; /* vh: thin pads, so the sky shows between the tiers */
      const a = Rp() < .6 ? wd + (Rp() - .5) * 2 : a0 + i * 2.3 + (Rp() - .5) * .8, rl = reach * .64; pad(a, reach - rl, hh, rl, rl * .72, vh, G[(i + (Rp() * 2 | 0)) % G.length]);
      if (i < nT - 1) { const b = a + Math.PI + (Rp() - .5) * 1.4, dw = .5 + .5 * Math.max(0, Math.cos(b - wd)), r2 = reach * (.62 + Rp() * .16) * dw + .6, rl2 = r2 * .62; /* the other side: shorter, shortest upwind */
        pad(b, r2 - rl2, hh + (Rp() - .5) * .7, rl2, rl2 * .78, vh * .9, G[(i + 1) % G.length]); }
      if (i === 0 && Rp() < .6) { const c = a + (Rp() < .5 ? 1.6 : -1.6), rl3 = reach * .3 + .5; pad(c, reach * .5 - rl3 * .3, hh - .4, rl3, rl3 * .8, vh * .85, G[2]); } }
    const tl = r * (.5 + Rp() * .1); pad(wd + (Rp() - .5) * .4, r * .32, h * .94, tl, tl * .62, .95, G[3]); /* the top: flat, swept downwind */
    const sl = r * .3; pad(wd + .6, r * .62, h * .89, sl, sl * .75, .7, G[1]); }
  else { const G = ['#3c5b25', '#44652a', '#375322', '#4b6c2d'];
    trunks.push({ p: tw.clone(), s: [.7, h * .44, .7], q: tq, tid: ti, c: '#5a4a3f' }); /* grey-brown, scaly low */
    trunks.push({ p: at(0, h * .42, 0), s: [.47, h * .5, .47], q: tq, tid: ti, c: '#cc6a37' }); /* the orange-red upper bark */
    const tuft = (x, y, z, bs, vh, c) => { const p = at(x, y, z); plates.push({ p, s: [bs, vh, bs * (.85 + Rp() * .15)], q: new THREE.Quaternion().setFromAxisAngle(Y, Rp() * 6.28), c, r: 0, tid: ti }); t.blobs.push([p.x - tw.x, y, -(p.z - tw.z), bs, vh / bs * 1.1]); }; /* a dome of needles */
    const rc = Math.min(r * .8, h * .2 + 1), cy = h - rc * 1.05, n = 4 + (Rp() < .5 ? 1 : 0), a0 = Rp() * 6.28;
    tuft(0, cy, 0, rc * .7, rc * .62, G[0]); /* a compact, rounded crown: a core, */
    for (let k = 0; k < n; k++) { const a = a0 + k * 6.28 / n + (Rp() - .5) * .7, o = rc * (.52 + Rp() * .14), bs = rc * (.42 + Rp() * .1), lo = k % 2 === 0; tuft(Math.cos(a) * o, cy + (lo ? -.38 : .12) * rc + (Rp() - .5) * rc * .15, Math.sin(a) * o, bs, bs * .62, G[(k + 1) % G.length]); } /* tufts all round, in two rows */
    const tb = rc * .4; tuft((Rp() - .5) * rc * .3, h - tb * .75, (Rp() - .5) * rc * .3, tb, tb * .7, G[3]); }
  t.rh = Math.max(t.r * 1.6, ...t.blobs.map(b => Math.hypot(b[0], b[2]) + b[3])) + .3; /* its hit reach: the pads reach past the usual crown */ }
/* ---- trees (instanced toon + ink hulls) ---- */
const TREES_SLICE = true;
/* bg579: a hole's trees (each one's trunk, crown lumps, limbs: matrices and ground heights) and their instanced meshes were one build step (Augusta 2/4/10: 40-107 ms at 4x CPU; its slices now ~13). In a background build (fresh, S4_BG) the same per-tree code runs TREES_SLICE_N trees a slice, then the meshes a kind at a time (crowns, cones, pine crowns, pads, limbs, trunks): the same random numbers in the same order, the same meshes. false = as v579 */ const TREES_SLICE_N = 40;
function buildTrees() { const T = treesSetup(); TREES.forEach(T.one); const f = T.fin(false); while (!f.next().done); } /* (TREES_SLICE: the same steps, straight through) */
function* buildTreesG() { const T = treesSetup(), n = TREES.length; for (let ti = 0; ti < n; ti++) { if (ti in TREES) T.one(TREES[ti], ti); if (ti % TREES_SLICE_N === TREES_SLICE_N - 1) yield; } yield; yield* T.fin(true); } /* TREES_SLICE */
function cdBunkRim(g, P, X, Y, ppy, sd) { /* CD_BEARD: a Course 6 bunker's rim painted ragged: the eroded lip's soft shadow, then wisps of marram and fescue from the turf out over the sand edge (gold, straw, olive, a little heather), with gaps; the outline itself (the lie) stays the OSM one */
  const R = rng(sd), n = P.length; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const o = A > 0 ? 1 : -1, C = ['rgba(198,174,106,.8)', 'rgba(170,152,90,.75)', 'rgba(216,196,130,.75)', 'rgba(118,116,62,.7)', 'rgba(150,140,80,.75)', 'rgba(132,96,70,.55)'];
  g.save(); g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.lineWidth = 2.4 * ppy; g.strokeStyle = 'rgba(96,88,46,.38)'; g.stroke(); g.lineWidth = 1.1 * ppy; g.strokeStyle = 'rgba(150,136,78,.55)'; g.stroke();
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = o * tv, nv = -o * tu;
    for (let d = 0; d < L; d += .3) { if (R() < .16) continue; const u = a[0] + tu * d, v = a[1] + tv * d, out = .7 + R() * .9, inn = -.2 - R() * .6, s = (R() - .5) * .9; g.beginPath(); g.moveTo(X(u + nu * out), Y(v + nv * out)); g.quadraticCurveTo(X(u + nu * (out + inn) * .5 + tu * s * .3), Y(v + nv * (out + inn) * .5 + tv * s * .3), X(u + nu * inn + tu * s), Y(v + nv * inn + tv * s)); g.lineWidth = (.1 + R() * .16) * ppy; g.strokeStyle = C[(R() * C.length) | 0]; g.stroke(); } }
  g.restore(); }
function cdTeeBoards(g, P, X, Y, ppy) { const it = cdTeeBoardsG(g, P, X, Y, ppy, null); while (!it.next().done); } /* (SLICE_FINE: straight through) */
function* cdTeeBoardsG(g, P, X, Y, ppy, due) { /* (SLICE_FINE: due, a pause is due) */ /* CD_TEE: a raised tee's open sides (the ground just outside more than .35 yd below its edge, from the lidar) edged in timber boards: a brown strip just outside the edge, a sunlit top line, plank seams; the tee's own sides that run into the slope stay grass */
  const n = P.length; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const o = A > 0 ? 1 : -1; g.save(); g.lineCap = 'butt';
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = o * tv, nv = -o * tu;
    for (let d = 0; d + .5 <= L + .01; d += .5) { if (due && due()) yield; const u = a[0] + tu * (d + .25), v = a[1] + tv * (d + .25); if (groundHeight(u - nu * .5, v - nv * .5) - groundHeight(u + nu * 1.4, v + nv * 1.4) < .35) continue;
      const seg = (off, w, col) => { g.beginPath(); g.moveTo(X(u - tu * .26 + nu * off), Y(v - tv * .26 + nv * off)); g.lineTo(X(u + tu * .26 + nu * off), Y(v + tv * .26 + nv * off)); g.lineWidth = w * ppy; g.strokeStyle = col; g.stroke(); };
      seg(.26, .46, '#6a4729'); seg(.08, .1, 'rgba(196,160,112,.9)'); seg(.44, .08, 'rgba(52,34,20,.8)'); if (Math.round(d * 2) % 2 === 0) { g.beginPath(); g.moveTo(X(u - tu * .25 + nu * .04), Y(v - tv * .25 + nv * .04)); g.lineTo(X(u - tu * .25 + nu * .48), Y(v - tv * .25 + nv * .48)); g.lineWidth = .06 * ppy; g.strokeStyle = 'rgba(40,26,14,.8)'; g.stroke(); } } }
  g.restore(); }
function cdWildPaint(g, X, Y, ppy) { /* CD_WILD (Neil's h17/05-08): low brown-green islands of marram in 17's big shallow bunker, with their shade, and a low ragged dark lip along its left and far edges; its own seeded draws */
  const W = AUGD.LAB.wild, R = rng(1720), P = W.poly, cu = P.reduce((a, p) => a + p[0], 0) / P.length, cv = P.reduce((a, p) => a + p[1], 0) / P.length, C = ['#6d6a3c', '#7f7a47', '#5c5c34', '#8f8650', '#4f5230']; g.save(); g.lineCap = 'round';
  for (const [u, v, r] of W.isl) { g.beginPath(); for (let k = 0; k <= 14; k++) { const t = k / 14 * 6.283, q = r * (.78 + .3 * R()), x = X(u + Math.cos(t) * q), y = Y(v + Math.sin(t) * q); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.save(); g.translate(.25 * ppy, .3 * ppy); g.fillStyle = 'rgba(92,72,44,.38)'; g.fill(); g.restore(); g.fillStyle = '#666339'; g.fill();
    for (let i = 0; i < r * r * 26; i++) { const t = R() * 6.283, q = Math.sqrt(R()) * r * 1.08, x = X(u + Math.cos(t) * q), y = Y(v + Math.sin(t) * q); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .4) * .5 * ppy, y - (.25 + R() * .5) * ppy); g.lineWidth = 1.2; g.strokeStyle = C[(R() * C.length) | 0]; g.stroke(); } }
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], mu = (a[0] + b[0]) / 2 - cu, mv = (a[1] + b[1]) / 2 - cv, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (-mu * .75 + mv * .35 < 1.5) continue; for (let t = 0; t < L; t += .16) { const u = a[0] + (b[0] - a[0]) * t / L + (R() - .5) * .9, v = a[1] + (b[1] - a[1]) * t / L + (R() - .5) * .9; g.beginPath(); g.moveTo(X(u), Y(v)); g.lineTo(X(u) + (R() - .4) * .5 * ppy, Y(v) - (.2 + R() * .5) * ppy); g.lineWidth = 1.3; g.strokeStyle = C[(R() * C.length) | 0]; g.stroke(); } } g.restore(); }
function cdHeathPaint(g, X, Y, ppy) { /* CD_HEATH: each LAB.heath patch [u, v, r] a cluster of magenta-crimson dabs over the marram, thickest in the middle, with a few dark stems; its own seeded draws */
  const ST = CD_HEATH2 && AUGD.LAB.heathStyle, R = rng(6060), C = ST ? ST.dabs : ['rgba(176,46,96,.7)', 'rgba(198,64,118,.62)', 'rgba(150,36,80,.7)', 'rgba(212,90,140,.55)', 'rgba(128,40,72,.6)', 'rgba(186,70,98,.6)']; /* (CD_HEATH2: the hole's own heather style) */
  for (const [u, v, r] of AUGD.LAB.heath) { { g.beginPath(); for (let k = 0; k <= 12; k++) { const t = k / 12 * 6.283, rr = r * (.62 + .3 * Math.sin(t * 3 + u) * .5 + .2 * R()); k ? g.lineTo(X(u + Math.cos(t) * rr), Y(v + Math.sin(t) * rr)) : g.moveTo(X(u + Math.cos(t) * rr), Y(v + Math.sin(t) * rr)); } g.closePath(); if (!ST || ST.fill) { g.fillStyle = ST ? ST.fill : 'rgba(150,40,78,.42)'; g.fill(); } } const n = Math.round((10 + r * r * 6) * (ST ? ST.k : 1)); for (let i = 0; i < n; i++) { const t = R() * 6.283, f = Math.pow(R(), .7) * r, x = X(u + Math.cos(t) * f), y = Y(v + Math.sin(t) * f), s = (.25 + R() * .45) * ppy; g.beginPath(); g.ellipse(x, y, s * 1.3, s * .8, R() * 3, 0, 7); g.fillStyle = C[(R() * C.length) | 0]; g.fill(); } } }
const CD_MTN_H = .7; /* CD_MTN_H (Neil 21 Dec): the mountains' height, a share of v1.61's x1.7 stretch (1: as before; .7: their true height above the horizon from the course). Height only, from the foot up */
const CD_MTN_FOOT = true; /* CD_MTN_FOOT: the range runs on down to the shore (its near edge hung in the sky, inland side) */
function cdMtnFoot(Q) { /* the mesh's near rim: vertices on an edge of one triangle only, under 4.2 km from the course; found once */
  if (Q.ft) return Q.ft; const n = Q.v.length / 3, E = new Map(), F = Q.ft = new Uint8Array(n); if (!Q.near) return F; for (let i = 0; i < Q.t.length; i += 3) for (let k = 0; k < 3; k++) { const a = Q.t[i + k], b = Q.t[i + (k + 1) % 3], q = a < b ? a * n + b : b * n + a; E.set(q, (E.get(q) || 0) + 1); }
  for (const [q, c] of E) if (c === 1) for (const i of [Math.floor(q / n), q % n]) if (Math.hypot(Q.v[i * 3], Q.v[i * 3 + 1]) < 420) F[i] = 1; return F; }
const CD_MTN_COL = true; /* CD_MTN_COL (Neil 21 Dec, his pick C): the mountains grey-green as in his hole 18 photo; false: CD_LOOK2's plum-brown heather */
function cdMtnDem() { /* CD_DEM: the Mournes from Copernicus GLO-30 (CD_MTN: course-local east / north in 10 m, height in m), into HS with the hole. Each vertex keeps its bearing and its angular height from the hole's middle; its distance is pulled in (3.8-15.8 km -> 1550-2450 yd) so the far plane never cuts it; colours baked: pale fields at the foot, a dark conifer band, purple-brown heather higher, grey-violet tops, lit low from the east-north-east, then hazed paler and bluer with true distance. One mesh, one draw, no fog, no ink */
  const d = AUGD, M = d.LAB.mourne, Q = CD_MTN, FT = CD_MTN_FOOT ? cdMtnFoot(Q) : null, b = (M.brg || 0) * Math.PI / 180, fe = Math.sin(b), fn = Math.cos(b), te = M.tee ? M.tee[0] : 0, tn = M.tee ? M.tee[1] : 0, cv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) / 2 : 150, y0 = d.lake ? d.lake.y : (d.hFar ?? 0) - 3, sea = M.sea ?? 1, nV = Q.v.length / 3, LF = Math.max(0, (d.hFar ?? y0) - 1.5 - y0); /* (LF: the bay's sheet rises to the land's level at its horizon: the range stands on it, not under it) */
  const pos = new Float32Array(nV * 3), col = new Float32Array(nV * 3), FL = new THREE.Color('#7e8a4e'), FO = new THREE.Color(CD_MTN_COL ? '#3e5a48' : CD_LOOK2 ? '#294a3e' : '#1f3a1c'), MO = new THREE.Color(CD_MTN_COL ? '#7a7a60' : CD_LOOK2 ? '#5e3f3f' : '#5a4535'), TO = new THREE.Color(CD_MTN_COL ? '#7c7b68' : CD_LOOK2 ? '#68505a' : '#665562'), HZ = new THREE.Color(CD_LOOK2 ? '#a5adc4' : '#9d97b5') /* (CD_LOOK2: muted plum-brown heather over a blue-green forest band) */, c = new THREE.Color(), D0 = [];
  for (let i = 0; i < nV; i++) { const de = Q.v[i * 3] * 10 - te, dn = Q.v[i * 3 + 1] * 10 - tn, hm = FT && FT[i] ? 0 : Q.v[i * 3 + 2], u = (de * fn - dn * fe) / .9144, v = (de * fe + dn * fn) / .9144 - cv, D = Math.hypot(u, v) || 1, Rr = FT && D < 4150 ? Math.max(1456, 1550 - (4150 - D) * .036) : clamp(1550 + (D - 4150) * .075, 1550, 2450), k = Rr / D;
    pos[i * 3] = u * k; pos[i * 3 + 1] = y0 + LF + (hm - sea) / .9144 * k * CD_DEM_VX * CD_MTN_H; pos[i * 3 + 2] = -(v * k + cv); D0.push(D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(Q.t); g.computeVertexNormals(); const N = g.getAttribute('normal'), sa = (60 - (M.brg || 0)) * Math.PI / 180, sd = new THREE.Vector3(Math.sin(sa), .42, -Math.cos(sa)).normalize(), nv = new THREE.Vector3();
  for (let i = 0; i < nV; i++) { const hm = FT && FT[i] ? Math.min(130, Q.v[i * 3 + 2]) : Q.v[i * 3 + 2]; c.copy(FL).lerp(FO, clamp((hm - 40) / 90, 0, 1)); if (hm > 200) c.lerp(MO, clamp((hm - 200) / 180, 0, 1)); if (hm > 520) c.lerp(TO, clamp((hm - 520) / 260, 0, 1)); /* pale fields at the foot, the dark conifer band, purple-brown heather, grey-violet tops (Neil's hole 7-9 frames) */ nv.fromBufferAttribute(N, i); c.multiplyScalar(CD_MTN_COL ? clamp(.72 + .52 * nv.dot(sd), .62, 1.16) : CD_LOOK2 ? clamp(.56 + .78 * nv.dot(sd), .46, 1.25) : clamp(.6 + .7 * nv.dot(sd), .42, 1.25)); /* (CD_LOOK2: harder light and shade on the slopes) */ c.lerp(HZ, clamp((D0[i] - 9000) / 14000, 0, .45)); /* (haze on the far ridges only) */ col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('normal'); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData.ink = false; m.name = 'cdMtnDem'; HS.add(m); }
const CD_BLD9S = { A: { ink: .5, hzH: .14, hzC: .05, win: 1, trees: 1, trunks: 1, pole: 1, mist: .32, mistH: 7, town: 1 }, B: { ink: 0, hzH: .3, hzC: .15, win: 0, trees: 1, trunks: 0, pole: 0, mist: .45, mistH: 9, town: 1 }, C: { ink: .45, hzH: .2, hzC: .08, win: 1, trees: 1.4, trunks: 1, pole: 1, mist: .55, mistH: 12, bands: 1, town: 1 } }; /* CD_BLD9's options: ink (outline strength), the hotel's / clubhouse's haze, windows and dormers, tree height, mist */
function cdBldPaint(x, M, px, hp, gl, ppd, Rn, S) { /* CD_BLD9 (Neil 21 Dec 'Refine the buildings behind 9'): the clubhouse, the red-brick hotel and the trees round them on Course 6's backdrop card (holes 5 on), drawn from his hole 9 photos: the hotel red brick with pale slate pavilion roofs, brick gables and tall chimneys, its square tower and slate spire at its clubhouse end (M.hotel is the spire), the rest of it to the left behind a belt of dark cypress and pine; the clubhouse long and white, a terracotta hipped roof with white dormers and chunky white chimneys, a lower wing to the right; hazed by distance and the shore mist of CD_LOOK2. S: the option's style. Virtual card pixels (the card's warp gives them more texels) */
  const HZ = [208, 215, 226], hz = (c, f) => { const n = parseInt(c.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return 'rgb(' + Math.round(r + (HZ[0] - r) * f) + ',' + Math.round(g + (HZ[1] - g) * f) + ',' + Math.round(b + (HZ[2] - b) * f) + ')'; };
  const path = P => { x.beginPath(); P.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.closePath(); }, poly = (P, c) => { path(P); x.fillStyle = c; x.fill(); }, rect = (X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
  const ink = (P, f) => { if (!S.ink) return; path(P); x.strokeStyle = 'rgba(40,34,42,' + (S.ink * (1 - f)).toFixed(3) + ')'; x.lineWidth = .7; x.stroke(); };
  const tree = (X, top, w, f, dark, tr) => { /* a cypress / pine clump: a dark rounded mass with a lumpy crown (tr: bare trunks under its lower part), the low sun on its upper left */ const h = gl - top, n = Math.max(2, Math.round(w / 4)), r = w / (n + 1) * 1.15, bot = tr ? gl - h * .26 : gl + 1, C = []; for (let k = 0; k < n; k++) C.push([X - w / 2 + (k + .5) / n * w, top + r * (.8 + Rn() * .5) + h * .1 * Math.abs((k + .5) / n - .5) * 2]);
    if (tr) { x.fillStyle = hz('#3c4a34', f); x.fillRect(X - w / 2 - 1, bot - 2, w + 2, gl - bot + 3); x.fillStyle = hz('#6e6152', f); for (let k = 0; k < n; k++) x.fillRect(C[k][0] - .3 + (Rn() - .5) * 2, bot - 1, .65, gl - bot + 2); }
    x.fillStyle = hz(dark ? '#1f3026' : '#24372a', f); x.beginPath(); x.moveTo(X - w / 2, bot); for (const [cx, cy] of C) x.lineTo(cx, cy); x.lineTo(X + w / 2, bot); x.closePath(); x.fill(); for (const [cx, cy] of C) { x.beginPath(); x.ellipse(cx, cy, r, r * .85, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(cx + (Rn() - .5) * r, cy + r * (1 + Rn()), r * .9, r * .8, 0, 0, 7); x.fill(); }
    x.fillStyle = hz(dark ? '#34493a' : '#3f5a3c', f); for (const [cx, cy] of C) { x.beginPath(); x.ellipse(cx - r * .3, cy - r * .25, r * .55, r * .38, -.5, 0, 7); x.fill(); } };
  const ground = gl + 2; let fr = [], md = [], fT = 0;
  /* the hotel (its spire at M.hotel; the main block runs left of it, a lower east wing right of it, mostly hidden) */
  { const X = px(M.hotel), w = M.hotelSz[0] * ppd, h = hp(M.hotelSz[1]), sp = hp(M.hotelSz[2]), f = S.hzH, L = X - .64 * w, Rr = X + .05 * w, ev = gl - .6 * h, rf = gl - .76 * h, tw = Math.max(3.2, .085 * w), tt = gl - Math.min(1.2 * h, sp * .58);
    const B = hz('#a9533a', f), Bd = hz('#80402f', f), SL = hz('#9ba0aa', f), SD = hz('#686d79', f), ST = hz('#e4dccb', f), GL = hz('#3a3c46', f);
    /* the east wing, lower, beyond the tower (from the tee about as wide as the block left of it, its slate roofs over the trees) */ rect(X, gl - .5 * h, .44 * w, .5 * h + 2, Bd); poly([[X - 1, gl - .5 * h], [X + .03 * w, gl - .7 * h], [X + .4 * w, gl - .7 * h], [X + .44 * w + 1, gl - .5 * h]], SL); poly([[X + .3 * w, gl - .7 * h], [X + .4 * w, gl - .7 * h], [X + .44 * w + 1, gl - .5 * h], [X + .36 * w, gl - .5 * h]], SD); for (const c of [.14, .3]) { const gx = X + c * w; poly([[gx - .045 * w, gl - .5 * h], [gx - .012 * w, gl - .86 * h], [gx + .006 * w, gl - .86 * h], [gx + .02 * w, gl - .5 * h]], SL); poly([[gx + .02 * w, gl - .5 * h], [gx + .006 * w, gl - .86 * h], [gx + .012 * w, gl - .86 * h], [gx + .045 * w, gl - .5 * h]], SD); }
    /* the main block's wall, its stone bands and three rows of windows */ rect(L, ev, Rr - L, ground - ev, B); rect(L, ev - .6, Rr - L, 1.1, ST); rect(L, gl - .3 * h, Rr - L, .7, hz('#d8cdb8', f));
    const nw = Math.max(7, Math.round((Rr - L) / (S.win ? 3.4 : 5.2))); for (let r = 0; r < 3; r++) for (let k = 0; k < nw; k++) { const wx = L + (k + .5) * (Rr - L) / nw, wy = gl - h * (.52 - r * .17), ww = S.win ? 1.25 : 1.1, wh = h * .1; if (S.win) rect(wx - ww / 2 - .35, wy - .35, ww + .7, wh + .7, hz('#e8dfcc', f + .1)); rect(wx - ww / 2, wy, ww, wh, GL); }
    /* the slate roof, its pavilions (steep, pale in the sun, dark on their far side), brick gables between them, dormers, tall chimneys */
    poly([[L - .8, ev], [L + .03 * w, rf], [Rr - .03 * w, rf], [Rr + .8, ev]], SL); ink([[L - .8, ev], [L + .03 * w, rf], [Rr - .03 * w, rf], [Rr + .8, ev]], f);
    const pv = [.06, .25, .47, .68], gb = [.155, .36, .575];
    for (const c of gb) { const gx = L + c * (Rr - L), gw = .045 * w; poly([[gx - gw, ev + .5], [gx, gl - .9 * h], [gx + gw, ev + .5]], B); x.strokeStyle = ST; x.lineWidth = .8; x.beginPath(); x.moveTo(gx - gw - .3, ev + .3); x.lineTo(gx, gl - .9 * h - .5); x.lineTo(gx + gw + .3, ev + .3); x.stroke(); rect(gx - .7, gl - .74 * h, 1.4, .1 * h, GL); }
    for (const c of pv) { const gx = L + c * (Rr - L), gw = .05 * w, tp = gl - 1.04 * h, rw = gw * .22; poly([[gx - gw, ev], [gx - rw, tp], [gx + rw * .3, tp], [gx + gw * .25, ev]], SL); poly([[gx + gw * .25, ev], [gx + rw * .3, tp], [gx + rw, tp], [gx + gw, ev]], SD); ink([[gx - gw, ev], [gx - rw, tp], [gx + rw, tp], [gx + gw, ev]], f); rect(gx - rw, tp - .5, rw * 2, .7, hz('#4e525c', f)); rect(gx - .25, tp - 2.2, .5, 2.2, SD); if (S.win) { rect(gx - 1.2, gl - .8 * h, 2.4, .1 * h, hz('#e2dccf', f)); rect(gx - .6, gl - .78 * h, 1.2, .07 * h, GL); } }
    if (S.win) for (let k = 0; k < 5; k++) { const dx = L + (.13 + k * .17) * (Rr - L); rect(dx - 1.1, gl - .72 * h, 2.2, .09 * h, hz('#ddd6c8', f)); rect(dx - .5, gl - .7 * h, 1, .06 * h, GL); }
    for (const c of [.16, .37, .58, .8]) { const cx = L + c * (Rr - L); rect(cx - .75, gl - 1.06 * h, 1.5, .3 * h, Bd); rect(cx - .95, gl - 1.08 * h, 1.9, .9, hz('#5a4a44', f)); }
    /* the tower: brick, a pale stone belfry, corner pinnacles, and its slate spire with a lucarne */ rect(X - tw / 2, tt, tw, ground - tt, B); rect(X + tw * .18, tt, tw * .32, ground - tt, Bd); rect(X - tw / 2 - .3, tt - .2, tw + .6, 1.4, ST); if (S.win) { rect(X - tw * .28, tt + 2.2, tw * .2, .09 * h, GL); rect(X + tw * .02, tt + 2.2, tw * .2, .09 * h, GL); rect(X - tw * .2, gl - .5 * h, tw * .4, .1 * h, GL); }
    for (const s of [-1, 1]) poly([[X + s * tw / 2 - .7, tt], [X + s * tw / 2, tt - .1 * h - 1.5], [X + s * tw / 2 + .7, tt]], SD);
    const sx = tw * .5; poly([[X - sx, tt], [X - .4, gl - sp], [X, gl - sp - .4], [X, tt]], SL); poly([[X, tt], [X, gl - sp - .4], [X + .4, gl - sp], [X + sx, tt]], SD); ink([[X - sx, tt], [X, gl - sp - .4], [X + sx, tt]], f); if (S.win) poly([[X - sx * .45, tt - .1], [X - sx * .12, tt - (tt - gl + sp) * .2], [X + sx * .2, tt - .1]], hz('#d8d2c6', f)); rect(X - .2, gl - sp - 2.5, .4, 2.3, SD);
    ink([[L, ground], [L, ev], [Rr, ev], [Rr, ground]], f); ink([[X - tw / 2, ground], [X - tw / 2, tt], [X + tw / 2, tt], [X + tw / 2, ground]], f); }
  /* the clubhouse: long, white, a terracotta hipped roof (lit front, darker hips, the right one in shade), white dormers, chunky white chimneys with red pots; a lower wing to the right */
  const cX = px(M.club), cw = M.clubSz[0] * ppd, ch = hp(M.clubSz[1]), cL = cX - cw / 2, cR = cX + cw / 2, fC = S.hzC;
  /* the trees: a hazy belt behind the clubhouse, cypress clumps in front of the hotel (its lower floors hidden), taller pines between the two, a few beyond */
  { const hX = px(M.hotel), hw = M.hotelSz[0] * ppd, hh = hp(M.hotelSz[1]), T = S.trees, f = S.hzH * .8;
    for (let X = cL - .1 * cw; X < cR + .25 * cw; X += 5 + Rn() * 5) tree(X, gl - ch * (.66 + Rn() * .3) * T, 8 + Rn() * 5, Math.min(.45, S.hzH * 1.6 + .08), true, false);
    const front = []; for (let X = hX - .7 * hw; X < hX + .48 * hw; X += 5 + Rn() * 4) front.push([X, gl - hh * (.22 + Rn() * .16 + (X > hX - .1 * hw ? .12 : 0)) * T, (8 + Rn() * 5) * (1 + (T - 1) * .7)]);
    const mid = []; for (let X = hX + .48 * hw; X < cL + .06 * cw; X += 6 + Rn() * 4) { const k = Rn(); if (k < .12) { X += 4; continue; } mid.push([X, gl - hh * (.58 + Rn() * .5 + (k > .8 ? .15 : 0)) * T, (9 + Rn() * 7) * (1 + (T - 1) * .7)]); }
    fr = front; md = mid; fT = f; }
  { const H2 = .82 * ch, e1 = gl - .46 * ch, e2 = gl - .4 * ch, r1 = gl - ch, r2 = gl - H2, sp = cL + .66 * cw, hip = .13 * cw;
    const Wt = hz('#f1ede3', fC), Ws = hz('#c9c7c2', fC), Rl = hz('#bb4e3b', fC), Rh = hz('#a3443a', fC), Rs = hz('#82332d', fC), GL = hz('#475062', fC);
    /* the wing */ rect(sp, e2, cR - sp, ground - e2, Wt); rect(cR - .035 * cw, e2, .035 * cw, ground - e2, Ws); poly([[sp, e2], [sp + .05 * cw, r2], [cR - hip * .8, r2], [cR + .8, e2]], Rl); poly([[cR - hip * .8, r2], [cR + .8, e2], [cR - hip * .2, e2]], Rs);
    /* the main block */ rect(cL, e1, sp + .02 * cw - cL, ground - e1, Wt); poly([[cL - 1, e1], [cL + hip, r1], [sp - hip * .3, r1], [sp + hip * .6, e1]], Rl); poly([[cL - 1, e1], [cL + hip, r1], [cL + hip * .7, e1]], Rh); poly([[sp - hip * .3, r1], [sp + hip * .6, e1], [sp + hip * .05, e1]], Rs); rect(cL + hip, r1 - .4, sp - hip * 1.3 - cL, .8, hz('#7a2e28', fC));
    ink([[cL - 1, e1], [cL + hip, r1], [sp - hip * .3, r1], [sp + hip * .2, (r1 + e1) / 2], [sp + .05 * cw, r2], [cR - hip * .8, r2], [cR + .8, e2]], fC);
    /* a gable end at its left with a stone plinth */ poly([[cL + .02 * cw, e1 + .5], [cL + .075 * cw, gl - .74 * ch], [cL + .13 * cw, e1 + .5]], Wt); rect(cL, gl - .12 * ch, .14 * cw, .12 * ch + 2, hz('#8d8780', fC));
    /* windows: big ground-floor panes with white bars, the gable's upper window */ const nw = Math.max(5, Math.round(cw / 10)); for (let k = 0; k < nw; k++) { const wx = cL + .17 * cw + (k + .5) * (cR - .05 * cw - cL - .17 * cw) / nw, ww = S.win ? 4.2 : 3.4, wy = gl - .36 * ch, wh = .24 * ch; rect(wx - ww / 2, wy, ww, wh, GL); if (S.win) { rect(wx - .25, wy, .5, wh, Wt); rect(wx - ww / 2, wy + wh * .35, ww, .4, Wt); } }
    rect(cL + .06 * cw, gl - .38 * ch, 1.6, .14 * ch, GL);
    /* dormers and chimneys */ for (const c of S.win ? [.2, .32, .44, .56, .74, .86] : [.25, .45, .8]) { const dx = cL + c * cw, dw = .022 * cw + 1, top = (c > .66 ? r2 : r1) + .25 * ch, base = (c > .66 ? e2 : e1) - .04 * ch; rect(dx - dw, top, dw * 2, base - top, Wt); poly([[dx - dw - .4, top], [dx, top - .07 * ch], [dx + dw + .4, top]], Rh); if (S.win) rect(dx - dw * .5, top + (base - top) * .3, dw, (base - top) * .45, GL); }
    for (const c of [.21, .4, .58]) { const cx = cL + c * cw, w2 = .02 * cw + .8, top = r1 - .22 * ch; rect(cx - w2, top, w2 * 2, r1 - top + 1.5, Wt); rect(cx + w2 * .3, top, w2 * .7, r1 - top + 1.5, Ws); rect(cx - w2 * .5, top - .05 * ch, w2, .05 * ch, hz('#9a4b38', fC)); }
    if (S.pole) rect(cL - .2 * cw, gl - 1.35 * ch, .45, 1.35 * ch, hz('#eeeae2', S.hzH)); }
  /* the trees in front, then a hedge and the mist along the foot */
  for (const [X, top, w] of fr) tree(X, top, w, fT, false, false); for (const [X, top, w] of md) tree(X, top, w, fT, false, !!S.trunks);
  for (let X = cL - .05 * cw; X < cR + .2 * cw; X += 3 + Rn() * 2) { x.fillStyle = hz(Rn() < .5 ? '#3f5a35' : '#4c6a3c', fC); x.beginPath(); x.ellipse(X, gl + .5, 2.4 + Rn() * 1.5, 1.4 + Rn() * .8, 0, 0, 7); x.fill(); }
  { const top = gl - (S.mistH || 8), g = x.createLinearGradient(0, top, 0, gl + 3), L = px(M.hotel) - .9 * M.hotelSz[0] * ppd, R = cR + .3 * cw; g.addColorStop(0, 'rgba(236,239,244,0)'); g.addColorStop(.7, 'rgba(236,239,244,' + (S.mist * .8).toFixed(3) + ')'); g.addColorStop(1, 'rgba(232,236,240,' + S.mist.toFixed(3) + ')'); x.fillStyle = g; x.fillRect(L, top, R - L, gl + 3 - top);
    if (S.bands) { x.fillStyle = 'rgba(242,244,248,.3)'; for (let k = 0; k < 9; k++) { x.beginPath(); x.ellipse(L + Rn() * (R - L), gl - 3 - Rn() * (S.mistH || 8) * 1.3, 10 + Rn() * 24, 1.4 + Rn() * 1.6, 0, 0, 7); x.fill(); } } } }
function cdNear() { /* CD_NEAR (Neil 21 Dec): the buildings close by, as plain solid shapes on the LiDAR ground: 18's long white building with its terracotta hipped roof, the white cottage right of it, the green shed; 17's houses along the lane. No names, signs or flags. One coloured mesh and its ink outline: 2 draws */
  const L = AUGD.LAB.near, P = [], C = [], IP = [], sun_ = [.35, .8, .5], K = new THREE.Color(), sl = Math.hypot(...sun_); let base = 0;
  for (const [kind, u, v, w, d, ev, rg, rot] of L) { const cs = Math.cos(rot), sn = Math.sin(rot), W = (x, y, z) => [u + x * cs - z * sn, base + y, -(v + x * sn + z * cs)], hw = w / 2, hd = d / 2; base = 1e9; for (const [x, z] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) base = Math.min(base, groundHeight(u + x * cs - z * sn, v + x * sn + z * cs)); base -= .25;
    const tri = (a, b, c, col) => { const A = W(...a), B = W(...b), D = W(...c), n = [(B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0])], l = Math.hypot(...n) || 1, s = .84 + .2 * Math.max(-.6, (n[0] * sun_[0] + n[1] * sun_[1] + n[2] * sun_[2]) / l / sl); P.push(...A, ...B, ...D); K.set(col).multiplyScalar(s); for (let i = 0; i < 3; i++) C.push(K.r, K.g, K.b); };
    const quad = (a, b, c, e, col) => { tri(a, b, c, col); tri(a, c, e, col); }, box = (x0, x1, y0, y1, z0, z1, col) => { quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], col); quad([x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1], col); quad([x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], col); quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], col); quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], col); };
    const roof = (x0, x1, z0, z1, y0, y1, hip, col, wall) => { const zm = (z0 + z1) / 2, h = hip ? (z1 - z0) / 2 : 0, a = [x0 + h, y1, zm], b = [x1 - h, y1, zm]; quad([x0, y0, z0], [x1, y0, z0], b, a, col); quad([x1, y0, z1], [x0, y0, z1], a, b, col); tri([x0, y0, z1], [x0, y0, z0], a, hip ? col : wall); tri([x1, y0, z0], [x1, y0, z1], b, hip ? col : wall); };
    const wins = (x0, x1, n, y0, y1, k, col) => { for (let i = 0; i < n; i++) { const c = x0 + (i + .5) * (x1 - x0) / n, q = (x1 - x0) / n * k / 2; quad([c - q, y0, -hd - .04], [c + q, y0, -hd - .04], [c + q, y1, -hd - .04], [c - q, y1, -hd - .04], col); } }; /* (on the side that faces the hole) */
    const wall = { main: '#f3f1ea', wing: '#efece4', cot: '#f5f3ec', cot2: '#f0ede5', shed: '#3f5c47', out: '#d9d2c4', house: ['#efe9dc', '#e6dfd0', '#f2eee4', '#dccfbf'][Math.abs(Math.round(u * 7 + v * 3)) % 4] }[kind], tile = { main: '#c4562f', wing: '#b94f2c', cot: '#5b5f68', cot2: '#666a72', shed: '#35503d', out: '#8b8f95', house: ['#6d737c', '#a5563f', '#7b8088'][Math.abs(Math.round(u * 5 + v)) % 3] }[kind], big = kind === 'main' || kind === 'wing', o = big ? .7 : .4;
    box(-hw, hw, 0, ev, -hd, hd, wall); roof(-hw - o, hw + o, -hd - o, hd + o, ev, rg, big || (kind === 'house' && Math.round(w) % 2 === 0), tile, wall);
    if (big) { wins(-hw + 1, hw - 1, kind === 'main' ? 7 : 4, 3.7, 5.5, .62, '#59656f'); wins(-hw + 1.5, hw - 1.5, kind === 'main' ? 9 : 5, .9, 2.1, .3, '#59656f'); for (const x of kind === 'main' ? [-.36, .1] : [-.2, .3]) box(x * w - .5, x * w + .5, rg - 1.4, rg + 1.3, .6, 1.6, '#ebe7dc'); if (kind === 'main') { const pz = -hd - 2.2; quad([1.5, 0, pz], [5.5, 0, pz], [5.5, 2.2, pz], [1.5, 2.2, pz], '#efece4'); roof(1, 6, pz - .3, -hd, 2.2, 3.9, false, '#b04c2a', '#5a4a3e'); } }
    else if (kind === 'cot') { wins(-hw + 1, hw - 1, 5, 1, 2.1, .4, '#4e5a63'); box(-hw + 1, -hw + 1.9, rg - 1, rg + .9, -.5, .4, '#a5563f'); quad([-hw - .3, ev, -hd - .5], [-hw + 5, ev, -hd - .5], [-hw + 2.35, rg - .4, -hd - .5], [-hw + 2.35, rg - .4, -hd - .5], '#efece4'); }
    else if (kind === 'cot2') { wins(-hw + 1, hw - 1, 2, 1, 2, .34, '#4e5a63'); box(-hw - 1, -hw + .8, ev + .6, rg + .2, -.9, .9, '#f0ede5'); roof(-hw - 1.3, -hw + 1.1, -1.2, 1.2, rg + .2, rg + 1.6, true, '#c4562f', '#c4562f'); }
    else if (kind === 'shed') { quad([-1.1, 0, -hd - .04], [1.1, 0, -hd - .04], [1.1, 2.1, -hd - .04], [-1.1, 2.1, -hd - .04], '#2c4133'); } else if (kind === 'house') wins(-hw + 1, hw - 1, 4, 1.1, 2.3, .42, '#6a747d');
    const g = big ? .16 : .1, ip = (...a) => { for (const q of a) IP.push(...W(...q)); }, X0 = -hw - g, X1 = hw + g, Z0 = -hd - g, Z1 = hd + g, h = big ? hd + o : 0, zm = 0, R0 = [-hw - o - g + h, rg + g, zm], R1 = [hw + o + g - h, rg + g, zm], e0 = [-hw - o - g, ev - g, -hd - o - g], e1 = [hw + o + g, ev - g, -hd - o - g], e2 = [hw + o + g, ev - g, hd + o + g], e3 = [-hw - o - g, ev - g, hd + o + g]; /* the ink: the same shell a little bigger, its inside faces */
    ip([X0, 0, Z0], [X1, 0, Z0], [X1, ev, Z0], [X0, 0, Z0], [X1, ev, Z0], [X0, ev, Z0], [X1, 0, Z1], [X0, 0, Z1], [X0, ev, Z1], [X1, 0, Z1], [X0, ev, Z1], [X1, ev, Z1], [X0, 0, Z1], [X0, 0, Z0], [X0, ev, Z0], [X0, 0, Z1], [X0, ev, Z0], [X0, ev, Z1], [X1, 0, Z0], [X1, 0, Z1], [X1, ev, Z1], [X1, 0, Z0], [X1, ev, Z1], [X1, ev, Z0], e0, e1, R1, e0, R1, R0, e2, e3, R0, e2, R0, R1, e3, e0, R0, e1, e2, R1); }
  const mk = (p, c, side, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); if (c) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.userData.ink = false; m.name = 'cdNear'; HS.add(m); };
  mk(P, C, 0, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: true })); mk(IP, null, 0, new THREE.MeshBasicMaterial({ color: INK, side: CD_NEAR_INK, fog: true })); }
const CARDK = { boot: null, lateL: [], /* CARD_BOOT: ?prof's notes on the opening hole's cards; its cards waiting for the store's answer */ db: null, bad: false, full: false, open: 0, q: [], got: new Map(), src: '', w: [], wt: 0, why: '', st: { ask: 0, hit: 0, hitMs: 0, was: 0, paint: 0, paintMs: 0, takeMs: 0, late: 0, miss: 0, old: 0, off: 0, bad: 0, put: 0, putB: 0, cut: 0, read: [], lateK: [] } }; /* CARD_KEEP: got, the cards asked for (key: course|hole|kind; st 0 asked, 1 here, 2 none kept, -1 failed); w, cards waiting to be written; st, for ?prof (hit: put back, was: the ms their painting took on this device; paint: painted; late: asked for but not back in time; old: kept with another fingerprint; cut: dropped to stay under mb) */
function cardKeepDb(then) { /* the store, opened once; then(null) where there is none (a private window, no IndexedDB) */
  const K = CARDK; if (K.db || K.bad) return then(K.db); K.q.push(then); if (K.open) return; K.open = 1; const end = (db, why) => { K.db = db; if (!db) { K.bad = true; K.why = why || 'no store'; } const q = K.q; K.q = []; for (const f of q) try { f(db); } catch (e) {} };
  try { const rq = indexedDB.open('tp-card', 1); rq.onupgradeneeded = () => { const db = rq.result; for (const s of ['p', 'd', 'i']) if (!db.objectStoreNames.contains(s)) db.createObjectStore(s); }; /* p: a hole's card -> its picture's key; d: the pictures; i: each picture's bytes and when it was last used */
    rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { try { db.close(); } catch (e) {} K.db = null; K.bad = true; K.why = 'the store was changed by another tab'; }; end(db); }; rq.onerror = rq.onblocked = () => end(null, 'the store did not open' + (rq.error ? ' (' + rq.error.name + ')' : '')); } catch (e) { end(null, 'no store (' + (e && e.name) + ')'); } }
function cardKeepAsk(cid, n) { /* a hole's build has started: its kept cards asked for (async; nothing waits for them) */
  const K = CARDK; if (!CARD_KEEP || K.bad || typeof indexedDB === 'undefined') return; const pre = cid + '|' + n + '|'; for (const k of [...K.got.keys()]) if (k.indexOf(pre) !== 0) K.got.delete(k); /* (another hole's, never taken: let go) */
  for (const kind of ['mtn', 'north']) { const key = pre + kind, e = { st: 0, rec: null, t0: performance.now() }; K.got.set(key, e); K.st.ask++;
    cardKeepDb(db => { if (!db) { e.st = -1; return; } try { const tx = db.transaction(['p', 'd'], 'readonly'), g = tx.objectStore('p').get(key); tx.onabort = tx.onerror = () => { if (e.st === 0) e.st = -1; };
      g.onsuccess = () => { const p = g.result; if (!p || K.got.get(key) !== e || (p.mk && MEM_SHARE && MEMS.get(p.mk))) { e.st = 2; return; } /* (a shared picture already in memory: not read) */ const h = tx.objectStore('d').get(p.s); h.onsuccess = () => { const r = h.result; if (r && r.b && K.got.get(key) === e) { e.rec = r; e.dk = p.s; e.st = 1; if (K.st.read.length < 40) K.st.read.push(Math.round(performance.now() - e.t0)); } else e.st = 2; }; }; } catch (x) { e.st = -1; } }); } }
function cardKeepFor() { try { if (CD_ON && AUGD && AUGD.course === 'countydown' && HOLE && AUGD.LAB && (AUGD.LAB.mourne || AUGD.LAB.north)) cardKeepAsk(AUGD.course, HOLE.n); } catch (e) {} } /* the hole whose build is starting, if it has cards */
function cardKeepSig(kk, W, H) { /* a card's fingerprint: everything its pixels depend on (the painters' source as served, the browser, the size, the painter's numbers) */
  const K = CARDK; if (!K.src) K.src = hkHash([cdCardG, cdNorthG, cdMourneG, cdBldPaint, cardKeepG, cardBootCv, cardBootPaint].map(f => f.toString()).join('|')); return 'ck1|' + kk.k + '|' + W + 'x' + H + '|' + K.src + '|' + navigator.userAgent + '|' + JSON.stringify(kk.d); }
function cardKeepIdle(f) { try { if (typeof requestIdleCallback === 'function') return requestIdleCallback(f, { timeout: 4000 }); } catch (e) {} return setTimeout(f, 60); }
function cardKeepPut(key, sig, kk, W, H, buf, ms) { /* a painted card, written in an idle moment, one at a time; then the oldest dropped while over CARD_KEEP.mb */
  const K = CARDK; if (K.bad || K.full) return; K.w.push({ key, sig, mk: kk.mk || '', W, H, buf, ms }); if (K.wt) return;
  const next = () => { K.wt = 0; const w = K.w.shift(); if (!w || K.bad || K.full) { K.w.length = 0; return; } const dk = hkHash(w.sig) + '.' + w.sig.length, more = () => { if (K.w.length) K.wt = setTimeout(() => cardKeepIdle(next), 200); };
    cardKeepDb(db => { if (!db) return; try { const tx = db.transaction(['p', 'd', 'i'], 'readwrite'), now = Date.now(); tx.objectStore('d').put({ s: w.sig, w: w.W, h: w.H, b: w.buf, ms: w.ms, t: now }, dk); tx.objectStore('i').put({ n: w.buf.byteLength, t: now }, dk); tx.objectStore('p').put({ s: dk, mk: w.mk, t: now }, w.key);
      tx.oncomplete = () => { K.st.put++; K.st.putB += w.buf.byteLength; cardKeepTrim(db, dk); more(); }; tx.onabort = tx.onerror = () => { K.st.bad++; const er = tx.error && tx.error.name; K.why = 'a card was not written' + (er ? ' (' + er + ')' : ''); if (er === 'QuotaExceededError') K.full = true; more(); }; } catch (x) { K.st.bad++; K.why = 'a card was not written (' + (x && x.name) + ')'; more(); } }); };
  K.wt = setTimeout(() => cardKeepIdle(next), CARD_KEEP.wait); }
function cardKeepTrim(db, keep) { try { const tx = db.transaction(['d', 'i'], 'readwrite'), I = tx.objectStore('i'), a = I.getAll(), b = I.getAllKeys(); b.onsuccess = () => { const L = b.result.map((k, i) => ({ k, n: a.result[i] && a.result[i].n || 0, t: a.result[i] && a.result[i].t || 0 })).sort((x, y) => x.t - y.t); let sum = L.reduce((s, r) => s + r.n, 0); for (const r of L) { if (sum <= CARD_KEEP.mb * 1048576) break; if (r.k === keep) continue; tx.objectStore('d').delete(r.k); I.delete(r.k); sum -= r.n; CARDK.st.cut++; } }; } catch (e) {} } /* (a hole's pointer to a dropped picture finds nothing: painted) */
function cardKeepUsed(dk, n) { cardKeepIdle(() => cardKeepDb(db => { if (!db) return; try { db.transaction(['i'], 'readwrite').objectStore('i').put({ n, t: Date.now() }, dk); } catch (e) {} })); }
function* cardKeepG(W, H, pcG, ck, kk) { /* CARD_KEEP: a card's canvas: its kept pixels put back, or painted as ever and then kept */
  const K = CARDK, S = K.st, now = () => performance.now(), sl = !!(ck && CD_BACK_SLICE), B = Math.max(16, Math.floor(CARD_KEEP.px / W)), key = AUGD.course + '|' + AUGD.HOLE.n + '|' + kk.k, e = K.got.get(key); K.got.delete(key);
  if (!ck && CARD_BOOT && CARD_CPU) return cardBoot(W, H, pcG, kk, key); /* CARD_BOOT: the page's own hole */
  if (!ck || !CARD_CPU || K.bad) { S.off++; return yield* pcG(); } /* (only a background build's cards: the page's own hole is built straight through, with no time for the store's answer, and so is painted as ever; only the ordinary-memory canvas, as another kind may paint other pixels) */
  const sig = cardKeepSig(kk, W, H), r = e && e.st === 1 ? e.rec : null; let t = now(), ms = 0; if (!e || e.st === 0) { S.late++; if (S.lateK.length < 12) S.lateK.push(key.replace('countydown|', '') + (e ? ' ' + Math.round(now() - e.t0) + ' ms after asking' : ' never asked')); } else if (e.st === 2) S.miss++; else if (e.st < 0) S.bad++;
  if (r && !(r.s === sig && r.w === W && r.h === H && r.b.byteLength === W * H * 4)) S.old++;
  else if (r) { let c = null; try { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), im = new ImageData(new Uint8ClampedArray(r.b), W, H);
      for (let y = 0; y < H; y += B) { x.putImageData(im, 0, 0, 0, y, W, Math.min(B, H - y)); if (sl) { flushCv(c); ms += now() - t; yield; t = now(); } } /* a band of rows a build step */
      S.hit++; S.hitMs += ms + now() - t; S.was += r.ms || 0; cardKeepUsed(e.dk, r.b.byteLength); return c; } catch (x) { S.bad++; K.why = 'a kept card could not be put back (' + (x && x.name) + ')'; if (c) c.width = c.height = 0; t = now(); ms = 0; } }
  const it = pcG(); let q; for (;;) { t = now(); q = it.next(); ms += now() - t; if (q.done) break; yield q.value; } const c = q.value; S.paint++; S.paintMs += ms;
  if (!K.full && c && c.width === W && c.height === H) { let buf = null, tk = 0; try { const x = c.getContext('2d'); buf = new Uint8ClampedArray(W * H * 4);
      for (let y = 0; y < H; y += B) { t = now(); const h = Math.min(B, H - y); buf.set(x.getImageData(0, y, W, h).data, y * W * 4); tk += now() - t; if (sl && y + B < H) yield; } } catch (x) { buf = null; S.bad++; K.why = 'a painted card could not be read (' + (x && x.name) + ')'; }
    S.takeMs += tk; if (buf) cardKeepPut(key, sig, kk, W, H, buf.buffer, ms); }
  return c; }
function cardBootCv(r, sig, W, H) { /* CARD_BOOT: a kept card's pixels in the canvas its painter would have made (ordinary memory); null: not this card's (another fingerprint or size) */
  if (!r || !r.b || !(r.s === sig && r.w === W && r.h === H && r.b.byteLength === W * H * 4)) return null; const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d', { willReadFrequently: true }).putImageData(new ImageData(new Uint8ClampedArray(r.b), W, H), 0, 0); return c; }
function cardBootPaint(A) { /* CARD_BOOT: painted as ever, in one go (as the page's own hole always was); then read back and kept for the next visit */
  const K = CARDK, S = K.st, now = () => performance.now(); let t = now(); const it = A.pcG(); let q; do q = it.next(); while (!q.done); const c = q.value, ms = now() - t; S.paint++; S.paintMs += ms; A.R.ms += ms;
  if (!K.full && !K.bad && c && c.width === A.W && c.height === A.H) { t = now(); let buf = null; try { buf = c.getContext('2d').getImageData(0, 0, A.W, A.H).data; } catch (x) { S.bad++; K.why = 'a painted card could not be read (' + (x && x.name) + ')'; } const tk = now() - t; S.takeMs += tk; A.R.take = tk; if (buf && buf.byteLength === A.W * A.H * 4) cardKeepPut(A.key, A.sig, A.kk, A.W, A.H, buf.buffer, ms); }
  return c; }
function cardBoot(W, H, pcG, kk, key) { /* CARD_BOOT: a card of the page's own hole (built straight through): the early read's answer (index.html's first script, window.__cardPF) if it is back; not back: a 1-pixel stand-in, the picture put in by cardLateIn; else painted as ever. Never waits */
  const K = CARDK, S = K.st, now = () => performance.now(), P = window.__cardPF, mine = !!P && P.c === AUGD.course && P.n === AUGD.HOLE.n, pe = mine ? P.e[kk.k] : null, sig = cardKeepSig(kk, W, H);
  const B = K.boot || (K.boot = { n: AUGD.HOLE.n, t0: P ? P.t0 : -1, why: P ? 'the early read asked for hole ' + P.n : 'no early read', L: [] }), R = { k: kk.k, at: now(), back: 0, how: '', ms: 0, take: 0, tin: 0, late: false, pe: null }, A = { pe, sig, W, H, pcG, key, kk, R, tex: null }; B.L.push(R);
  if (pe && pe.st === 1) { const t = now(); let c = null; R.back = pe.t1; try { c = cardBootCv(pe.rec, sig, W, H); } catch (x) { S.bad++; K.why = 'a kept card could not be put back (' + (x && x.name) + ')'; }
    if (c) { R.ms = now() - t; R.how = 'reused'; S.hit++; S.hitMs += R.ms; S.was += pe.rec.ms || 0; cardKeepUsed(pe.dk, pe.rec.b.byteLength); pe.rec = null; return c; } S.old++; pe.rec = null; R.how = 'painted (kept with another fingerprint)'; }
  else if (pe && pe.st === 0) { if (CARD_BOOT.late && BOOT_ASYNC) { const c = document.createElement('canvas'); c.width = c.height = 1; c.__late = A; K.lateL.push(A); R.late = true; return c; } /* (the texture is made on it; cdCardG tells A its texture) */ S.late++; R.pe = pe; R.how = 'painted (not back in time)'; }
  else if (pe && pe.st === 2) { S.miss++; R.back = pe.t1; R.how = 'painted (none kept)'; } else if (pe) { S.bad++; R.back = pe.t1; R.how = 'painted (the store failed)'; } else R.how = 'painted (' + B.why + ')';
  return cardBootPaint(A); }
function cardLateIn(force) { /* CARD_BOOT: the opening hole's cards whose answer was not back at their build: the picture put into the texture once it is (force: now; painted as ever if there is none kept or no answer yet). Under the loading cover: the build pump calls it, and bootDone / boot's end with force */
  const K = CARDK, S = K.st, L = K.lateL, now = () => performance.now(); if (!L.length) return;
  for (let i = 0; i < L.length; i++) { const A = L[i], pe = A.pe, R = A.R; if (pe.st === 0 && !force) continue; L.splice(i--, 1); const t = now(); let c = null; R.back = pe.t1;
    try { if (pe.st === 1) { try { c = cardBootCv(pe.rec, A.sig, A.W, A.H); } catch (x) { S.bad++; K.why = 'a kept card could not be put back (' + (x && x.name) + ')'; } if (c) { R.ms = now() - t; R.how = 'reused'; S.hit++; S.hitMs += R.ms; S.was += pe.rec.ms || 0; cardKeepUsed(pe.dk, pe.rec.b.byteLength); } else { S.old++; R.how = 'painted (kept with another fingerprint)'; } pe.rec = null; }
      else if (pe.st === 0) { S.late++; R.how = 'painted (no answer by the end of the builds)'; } else if (pe.st === 2) { S.miss++; R.how = 'painted (none kept)'; } else { S.bad++; R.how = 'painted (the store failed)'; }
      if (!c) c = cardBootPaint(A); const tex = A.tex; if (tex && c) { tex.image = c; if (tex.__rp) tex.onUpdate = memGone; /* (MEM_FREE: let go after its upload, as ever) */ tex.version++; try { renderer.initTexture(tex); } catch (x) {} } /* (on the chip now, under the cover) */ } catch (x) { console.error(x); } R.tin = now(); }
  if (!L.length) window.__cardPF = null; }
function cardBootEnd() { if (!CARDK.lateL.length) window.__cardPF = null; } /* CARD_BOOT: the early read let go once the opening hole is built (unless a card waits for it) */
function cardBootWhy() { /* ?prof: the opening hole's cards */
  const B = CARDK.boot, r = v => Math.round(v); let lift = 0; try { for (const [k, t] of window.__BM || []) if (k === 'settled, cover lifts') lift = t; } catch (e) {}
  return ` · the opening hole's cards (CARD_BOOT, Clover Links ${B.n}): ${B.t0 >= 0 ? 'read started at ' + r(B.t0) + ' ms' : B.why}; ` + B.L.map(R => { const cost = `${r(R.ms)} ms${R.take ? ' + ' + r(R.take) + ' ms to read it back for keeping' : ''}`;
    if (R.late) return `${R.k}: not back in time (the build reached it at ${r(R.at)} ms, answer ${R.back ? r(R.back - R.at) + ' ms late' : 'never came'}): ${R.tin ? R.how + ', ' + cost + ', put in at ' + r(R.tin) + ' ms' : 'STILL WAITING'}`;
    return `${R.k}: ${R.how}${R.pe ? ' (answer ' + (R.pe.t1 ? r(R.pe.t1 - R.at) + ' ms late' : 'not back yet') + ')' : ''}, ${cost} (the build reached it at ${r(R.at)} ms${R.back ? ', answer back at ' + r(R.back) + ' ms' : ''})`; }).join('; ') + (lift ? `; the cover lifted at ${r(lift)} ms` : ''); }
function cardKeepWhy() { /* ?prof's line */
  const K = CARDK, S = K.st, r = v => Math.round(v), rd = S.read.slice().sort((a, b) => a - b);
  return `\nbackdrop cards kept (CARD_KEEP on; ?nocardkeep = off): ${S.hit} reused in ${r(S.hitMs)} ms (painting them took ${r(S.was)} ms: ${r(S.was - S.hitMs)} ms saved), ${S.paint} painted in ${r(S.paintMs)} ms + ${r(S.takeMs)} ms to read them back for keeping · asked for ${S.ask}${rd.length ? `, read in ${rd[0]}-${rd[rd.length - 1]} ms` : ''} · not reused: ${S.miss} none kept, ${S.late} not back in time${S.lateK.length ? ' (' + S.lateK.join('; ') + ')' : ''}, ${S.old} another fingerprint, ${S.off} painted without asking (the page's own hole, built straight through; or the store is off), ${S.bad} errors · written ${S.put} (${(S.putB / 1048576).toFixed(1)} MB), dropped for room ${S.cut}${K.boot ? cardBootWhy() : CARD_BOOT ? ' · the opening hole (CARD_BOOT): none of its own cards built' : ''}${K.bad ? ' · STORE OFF: ' + K.why : K.full ? ' · STORE FULL: ' + K.why : K.why ? ' · ' + K.why : ''}`; }
function* cdCardG(W, H, pcG, ck, kk) { /* CARD_WORKER: a card's texture: its strokes written down for the map worker (a build nobody waits for), or painted here */
  const cv = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }; if (CARD_KEEP && kk) { const kc = yield* cardKeepG(W, H, pcG, ck, kk), kt = new THREE.CanvasTexture(kc); if (kc.__late) { kc.__late.tex = kt; kc.__late = null; } /* CARD_BOOT: a stand-in: its picture comes (cardLateIn) */ return kt; } /* CARD_KEEP */ return new THREE.CanvasTexture(yield* pcG()); }
function* cdNorthG(ck) { /* (ck: CD_BACK_SLICE) CD_NORTH: the farmland north of the course (Clover Links 10-14), into HS with the hole: one arc of card at R yd round the hole's middle; every height is an angle from the eye at the hole's middle, so the hills stand as high as they do there. Painted after Neil's drone photos: a hazy blue far range on the left, the patchwork hill and its hedgerows, the wooded knoll, pale hills running out to the right; pre-hazed, no fog, no ink */
  const d = AUGD, Q = d.LAB.north, M = d.LAB.mourne, R = 1440, brg = M.brg || 0, cv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) / 2 : 150, eye = 1.6, a0 = Math.max(Q.a[0], brg - 72), a1 = Math.min(Q.a[1], brg + 78), yb = Math.min(d.hFar ?? 0, 0) - 5, W = 3072, H = 256, eT = 3.4, T = e => Math.tan(e * Math.PI / 180) * R + eye, top = T(eT);
  const pcG = function* (rc) { /* (rc: CARD_WORKER's recorder) */ let k9 = 0; const due = () => ck && CD_BACK_SLICE && k9 >= CD_BACK_SLICE * (rc ? 3 : 1) && (k9 = 0, rc || flushCv(c), true); /* CD_BACK_SLICE */ const c = rc ? null : document.createElement('canvas'); if (c) { c.width = W; c.height = H; } const x = rc || c.getContext('2d', CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 4177 + d.HOLE.n; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = A => A[Math.floor(Rn() * A.length)]; x.lineJoin = x.lineCap = 'round';
    const ppd = W / (a1 - a0), px = a => (a - a0) * ppd, py = e => H - (T(e) - yb) / (top - yb) * H, dpy = H / (top - yb) * R * Math.PI / 180; /* (dpy: px per degree of height) */
    const at = (k, a) => { const E = Q.el[k], f = Math.max(0, Math.min(E.length - 1.001, a - Q.a[0])), i = f | 0; return (E[i] * (1 - f + i) + E[i + 1] * (f - i)) / 100; };
    const mix = (h, k) => { const n = parseInt(h.slice(1), 16), t = [226, 224, 208], v = [n >> 16, n >> 8 & 255, n & 255].map((q, i) => Math.round(q + (t[i] - q) * k)); return 'rgb(' + v + ')'; }; /* toward the warm haze */
    const hz = X => .03 + .46 * Math.pow(X / W, 1.8); /* (the haze thickens to the right, toward the light) */
    const land = (k, col, wob) => { x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) x.lineTo(X, py(at(k, a0 + X / ppd) + wob * (Math.sin(X * .05) + .6 * Math.sin(X * .131 + 2)))); x.lineTo(W, H); x.closePath(); x.fillStyle = col; x.fill(); };
    const lg = (A, B, k0, k1) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, mix(A, k0)); g.addColorStop(1, mix(B, k1)); return g; };
    const asp = ppd / dpy, bush = (X, y, r, col) => { k9++; x.fillStyle = col; x.beginPath(); x.ellipse(X, y, Math.max(.9, r * 1.2 * asp), r, 0, 0, 7); x.fill(); }; /* (asp: the canvas has ~3 x the pixels per degree up as across; r is in pixels up) */
    land(2, lg('#7189a0', '#a3ae98', .05, .55), .004);
    /* the middle hills: fields in strips that follow the rise, each cut into plots, hedges between them */
    land(1, lg('#7f9f58', '#a3ab80', .06, .6), .006); x.save(); x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) x.lineTo(X, py(at(1, a0 + X / ppd))); x.lineTo(W, H); x.closePath(); x.clip();
    const field = ['#87a85a', '#7a9c50', '#93b063', '#a5b66c', '#c2b67c', '#6f9150', '#9cae62', '#b7a878'], hedge = ['#3f5a35', '#4a653b', '#38522f'];
    const strips = function* (k, n, lo) { for (let r = 0; r < n; r++) { let X = -Rn() * 60; while (X < W) { const w = 44 + Rn() * 90, h = Math.max(.12, at(k, a0 + (X + w / 2) / ppd) - lo), f0 = r / n, f1 = (r + 1) / n, y = (q, f) => py(lo + h * (1 - f) * 1) + 1.5 * Math.sin(q * .03 + r), k2 = hz(X); x.fillStyle = mix(pick(field), k2); x.beginPath(); x.moveTo(X, y(X, f0)); x.lineTo(X + w, y(X + w, f0)); x.lineTo(X + w - 5, y(X + w, f1)); x.lineTo(X - 5, y(X, f1)); x.closePath(); x.fill();
        for (let q = X; q < X + w; q += 1.9) if (Rn() < .85) bush(q, y(q, f0), 1.5 + Rn() * 1.6, mix(pick(hedge), k2 + .06)); for (let g = 0; g < 1; g += .16) bush(X - 5 * g, y(X, f0) + (y(X, f1) - y(X, f0)) * g, 1.6 + Rn(), mix(pick(hedge), k2 + .06)); if (Rn() < .4) { const cx = X + Rn() * w, m = 2 + Rn() * 7; for (let j = 0; j < m; j++) bush(cx + j * 2.2, y(cx, f0) - 2, 3.5 + Rn() * 4, mix(pick(hedge), k2)); } X += w; if (due()) yield; } } };
    yield* strips(1, 6, -.25); x.restore();
    for (let X = 0; X < W; X += 1.8 + Rn() * 7) { if (Rn() < .6) bush(X, py(at(1, a0 + X / ppd)) - .8, 2 + Rn() * 3.6, mix(pick(hedge), hz(X) + .1)); if (due()) yield; } /* the hedge along the skyline */
    /* the wind turbine, off to the left */
    { const a = -.5, X = px(a), g = py(Math.max(at(1, a), at(2, a))), h = .62 * dpy; if (X > 20) { x.strokeStyle = 'rgba(246,246,242,.95)'; x.lineWidth = 1.7; x.beginPath(); x.moveTo(X, g + 2); x.lineTo(X, g - h); x.stroke(); x.lineWidth = 1.3; for (const t of [.35, 2.44, 4.54]) { x.beginPath(); x.moveTo(X, g - h); x.lineTo(X + Math.sin(t) * h * .42, g - h - Math.cos(t) * h * .42); x.stroke(); } } }
    /* the near land: lower fields, copses, then the houses, caravans and silos at their bearings */
    land(0, lg('#6f9150', '#929b70', .04, .5), .008); x.save(); x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) x.lineTo(X, py(at(0, a0 + X / ppd))); x.lineTo(W, H); x.closePath(); x.clip(); yield* strips(0, 3, -.5); x.restore();
    for (const [a, e, van, w] of Q.houses) { if (a < a0 + 1 || a > a1 - 1) continue; const X = px(a), k = hz(X) * .5, ww = Math.max(6, w * ppd * 1.15), h = Math.max(5, e * dpy * (van ? .62 : 1)), b = py(Math.min(at(0, a) - .12, .05)) + 3 + Rn() * 6; x.fillStyle = mix(van ? '#f2f1ec' : pick(['#efe9dc', '#e4dccb', '#f4f0e6', '#cfa78c']), k); x.fillRect(X - ww / 2, b - h, ww, h); x.fillStyle = 'rgba(96,104,118,.35)'; x.fillRect(X + ww * .2, b - h, ww * .3, h);
      if (!van) { x.fillStyle = mix(pick(['#6d737c', '#7c828a', '#9a5a48']), k); x.beginPath(); x.moveTo(X - ww / 2 - 1, b - h + .4); x.lineTo(X - ww * .28, b - h - h * .55); x.lineTo(X + ww * .28, b - h - h * .55); x.lineTo(X + ww / 2 + 1, b - h + .4); x.closePath(); x.fill(); } }
    for (const [a, e] of Q.silos) { if (a < a0 + 1 || a > a1 - 1 || e < 1) continue; const X = px(a), b = py(-.05) + 4, h = Math.min(e, 1.5) * dpy * .8, w = 5.5; x.fillStyle = '#8f9187'; x.fillRect(X - w / 2, b - h, w, h); x.fillStyle = '#b9b9ac'; x.fillRect(X - w / 2, b - h, w * .35, h); x.fillStyle = '#6f7270'; x.fillRect(X - w / 2 - .8, b - h - 2, w + 1.6, 3); }
    /* the dark trees along the foot, thinning to dune scrub on the right */
    for (let r = 0; r < 2; r++) for (let X = 0; X < W; X += 2.6 + Rn() * 4.4) { const a = a0 + X / ppd, cl = .5 + .5 * Math.sin(X * .011 + r * 2) + .3 * Math.sin(X * .037), b = py(-.18 - r * .12); if (cl < .35 && r === 0) continue; const rr = (8 + Rn() * 11) * (r ? .8 : .6 + .7 * cl) * (a > brg + 25 ? .6 : 1); bush(X, b - rr * .5, rr, mix(pick(['#33492c', '#3c5532', '#2f4329', '#48603a']), hz(X) * .7)); bush(X - rr * .35 * asp, b - rr, rr * .5, mix('#56703f', hz(X) * .7)); if (due()) yield; }
    /* the pine belt by 14, from the holes that see it from far off */
    for (const [a, e] of Q.pines) { if (a < a0 + 1 || a > a1 - 1) continue; const X = px(a), t = py(Math.min(e, 2.6)), b = py(-.3), r = Math.max(8, (b - t) * .34), k = hz(X) * .45; x.fillStyle = mix('#3d3a2c', k); x.fillRect(X - .5, t + r, 1, b - t - r); bush(X, t + r * .9, r, mix(pick(['#2b3d27', '#324630', '#27371f']), k)); bush(X - r * .4 * asp, t + r * .55, r * .55, mix('#4b6138', k)); }
    { const g = x.createLinearGradient(0, py(.35), 0, H); g.addColorStop(0, 'rgba(238,236,224,0)'); g.addColorStop(1, 'rgba(236,234,222,.26)'); x.fillStyle = g; x.globalCompositeOperation = 'source-atop'; x.fillRect(0, 0, W, H); } /* the evening haze lying low */
    { const f = x.createLinearGradient(0, 0, W, 0); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(.03, 'rgba(0,0,0,0)'); f.addColorStop(.95, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = f; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } /* its ends fade into the sky */
    if (ck && CD_BACK_SLICE) { if (c) flushCv(c); yield; } return c; }, pc = () => { const it = pcG(); let q; do q = it.next(); while (!q.done); return q.value; }; /* (memFree's: painted again in one go) */
  const tex = yield* cdCardG(W, H, pcG, ck, CARD_KEEP ? { k: 'north', d: [d.HOLE.n, Q, brg, d.hFar ?? null, R, eT, eye] } : null); /* CARD_KEEP */ tex.anisotropy = 4; tex.__tk = 'north:' + d.HOLE.n; /* PIC_FILES */ memFree(tex, pc, true); /* (this hole's own picture: freed with it) */
  const N = 64, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const t = (a0 + (a1 - a0) * i / N - brg) * Math.PI / 180, X = Math.sin(t) * R, Z = -(cv + Math.cos(t) * R); pos.push(X, yb, Z, X, top, Z); uv.push(i / N, 0, i / N, 1); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.frustumCulled = false; m.userData.ink = false; m.name = 'cdNorth'; HS.add(m); }
function* cdMourneG(ck) { /* (ck: CD_BACK_SLICE) */ /* CD_BACK: the mountains across the bay (Course 6), into HS with the hole. One arc of card at r yd round the hole's middle spanning the bearings a[0]..a[1], drawn at true angular size (a summit e degrees up stands r * tan(e) above the sea), the land at its foot the town along the shore; pre-hazed, no fog, no ink. Every hole paints the same picture (compass bearings from the course), so MEM_SHARE keeps one texture */
  const d = AUGD, M = d.LAB.mourne, DEM = CD_DEM && typeof CD_MTN !== 'undefined', R = DEM ? 1450 : M.r || 2100, LFc = DEM && d.lake ? Math.max(0, (d.hFar ?? d.lake.y) - 1.5 - d.lake.y) * .3 : 0, a0 = M.a[0], a1 = M.a[1], eTop = M.top || 10, brg = M.brg || 0, cv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) / 2 : 150, y0 = d.lake ? d.lake.y : (d.hFar ?? 0) - 3;
  const CV = CD_VIEW && M.clubSz && M.hotelSz, MK = (DEM ? 'cdMtnT' : 'cdMtn') + (CV ? ':' + [M.club, M.hotel, M.town].join() + (CD_BLD9 ? ':b' + CD_BLD9 : '') : '') + (M.wheel ? ':w' + M.wheel.join() : ''), W = 2048, H = 320, MS = MEM_SHARE && MEMS.get(MK); /* (CD_VIEW: a hole that sees the buildings from its own tee paints its own card) */
  const ZW = CV && CD_BLD9 ? (() => { const n0 = 48, st = (a1 - a0) / n0, hw = M.hotelSz[0], cw = M.clubSz[0], lo = Math.min(M.hotel - .95 * hw, M.club - .65 * cw) - 1, hi = Math.max(M.hotel + .45 * hw, M.club + .8 * cw) + 1, i0 = Math.max(1, Math.floor((lo - a0) / st)), i1 = Math.min(n0 - 1, Math.ceil((hi - a0) / st)), K = CD_BLD9_K, T = n0 + (i1 - i0) * (K - 1), CW = Math.round(W * T / n0), cx = j => Math.round(CW * (j <= i0 ? j : j <= i1 ? i0 + (j - i0) * K : j + (i1 - i0) * (K - 1)) / T), seg = (j0, j1) => { const c0 = cx(j0), c1 = cx(j1), v0 = W * j0 / n0, v1 = W * j1 / n0; return { c0, c1, v0, s: (c1 - c0) / (v1 - v0) }; };
    return { CW, u: j => cx(j) / CW, segs: [seg(0, i0), seg(i0, i1), seg(i1, n0)] }; })() : null; /* CD_BLD9: the mesh's columns i0..i1 (the buildings' bearings) get CD_BLD9_K x the texels per degree; the canvas grows so the rest keeps its 2048-wide density. Painting stays in the 2048-wide virtual frame, once per stretch, clipped and scaled */
  const pcG = function* (rc) { /* (rc: CARD_WORKER's recorder) */ const c = rc ? null : document.createElement('canvas'); if (c) { c.width = ZW ? ZW.CW : W; c.height = H; } const x = rc || c.getContext('2d', CARD_CPU ? { willReadFrequently: true } : undefined); let sd = 977; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; x.lineJoin = x.lineCap = 'round'; const paint = () => { /* (CD_BLD9: the picture, in the virtual frame) */
    const px = az => (az - a0) / (a1 - a0) * W, ty = e => Math.tan(e * Math.PI / 180) / Math.tan(eTop * Math.PI / 180), py = e => H - 1 - ty(e) * (H - 16);
    const elev = (az, lyr) => { let e = 0; for (const [pa, pe, pw, l] of M.pk) { if ((l || 0) !== lyr) continue; const t = (az - pa) / pw; e = Math.max(e, pe * Math.exp(-t * t * (1 + .3 * Math.abs(t)))); } return e; }; /* each summit a soft peak, its shoulders running into its neighbours' */
    const ridge = (lyr, rough) => { const P = []; for (let X = 0; X <= W; X += 4) { const az = a0 + (a1 - a0) * X / W, e = elev(az, lyr); P.push([X, py(e * (1 + rough * (Math.sin(X * .045) * .5 + Math.sin(X * .13 + 1) * .3 + Math.sin(X * .31 + 2) * .2)))]); } return P; };
    const fillR = (P, col) => { x.beginPath(); x.moveTo(0, H); for (const [X, Y] of P) x.lineTo(X, Y); x.lineTo(W, H); x.closePath(); x.fillStyle = col; x.fill(); };
    if (!DEM) { fillR(ridge(1, .02), '#a7a3bf'); /* the far range: lavender-blue haze */
    const near = ridge(0, .025), pkTop = py(M.pk.reduce((a, p) => Math.max(a, p[1]), 0)); { const g = x.createLinearGradient(0, pkTop, 0, H); g.addColorStop(0, '#7a7f9e'); g.addColorStop(.45, '#748070'); g.addColorStop(.8, '#62764a'); g.addColorStop(1, '#56693e'); fillR(near, g); } /* the massif: hazy blue-violet tops, greener slopes nearer the foot (aerial perspective) */
    { x.fillStyle = 'rgba(66,86,52,.95)'; x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) { const az = a0 + (a1 - a0) * X / W, on = elev(az, 0) > 1.2; x.lineTo(X, H - 9 - (on ? 9 + 6 * Math.abs(Math.sin(X * .21)) + 4 * Math.abs(Math.sin(X * .53)) : 2)); } x.lineTo(W, H); x.closePath(); x.fill(); } /* the forest along the mountains' foot */
    x.strokeStyle = 'rgba(52,62,74,.55)'; x.lineWidth = 1.6; x.beginPath(); near.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.stroke(); } /* a soft inked skyline */ /* (CD_DEM: the range is the Copernicus mesh; this card keeps the shore, the town, the buildings and the cloud cap) */
    { const pk = M.pk.reduce((a, p) => p[1] > a[1] ? p : a, M.pk[0]), cx = px(pk[0]), cy = py(pk[1] * CD_MTN_H) + 2; x.fillStyle = 'rgba(255,246,236,.9)'; for (const [dx, dy, r] of [[-26, 4, 11], [-12, -2, 14], [4, -4, 15], [20, 0, 12], [34, 5, 9], [-38, 8, 7]]) { x.beginPath(); x.arc(cx + dx, cy + dy, r, 0, 7); x.fill(); } x.fillStyle = 'rgba(176,160,190,.45)'; x.fillRect(cx - 46, cy + 6, 92, 5); } /* the cloud cap on the highest summit */
    const gl = H - 7; x.fillStyle = '#8b9474'; x.fillRect(0, gl - 6, W, H - gl + 6); /* the shore's low land */ if (CD_LOOK2) { const mg = x.createLinearGradient(0, gl - 20, 0, H); mg.addColorStop(0, 'rgba(238,240,244,0)'); mg.addColorStop(.55, 'rgba(238,240,244,.72)'); mg.addColorStop(1, 'rgba(232,236,240,.6)'); x.fillStyle = mg; x.fillRect(0, gl - 20, W, H - gl + 20); x.fillStyle = 'rgba(244,245,248,.28)'; for (let k = 0; k < 60; k++) { const X = Rn() * W, w = 30 + Rn() * 90, h = 3 + Rn() * 5; x.beginPath(); x.ellipse(X, gl - 9 - Rn() * 8, w, h, 0, 0, 7); x.fill(); } } /* (CD_LOOK2: morning mist lying along the shore) */
    if (M.wheel) { const ppd = W / (a1 - a0), rx = M.wheel[1] / 2 * ppd, ry = ty(M.wheel[1]) * (H - 16) / 2, X = px(M.wheel[0]), Y = gl - ry - 3; x.strokeStyle = 'rgba(250,250,248,.95)'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, 7); x.stroke(); x.lineWidth = .55; for (let k = 0; k < 10; k++) { const t = k * .6283; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(t) * rx, Y + Math.sin(t) * ry); x.stroke(); } x.lineWidth = 1; x.beginPath(); x.moveTo(X - rx * .5, gl + 1); x.lineTo(X, Y); x.lineTo(X + rx * .5, gl + 1); x.stroke(); } /* the white Ferris wheel on the seafront (Neil's 15-18 photos) */
    const [t0, t1] = M.town || [a0, a0]; if (CV && CD_BLD9) { const hs = (A, B, gap) => { for (let X = px(A); X < px(B); X += gap[0] + Rn() * gap[1]) { const w = 3.4 + Rn() * 4.4, h = 2.4 + Rn() * 2.8, up = Rn() < .35 ? 1.5 + Rn() * 5 : 0, b = gl - up, red = Rn() < .12; x.fillStyle = red ? '#b48c80' : ['#e9e4d8', '#dfd9cc', '#f0ebe0', '#d8d2c6'][Math.floor(Rn() * 4)]; x.fillRect(X, b - h, w, h + 2 + up); x.fillStyle = 'rgba(150,154,164,.5)'; x.fillRect(X + w * .7, b - h, w * .3, h + 2 + up); x.fillStyle = ['#7c818a', '#878b93', '#71767f'][Math.floor(Rn() * 3)]; x.beginPath(); if (Rn() < .6) { x.moveTo(X - .4, b - h + .2); x.lineTo(X + w / 2, b - h - 2.2); x.lineTo(X + w + .4, b - h + .2); } else { x.moveTo(X - .4, b - h + .2); x.lineTo(X + w * .22, b - h - 1.8); x.lineTo(X + w * .78, b - h - 1.8); x.lineTo(X + w + .4, b - h + .2); } x.closePath(); x.fill(); if (Rn() < .3) { x.fillStyle = '#5f7550'; x.beginPath(); x.arc(X + Rn() * 6, gl - 2.5, 2 + Rn() * 2, 0, 7); x.fill(); } } }; hs(t0, t1, [3.6, 4.5]); const cr = M.club + M.clubSz[0] / 2; hs(cr + .8, cr + 6, [6, 9]); } else for (let X = px(t0); X < px(t1); X += 5 + Rn() * 6) { const w = 5 + Rn() * 7, h = 4 + Rn() * 5; x.fillStyle = ['#e6e0d3', '#ddd6c8', '#efe9dd', '#d4cdbf'][Math.floor(Rn() * 4)]; x.fillRect(X, gl - h, w, h + 2); x.fillStyle = ['#7c7f86', '#8a7a70', '#6f747b'][Math.floor(Rn() * 3)]; x.fillRect(X - .5, gl - h - 2, w + 1, 2); if (Rn() < .3) { x.fillStyle = '#6f7d5a'; x.beginPath(); x.arc(X + Rn() * 6, gl - 3, 2.5 + Rn() * 2.5, 0, 7); x.fill(); } } /* the town: pale houses, slate roofs, garden trees */
    if (CV && CD_BLD9) { const ppd = W / (a1 - a0), hp = e => ty(e) * (H - 16); cdBldPaint(x, M, px, hp, gl, ppd, Rn, CD_BLD9S[CD_BLD9] || CD_BLD9S.A); } else /* (CD_BLD9: the buildings from Neil's hole 9 photos; else as v1.64) */
    if (CV) { const ppd = W / (a1 - a0), hp = e => ty(e) * (H - 16); /* CD_VIEW: the clubhouse and the hotel at their angular sizes from this hole's tee (data), drawn as in Neil's hole 9 frames */
      { const X = px(M.club), w = M.clubSz[0] * ppd, h = hp(M.clubSz[1]), wh = h * .55, rh = h - wh; x.fillStyle = '#f4f2ea'; x.fillRect(X - w / 2, gl - wh, w, wh + 2); x.fillStyle = 'rgba(176,170,156,.55)'; x.fillRect(X - w / 2, gl - 1.5, w, 3.5);
        x.fillStyle = '#b8443a'; x.beginPath(); x.moveTo(X - w / 2 - 1.5, gl - wh); x.lineTo(X - w / 2 + rh * .9, gl - h); x.lineTo(X + w / 2 - rh * .9, gl - h); x.lineTo(X + w / 2 + 1.5, gl - wh); x.closePath(); x.fill(); x.fillStyle = '#9c372f'; x.fillRect(X - w / 2 - 1.5, gl - wh - .8, w + 3, 1.4);
        for (const f of [-.36, -.08, .22]) { const gx = X + f * w, gw = Math.max(3, w * .07); x.fillStyle = '#f4f2ea'; x.beginPath(); x.moveTo(gx - gw, gl - wh); x.lineTo(gx, gl - h - rh * .15); x.lineTo(gx + gw, gl - wh); x.closePath(); x.fill(); x.strokeStyle = '#b8443a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(gx - gw - .6, gl - wh + .4); x.lineTo(gx, gl - h - rh * .15 - .6); x.lineTo(gx + gw + .6, gl - wh + .4); x.stroke(); } /* its gables */
        x.fillStyle = '#7d7f84'; for (const f of [-.3, .05, .38]) x.fillRect(X + f * w - 1, gl - h - Math.max(2, rh * .35), 2.2, Math.max(2, rh * .35) + 1); /* chimneys */
        x.fillStyle = 'rgba(60,70,82,.62)'; const nw = Math.max(4, Math.round(w / 5)); for (let k = 0; k < nw; k++) { const wx = X - w / 2 + (k + .5) * w / nw - .9; x.fillRect(wx, gl - wh * .78, 1.8, Math.max(1.2, wh * .22)); x.fillRect(wx, gl - wh * .38, 1.8, Math.max(1.2, wh * .22)); } } /* the clubhouse: long, white, red-roofed, two rows of windows */
      { const X = px(M.hotel), w = M.hotelSz[0] * ppd, h = hp(M.hotelSz[1]), sp = hp(M.hotelSz[2]), tx = X + w * .3, tw = Math.max(4, w * .09); x.fillStyle = '#a2543c'; x.fillRect(X - w / 2, gl - h * .8, w, h * .8 + 2); x.fillStyle = '#6d6f76'; x.fillRect(X - w / 2 - 1, gl - h * .8 - 1.2, w + 2, 1.6);
        x.fillStyle = '#8f4532'; for (let k = 0; k < 5; k++) { const gx = X - w / 2 + w * (.08 + k * .2), gw = w * .06; x.beginPath(); x.moveTo(gx - gw, gl - h * .8); x.lineTo(gx, gl - h); x.lineTo(gx + gw, gl - h * .8); x.closePath(); x.fill(); } /* its gables */
        x.fillStyle = 'rgba(244,236,218,.8)'; const nw = Math.max(6, Math.round(w / 4.5)); for (let r = 0; r < 3; r++) for (let k = 0; k < nw; k++) x.fillRect(X - w / 2 + (k + .5) * w / nw - .8, gl - h * .8 * (.82 - r * .27), 1.6, Math.max(1.2, h * .1));
        x.fillStyle = '#93472f'; x.fillRect(tx - tw / 2, gl - sp * .62, tw, sp * .62); x.fillStyle = '#5c5f66'; x.beginPath(); x.moveTo(tx - tw / 2 - .8, gl - sp * .62); x.lineTo(tx, gl - sp); x.lineTo(tx + tw / 2 + .8, gl - sp * .62); x.closePath(); x.fill(); } /* the red-brick hotel: its gables, rows of windows, the tower and its spire toward its seaward end */
    } else {
    if (M.club != null) { const X = px(M.club), w = 30, h = 9; x.fillStyle = '#f3f1ea'; x.fillRect(X - w / 2, gl - h, w, h + 2); x.fillStyle = '#b8443a'; x.beginPath(); x.moveTo(X - w / 2 - 2, gl - h); x.lineTo(X - w / 2 + 5, gl - h - 6); x.lineTo(X + w / 2 - 5, gl - h - 6); x.lineTo(X + w / 2 + 2, gl - h); x.closePath(); x.fill(); x.fillStyle = 'rgba(70,80,90,.5)'; for (let k = 0; k < 5; k++) x.fillRect(X - w / 2 + 3 + k * 5.6, gl - h + 3, 2, 2.5); } /* the clubhouse: white, red roof */
    if (M.hotel != null) { const X = px(M.hotel), w = 64, h = 15; x.fillStyle = '#9b4e3a'; x.fillRect(X - w / 2, gl - h, w, h + 2); x.fillStyle = '#7d3a2b'; for (let k = 0; k < 4; k++) { const gx = X - w / 2 + 6 + k * (w - 12) / 3; x.beginPath(); x.moveTo(gx - 6, gl - h); x.lineTo(gx, gl - h - 7); x.lineTo(gx + 6, gl - h); x.closePath(); x.fill(); } x.fillStyle = 'rgba(240,232,214,.75)'; for (let k = 0; k < 9; k++) x.fillRect(X - w / 2 + 4 + k * 6.6, gl - h + 5, 2.4, 3); x.fillStyle = '#6b6f76'; x.fillRect(X - w / 2 - 1, gl - h - 1, w + 2, 1.5); x.fillStyle = '#8a4434'; x.fillRect(X - 3, gl - h - 12, 6, 12); x.fillStyle = '#5e6168'; x.beginPath(); x.moveTo(X - 3.5, gl - h - 12); x.lineTo(X, gl - h - 30); x.lineTo(X + 3.5, gl - h - 12); x.closePath(); x.fill(); } /* the red-brick hotel by the links: its gables and its spire */ } /* (CD_VIEW) */
    }; if (ZW) for (const z of ZW.segs) { sd = 977; x.save(); x.beginPath(); x.rect(z.c0, 0, z.c1 - z.c0, H); x.clip(); x.setTransform(z.s, 0, 0, 1, z.c0 - z.v0 * z.s, 0); paint(); x.restore(); if (ck && CD_BACK_SLICE) { if (c) flushCv(c); yield; } } else paint(); /* (CD_BLD9: each stretch painted from the same seed, so they meet) */
    return c; }, pc = () => { const it = pcG(); let q; do q = it.next(); while (!q.done); return q.value; };
  const tex = MS ? MS.t : yield* cdCardG(ZW ? ZW.CW : W, H, pcG, ck, CARD_KEEP ? { k: 'mtn', mk: MK, d: [M, DEM, CV, CD_BLD9, CD_BLD9_K, CV && CD_BLD9 ? CD_BLD9S[CD_BLD9] || CD_BLD9S.A : 0, CD_MTN_H, CD_LOOK2, W, ZW ? ZW.segs : 0] } : null); /* CARD_KEEP */ if (!MS) { tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(MK, { t: tex }); } memFree(tex, pc, !MEM_SHARE); } /* MEM_SHARE / MEM_FREE */
  const N = 48, top = R * Math.tan(eTop * Math.PI / 180), pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const az = a0 + (a1 - a0) * i / N, t = (az - brg) * Math.PI / 180, X = Math.sin(t) * R, Z = -(cv + Math.cos(t) * R); pos.push(X, y0 - 2 + LFc, Z, X, y0 - 2 + LFc + top, Z); /* (CD_DEM: on the sheet's rise) */ const uu = ZW ? ZW.u(i) : i / N; uv.push(uu, 0, uu, 1); /* (CD_BLD9: the warp; N is ZW's 48 columns) */ }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .02, depthWrite: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.userData.ink = false; m.name = 'cdMourne'; HS.add(m); }
function labRivBackdrop() { /* LAB_RIVBACK: the far canopy ring and the ridge card (Riviera 10), into HS with the hole; pre-hazed colours, no fog, no ink */
  const d = AUGD, B = d.LAB.backdrop, base = (d.hFar ?? 0) - 3, pv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) : 300;
  let sd = 31; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  { /* the canopy: three rows painted on one canvas (far: a soft rolling hazy band; mid: dense rounded crowns; near: tall eucalyptus over a darker mass), three cylinder bands, one geometry */
    const W = 2048, RH = 256, MS = MEM_SHARE && MEMS.get('rivC'), sd0 = sd, pc = () => { sd = sd0; /* MEM_FREE: painted again from the same seed; MEM_SHARE: the same on every hole */ const c = document.createElement('canvas'); c.width = W; c.height = RH * 3; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round';
    const wrap = (fn, X) => { fn(X); if (X < 140) fn(X + W); if (X > W - 140) fn(X - W); };
    const blob = (X, y, r, cols, ink) => { x.beginPath(); for (let a = 0; a <= 6.3; a += .5) { const rr = r * (.82 + R() * .3); x.lineTo(X + Math.cos(a) * rr * 1.15, y + Math.sin(a) * rr * .8); } x.closePath(); x.fillStyle = cols[Math.floor(R() * cols.length)]; x.fill(); if (ink) { x.strokeStyle = ink; x.lineWidth = 1.6; x.stroke(); } };
    { const GL = RH - 6, F = ['#a9b6a6', '#b2beaf', '#a1af9f']; x.fillStyle = F[0]; x.beginPath(); x.moveTo(0, GL); for (let X = 0; X <= W; X += 8) x.lineTo(X, GL - 60 - 18 * Math.sin(X / W * Math.PI * 6) - 8 * Math.sin(X / W * Math.PI * 22 + 1)); x.lineTo(W, GL); x.closePath(); x.fill();
      for (let X = 0; X < W; X += 10 + R() * 12) wrap(X => blob(X, GL - 58 - 18 * Math.sin(X / W * Math.PI * 6) - R() * 10, 7 + R() * 8, F, null), X); }
    { const y0 = RH, GL = y0 + RH - 6, M = ['#8a9a83', '#94a38c', '#7f907a', '#9aa892']; x.fillStyle = M[2]; x.beginPath(); x.moveTo(0, GL); for (let X = 0; X <= W; X += 8) x.lineTo(X, GL - 80 - 14 * Math.sin(X / W * Math.PI * 8 + 2)); x.lineTo(W, GL); x.closePath(); x.fill();
      for (let X = 0; X < W; X += 9 + R() * 10) { const tall = R() < .3, top = GL - 84 - 14 * Math.sin(X / W * Math.PI * 8 + 2) - R() * 20 - (tall ? 30 : 0);
        wrap(X => { for (let j = 0; j < (tall ? 3 : 2); j++) blob(X + (R() - .5) * 10, top + j * 16 + R() * 6, 9 + R() * 8, M, 'rgba(50,62,46,.28)'); }, X); } }
    { const y0 = RH * 2, GL = y0 + RH - 4, N_ = ['#647a58', '#6f8563', '#5b7051', '#7a8e6e', '#687d5c']; x.fillStyle = '#566a4d'; x.beginPath(); x.moveTo(0, GL); for (let X = 0; X <= W; X += 8) x.lineTo(X, GL - 96 - 16 * Math.sin(X / W * Math.PI * 10)); x.lineTo(W, GL); x.closePath(); x.fill();
      for (let X = 4; X < W; X += 14 + R() * 18) { const th = 120 + R() * 100, cw = 12 + R() * 10, lean = (R() - .5) * 8, showT = R() < .4;   /* a tree: a column of crown clumps up from the mass; a pale trunk glimpsed now and then */
        wrap(X => { if (showT) { x.strokeStyle = 'rgba(216,207,188,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, GL - 40); x.lineTo(X + lean, GL - th * .55); x.stroke(); }
          const n = 4 + Math.floor(R() * 4); for (let k = 0; k < n; k++) { const f = k / (n - 1), bx = X + lean * f + (R() - .5) * cw * 1.3, by = GL - 80 - (th - 80) * f + (R() - .5) * 10; blob(bx, by, cw * (.55 + R() * .4) * (1.1 - f * .35), N_, 'rgba(36,46,32,.45)'); } }, X); } }
    return c; }, tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (MS) sd = MS.sd; else { tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set('rivC', { t: tex, sd }); } memFree(tex, pc, !MEM_SHARE); } /* (sd: the ridge's stream goes on from where the canopy's left it) */
    const cv = pv * .7, Bd = (B.canopy && B.canopy.bands) || [[330, 50, 2], [520, 46, 1], [820, 64, 0]], N = 72, pos = [], uv = [], idx = []; let k = 0;
    for (const [Rr, Hh, row] of Bd) { const reps = Math.round(2 * Math.PI * Rr / 520), v0 = (2 - row) / 3 + .004, v1 = (3 - row) / 3 - .004;
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, X = Math.cos(a) * Rr, Z = -(cv + Math.sin(a) * Rr); pos.push(X, base, Z, X, base + Hh, Z); uv.push(i / N * reps, v0, i / N * reps, v1); }
      for (let i = 0; i < N; i++) { const a = k + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } k += (N + 1) * 2; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .02, depthWrite: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.userData.ink = false; m.name = 'labRivCanopy'; HS.add(m); }
  if (B.ridge !== false) { /* the ridge: one painted card behind the green, facing the tee: a hazy wooded hill, its treeline bumpy, a few pale houses with red-tile roofs just peeking out of it */
    const RG = B.ridge || {}, W = 2048, H = 160, rk = 'rivR' + (RG.houses ?? 9), MS = MEM_SHARE && MEMS.get(rk), sd0 = sd, pc = () => { sd = sd0; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.lineJoin = 'round';
    const top = X => 70 - 26 * Math.sin(X / W * Math.PI * 1.3 + .4) - 10 * Math.sin(X / W * Math.PI * 5 + 1) - 4 * Math.sin(X / W * Math.PI * 17);   /* (the card: ~0.88 yd a px both ways; the ridge line 35-110 px up) */
    x.fillStyle = '#b0bcb3'; x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 6) x.lineTo(X, top(X)); x.lineTo(W, H); x.closePath(); x.fill();
    const nh = RG.houses ?? 9, hs = []; for (let i = 0; i < nh; i++) hs.push(120 + (W - 240) * (i + .2 + R() * .6) / nh);
    for (const hx of hs) { const ty = top(hx) + 9 + R() * 14, w = 11 + R() * 9, wh = 6 + R() * 3, rh = 4 + R() * 2;
      x.fillStyle = '#e2ded5'; x.fillRect(hx - w / 2, ty - wh, w, wh + 12); x.fillStyle = '#c99382'; x.beginPath(); x.moveTo(hx - w / 2 - 2, ty - wh + .5); x.lineTo(hx - w / 2 + rh, ty - wh - rh); x.lineTo(hx + w / 2 - rh, ty - wh - rh); x.lineTo(hx + w / 2 + 2, ty - wh + .5); x.closePath(); x.fill(); }
    for (let X = 0; X < W; X += 5 + R() * 7) { const y = top(X) + 6 + R() * 26 + (R() < .5 ? 14 : 0), r = 4 + R() * 6; x.beginPath(); x.ellipse(X, y, r * 1.3, r * .8, 0, 0, 7); x.fillStyle = ['#a8b5ab', '#b0bcb3', '#a2afa5', '#b8c3ba'][Math.floor(R() * 4)]; x.fill(); } /* the trees round and in front of the houses: most of each house hidden */
    for (let X = 0; X < W; X += 4 + R() * 6) { x.beginPath(); x.arc(X, top(X) + 2, 3 + R() * 5, Math.PI, 0); x.fillStyle = R() < .5 ? '#b0bcb3' : '#a8b5ab'; x.fill(); }
    return c; }, tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (!MS) { tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(rk, { t: tex }); } memFree(tex, pc, !MEM_SHARE); } /* MEM_SHARE / MEM_FREE */
    const vv = pv + (RG.dv ?? 650), Wd = RG.w ?? 1800, Hd = Wd * H / W, gy = base - 8 + (RG.lift ?? 0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Wd, Hd), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .05, depthWrite: true, fog: false })); m.position.set(RG.u ?? 0, gy + Hd / 2, -vv); m.userData.ink = false; m.name = 'labRivRidge'; m.renderOrder = -1; m.matrixAutoUpdate = false; m.updateMatrix(); HS.add(m); } }
function labForm(j, t) { return !j.LAB ? undefined : LAB_EUC && j.LAB.eucalyptus && t.form === 'euc' ? 'euc' : LAB_PALM && j.LAB.palms && (t.form === 'palm' || t.palm === true) ? 'palm' : undefined; } /* LAB_EUC / LAB_PALM: a lab hole's named tree forms -> tree code (strings, so no clash with the numeric codes); undefined = the usual codes */
function labTree(t, ti, tw, trunks, crowns) { /* LAB_EUC / LAB_PALM: one eucalyptus or palm into the shared trunk / crown instance lists, from its own seeded stream (the hole's other trees draw as before) */
  const Rp = rng(Math.round(t.u * 53 + t.v * 29) + 3), L = t.lean || 0, la = t.leanA || 0, lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); t.lx = lx; t.lv = -lz; t.blobs = [];
  const tq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.sin(la), 0, -Math.cos(la)), L), up = new THREE.Vector3(0, 1, 0), X1 = new THREE.Vector3(1, 0, 0);
  const limb = (A, B, w, c) => { const dv = B.clone().sub(A), len = dv.length(); trunks.push({ p: A.clone(), s: [w, len, w], q: new THREE.Quaternion().setFromUnitVectors(up, dv.normalize()), c, tid: ti }); };
  if (t.palm) { /* the trunk (slightly curved: two pieces), a brown-green knob, then the fronds: each an inner rising blade and an outer drooping one, in two rows */
    const H = t.h * .94, F = clamp(t.r * 1.3, 2.6, 6.2), kh = F * .1, bend = (Rp() - .5) * .06;
    const mid = tw.clone().add(new THREE.Vector3(lx * H * .5 + bend * H, H * .5, lz * H * .5)), top = tw.clone().add(new THREE.Vector3(lx * H, H, lz * H));
    limb(tw, mid, .5, '#9c8264'); limb(mid, top, .44, '#a68c6c');
    crowns.push({ p: top.clone().add(new THREE.Vector3(0, -kh * .7, 0)), s: [kh * 1.2, kh * 1.8, kh * 1.2], r: Rp(), c: '#5e6233', tid: ti }); t.blobs.push([top.x - tw.x, top.y - tw.y, -(top.z - tw.z), F * .55, .6]);
    const n = 30, a0 = Rp() * 6.28, G = ['#5d8a35', '#6a9a3c', '#527d30', '#76a444', '#4d7530'];
    for (let k = 0; k < n; k++) { const a = a0 + k * 6.28 / n * 1.0 + (Rp() - .5) * .25, row = k % 3, e0 = row === 0 ? .75 + Rp() * .3 : row === 1 ? .35 + Rp() * .2 : .05 + Rp() * .15, fl = F * (.8 + Rp() * .3), ca = Math.cos(a), sa = Math.sin(a), c = G[k % G.length];
      const d1 = new THREE.Vector3(ca * Math.cos(e0), Math.sin(e0), sa * Math.cos(e0)), P1 = top.clone().addScaledVector(d1, fl * .5);
      const e1 = e0 - .75 - Rp() * .4, d2 = new THREE.Vector3(ca * Math.cos(e1), Math.sin(e1), sa * Math.cos(e1)), P2 = P1.clone().addScaledVector(d2, fl * .45);
      crowns.push({ p: top.clone().addScaledVector(d1, fl * .25), s: [fl * .27, F * .022, F * .075], q: new THREE.Quaternion().setFromUnitVectors(X1, d1), r: Rp(), c, tid: ti });
      crowns.push({ p: P1.clone().addScaledVector(d2, fl * .22), s: [fl * .25, F * .02, F * .065], q: new THREE.Quaternion().setFromUnitVectors(X1, d2), r: Rp(), c, tid: ti }); void P2; }
    t.rh = F + .6; return; }
  /* eucalyptus: a pale trunk to a fork at ~45%, two or three thin pale leaders on up, and off them short pale limbs to sprays of small, flat, grey-green leaf clumps in loose tiers (gaps between them), the crown leaning and wandering a little */
  const H = t.h, R = H < 11 ? Math.min(t.r * .95, H * .55) : Math.min(t.r * 1.05, H * .26), /* (a low one, under ~10 m: a broad, rounder crown) */ pale = ['#ddd5c3', '#d2c8b2', '#e6e0d0', '#cbc1ab'][Math.floor(Rp() * 4)];
  const fy = H * (.3 + Rp() * .1), base = tw.clone().add(new THREE.Vector3(lx * fy, fy, lz * fy)); limb(tw, base, .95, pale);
  const nf = 2 + (Rp() < .55 ? 1 : 0), af = Rp() * 6.28, tops = [];
  for (let k = 0; k < nf; k++) { const a = af + k * 6.28 / nf + (Rp() - .5) * .9, tilt = .08 + Rp() * .14, len = (H - fy) * (.86 + Rp() * .12) / Math.cos(tilt), dir = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)), T = base.clone().addScaledVector(dir, len);
    limb(base, T, .55, pale); tops.push({ a, T, dir, len }); }
  const G = ['#7b9070', '#6c8263', '#879a7a', '#5f7558', '#91a382', '#738a69'];
  const EL = LAB_EUC_LITE && AUGD && AUGD.LAB && AUGD.LAB.eucLite, ns = EL ? 8 + Math.floor(Rp() * 3) : 13 + Math.floor(Rp() * 5), yq = new THREE.Quaternion(), ye = new THREE.Euler(); /* LAB_EUC_LITE */
  for (let k = 0; k < ns; k++) { /* a spray: a point up a leader, a short limb out to it, a loose flat cluster of small clumps */
    const L_ = tops[k % tops.length], f = k < tops.length ? 1 : .12 + Rp() * .86, A = base.clone().addScaledVector(L_.dir, L_.len * f), w = Math.sin(Math.PI * Math.min(1, .3 + f * .6));
    const a = L_.a + (Rp() - .5) * 2.6, out = R * w * (k < tops.length ? .1 : .12 + Rp() * .45), Bp = A.clone().add(new THREE.Vector3(Math.cos(a) * out, out * (.15 + Rp() * .35), Math.sin(a) * out));
    if (out > .8) limb(A, Bp, .2, pale);
    const sr = Math.max(1.1, R * (.42 + Rp() * .25) * (.6 + .4 * w)), nb = EL ? 2 : 3, cs = G[Math.floor(Rp() * G.length)];
    for (let j = 0; j < nb; j++) { const b = Rp() * 6.28, o = sr * (j ? .45 + Rp() * .55 : 0), bs = sr * (.55 + Rp() * .25) * (EL ? 1.18 : 1), vs = .55 + Rp() * .22, P = Bp.clone().add(new THREE.Vector3(Math.cos(b) * o, (Rp() - .4) * sr * .35, Math.sin(b) * o));
      crowns.push({ p: P, s: [bs * (1.1 + Rp() * .3), bs * vs, bs * (.6 + Rp() * .3)], q: yq.setFromEuler(ye.set((Rp() - .5) * .35, Rp() * 6.28, (Rp() - .5) * .35)).clone(), r: Rp(), c: Rp() < .7 ? cs : G[Math.floor(Rp() * G.length)], tid: ti }); t.blobs.push([P.x - tw.x, P.y - tw.y, -(P.z - tw.z), bs, vs]); } }
  t.rh = Math.max(t.r * 1.2, ...t.blobs.map(b => Math.hypot(b[0], b[2]) + b[3])) + .3; }
function labSycForm(j, t) { return LAB_SYC && j.LAB && j.LAB.sycamore && t.form === 'syc' ? 'syc' : undefined; } /* LAB_SYC: a Riviera hole's sycamores -> tree code 'syc' */
function labSyc(t, ti, tw, trunks, crowns) { /* LAB_SYC: a bare California sycamore: a pale, chalky trunk that leans and kinks, splitting low into a few big crooked limbs that wander out and up, each forking twice into thinner pale branches; only a few small, thin, pale olive-brown sprays at the tips (almost leafless). Same trunk / crown instance lists as every tree */
  const Rp = rng(Math.round(t.u * 71 + t.v * 37) + 11), L = (t.lean || 0) + .05, la = t.leanA || 0, up = new THREE.Vector3(0, 1, 0); t.blobs = [];
  const P0 = ['#ece8dc', '#e4dfd0', '#f2efe6', '#ddd6c4'], pale = P0[Math.floor(Rp() * 4)], pale2 = P0[Math.floor(Rp() * 4)];
  const limb = (A, B, w, c) => { const dv = B.clone().sub(A), len = dv.length(); if (len < .05) return; trunks.push({ p: A.clone(), s: [w, len, w], q: new THREE.Quaternion().setFromUnitVectors(up, dv.normalize()), c, tid: ti }); };
  const H = Math.max(6, t.h), R = clamp(t.r, 3, 9), dir = (a, e) => new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
  /* the trunk: two or three crooked pieces, leaning */
  const lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); let P = tw.clone(); const fy = H * (.22 + Rp() * .12), seg = 2 + (Rp() < .5 ? 1 : 0);
  for (let k = 1; k <= seg; k++) { const f = k / seg, Q = tw.clone().add(new THREE.Vector3(lx * fy * f * 1.6 + (Rp() - .5) * .5, fy * f, lz * fy * f * 1.6 + (Rp() - .5) * .5)); limb(P, Q, 1.05 - .12 * k, pale); P = Q; }
  t.lx = lx * 1.6; t.lv = -lz * 1.6;
  const G = ['#a7a58c', '#b3ae96', '#9a9a82', '#bdb6a0', '#8f927c'], tips = [];
  const grow = (A, a, e, len, w, depth) => { /* a main limb bends once, then forks into two or three straight branches (kept cheap: ~20 trunk pieces a tree) */
    const a2 = a + (Rp() - .5) * .9, e2 = e + (Rp() - .45) * .5; let B;
    if (depth) { B = A.clone().addScaledVector(dir(a2, e2), len); limb(A, B, w, pale2); tips.push(B); return; }
    const m = A.clone().addScaledVector(dir(a, e), len * .5); B = m.clone().addScaledVector(dir(a2, e2), len * .5); limb(A, m, w, pale); limb(m, B, w * .8, pale2);
    const nf = 2 + (Rp() < .35 ? 1 : 0); for (let k = 0; k < nf; k++) grow(B, a2 + (k - (nf - 1) / 2) * (.7 + Rp() * .5), clamp(e2 + (Rp() - .3) * .5, -.15, 1.3), len * (.75 + Rp() * .2), w * .55, depth + 1); };
  const nl = 3 + Math.floor(Rp() * 2), a0 = Rp() * 6.28, top = H - fy;
  for (let k = 0; k < nl; k++) { const a = a0 + k * 6.28 / nl + (Rp() - .5) * .8, e = .55 + Rp() * .5, len = Math.hypot(R * .55, top * .55) * (.8 + Rp() * .3); grow(P, a, e, len, .62, 0); }
  /* a few thin sprays at the tips: small, flat, pale (it's winter: mostly bare) */
  for (const B of tips) { if (Rp() < .5) continue; const bs = .45 + Rp() * .45, vs = .3 + Rp() * .15, c = G[Math.floor(Rp() * G.length)];
    crowns.push({ p: B.clone(), s: [bs * 1.2, bs * vs, bs], q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Rp() * 6.28, 0)), r: Rp(), c, tid: ti }); t.blobs.push([B.x - tw.x, B.y - tw.y, -(B.z - tw.z), bs, vs]); }
  if (!t.blobs.length && tips.length) { const B = tips[0]; t.blobs.push([B.x - tw.x, B.y - tw.y, -(B.z - tw.z), .6, .5]); }
  t.rh = Math.max(t.r * .9, ...tips.map(B => Math.hypot(B.x - tw.x, B.z - tw.z))) + .3; }
function labWashPaint(g, X, Y, ppy) { /* LAB_BARRANCA: the barranca's wash (a narrow pale sand-and-gravel bed snaking down its middle, Neil's photos of 8): a soft shadowed edge, the pale bed, a lighter middle and a scatter of grey stones */
  const W = AUGD.WASH, Rw = rng(733); g.save(); g.lineJoin = g.lineCap = 'round';
  for (const L of W.L) { const tr = () => { g.beginPath(); L.forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); };
    tr(); g.lineWidth = (W.w + 1.4) * ppy; g.strokeStyle = 'rgba(96,84,52,.55)'; g.stroke(); tr(); g.lineWidth = W.w * ppy; g.strokeStyle = '#e3d9c2'; g.stroke(); tr(); g.lineWidth = W.w * .5 * ppy; g.strokeStyle = '#f1ebdc'; g.stroke();
    for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]]; for (let k = 0; k < 3; k++) { const t = Rw(), o = (Rw() - .5) * W.w * .8, du = b[0] - a[0], dv = b[1] - a[1], n = Math.hypot(du, dv) || 1; g.beginPath(); g.arc(X(a[0] + du * t - dv / n * o), Y(a[1] + dv * t + du / n * o), (.12 + Rw() * .18) * ppy, 0, 6.283); g.fillStyle = Rw() < .5 ? '#b7ad99' : '#9d9483'; g.fill(); } } }
  g.restore(); }
function labNearWash(u, v) { const W = AUGD.WASH, r = W.w / 2 + .5; for (const L of W.L) for (let i = 1; i < L.length; i++) { const A = L[i - 1], B = L[i], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1); if (Math.hypot(u - A[0] - bx * t, v - A[1] - by * t) < r) return true; } return false; } /* LAB_BARRANCA: no grass tufts on the wash */
const CLUB_SHARE = true; /* v1.59 CLUB_SHARE (Neil 20 Dec: Palisade 9's clubhouse a black shape): the clubhouse atlas is one texture for every Palisade hole but wasn't SHARED, so a dropped hole's dispose deleted its GL copy and, once MEM_FREE had let its canvas go, the next hole sent an empty canvas (black). Now SHARED (never disposed with a hole), its first upload still banded with the first hole that has it (__upOnce in upload()). false = as v1.58 */
let LAB_CLUB_TEX = null; /* LAB_CLUB: the clubhouse atlas, painted once a session (5 rows: the main range's long face, its end, the gable block's face with the big arched window, the cupola, the roof tiles) */
function labClubTex() { if (LAB_CLUB_TEX) return LAB_CLUB_TEX; const S = 1024, RH = 200, c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d'); let sd = 917; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const row = (k, Wm, Hm, fn) => { g.save(); g.beginPath(); g.rect(0, k * RH, S, RH); g.clip(); g.setTransform(S / Wm, 0, 0, -RH / Hm, 0, k * RH + RH); fn(Wm, Hm); g.restore(); }; /* (metres, y up from the wall's foot) */
  const wall = (Wm, Hm) => { g.fillStyle = '#f2e2c2'; g.fillRect(0, 0, Wm, Hm); g.fillStyle = 'rgba(160,130,95,.16)'; for (let i = 0; i < 40; i++) g.fillRect(R() * Wm, R() * Hm, 1 + R() * 3, .2 + R() * .4); g.fillStyle = '#d9c9ab'; g.fillRect(0, Hm - .55, Wm, .55); g.fillStyle = '#8a3b26'; g.fillRect(0, Hm - .25, Wm, .25); }; /* cream stucco, a cornice and the red eave */
  const arch = (x, y, w, h, col) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y + h - w / 2); g.arc(x, y + h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(x + w / 2, y); g.closePath(); g.fillStyle = col; g.fill(); };
  const win = (x, y, w, h) => { g.fillStyle = '#5b4a3d'; g.fillRect(x - w / 2 - .15, y - .15, w + .3, h + .3); g.fillStyle = '#2f3a44'; g.fillRect(x - w / 2, y, w, h); g.fillStyle = 'rgba(190,210,225,.35)'; g.fillRect(x - w / 2, y + h * .55, w, h * .1); };
  const hedge = (Wm) => { g.fillStyle = '#3d5a2a'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= Wm; x += .8) g.lineTo(x, 1.4 + Math.sin(x * 1.7) * .25 + R() * .3); g.lineTo(Wm, 0); g.closePath(); g.fill(); g.fillStyle = '#c8322b'; for (let i = 0; i < Wm * .8; i++) { g.beginPath(); g.arc(R() * Wm, .4 + R() * .9, .12 + R() * .1, 0, 6.3); g.fill(); } };
  row(0, 96, 11.5, (W, H) => { wall(W, H); for (let x = 4; x < W - 2; x += 4.2) { if (Math.abs(x - W / 2) < 12) arch(x, 0, 2.6, 4.2, '#3a3530'); else win(x, 1.4, 1.3, 2.4); win(x, 6.2, 1.2, 2.2); } g.fillStyle = '#d6c6a8'; g.fillRect(0, 5.1, W, .35); hedge(W); }); /* the main range: an arcade in the middle, windows */
  row(1, 30, 11.5, (W, H) => { wall(W, H); for (const x of [6, 12, 18, 24]) { win(x, 1.4, 1.3, 2.4); win(x, 6.2, 1.2, 2.2); } hedge(W); });
  row(2, 24, 15.5, (W, H) => { wall(W, H); arch(W / 2, 4.8, 6.2, 8.6, '#5b4a3d'); arch(W / 2, 5, 5.6, 8.2, '#2c3540'); g.strokeStyle = '#efe4cf'; g.lineWidth = .25; g.beginPath(); g.moveTo(W / 2, 5); g.lineTo(W / 2, 12.4); g.moveTo(W / 2 - 2.8, 9); g.lineTo(W / 2 + 2.8, 9); g.stroke(); for (const x of [3.5, 20.5]) { arch(x, 0, 2.4, 3.8, '#3a3530'); win(x, 6, 1.2, 2.2); win(x, 10, 1.1, 2); } g.fillStyle = '#d6c6a8'; g.fillRect(W / 2 - 4, 4.4, 8, .4); hedge(W); }); /* the gable block: the big arched window */
  row(3, 5, 21, (W, H) => { g.fillStyle = '#f2e2c2'; g.fillRect(0, 0, W, H); arch(W / 2, 16.4, 2.2, 3.2, '#3d3530'); g.fillStyle = '#8a3b26'; g.fillRect(0, H - .3, W, .3); }); /* the cupola (only its top shows above the gable block) */
  row(4, 20, 4, (W, H) => { g.fillStyle = '#b4523a'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += .32) { g.fillStyle = y % .64 < .32 ? 'rgba(80,25,15,.28)' : 'rgba(225,140,100,.18)'; g.fillRect(0, y, W, .1); } for (let i = 0; i < 260; i++) { g.fillStyle = R() < .5 ? 'rgba(120,45,25,.25)' : 'rgba(215,120,80,.25)'; g.fillRect(R() * W, R() * H, .3 + R() * .8, .12); } }); /* clay tiles */
  g.save(); g.fillStyle = '#5d8a43'; g.fillRect(0, 5 * RH, S, S - 5 * RH); for (let i = 0; i < 60; i++) { g.fillStyle = R() < .5 ? 'rgba(40,70,30,.35)' : 'rgba(150,190,90,.25)'; g.fillRect(R() * S, 5 * RH + R() * (S - 5 * RH), 6 + R() * 30, 2 + R() * 4); } g.restore(); /* (row 5: the bank's turf and hedges, for a clubhouse off the hole's grid) */
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; LAB_CLUB_TEX = { t, RH: RH / S }; if (CLUB_SHARE) { SHARED.add(t); t.__upOnce = true; } /* CLUB_SHARE */ t.__tk = 'club'; /* PIC_FILES */ memFree(t, () => { const k = LAB_CLUB_TEX; LAB_CLUB_TEX = null; try { return labClubTex().t.image; } finally { LAB_CLUB_TEX = k; } }); /* MEM_FREE */ return LAB_CLUB_TEX; }
function labClub() { /* LAB_CLUB: the clubhouse on its hill (Riviera 1 / 18 / 10 ...): three hip-roofed blocks with painted faces, one mesh, one draw (~40 triangles); per-face shade from the sun (vertex colours) */
  const T = labClubTex(), rv = k => [1 - (k + 1) * T.RH, 1 - k * T.RH], pos = [], uv = [], col = [], idx = [], sun = new THREE.Vector3(-.55, .5, .35).normalize();
  const quad = (A, B, C, D, rowk, n) => { const [v0, v1] = rv(rowk), k = pos.length / 3, sh = .72 + .28 * Math.max(0, n.dot(sun)); [A, B, C, D].forEach(p => pos.push(p.x, p.y, p.z)); uv.push(0, v0, 1, v0, 1, v1, 0, v1); for (let i = 0; i < 4; i++) col.push(sh, sh, sh); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const tri = (A, B, C, n, s3) => { const [v0, v1] = rv(4), k = pos.length / 3, sh = .7 + .3 * Math.max(0, n.dot(sun)); [A, B, C].forEach(p => pos.push(p.x, p.y, p.z)); uv.push(0, v0, s3, v0, s3 / 2, v1); for (let i = 0; i < 3; i++) col.push(sh, sh, sh); idx.push(k, k + 1, k + 2); };
  for (const b of AUGD.LAB.clubhouse.blocks) { const e = new THREE.Vector3(Math.cos(b.a), 0, -Math.sin(b.a)), n = new THREE.Vector3(-Math.sin(b.a) * b.s, 0, -Math.cos(b.a) * b.s), C0 = new THREE.Vector3(b.c[0], b.y0 - 1.5, -b.c[1]), L = b.L / 2, W = b.W / 2, H = b.H + 1.5;
    const P = (i, j, h) => C0.clone().addScaledVector(e, i * L).addScaledVector(n, j * W).add(new THREE.Vector3(0, h, 0)), up = new THREE.Vector3(0, 1, 0);
    const rows = b.k === 'main' || b.k === 'wing' ? [0, 1] : b.k === 'gable' ? [2, 2] : [3, 3];
    quad(P(-1, 1, 0), P(1, 1, 0), P(1, 1, H), P(-1, 1, H), rows[0], n); quad(P(1, -1, 0), P(-1, -1, 0), P(-1, -1, H), P(1, -1, H), rows[0], n.clone().negate());
    quad(P(1, 1, 0), P(1, -1, 0), P(1, -1, H), P(1, 1, H), rows[1], e); quad(P(-1, -1, 0), P(-1, 1, 0), P(-1, 1, H), P(-1, -1, H), rows[1], e.clone().negate());
    const rr = Math.min(L, W) * .98, R1 = C0.clone().addScaledVector(e, -(L - rr)).add(new THREE.Vector3(0, H + b.r, 0)), R2 = C0.clone().addScaledVector(e, L - rr).add(new THREE.Vector3(0, H + b.r, 0)); /* the hip roof: a ridge along the long axis (a point when square) */
    const ov = .5, Q = (i, j) => C0.clone().addScaledVector(e, i * (L + ov)).addScaledVector(n, j * (W + ov)).add(new THREE.Vector3(0, H - .2, 0)), nn = (a, c_) => a.clone().multiplyScalar(.7).add(up.clone().multiplyScalar(.7)).normalize();
    quad(Q(-1, 1), Q(1, 1), R2, R1, 4, nn(n)); quad(Q(1, -1), Q(-1, -1), R1, R2, 4, nn(n.clone().negate())); tri(Q(1, 1), Q(1, -1), R2, nn(e), 1); tri(Q(-1, -1), Q(-1, 1), R1, nn(e.clone().negate()), 1); }
  if (AUGD.LAB.clubhouse.far) { /* off the hole's grid (seen from 3, 9, 11, 14): the hill it stands on, as a turf bank from the far land up to its terrace: 5 quads */
    const b = AUGD.LAB.clubhouse.blocks[0], e = new THREE.Vector3(Math.cos(b.a), 0, -Math.sin(b.a)), n = new THREE.Vector3(-Math.sin(b.a), 0, -Math.cos(b.a)), C0 = new THREE.Vector3(b.c[0], 0, -b.c[1]);
    const y1 = b.y0 - 1.4, y0 = Math.min(y1 - 2, (AUGD.hFar ?? 0) - 3), L = b.L / 2 + 8, W = b.W / 2 + 14, L2 = L + Math.max(10, (y1 - y0) * 1.6), W2 = W + Math.max(10, (y1 - y0) * 1.6), gv = [1 - T.RH * 5 - .002, .002];
    const Q = (i, j, l, w, y) => C0.clone().addScaledVector(e, i * l).addScaledVector(n, j * w).add(new THREE.Vector3(0, y, 0)), sun2 = new THREE.Vector3(-.55, .5, .35).normalize();
    const bq = (A, B, Cc, D, nn) => { const k = pos.length / 3, sh = .72 + .28 * Math.max(0, nn.dot(sun2)); [A, B, Cc, D].forEach(p => pos.push(p.x, p.y, p.z)); uv.push(0, gv[1], 1, gv[1], 1, gv[0], 0, gv[0]); for (let i = 0; i < 4; i++) col.push(sh, sh, sh); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const up = new THREE.Vector3(0, 1, 0), sl = v => v.clone().multiplyScalar(.6).add(up.clone().multiplyScalar(.8)).normalize();
    bq(Q(-1, 1, L2, W2, y0), Q(1, 1, L2, W2, y0), Q(1, 1, L, W, y1), Q(-1, 1, L, W, y1), sl(n)); bq(Q(1, -1, L2, W2, y0), Q(-1, -1, L2, W2, y0), Q(-1, -1, L, W, y1), Q(1, -1, L, W, y1), sl(n.clone().negate()));
    bq(Q(1, 1, L2, W2, y0), Q(1, -1, L2, W2, y0), Q(1, -1, L, W, y1), Q(1, 1, L, W, y1), sl(e)); bq(Q(-1, -1, L2, W2, y0), Q(-1, 1, L2, W2, y0), Q(-1, 1, L, W, y1), Q(-1, -1, L, W, y1), sl(e.clone().negate()));
    bq(Q(-1, -1, L, W, y1), Q(1, -1, L, W, y1), Q(1, 1, L, W, y1), Q(-1, 1, L, W, y1), up); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: T.t, vertexColors: true, side: THREE.DoubleSide })); m.userData.ink = false; m.name = 'labClub'; m.matrixAutoUpdate = false; m.updateMatrix(); HS.add(m); }
function labDryPaint(g, X, Y, ppy) { const it = labDryPaintG(g, X, Y, ppy, null); while (!it.next().done); } /* (SLICE_FINE: straight through) */
function* labDryPaintG(g, X, Y, ppy, due) { /* (SLICE_FINE: due, a pause is due) */ /* LAB_DRY (Neil 3 Dec, v2): Riviera's burned-out dormant kikuyu: broad flat tan sweeps (browner on the sun-facing banks: k), a soft feathered edge, a mottled interior of streaks running down the slope (a: the patch's down-slope direction) in darker and paler straw, and drifts of green creeping through. Paint only */
  const Rd = rng(5150);
  for (const D of AUGD.LAB.dry) { const P = D.p || D, a0 = D.a ?? 0, k = D.k ?? .6, dk = !!D.dk; /* dk: a dark, dense shrub-and-ivy bank (Riviera 6's hillside behind the green), the same strokes in dark greens */ let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of P) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const path = () => { g.beginPath(); P.forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); g.closePath(); };
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    for (const [w, al] of [[4.2, .07], [2.6, .1], [1.3, .14]]) { path(); g.lineWidth = w * ppy; g.strokeStyle = dk ? `rgba(36,62,30,${(al * 2).toFixed(3)})` : (LAB_DRY_GOLD ? `rgba(${LAB_DRY_GOLD.edge},${(al * (.6 + .6 * k)).toFixed(3)})` : `rgba(178,158,104,${(al * (.6 + .6 * k)).toFixed(3)})`); g.stroke(); } /* the feathered edge, out past the outline */
    path(); g.fillStyle = dk ? 'rgba(40,66,32,.82)' : (LAB_DRY_GOLD ? `rgba(${LAB_DRY_GOLD.fill},${(LAB_DRY_GOLD.a + LAB_DRY_GOLD.ak * k).toFixed(3)})` : `rgba(184,164,110,${(.4 + .25 * k).toFixed(3)})`); g.fill(); g.clip();
    const area = (u1 - u0) * (v1 - v0), n = Math.min(1800, Math.ceil(area / 2.2)), cu = Math.cos(a0), sv = Math.sin(a0), DK = LAB_DRY_GOLD ? LAB_DRY_GOLD.DK : ['rgba(150,128,80,.28)', 'rgba(140,120,74,.22)', 'rgba(162,140,88,.26)'], LT = LAB_DRY_GOLD ? LAB_DRY_GOLD.LT : ['rgba(214,198,146,.26)', 'rgba(222,208,160,.22)'], GN = LAB_DRY_GOLD ? LAB_DRY_GOLD.GN : ['rgba(104,146,66,.3)', 'rgba(118,158,72,.26)', 'rgba(96,136,60,.24)'];
    for (let i = 0; i < n; i++) { const u = u0 + Rd() * (u1 - u0), v = v0 + Rd() * (v1 - v0), r = Rd(), L = (1.8 + Rd() * 4.5) * (r < .12 ? 2 : 1), wd = .35 + Rd() * .9, ja = (Rd() - .5) * .5, du = Math.cos(a0 + ja), dv = Math.sin(a0 + ja);
      g.beginPath(); g.moveTo(X(u - du * L / 2), Y(v - dv * L / 2)); g.lineTo(X(u + du * L / 2), Y(v + dv * L / 2)); g.lineWidth = wd * ppy; g.strokeStyle = dk ? (r < .5 ? 'rgba(22,40,20,.4)' : r < .8 ? 'rgba(58,92,44,.35)' : 'rgba(84,116,58,.3)') : r < .42 ? DK[(Rd() * 3) | 0] : r < .7 ? LT[(Rd() * 2) | 0] : GN[(Rd() * 3) | 0]; g.stroke(); if (due && (i & 31) === 31 && due()) yield; } /* streaks down the slope: darker, paler, and green drifts */
    g.restore(); void cu; void sv; } }
function labStakes() { /* LAB_BARRANCA: red stakes round the barranca (and, with LAB.obStakes, along the out-of-bounds edge) of a Riviera hole: one instanced mesh, as the Hunt's */
  const C = AUGD.CROP, edge = (u, v) => Math.abs(u - C.U0) < .6 || Math.abs(u - C.U1) < .6 || Math.abs(v - C.V0) < .6 || Math.abs(v - C.V1) < .6, list = [];
  const ring = (P, step) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1 || (edge(a[0], a[1]) && edge(b[0], b[1]))) continue;
    for (let d = step / 2; d < L; d += step) { const u = a[0] + (b[0] - a[0]) * d / L, v = a[1] + (b[1] - a[1]) * d / L; if (!edge(u, v) && u > C.U0 && u < C.U1 && v > C.V0 && v < C.V1 && !list.some(p => Math.hypot(p[0] - u, p[1] - v) < step * .6)) list.push([u, v]); } } };
  if (AUGD.BARR) for (const i of AUGD.BARR) if (AUGD.water[i]) ring(AUGD.water[i].P, 12);
  if (AUGD.LAB.obStakes) for (const q of AUGD.ob) ring(q.P, 16);
  if (!list.length) return; const sg = new THREE.CylinderGeometry(.09, .09, 1.1, 6), im = new THREE.InstancedMesh(sg, toon(0xe0383a), list.length), M = new THREE.Matrix4(); list.forEach(([u, v], i) => im.setMatrixAt(i, M.makeTranslation(u, groundHeight(u, v) + .55, -v))); im.name = 'labStakes'; HS.add(im); scReg(im); /* STATIC_CULL */ }
function lookLeaf(c, kind) { const t = LOOK_COURSE && COURSE_TINT && COURSE_TINT[(AUGD && AUGD.course) || CID], L = t && t.leaf, T = L && L[kind]; if (!T) return c; /* LOOK_COURSE: a crown colour turned to the course's look (kind: broad, pine, cone, plate, ring, hill) */
  const C = new THREE.Color(c), H = {}; C.getHSL(H); C.setHSL((H.h + (T.h || 0) + 1) % 1, clamp(H.s * (T.s ?? 1), 0, 1), clamp(H.l * (T.l ?? 1), 0, 1)); if (T.mix) C.lerp(new THREE.Color(T.mix[0]), T.mix[1]); return '#' + C.getHexString(); }
function lookAz(b) { const t = COURSE_TINT && COURSE_TINT[(AUGD && AUGD.course) || CID], A = t && t.az && t.az[b.c]; if (!A) return b.c; const h = Math.abs(Math.sin(b.u * 12.9898 + b.v * 78.233) * 43758.5453) % 1; return h < A[1] ? A[0] : b.c; } /* LOOK_COURSE: a share of a course's flowering bushes in another FLOWER colour (Peach: more azalea pink), by a hash of where each stands */
function treesSetup() {
  const blobGeo = new THREE.SphereGeometry(1, 11, 8); const p = blobGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.09 * Math.sin(x * 5.1 + y * 3.3) + 0.07 * Math.sin(z * 6.7 - y * 4.1); p.setXYZ(i, x * n, y * n * 0.92, z * n); }
  blobGeo.computeVertexNormals();
  const TCAP = PV_TRI_CAP && AUGD && AUGD.LAB && AUGD.LAB.triCap || null; /* PV_TRI_CAP: this hole's triangle cap (Pine Valley 7) */ const blobFar = TCAP && TCAP.far ? new THREE.SphereGeometry(1, TCAP.far[0], TCAP.far[1]) : new THREE.SphereGeometry(1, FAR_CROWN7 ? 7 : 8, FAR_CROWN7 ? 5 : 6); { const p = blobFar.attributes.position; /* "far trees: simple": the same lumpy crown in fewer segments (same silhouette) */
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.09 * Math.sin(x * 5.1 + y * 3.3) + 0.07 * Math.sin(z * 6.7 - y * 4.1); p.setXYZ(i, x * n, y * n * 0.92, z * n); } blobFar.computeVertexNormals(); }
  const crownFar = blobFar; blobFar.userData.crown = true; /* FAR_CROWN: the far crown mesh, marked so the fly-over can draw crowns full */
  TREES.geo = { blobFar }; /* the hole's crown mesh, shared with its leafy bushes (buildBushes: Hunt 9's ravine) */
  const coneGeo = new THREE.ConeGeometry(1, 1, 8, 1); coneGeo.translate(0, .5, 0);
  const trunkGeo = new THREE.CylinderGeometry(.32, .48, 1, 7); trunkGeo.translate(0, .5, 0);
  const trunkFar = FAR_TRUNK ? new THREE.CylinderGeometry(.32, .48, 1, 4, 1, true).translate(0, .5, 0) : null, inkNone = FAR_TRUNK ? new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3)) : null; /* FAR_TRUNK */
  const blobs = [], cones = [], trunks = [], crowns = [], branches = [], plates = OPINE_PADS[CID] ? [] : null; /* plates: the Ontario pines' own pad mesh (OPINE_PADS), else their pads go in the crown mesh */
  const R = rng(11), _q = new THREE.Quaternion(), _ax = new THREE.Vector3();
  if (TREE_ACCENTS && !TREES._acc) { TREES._acc = true; /* a couple of trees a hole in an accent colour (TREE_ACCENTS): their own seeded stream, so the rest draw as before */
    const Ra = rng((CID === 'augusta' ? 5100 : 4100) + HOLE.n * 37), pal = ACCENT_PAL(CID, HOLE), x = Ra(), n = x < .3 ? 0 : x < .8 ? 1 : 2;
    const CL = AUGD && AUGD.CL && AUGD.CL.length > 1 ? AUGD.CL : [[0, 0], [PIN.u, PIN.v]], line = (u, v) => { let m = 1e9; for (let k = 1; k < CL.length; k++) { const [a, b] = CL[k - 1], [c, e] = CL[k], ex = c - a, ey = e - b, q = clamp(((u - a) * ex + (v - b) * ey) / (ex * ex + ey * ey || 1), 0, 1); m = Math.min(m, Math.hypot(u - a - ex * q, v - b - ey * q)); } return m; };
    const had = CID === 'hunt' && TREES.some(t => t.bloom); /* (Hunt 2 has its own yellow one already) */
    const C = had || !pal ? [] : TREES.filter(t => !t.lob && !t.pine && !t.hp && !t.op && !t.leaf && !t.bloom && t.h >= 8 && t.v > 45 && t.v < PIN.v + 15).map(t => ({ t, d: line(t.u, t.v) - t.r })).filter(o => o.d > 4 && o.d < 40);
    C.sort((a, b) => a.d - b.d); const pool = C.slice(0, Math.max(4, Math.ceil(C.length * .3))), got = []; /* the front row: the crowns nearest the hole line, seen from the tee and the aim view */
    for (let k = 0; k < 40 && got.length < n && pool.length; k++) { const o = pool[Math.floor(Ra() * pool.length)]; if (got.some(g => Math.hypot(g.u - o.t.u, g.v - o.t.v) < 45)) continue; o.t.bloom = pal[Math.floor(Ra() * pal.length)]; got.push(o.t); }
    if (ACCENT_KEEP_GREEN) { const sk = (ACCENT_KEEP_GREEN[CID] || {})[HOLE.n] || []; for (const t of got) if (sk.includes(t.bloom)) delete t.bloom; for (let i = got.length - 1; i >= 0; i--) if (!got[i].bloom) got.splice(i, 1); } /* ACCENT_KEEP_GREEN */
    TREES.accents = got.map(t => ({ u: t.u, v: t.v, c: t.bloom })); }
  if ((HUNT_OPINE || AUG_OPINE) && AUGD && !TREES._opine) { TREES._opine = true; opineTrees(AUGD, TREES); } /* HUNT_OPINE / AUG_OPINE: a few trees become Ontario pines (after the accent trees are picked, so those stay the same) */
  const one = (t, ti) => {
    if (t.rSkip) for (let i = 0; i < t.rSkip; i++) R(); /* the draws of trees dropped before it (HUNT_OPEN) */
    const gy = t.bk ? (t.gy = lerp(AUGD.hAt(t.u, t.v), AUGD.hFar ?? AUGD.hAt(t.u, t.v), smooth(20, 380, Math.hypot(Math.max(MAP.U0 - t.u, 0, t.u - MAP.U1), Math.max(MAP.V0 - t.v, 0, t.v - MAP.V1)))) - .5) : groundHeight(t.u, t.v), tw = W(t.u, t.v, gy); /* AUG_BACKDROP: past the map the land is the outer rings' (the lidar eased to one level far off): a backdrop pine stands on that */
    if (t.bk) { /* AUG_BACKDROP: a backdrop pine, far behind a green: a loblolly's tall bare trunk and one wide, flat crown on top (a distant pine's umbrella), from its own random stream */
      const Rb = rng(Math.round(t.u * 31 + t.v * 17) + 11), L = t.lean, la = t.leanA, lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); t.lx = lx; t.lv = -lz;
      _ax.set(Math.sin(la), 0, -Math.cos(la)); trunks.push({ p: tw.clone(), s: [.8, t.h * .86, .8], q: new THREE.Quaternion().setFromAxisAngle(_ax, L), tid: ti }); t.blobs = [];
      const bs = t.r * (1.6 + Rb() * .3), vs = .52 + Rb() * .14, hh = t.h - bs * vs * .42, bx = lx * hh, bz = lz * hh; /* (refine_aug2, Neil's photo of 9: a wide, deep crown that overlaps its neighbours' into one canopy line) */
      crowns.push({ p: tw.clone().add(new THREE.Vector3(bx, hh, bz)), s: [bs, bs * vs, bs], r: Rb(), tid: ti }); t.blobs.push([bx, hh, -bz, bs, vs]); return; }
    if (t.syc) { labSyc(t, ti, tw, trunks, crowns); return; } /* LAB_SYC */
    if (t.euc || t.palm) { labTree(t, ti, tw, trunks, crowns); return; } /* LAB_EUC / LAB_PALM */
    if (PITCH_TREE && t.pitch) { /* PITCH_TREE: Pinus rigida (Neil's Pine Valley photos): leaning, dark, bare to ~60%; irregular open clumps on short branches, the top one small */
      const L = t.lean ?? R() * .06, la = t.leanA ?? R() * 6.28, lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); t.lx = lx; t.lv = -lz; _ax.set(Math.sin(la), 0, -Math.cos(la)); const tq = new THREE.Quaternion().setFromAxisAngle(_ax, L);
      const P = Object.assign({}, PITCH_DEF, (AUGD && AUGD.LAB && AUGD.LAB.pitch) || {}), pc = () => P.greens[Math.floor(R() * P.greens.length)]; trunks.push({ p: tw.clone(), s: [.52, t.h * .9, .52], q: tq, tid: ti, c: P.bark[ti % P.bark.length] }); t.blobs = []; const n = 5 + Math.floor(R() * 3), a0 = R() * 6.28, up = new THREE.Vector3(0, 1, 0), cc = pc();
      for (let k = 0; k < n; k++) { const top = k === 0, f = top ? .93 + R() * .05 : .58 + (k / n) * .3 + R() * .08, hh = t.h * f, a = a0 + k * 2.4 + (R() - .5) * 1.1, reach = top ? .06 : (.22 + R() * .4) * P.reach * (1.15 - (f - .58)), off = t.r * reach;
        const bs = t.r * (top ? .3 : P.clump + R() * .14), vs = .58 + R() * .22, bx = lx * hh + Math.cos(a) * off, bz = lz * hh + Math.sin(a) * off;
        crowns.push({ p: tw.clone().add(new THREE.Vector3(bx, hh, bz)), s: [bs * (1.1 + R() * .3), bs * vs, bs * (.8 + R() * .3)], r: R(), tid: ti, c: R() < .7 ? cc : pc() }); t.blobs.push([bx, hh, -bz, bs, vs]);
        if (!top && off > bs * .5) { const hb = hh - bs * .5 - R() * t.h * .04, A = tw.clone().add(new THREE.Vector3(lx * hb, hb, lz * hb)), B = tw.clone().add(new THREE.Vector3(bx, hh - bs * .2, bz)), dv = B.clone().sub(A), Ld = dv.length();
          trunks.push({ p: A, s: [.16, Ld, .16], q: new THREE.Quaternion().setFromUnitVectors(up, dv.normalize()), tid: ti, c: P.bark[(ti + k) % P.bark.length] }); } } /* (the short branches drawn with the trunks: the same piece, so no branch mesh is added on a course without loblollies) */
      return; }
    if (t.lob) { /* Augusta's loblolly pine: a tall, bare, slightly leaning trunk and a few small, flat-ish clumps of needles right at the top */
      const L = t.lean ?? R() * .04, la = t.leanA ?? R() * 6.28, lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); t.lx = lx; t.lv = -lz; /* lean, in yards across per yard up */
      _ax.set(Math.sin(la), 0, -Math.cos(la)); const tq = new THREE.Quaternion().setFromAxisAngle(_ax, L);
      trunks.push({ p: tw.clone(), s: [.62, t.h * .86, .62], q: tq, tid: ti }); t.blobs = [];
      const n = 5 + Math.floor(R() * 3), a0 = R() * 6.28, up = new THREE.Vector3(0, 1, 0);
      for (let k = 0; k < n; k++) { /* clumps on bare branches through the top third: the high ones near the trunk, the lower ones reaching out further */
        const top = k === 0, f = top ? .93 + R() * .05 : .66 + R() * .27, hh = t.h * f, a = a0 + k * 2.4 + (R() - .5) * .9, reach = top ? .05 : (.35 + R() * .65) * (1.25 - (f - .66) * 1.6), off = t.r * reach;
        const bs = t.r * (top ? .5 : .3 + R() * .2), vs = .55 + R() * .15, bx = lx * hh + Math.cos(a) * off, bz = lz * hh + Math.sin(a) * off;
        crowns.push({ p: tw.clone().add(new THREE.Vector3(bx, hh, bz)), s: [bs, bs * vs, bs], r: R(), tid: ti }); t.blobs.push([bx, hh, -bz, bs, vs]);
        if (!top && off > bs * .6) { const hb = hh - bs * .9, A = tw.clone().add(new THREE.Vector3(lx * hb, hb, lz * hb)), B = tw.clone().add(new THREE.Vector3(bx, hh - bs * .25, bz)), dv = B.clone().sub(A), L = dv.length(); /* the bare branch out to it */
          branches.push({ p: A, s: [.2, L, .2], q: new THREE.Quaternion().setFromUnitVectors(up, dv.normalize()), tid: ti }); } }
      return; }
    if (t.rock) { for (let i = 0; i < 10; i++) R(); return; } /* OSL_ROCK: a boulder isn't a tree mesh (OSLX.oslerRock draws it); a broadleaf's 10 draws taken */
    if (LAB_SAW_OAK && t.labOak) { for (let i = 0; i < 10; i++) R(); labSawOak(t, ti, tw, trunks, crowns); return; } /* LAB: the open-grown live oak; a broadleaf's 10 draws taken */
    if (LAB_SAW_PALM && t.labPalm) { for (let i = 0; i < 10; i++) R(); labSawPalm(t, ti, tw, trunks, crowns); return; } /* LAB: the palm */
    if (t.oak && oslx()) { for (let i = 0; i < 10; i++) R(); OSLX.oslerOak(t, ti, tw, trunks, crowns); return; } /* OslerBrook's giant oak (osler5); a broadleaf's 10 draws taken */
    if (t.hp || t.op || t.osq) { for (let i = 0; i < 10; i++) R(); /* (t.osq: an Ontario pine, OPINE: the same 10 draws) */ /* (the shared stream left where a broadleaf leaves it: the hole's other trees draw as before) */
      const Rp = rng(Math.round(t.u * 97 + t.v * 13) + 7), up = new THREE.Vector3(0, 1, 0); t.blobs = [];
      if (t.osq) { opinePine(t, ti, tw, Rp, trunks, crowns, plates || crowns); return; } /* OPINE: an Ontario white / red pine */
      if (t.hp) { /* a Hunt pine (HUNT_PINES): a bare trunk up to a high, full crown of rounded, irregular tiers: two lumps each in the lower tiers, off to different sides, then a single lump and a round top (fuller than Augusta's loblollies, nothing like a cone) */
        trunks.push({ p: tw.clone(), s: [.7, t.h * (t.osp ? .8 : .68), .7], tid: ti }); const a0 = Rp() * 6.28;
        [[.5, 2, .6, .38, .56], [.66, 2, .5, .32, .58], [.8, 1, .5, .14, .62], [.92, 1, .34, .06, .8]].forEach(([f, nb, k, o, vs], i) => { for (let j = 0; j < nb; j++) { /* [height, lumps, size, offset (of r), squash] */
          const hh = t.h * ((t.osp ? .64 + (f - .5) * .76 : f) + (Rp() - .5) * .05), bs = t.r * k * (t.osp ? .78 : 1) * (.88 + Rp() * .24), a = a0 + i * 2.1 + j * (2.6 + Rp() * .8), off = t.r * o * (.8 + Rp() * .4), bx = Math.cos(a) * off, bz = Math.sin(a) * off;
          crowns.push({ p: tw.clone().add(new THREE.Vector3(bx, hh, bz)), s: [bs, bs * vs, bs * (.85 + Rp() * .15)], r: Rp(), tid: ti }); t.blobs.push([bx, hh, -bz, bs, vs]); } });
        return; }
      /* a big old open pine (HUNT_BIG_PINES): a tall bare trunk, near-level limbs round it up the top half, a flat pad of needles on each limb's end (and one partway along every other limb), a pad on top */
      const L = t.lean || 0, la = t.leanA || 0, lx = Math.sin(L) * Math.cos(la), lz = Math.sin(L) * Math.sin(la); t.lx = lx; t.lv = -lz; /* its lean (HUNT_BIG): the trunk tilted, every limb and pad carried with it (and the hit test follows) */
      _ax.set(Math.sin(la), 0, -Math.cos(la)); trunks.push({ p: tw.clone(), s: [1.15, t.h * .9, 1.15], q: new THREE.Quaternion().setFromAxisAngle(_ax, L), tid: ti }); const n = 8, a0 = Rp() * 6.28;
      const pad = (x, y, z, bs, vs, nl) => { x += lx * y; z += lz * y; crowns.push({ p: tw.clone().add(new THREE.Vector3(x, y, z)), s: [bs, bs * vs, bs], r: Rp(), tid: ti }); t.blobs.push([x, y, -z, bs, vs]);
        for (let j = 0; j < nl; j++) { const a = Rp() * 6.28, dd = bs * (.55 + Rp() * .2), ls = bs * (.48 + Rp() * .14), lv = vs + .1, lx = x + Math.cos(a) * dd, lz = z + Math.sin(a) * dd, ly = y + (Rp() - .3) * bs * vs * .8; /* a clumpy pad: lumps of needles round its edge */
          crowns.push({ p: tw.clone().add(new THREE.Vector3(lx, ly, lz)), s: [ls, ls * lv, ls], r: Rp(), tid: ti }); t.blobs.push([lx, ly, -lz, ls, lv]); } };
      const f0 = L ? .6 : .48, fs = L ? .32 : .42; /* a leaning one (Hunt 8's, Neil's photo): a longer bare trunk, limbs only up its top third or so */
      for (let k = 0; k < n; k++) { const f = f0 + k / (n - 1) * fs + (Rp() - .5) * .04, hb = t.h * f, a = a0 + k * 2.4 + (Rp() - .5) * .7, wind = L ? 1 + .55 * Math.max(0, Math.cos(a - la)) - .3 * Math.max(0, -Math.cos(a - la)) : 1 /* windswept: longer on the side it leans to */, reach = t.r * (.95 - (f - f0) * .9) * (.85 + Rp() * .25) * wind, rise = reach * (.12 + Rp() * .18) / wind;
        const ca = Math.cos(a), sa = Math.sin(a), bs = t.r * (.34 + Rp() * .08) * (1.05 - (f - f0) * .5), vs = (.4 + Rp() * .08) * (L ? .85 : 1), A = tw.clone().add(new THREE.Vector3(lx * hb, hb, lz * hb)), dv = new THREE.Vector3(ca * reach * .85, rise, sa * reach * .85), bl = dv.length(); /* the limb's length (not L: that is the lean) */
        branches.push({ p: A, s: [.5, bl, .5], q: new THREE.Quaternion().setFromUnitVectors(up, dv.normalize()), tid: ti });
        pad(ca * reach, hb + rise + bs * vs * .25, sa * reach, bs * .88, vs, 2);
        if (k % 2 === 0) pad(ca * reach * .5, hb + rise * .5 + bs * .2, sa * reach * .5, bs * .58, vs + .05, 1); }
      pad(0, t.h * .95, 0, t.r * .32, .55, 2);
      if (t.limb) { const K = t.limb, hb = t.h * K.f, reach = t.r * K.reach, rise = reach * .3, ca = Math.cos(K.a), sa = Math.sin(K.a), bs = t.r * .36, A = tw.clone().add(new THREE.Vector3(0, hb, 0)), dv = new THREE.Vector3(ca * reach * .9, rise, sa * reach * .9); /* the long limb out over the line (HUNT_BIG9): thicker at the trunk, a pad on its end and one partway */
        branches.push({ p: A, s: [.62, dv.length(), .62], q: new THREE.Quaternion().setFromUnitVectors(up, dv.clone().normalize()), tid: ti });
        pad(ca * reach, hb + rise + bs * .45 * .25, sa * reach, bs, .45, 3); pad(ca * reach * .55, hb + rise * .55 + bs * .2, sa * reach * .55, bs * .6, .5, 1); }
      t.rh = Math.max(t.r * 1.6, ...t.blobs.map(b => Math.hypot(b[0], b[2]) + b[3])) + .3; /* its hit reach: the limbs and the lean reach past the usual crown */
      return; }
    trunks.push({ p: tw.clone(), s: [t.pine ? 1 : .85, t.pine ? t.h * .3 : t.h * .64, t.pine ? 1 : .85], tid: ti });
    if (t.pine) {
      cones.push({ p: tw.clone().setY(gy + t.h * .22), s: [t.r * .95, t.h * .55, t.r * .95], tid: ti, fir: t.fir });
      cones.push({ p: tw.clone().setY(gy + t.h * .5), s: [t.r * .7, t.h * .5, t.r * .7], tid: ti, fir: t.fir });
    } else if (t.slim) { /* a tall, slim broadleaf (Hunt 5's chute, Neil: tall but thinner): the same three inked blobs, stacked up the trunk instead of spread, no wider than the lidar crown (r) */
      const a0 = R() * 6.28, c = t.h * .7, dd = Math.min(t.h * .2, t.r * 1.15); blobs.push({ p: tw.clone().setY(gy + c), s: t.r * .78, r: R(), tid: ti, bl: t.bloom }); t.blobs = [[0, c, 0, t.r * .78]];
      for (let k = 0; k < 2; k++) { const a = a0 + k * 3.14, bx = Math.cos(a) * t.r * .2, bz = Math.sin(a) * t.r * .2, by = c + (k ? dd * .9 : -dd), bs = t.r * (k ? .52 : .66); blobs.push({ p: tw.clone().add(new THREE.Vector3(bx, by, bz)), s: bs, r: R(), tid: ti, bl: t.bloom }); t.blobs.push([bx, by, -bz, bs]); }
    } else {
      blobs.push({ p: tw.clone().setY(gy + t.h * .74), s: t.r * .9, r: R(), tid: ti, bl: t.bloom }); t.blobs = [[0, t.h * .74, 0, t.r * .9]]; // the hit-box uses the same blobs that are drawn
      const a0r = R() * 6.28, a0 = t.lobe ? t.lobe.a : a0r; for (let k = 0; k < 2; k++) { const ja = (R() - .5) * .8, jy = R(), js = R(), a = a0 + k * 3.14 + (t.lobe ? 0 : ja), bx = Math.cos(a) * t.r * .9, by = t.h * (.6 + (t.lobe ? (k ? .1 : .07) : jy * .14)), bz = Math.sin(a) * t.r * .9, bs = t.r * (t.lobe ? (k ? .6 : .74) : .6 + js * .14); /* t.lobe (HUNT_BIG9): the big lobe set square toward a.a, the small one opposite (the random draws still taken, so the hole's other trees draw as before) */ blobs.push({ p: tw.clone().add(new THREE.Vector3(bx, by, bz)), s: bs, r: R(), tid: ti, bl: t.bloom }); t.blobs.push([bx, by, -bz, bs]); } /* a broad, spreading crown */
    }
  };
  const fin = function* (sl) {
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), col = new THREE.Color();
  const greens = ['#5a9a35', '#6aa83c', '#4c8a30', '#7cb446', '#55923a'];
  if (LAB_PV_TONE && AUGD && AUGD.LAB && AUGD.LAB.treeTone && AUGD.LAB.treeTone.broad) greens.splice(0, greens.length, ...AUGD.LAB.treeTone.broad); /* LAB_PV_TONE */
  const TSH = {}, tsh = (c, col) => { if (!TOON_SHARE) return toon(c); const k = c + (col ? 'c' : ''); return TSH[k] || (TSH[k] = toon(c)); }; /* TOON_SHARE: one material per colour (and per with/without instance colours, so each keeps one shader) */
  function* instG(geo, mat, list, scaleFn, colorFn, off, lod, farCut) { if (!list.length) return; const L2 = []; for (let i = 0; i < list.length; i++) { const o = list[i]; scaleFn(o, sc); L2.push({ p: o.p, m: new THREE.Matrix4().compose(o.p, o.q || q, sc), c: colorFn ? new THREE.Color(colorFn(o, i)) : null, r: Math.max(sc.x, sc.y, sc.z) * 1.25 + .5, tid: o.tid }); if ((i & 127) === 127 && bsDue()) yield; } return yield* cullInstG(geo, mat, L2, farCut ? { off, lod, farCut } : { off, lod }); } /* BUILD_TSLICE: inst below, with pauses (the same list, made the same way) */
  const IG = sl && BUILD_TSLICE ? instG : function* (...A) { inst.apply(null, A); }; /* BUILD_TSLICE (a sliced build: with pauses; else straight through, as before) */
  function inst(geo, mat, list, scaleFn, colorFn, off, lod, farCut) { if (!list.length) return; return cullInst(geo, mat, list.map((o, i) => { scaleFn(o, sc); return { p: o.p, m: new THREE.Matrix4().compose(o.p, o.q || q, sc), c: colorFn ? new THREE.Color(colorFn(o, i)) : null, r: Math.max(sc.x, sc.y, sc.z) * 1.25 + .5, tid: o.tid }; }), farCut ? { off, lod, farCut } : { off, lod }); } /* (farCut: PV_TRI_CAP) */
  const BLOOM = { white: ['#fbf7ec', '#f4efe0', '#fffdf7'], yellow: ['#f3d64a', '#e9c63a', '#f7e27a'], pink: ['#f4a9c4', '#ee93b5', '#f8bfd3'], plum: ['#5e2a45', '#6e3350', '#52233c'], /* plum: 13's purple-leaf maple (AUG13_MAPLE); */ /* pink: Augusta 2's pink dogwoods (PINK_DOGWOOD), soft pink so the azaleas (hot pink, magenta) still read apart; trees in flower (Augusta's dogwoods): the crown in blossom colours */
    gold: ['#eab83a', '#e0a92e', '#f0c856'], orange: ['#ec9a4c', '#e3893f', '#f2ae66'], lime: ['#a9cf48', '#9bc23c', '#b9da5c'] }; /* the Hunt's accent trees (TREE_ACCENTS) */ if (LAB_AUTUMN && AUGD && AUGD.LAB && AUGD.LAB.autumn && AUGD.LAB.autumn.pal) for (const k in AUGD.LAB.autumn.pal) if (!BLOOM[k]) BLOOM[k] = AUGD.LAB.autumn.pal[k]; /* LAB_AUTUMN: the hole's named crown colours (Stratford adds 'red'), new names only */
  const MAG = AUG_MAGNOLIA && (AUGD && AUGD.course === 'augusta') ? ['#2f5f28', '#376b2d', '#2a5524', '#3f7631'] : null; /* AUG_MAGNOLIA */
  const blobCol = o => { const P = o.bl && BLOOM[o.bl] ? BLOOM[o.bl] : MAG && TREES[o.tid] && TREES[o.tid].r >= AUG_MAGNOLIA ? MAG : greens; const c = P[Math.floor(o.r * P.length)]; return LOOK_COURSE && P === greens ? lookLeaf(c, 'broad') : LOOK_COURSE && P === MAG ? lookLeaf(c, 'pine') : c; }, TMB = TRI_MERGE && TRI_MERGE.crowns && blobs.length && crowns.length && !(TCAP && TCAP.inkCut) ? new Set(blobs) : null; /* TRI_MERGE: the broadleaf crowns go in with the other crowns below */
  if (!TMB) { yield* IG(blobGeo, tsh(0xffffff, 1), blobs, (o, s) => s.setScalar(o.s), blobCol, null, crownFar);
  yield* IG(blobGeo, inkMat, blobs, (o, s) => s.setScalar(o.s + .3), null, null, crownFar); }
  if (sl) yield; yield* IG(coneGeo, tsh(0xffffff, 1), cones, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), (o, i) => (c => LOOK_COURSE ? lookLeaf(c, 'cone') : c)(o.fir ? (i % 2 ? '#2d6331' : '#25552b') : i % 2 ? '#3d7f3a' : '#346f34')); /* (LOOK_COURSE) */ /* fir: a darker, bluer green */
  yield* IG(coneGeo, inkMat, cones, (o, s) => s.set(o.s[0] + .3, o.s[1] + .45, o.s[2] + .3), null, new THREE.Vector3(0, -.2, 0));
  if (sl) yield; const pineGreens = ['#3e7330', '#467d35', '#356628', '#4f8a3a']; /* the loblollies' crowns: a deeper, bluer green than the broadleaf trees */ if (LAB_PV_TONE && AUGD && AUGD.LAB && AUGD.LAB.treeTone && AUGD.LAB.treeTone.pine) pineGreens.splice(0, pineGreens.length, ...AUGD.LAB.treeTone.pine); /* LAB_PV_TONE */
  if (TMB) { const L = blobs.concat(crowns); yield* IG(blobGeo, tsh(0xffffff, 1), L, (o, s) => TMB.has(o) ? s.setScalar(o.s) : s.set(o.s[0], o.s[1], o.s[2]), o => TMB.has(o) ? blobCol(o) : LOOK_COURSE ? lookLeaf(o.c || pineGreens[Math.floor(o.r * pineGreens.length)], 'pine') : o.c || pineGreens[Math.floor(o.r * pineGreens.length)], null, crownFar); /* TRI_MERGE: one group, the broadleaf crowns first */
  yield* IG(blobGeo, inkMat, L, (o, s) => TMB.has(o) ? s.setScalar(o.s + .3) : s.set(o.s[0] + .28, o.s[1] + .26, o.s[2] + .28), null, null, crownFar); } else {
  yield* IG(blobGeo, tsh(0xffffff, 1), crowns, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), o => LOOK_COURSE ? lookLeaf(o.c || pineGreens[Math.floor(o.r * pineGreens.length)], 'pine') : o.c || pineGreens[Math.floor(o.r * pineGreens.length)], null, crownFar);
  yield* IG(blobGeo, inkMat, crowns, (o, s) => s.set(o.s[0] + .28, o.s[1] + .26, o.s[2] + .28), null, null, crownFar, TCAP && TCAP.inkCut || 0); } if (TCAP && TCAP.flyFar) HS.cull.tcFly = true; /* PV_TRI_CAP: the far crowns' ink cut, and far crowns in the fly-over too */
  if (sl) yield; if (plates && plates.length) { const pG = opinePlateGeo(14, 6), pF = opinePlateGeo(9, 4); pF.userData.crown = true; /* OPINE_PADS: the Ontario pines' needle pads in their own scalloped mesh (near and far; two draws with the ink) */
    yield* IG(pG, tsh(0xffffff, 1), plates, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), o => LOOK_COURSE ? lookLeaf(o.c, 'plate') : o.c, null, pF); yield* IG(pG, inkMat, plates, (o, s) => s.set(o.s[0] + .28, o.s[1] + .22, o.s[2] + .28), null, null, pF); }
  if (sl) yield; const BARK = AUG_BARK && (AUGD && AUGD.course === 'augusta') ? AUG_BARK : 0x8a5a35; /* AUG_BARK */ const TMT = TRI_MERGE && TRI_MERGE.trunks && branches.length && trunks.length ? new Set(branches) : null; /* TRI_MERGE: the branches go in with the trunks below */
  if (!TMT) { yield* IG(trunkGeo, tsh(BARK, 0), branches, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), null, null, trunkFar);
  yield* IG(trunkGeo, inkMat, branches, (o, s) => s.set(o.s[0] * 1.6, o.s[1], o.s[2] * 1.6), null, null, inkNone); }
  if (LAB_PV_LOOK && AUGD && AUGD.LAB && AUGD.LAB.treeTone && AUGD.LAB.treeTone.trunk) { const TC = AUGD.LAB.treeTone.trunk; trunks.forEach((o, i) => { if (!o.c) o.c = TC[i % TC.length]; }); } /* LAB_PV_LOOK: pitch-pine bark */
  if (sl) yield; if (TMT) { const L = branches.concat(trunks), k = o => TMT.has(o) ? 1.6 : 1.45; /* TRI_MERGE: one group, the branches first (bark-coloured trunks: the branches' brown as their instance colour) */
    if (trunks.some(o => o.c)) yield* IG(trunkGeo, tsh(0xffffff, 1), L, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), o => TMT.has(o) ? BARK : o.c || BARK, null, trunkFar); else yield* IG(trunkGeo, tsh(BARK, 0), L, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), null, null, trunkFar);
    yield* IG(trunkGeo, inkMat, L, (o, s) => s.set(o.s[0] * k(o), o.s[1], o.s[2] * k(o)), null, null, inkNone); } else {
  if (trunks.some(o => o.c)) yield* IG(trunkGeo, tsh(0xffffff, 1), trunks, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), o => o.c || BARK, null, trunkFar); /* OPINE: the Ontario pines' dark and orange-red bark (a colour per trunk; the rest the same brown) */
  else yield* IG(trunkGeo, tsh(BARK, 0), trunks, (o, s) => s.set(o.s[0], o.s[1], o.s[2]), null, null, trunkFar);
  yield* IG(trunkGeo, inkMat, trunks, (o, s) => s.set(o.s[0] * 1.45, o.s[1], o.s[2] * 1.45), null, null, inkNone); } };
  return { one, fin }; }
/* ---- flowering bushes (azaleas, any course): a dark green mound under a cap of blossom, tinted per bush. Three instanced draws for all of them ---- */
const AZ_TRIM = { holes: null /* every hole (v2.35: { augusta: [12, 13] }) */, near: 45, mound: 100 }; /* AZ_TRIM (Neil 23 Dec): flowering bushes in the simple dome past near yd (120 elsewhere), their green underlayer not drawn past mound yd. null = as v2.34 */
const BUSH_SLICE = true; /* perf573 (pass 3): the azalea blossom texture (430 trusses of five-petal flowers, ~50,000 canvas calls) is drawn once per session by the first hole with bushes (on a Hunt start that's Augusta 1, built behind the intro / home screen) inside that hole's bush step: one build step of 440-640 ms at 4x CPU (h/buildt2.js). In a prebuilt hole's build it's now drawn in 10 slices just before the bushes (bushTexG: buildBushes' own drawing code, the same random numbers and calls in the same order: the same texture); the page's own first hole is built straight through as before. false = as v574 */
const BUSHTEX = {}; /* the azalea blossom + leaf textures, made by the first hole with bushes */
function bushKept() { /* HOLE_KEEP: the blossom picture as kept, on a canvas like the one it was drawn on */ const px = hkGet('bush', 0, 'px'); if (BUSHTEX.f || !px || px.length !== 524288) return; try { const fc = document.createElement('canvas'); fc.width = 512; fc.height = 256; fc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px), 512, 256), 0, 0); const ft = new THREE.CanvasTexture(fc); ft.anisotropy = 4; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; SHARED.add(ft); BUSHTEX.f = ft; HK.st.used++; } catch (e) {} }
function* bushTexG() { /* BUSH_SLICE: the azalea blossom texture as buildBushes makes it on the first hole with bushes (the same code, the same random numbers and drawing in the same order), with a pause every 43 of its 430 trusses; kept only once it's whole, so buildBushes then finds it made */
  if (BUSHTEX.f) return; const made = yield* (function* () { /* the blossom and leaf canvases come out the same every hole (fixed seeds): drawn once, then kept for every hole (SHARED) */
  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 256; const x = fc.getContext('2d'), Rf = rng(61);
  const flower = (cx, cy, r, a0, tone) => {
    x.fillStyle = 'rgba(29,42,26,.45)'; x.beginPath(); x.arc(cx + 1, cy + 1.6, r * 1.1, 0, 7); x.fill();
    for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566, c = Math.round(255 * tone * (k === 0 ? .97 : 1 - .05 * (k % 2))); x.fillStyle = `rgb(${c},${c},${c})`; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .58, r * .44, a, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(29,42,26,.28)'; x.lineWidth = .8; for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566 + .63; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * .25, cy + Math.sin(a) * r * .25); x.lineTo(cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); x.stroke(); }
    x.fillStyle = 'rgba(110,25,55,.6)'; for (let k = 0; k < 4; k++) { const a = a0 + (Rf() - .5) * .6, d = r * (.3 + Rf() * .35); x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, .7, 0, 7); x.fill(); } /* freckles on the top petal */
    x.fillStyle = 'rgba(120,30,60,.7)'; x.beginPath(); x.arc(cx, cy, r * .18, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,246,190,.95)'; x.lineWidth = .9; for (let k = 0; k < 3; k++) { const a = a0 + Math.PI + (k - 1) * .35; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55); x.stroke(); } }; /* stamens */
  for (let i = 0; i < 430; i++) { const tx = Rf() * 512, ty = Rf() * 256, n = 5 + Math.floor(Rf() * 5), spread = 9 + Rf() * 5, tone = .86 + Rf() * .14; /* one truss: a ball of flowers */
    for (let k = 0; k < n; k++) { const a = Rf() * 6.28, d = Math.sqrt(Rf()) * spread; flower(tx + Math.cos(a) * d, ty + Math.sin(a) * d * .8, 5.6 + Rf() * 2.6, Rf() * 6.28, tone * (.92 + Rf() * .08)); } if (i % 43 === 42) yield; }
  const ft = new THREE.CanvasTexture(fc); ft.anisotropy = 4; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; SHARED.add(ft); return ft; })(); BUSHTEX.f = made; hkPut('bush', 0, 'cv', made.image, true); /* HOLE_KEEP */ }
const BUSH_LOOP = true;
/* bg579: Hunt 9's ravine holds thousands of leafy bushes; their placement (ground heights round every lump, two matrices each) and their instanced meshes were one build step (hunt:9 behind Hunt 8: 115-155 ms at 4x CPU, 283 in a probe; the build's longest step, median of 3, 133 -> 87). In a background build (fresh, S4_BG) the same per-bush code now runs BUSH_LOOP_N bushes a slice, then the flowering mounds' meshes, then the leafy ones', each in a slice of its own: the same random numbers in the same order, the same meshes. false = as v579 */ const BUSH_LOOP_N = 150;
function buildBushes() { const B = bushSetup(); if (!B) return; for (const b of BUSHES) B.one(b); B.done1(); B.done2(); B.done3(); } /* (BUSH_LOOP: the same steps, straight through) */
function* buildBushesG() { const TS = !!(BUILD_TSLICE && S4_BG), B = TS ? yield* bushSetupG() : bushSetup(); if (!B) return; let k = 0; for (const b of BUSHES) { B.one(b); if (++k % BUSH_LOOP_N === 0 || (TS && bsDue())) yield; } yield; if (TS) { yield* B.done1G(); yield; yield* B.done2G(); yield; yield* B.done3G(); return; } B.done1(); yield; B.done2(); yield; B.done3(); } /* BUSH_LOOP */
function bushSetup() { return bsRun(bushSetupG()); } /* (all at once) */
function* bushSetupG() { if (!BUSHES.length) return null; /* (BUILD_TSLICE: with pauses) */
  const mkDome = (DW, DH) => { /* AZALEA_FAR: the dome built at a given facet count (14 x 8 is the bush as always) */
  const dome = new THREE.SphereGeometry(1, DW, DH, 0, Math.PI * 2, 0, Math.PI * .6), pa = dome.attributes.position; /* a lumpy dome, cut low so it sits down into the ground */
  for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), n = 1 + .08 * Math.sin(x * 6.1 + z * 2.3) + .07 * Math.sin(z * 5.3 - x * 3.7) + .05 * Math.sin(y * 9); pa.setXYZ(i, x * n, y * n, z * n); } dome.computeVertexNormals();
  const domeB = dome.toNonIndexed(); { const P = domeB.attributes.position, uv = domeB.attributes.uv; /* box-projected per face (top faces from above, sides from the side): no pinched pole and no smeared flanks. The blossom is random, so the seams don't show */
    for (let i = 0; i < P.count; i += 3) { let nx = 0, ny = 0, nz = 0; { const ax = P.getX(i), ay = P.getY(i), az = P.getZ(i), bx = P.getX(i + 1) - ax, by = P.getY(i + 1) - ay, bz = P.getZ(i + 1) - az, cx = P.getX(i + 2) - ax, cy = P.getY(i + 2) - ay, cz = P.getZ(i + 2) - az; nx = Math.abs(by * cz - bz * cy); ny = Math.abs(bz * cx - bx * cz); nz = Math.abs(bx * cy - by * cx); }
      for (let k = i; k < i + 3; k++) { const X = P.getX(k), Y = P.getY(k), Z = P.getZ(k); if (ny >= nx && ny >= nz) uv.setXY(k, X * .5, Z); else if (nx >= nz) uv.setXY(k, Z * .5 + .37, Y * 1.4 + .21); else uv.setXY(k, X * .5 + .61, Y * 1.4 + .53); /* same pixels per yard both ways (the canvas is 2:1); sides stretched up to undo the squat mound */ } }
    uv.needsUpdate = true; } /* keeps the smooth normals it copied from the dome */
  const domeI = (() => { /* the same triangles, indexed: corners shared by faces with the same uv are drawn once (no visual change, ~1/3 the vertex work) */
    const P = domeB.attributes.position, N = domeB.attributes.normal, U = domeB.attributes.uv, seen = new Map(), idx = [], pos = [], nor = [], uvs = [];
    for (let i = 0; i < P.count; i++) { const k = `${P.getX(i)},${P.getY(i)},${P.getZ(i)},${N.getX(i)},${N.getY(i)},${N.getZ(i)},${U.getX(i)},${U.getY(i)}`; let q = seen.get(k);
      if (q === undefined) { q = pos.length / 3; seen.set(k, q); pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); uvs.push(U.getX(i), U.getY(i)); } idx.push(q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); return g; })();
  return { dome, domeI }; };
  const { dome, domeI } = mkDome(14, 8); if (BUILD_TSLICE && bsDue()) yield; const far = AZALEA_FAR ? mkDome(8, 5) : null; if (BUILD_TSLICE && bsDue()) yield;  /* AZALEA_FAR: azalea mounds beyond the far-trees distance in a 72-tri dome (210 near) */
  /* blossom: trusses of five-petal flowers (white, tinted per bush) with glimpses of leaf between them, thinning toward the bottom of the bush.
     Each flower: shaded petals with a thin crease, a deeper throat and the azalea's freckled top petal */
  const ft = BUSHTEX.f || (BUSHTEX.f = (() => { /* the blossom and leaf canvases come out the same every hole (fixed seeds): drawn once, then kept for every hole (SHARED) */
  const fc = document.createElement('canvas'); fc.width = 512; fc.height = 256; const x = fc.getContext('2d'), Rf = rng(61);
  const flower = (cx, cy, r, a0, tone) => {
    x.fillStyle = 'rgba(29,42,26,.45)'; x.beginPath(); x.arc(cx + 1, cy + 1.6, r * 1.1, 0, 7); x.fill();
    for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566, c = Math.round(255 * tone * (k === 0 ? .97 : 1 - .05 * (k % 2))); x.fillStyle = `rgb(${c},${c},${c})`; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, r * .58, r * .44, a, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(29,42,26,.28)'; x.lineWidth = .8; for (let k = 0; k < 5; k++) { const a = a0 + k * 1.2566 + .63; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * .25, cy + Math.sin(a) * r * .25); x.lineTo(cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95); x.stroke(); }
    x.fillStyle = 'rgba(110,25,55,.6)'; for (let k = 0; k < 4; k++) { const a = a0 + (Rf() - .5) * .6, d = r * (.3 + Rf() * .35); x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, .7, 0, 7); x.fill(); } /* freckles on the top petal */
    x.fillStyle = 'rgba(120,30,60,.7)'; x.beginPath(); x.arc(cx, cy, r * .18, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,246,190,.95)'; x.lineWidth = .9; for (let k = 0; k < 3; k++) { const a = a0 + Math.PI + (k - 1) * .35; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55); x.stroke(); } }; /* stamens */
  for (let i = 0; i < 430; i++) { const tx = Rf() * 512, ty = Rf() * 256, n = 5 + Math.floor(Rf() * 5), spread = 9 + Rf() * 5, tone = .86 + Rf() * .14; /* one truss: a ball of flowers */
    for (let k = 0; k < n; k++) { const a = Rf() * 6.28, d = Math.sqrt(Rf()) * spread; flower(tx + Math.cos(a) * d, ty + Math.sin(a) * d * .8, 5.6 + Rf() * 2.6, Rf() * 6.28, tone * (.92 + Rf() * .08)); } }
  const ft = new THREE.CanvasTexture(fc); ft.anisotropy = 4; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; SHARED.add(ft); return ft; })());
  /* leaves under the flowers: small glossy strokes in greys, tinted green per bush */
  const lt = BUSHTEX.l || (BUSHTEX.l = (() => { const lc = document.createElement('canvas'); lc.width = 256; lc.height = 128; const y = lc.getContext('2d'), Rl = rng(63); y.fillStyle = '#9a9a9a'; y.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 900; i++) { const cx = Rl() * 256, cy = Rl() * 128, a = Rl() * 6.28, l = 5 + Rl() * 5, c = Math.round(110 + Rl() * 120); y.fillStyle = `rgb(${c},${c},${c})`; y.beginPath(); y.ellipse(cx, cy, l, l * .42, a, 0, 7); y.fill(); }
  const lt = new THREE.CanvasTexture(lc); lt.wrapS = lt.wrapT = THREE.RepeatWrapping; SHARED.add(lt); return lt; })());
  const FLOWER = { pink: '#ff6fae', magenta: '#e83a8c', white: '#fff6fa', coral: '#ff7d6e', blush: '#ffb6d2', crimson: '#d3203f', gold: '#f4c531', purple: '#a24fc4', rose: '#f2509a' }, /* (purple, rose: AUG_AZ_PURPLE) */ /* gold: golden bell (forsythia) */ LEAF = ['#3c7030', '#447a34', '#35652b'];
  const Rb = rng(62), e = new THREE.Euler(), q = new THREE.Quaternion(), mound = [], cap = [], ink = [], lMound = [], lInk = [], azM = [], azC = [], azI = [] /* (AUG_AZ_ISLANDS) */, LG = ['#4c8a30', '#55923a', '#5a9a35', '#4a8233', '#6aa83c', '#3f7a2e', '#62a03a']; /* lMound / lInk: leafy bushes (c 'leaf': Hunt 9's ravine), in the trees' mid crown greens with a few deeper ones (the scrub in Neil's photos) */
  const one = b => { const lb = b.c === 'leaf', fl = new THREE.Color(FLOWER[LOOK_COURSE ? lookAz(b) : b.c] || FLOWER.pink), lf = new THREE.Color(LEAF[Math.floor(Rb() * LEAF.length)]), a0 = Rb() * 6.28;
    if (lb) { const nl = b.r > 1.22 ? 3 : b.r > 1.05 ? 2 : 1; [[0, 0, 1, .86], [.66, a0, .66 + Rb() * .14, .8], [.6, a0 + 2.3 + Rb(), .58 + Rb() * .14, .76]].slice(0, nl).forEach(([d, a, k, vs]) => { /* a leafy bush: one to three lumps of a crown-like mesh, flat-shaded and inked like a crown */
        const u = b.u + Math.cos(a) * d * b.r, v = b.v + Math.sin(a) * d * b.r, r = b.r * k * (nl === 1 ? 1.12 : 1), g0 = groundHeight(u, v); let gm = g0; for (let j = 0; j < 4; j++) gm = Math.min(gm, groundHeight(u + Math.cos(j * 1.571) * r * .8, v + Math.sin(j * 1.571) * r * .8)); /* on a slope: let down toward its downhill edge, so it sits in the slope, not perched on it */
        const p = W(u, v, (g0 + gm) / 2 + r * vs * .42), rr = r * 1.2 + .4; e.set((Rb() - .5) * .2, Rb() * 6.28, (Rb() - .5) * .2); q.setFromEuler(e);
        lMound.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r, r * vs, r)), c: new THREE.Color(LG[Math.floor(Rb() * LG.length)]), r: rr }); lInk.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r + .17, r * vs + .16, r + .17)), r: rr }); });
      return; }
    if (b.az) { const r = b.r, h = .46 + Rb() * .1, p = W(b.u, b.v, groundHeight(b.u, b.v) - r * .1), rr = r * 1.3 + .4; e.set(0, Rb() * 6.28, 0); q.setFromEuler(e); /* AUG_AZ_ISLANDS: one low, wide mound */
      azM.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r, r * h, r)), c: lf, r: rr }); azC.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r * 1.035, r * h * 1.04, r * 1.035)), c: fl, r: rr }); azI.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r + .14, r * h + .12, r + .14)), r: rr }); return; }
    /* each bush is a cluster of mounds: a main one and two smaller lobes, so the outline is lumpy and natural */
    [[0, 0, 1, .47 + Rb() * .1], [.55, a0, .62 + Rb() * .14, .42], [.5, a0 + 2.2 + Rb(), .55 + Rb() * .14, .38]] /* low and spreading: about 2½–3 ft tall */.forEach(([d, a, k, h]) => {
      const u = b.u + Math.cos(a) * d * b.r, v = b.v + Math.sin(a) * d * b.r, r = b.r * k, gy = groundHeight(u, v), p = W(u, v, gy - r * .12); e.set(0, Rb() * 6.28, 0); q.setFromEuler(e); const rr = r * 1.3 + .4;
      mound.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r, r * h, r)), c: lf, r: rr });
      cap.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r * 1.035, r * h * 1.04, r * 1.035)), c: fl, r: rr });
      ink.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r + .14, r * h + .12, r + .14)), r: rr }); }); };
  const azT = AZ_TRIM && (!AZ_TRIM.holes || (AZ_TRIM.holes[CID] || []).includes(HOLE.n)) ? AZ_TRIM : null, lodD = azT ? azT.near : 0; /* AZ_TRIM */
  const done1G = function* () { if (mound.length) { yield* cullInstG(domeI, toon(0xffffff, { map: lt }), mound, { lod: far && far.domeI, lodD, farCut: azT ? azT.mound : 0 }); yield* cullInstG(domeI, toon(0xffffff, { map: ft, alphaTest: .5 }), cap, { lod: far && far.domeI, lodD }); yield* cullInstG(dome, inkMat, ink, { lod: far && far.dome, lodD, farCut: AZ_INK_CUT }); }
    if (azM.length) { const G = far ? far.domeI : domeI, GD = far ? far.dome : dome; yield* cullInstG(G, toon(0xffffff, { map: lt }), azM); yield* cullInstG(G, toon(0xffffff, { map: ft, alphaTest: .5 }), azC); yield* cullInstG(GD, inkMat, azI, { farCut: AZ_INK_CUT }); } }; /* AUG_AZ_ISLANDS: the fill's mounds, caps and ink (the far dome at every distance) */
  const done2G = function* () {
  if (lMound.length) { const lump = (w, h) => { const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position; /* a leafy bush's lump: the crowns' lumpy ball in fewer facets (there are thousands of them), kept for every hole */
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .1 * Math.sin(x * 5.1 + y * 3.3) + .08 * Math.sin(z * 6.7 - y * 4.1); p.setXYZ(i, x * n, y * n * .92, z * n); } g.computeVertexNormals(); SHARED.add(g); return g; };
    const g = BUSHTEX.leaf || (BUSHTEX.leaf = lump(7, 5)) /* 56 tris */, gf = BUSH_FAR ? BUSHTEX.leafFar || (BUSHTEX.leafFar = lump(5, 4)) /* 30 tris */ : null;
    yield* cullInstG(g, toon(0xffffff), lMound, { lod: gf }); LG2 = [g, gf]; } };
  const done3G = function* () { if (LG2) yield* cullInstG(LG2[0], inkMat, lInk, { lod: LG2[1] }); }; let LG2 = null;
  const done1 = () => bsRun(done1G()), done2 = () => bsRun(done2G()), done3 = () => bsRun(done3G()); /* (all at once) BUILD_TSLICE: done1G..3G with pauses */
  return { one, done1, done2, done3, done1G, done2G, done3G }; }
/* ---- Augusta's stone footbridges over Rae's Creek (Hogan Bridge on 12): scenery only, the creek under it plays as before.
   One lofted mesh: outer walls with dark round arches, low parapets, a turf deck that ramps down to the grass at both ends; one inverted hull for the ink ---- */
const LAB_PV_TONE = true; /* Pine Valley 7 (lab): the hole's crown colours from d.LAB.treeTone { broad: [...], pine: [...] } (the deep blue-green pitch-pine woods of Neil's photos). false = the game's greens */
const PV_MOP1 = true; /* perf-coniferous: Coniferous's lip mops (PV_LIPS) in one instanced draw, not two: the same mops at the same draw limits (each its own: tuftFar / tuftNear), one draw where both halves are in view. false = as v868 */
const CF_MOP_COL = ['#b8a46c', '#c6b07a', '#a8925e', '#d4c08c', '#9c8a58', '#bfa874', '#7f7d48', '#727244', '#a5784a']; /* CF_STRAW (v1.63): straw, tan and wheat lip mops, a little olive and rust */
const CF_MARRAM_K = { cl: 70, single: 160, near: 100, max: 1600, w: 1.15, h: 1.55 }; /* CF_MARRAM (v1.63): sq yd of waste bed per cluster / per single, how far from the hole's line, the most per hole, the size (Course 6's CD_FESC is 1.3 x 1.95) */
const LAB_PV_ISLANDS = true; /* Pine Valley 7 (lab): Hell's Half Acre's scrub islands, stones and turf-lip grass, and the waste's sand lie, only where the hole has d.LAB.islands. false = none */
const LABPV = { geo: null }; /* LAB_PV_ISLANDS: its shared geometries (made once, kept like the bushes') */
function labPVPaint(cv) { /* LAB_PV_LOOK (Pine Valley 7): d.LAB.woodsFloor - the woods' floor in the hole's map darkened; d.LAB.turfMul - its green pixels deepened (Pine Valley's richer turf) under every crown (the drone photo: an unbroken dark canopy; the rough between the lidar crowns read bright green from above), never on the fairways or the waste */
  const L = AUGD && AUGD.LAB; if (!LAB_PV_LOOK || !L || !(L.woodsFloor || L.turfMul) || !cv || !cv.getContext) return cv; try {
    const F = L.woodsFloor || { col: 'rgba(0,0,0,0)', k: 0 }, W = cv.width, H = cv.height, ppy = W / (MAP.U1 - MAP.U0), X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = F.col; x.beginPath(); for (const t of AUGD.TREE || []) { if (t[7] === 'bk') continue; const r = t[2] * (F.k || 1) * ppy, px = X(t[0]), py = Y(t[1]); x.moveTo(px + r, py); x.arc(px, py, r, 0, 7); } x.fill();
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (const { P } of [...(AUGD.fwy || []), ...(AUGD.pine || [])]) { x.beginPath(); P.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); x.closePath(); x.fill(); }
    if (L.woodsFloor) cv.getContext('2d').drawImage(c, 0, 0); c.width = c.height = 1;
    if (L.turfMul) { const g = cv.getContext('2d'), id = g.getImageData(0, 0, W, H), a = id.data, [mr, mg, mb] = L.turfMul; for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2], w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)); if (w <= 0) continue; a[i] = r * (1 + (mr - 1) * w); a[i + 1] = gg * (1 + (mg - 1) * w); a[i + 2] = b * (1 + (mb - 1) * w); } g.putImageData(id, 0, 0); } /* d.LAB.turfMul: the map's green pixels (fairway, rough, green) deepened; sand, paths and water untouched */
  } catch (e) { console.error('labPVPaint', e); } return cv; }
const PV_TRI_CAP = true; /* Neil 4 Dec (via main): 'reduce triangles in Pine Valley to within our normal threshold' (Peach National's tee 265k, fly-over 259k mean / 338k peak). Only a hole whose LAB data has triCap (Pine Valley 7): a cheaper far crown mesh, no ink hull on the farthest crowns, far crowns in its fly-over too, far meshes for Hell's Half Acre's shrub lumps and the woods' understory. Near trees, the corridor and the waste's pitch pines as before. false = as v810 */
const LAB_POST_SLICE = true; /* perf810: Pine Valley 7's map post pass (labPVPaint) ran in one build slice: 160-230 ms in one frame at 1x CPU while the hole is prebuilt behind Stratford 6. The same steps, in the same order, on the same pixels, with a pause between the heavy ones and every 48 rows of the pixel loop; in MAP_DIRECT mode the result goes straight back into the map buffer when every pixel is opaque (skipping a put + get of the whole map that returns opaque pixels unchanged). Other holes: no pass, nothing changes. false = as v810 */
function* labPVPaintG(cv, out) { /* LAB_POST_SLICE: labPVPaint, sliced (out.id: the processed pixels, when they are all opaque and the canvas write was left to the caller) */
  const L = AUGD && AUGD.LAB; if (!LAB_PV_LOOK || !L || !(L.woodsFloor || L.turfMul) || !cv || !cv.getContext) return cv; try {
    const F = L.woodsFloor || { col: 'rgba(0,0,0,0)', k: 0 }, W = cv.width, H = cv.height, ppy = W / (MAP.U1 - MAP.U0), X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = F.col; x.beginPath(); for (const t of AUGD.TREE || []) { if (t[7] === 'bk') continue; const r = t[2] * (F.k || 1) * ppy, px = X(t[0]), py = Y(t[1]); x.moveTo(px + r, py); x.arc(px, py, r, 0, 7); } x.fill();
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (const { P } of [...(AUGD.fwy || []), ...(AUGD.pine || [])]) { if (BUILD_TSLICE && bsDue()) yield; x.beginPath(); P.forEach(([u, v], i) => i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v))); x.closePath(); x.fill(); }
    const TM = L.turfMul; yield;
    if (L.woodsFloor) { if (BUILD_TSLICE && S4_BG) { const dg = cv.getContext('2d'), B = Math.max(16, Math.floor(131072 / W)); for (let y = 0; y < H; y += B) { const h = Math.min(B, H - y); dg.drawImage(c, 0, y, W, h, 0, y, W, h); if (y + B < H) yield; } } /* BUILD_TSLICE: the same copy, a band of rows a slice */ else cv.getContext('2d').drawImage(c, 0, 0); } c.width = c.height = 1;
    if (TM && BUILD_TSLICE && S4_BG) { yield; const g = cv.getContext('2d'), [mr, mg, mb] = TM, B = Math.max(8, Math.floor(65536 / W)), full = out ? new Uint8ClampedArray(W * H * 4) : null; let op = true; /* BUILD_TSLICE: the loop below, read and written back a band of rows a slice (each pixel on its own: the same pixels) */
      for (let y0 = 0; y0 < H; y0 += B) { const h = Math.min(B, H - y0), id = g.getImageData(0, y0, W, h), a = id.data; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] !== 255) op = false; const r = a[i], gg = a[i + 1], b = a[i + 2], w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)); if (w <= 0) continue; a[i] = r * (1 + (mr - 1) * w); a[i + 1] = gg * (1 + (mg - 1) * w); a[i + 2] = b * (1 + (mb - 1) * w); } if (full) full.set(a, y0 * W * 4); else g.putImageData(id, 0, y0); yield; }
      if (out && op) out.id = { data: full }; else if (full) for (let y0 = 0; y0 < H; y0 += B) { const h = Math.min(B, H - y0); g.putImageData(new ImageData(full.slice(y0 * W * 4, (y0 + h) * W * 4), W, h), 0, y0); yield; } }
    else if (TM) { yield; const g = cv.getContext('2d'), id = g.getImageData(0, 0, W, H), a = id.data, [mr, mg, mb] = TM; let op = true; yield;
      for (let r0 = 0; r0 < H; r0 += 48) { const e = Math.min(H, r0 + 48) * W * 4; for (let i = r0 * W * 4; i < e; i += 4) { if (a[i + 3] !== 255) op = false; const r = a[i], gg = a[i + 1], b = a[i + 2], w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)); if (w <= 0) continue; a[i] = r * (1 + (mr - 1) * w); a[i + 1] = gg * (1 + (mg - 1) * w); a[i + 2] = b * (1 + (mb - 1) * w); } yield; } /* (labPVPaint's own loop, 48 rows a slice) */
      if (out && op) out.id = id; else g.putImageData(id, 0, 0); }
  } catch (e) { console.error('labPVPaint', e); } return cv; }
const PV_FLOOR_WORKER = true; /* v1.56 (Neil 20 Dec, approved): Coniferous's woods-floor / turf pass on the map (labPVPaintG) done by the map worker on the map's own pixels (handed over and back), the same canvas calls in the same order; v1.55 left three single page-canvas calls of 40-75 ms at 4x CPU in it (the first band's put, the tree fill, the first band's read). Only with MAP_DIRECT's pixels in a sliced build, no St Andrews pass; lost on the way: painted again and done here. Map texture readback identical on all 18 holes. false = as v1.55 */
const pvwOK = (cv, L) => !!(PV_FLOOR_WORKER && LAB_PV_LOOK && LAB_SA_DIRECT && BUILD_TSLICE && S4_BG && !BUILD_SYNC && (L.woodsFloor || L.turfMul) && !(L.shade || L.gold || L.burnRim) && cv.__direct && cv.__direct.buf && cv.__direct.buf.byteOffset === 0 && cv.__direct.buf.buffer.byteLength === cv.width * cv.height * 4 && MAPW.ok());
function* pvFloorW(cv, L) { /* PV_FLOOR_WORKER: cv when done, false if not sent (done here instead), null if the pixels were lost (paint again) */
  const W = cv.width, H = cv.height, F = L.woodsFloor || { col: 'rgba(0,0,0,0)', k: 0 }, ppy = W / (MAP.U1 - MAP.U0), X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy; let tr = null, pp = null, pn = null;
  if (L.woodsFloor) { const TR = AUGD.TREE || [], P = [...(AUGD.fwy || []), ...(AUGD.pine || [])]; let n = 0, m = 0; tr = new Float64Array(TR.length * 3);
    for (let i = 0; i < TR.length; i++) { const t = TR[i]; if ((i & 511) === 511 && bsDue()) yield; if (t[7] === 'bk') continue; const r = t[2] * (F.k || 1) * ppy, px = X(t[0]), py = Y(t[1]); tr[n++] = px; tr[n++] = py; tr[n++] = r; } tr = tr.slice(0, n); /* (labPVPaintG's numbers: moveTo(px + r, py), arc(px, py, r, 0, 7)) */
    for (const { P: Q } of P) m += Q.length; pp = new Float64Array(m * 2); pn = new Int32Array(P.length); m = 0;
    for (let q = 0; q < P.length; q++) { const Q = P[q].P; pn[q] = Q.length; for (let i = 0; i < Q.length; i++) { const [u, v] = Q[i]; pp[m++] = X(u); pp[m++] = Y(v); } if (bsDue()) yield; } }
  yield; const D = cv.__direct; if (!D || !D.buf || !D.buf.byteLength) return false; const buf = D.buf;
  const nb = yield* (BOOT_WIDE ? mapwLane() : MAPW).pv({ w: W, h: H, wf: !!L.woodsFloor, col: F.col, tr, pp, pn, tm: L.turfMul ? L.turfMul.slice(0, 3) : null }, buf);
  if (nb && nb.byteLength === W * H * 4) { D.buf = new Uint8ClampedArray(nb); return cv; }
  if (buf.byteLength) return false; console.warn('PV_FLOOR_WORKER: the map is painted again'); D.buf = null; return null; }
function* mapPostG(chunk) { const r = yield* labPostPaintG(yield* paintCourseSteps(chunk)); if (r !== null) return r; return yield* labPostPaintG(yield* paintCourseSteps(chunk), true); } /* PV_FLOOR_WORKER: the painted map and its lab passes (null: its pixels were lost in the worker: once more, the pass here) */
function* labPostPaintG(cv, noW) { /* LAB_POST_SLICE: labPostPaint with Pine Valley's pass sliced (labSAPaint, St Andrews 18's, runs whole as before) */
  const L = AUGD && AUGD.LAB; if (!L || !cv || (cv.__direct && cv.__direct.astc)) return cv; /* (ASTC_KEEP: a finished copy) */
  if (cv.getContext) { cv = labSAPaint(cv); return yield* labPVPaintG(cv, null); }
  if (!noW && pvwOK(cv, L)) { const r = yield* pvFloorW(cv, L); if (r !== false) return r; } /* PV_FLOOR_WORKER (noW: the second try, done here) */
  if (LAB_SA_DIRECT && cv.__direct && cv.__direct.buf && (L.shade || L.gold || L.burnRim || L.woodsFloor || L.turfMul)) try { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); if (BUILD_TSLICE && S4_BG) { const im = new ImageData(cv.__direct.buf, cv.width, cv.height), B = Math.max(16, Math.floor(131072 / cv.width)); for (let y = 0; y < cv.height; y += B) { g.putImageData(im, 0, 0, 0, y, cv.width, Math.min(B, cv.height - y)); if (y + B < cv.height) yield; } } /* BUILD_TSLICE: the worker's pixels put in a band of rows a slice */ else g.putImageData(new ImageData(cv.__direct.buf, cv.width, cv.height), 0, 0); const buf = cv.__direct.buf, out = {}; yield;
    labSAPaint(c); yield* labPVPaintG(c, out); yield; buf.set(out.id ? out.id.data : g.getImageData(0, 0, c.width, c.height).data); c.width = c.height = 1; } catch (e) { console.error('labPostPaint', e); } return cv; }
function labIsleAt(A, u, v) { /* LAB_PV_ISLANDS: inside a scrub island's ellipse (pads, shrubs, pits) - an 8-yd grid built once per hole */
  const I = A.LAB.islands; let G = A._pvGrid; if (!G) { G = A._pvGrid = new Map(); for (const it of I.isl) { const [x, y, a] = it; for (let i = Math.floor((x - a) / 8); i <= Math.floor((x + a) / 8); i++) for (let j = Math.floor((y - a) / 8); j <= Math.floor((y + a) / 8); j++) { const k = i * 4096 + j; (G.get(k) || G.set(k, []).get(k)).push(it); } } }
  const L = G.get(Math.floor(u / 8) * 4096 + Math.floor(v / 8)); if (!L) return false;
  for (const [x, y, a, b, r] of L) { const du = u - x, dv = v - y, c = Math.cos(r), s = Math.sin(r), p = (du * c + dv * s) / a, q = (-du * s + dv * c) / b; if (p * p + q * q < 1) return true; } return false; }
function buildLabIslands(I) { const it = buildLabIslandsG(I); while (!it.next().done); } /* (all at once) */
function* buildLabIslandsG(I) { /* (BUILD_TSLICE: with pauses) LAB_PV_ISLANDS: I = d.LAB.islands { isl: [[u, v, a, b, rot, kind 0 pad / 1 shrub / 2 pit / 3 big clump / 4 fescue pad / 5 scrub pine, h]], stones: [[u, v, r, yaw]], lip: [[u, v, ang, rust]], under: [[u, v, r, h]] } (yards, hole frame) */
  if (!LABPV.geo) { const lumpy = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + k * Math.sin(x * 5.3 + z * 2.1) + k * .8 * Math.sin(z * 6.1 - x * 3.7); p.setXYZ(i, x * n, Math.max(0, y) * n, z * n); } g.computeVertexNormals(); SHARED.add(g); return g; };
    const blade = (() => { const P = [], R = rng(711); for (let b = 0; b < 7; b++) { const a = b / 7 * 6.283 + R() * .5, l = .55 + R() * .45, w = .05 + R() * .03, lx = Math.cos(a) * (.25 + R() * .3), lz = Math.sin(a) * (.25 + R() * .3), px = -Math.sin(a) * w, pz = Math.cos(a) * w; P.push(px, 0, pz, -px, 0, -pz, lx, l, lz); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); SHARED.add(g); return g; })();
    LABPV.geo = { mound: lumpy(new THREE.SphereGeometry(1, 12, 5, 0, 6.283, 0, 1.571), .07), lump: lumpy(new THREE.SphereGeometry(1, 9, 6), .09), ulump: lumpy(new THREE.SphereGeometry(1, 7, 5), .12), lumpF: {}, /* PV_TRI_CAP: far lumps by segments, made when a hole asks */ stone: lumpy(new THREE.IcosahedronGeometry(1, 1), .12),
      stump: (() => { const g = new THREE.CylinderGeometry(.16, .24, 1, 6); g.translate(0, .5, 0); SHARED.add(g); return g; })(), cone: lumpy(new THREE.ConeGeometry(1, 1, 7, 2).translate(0, .5, 0), .08), blade }; }
  const Gm = LABPV.geo, R = rng(7707), e = new THREE.Euler(), q = new THREE.Quaternion(), S = new THREE.Vector3(), C = c => new THREE.Color(c);
  const PAD = ['#5f8d37', '#557f33', '#68963d', '#6f9a42', '#7aa848', '#4f7a2f', '#66874a'], SKIRT = ['#b39b7f', '#ab9378', '#b8a186'], BASE = ['#8b8559', '#7e7a50', '#958c5e'], SHR = ['#3c4c26', '#46562c', '#34431f', '#4f5d33', '#575a31', '#40502a', '#55692f', '#4a5f2c'], PIT = '#2e2c24', LIPC = ['#7b8b45', '#8d9550', '#6b7c3c', '#a19858', '#76843f']; const PL = LAB_PV_LOOK && I.pal; if (PL) { for (const [A, k] of [[PAD, 'pad'], [SHR, 'shrub'], [SKIRT, 'skirt']]) if (PL[k]) A.splice(0, A.length, ...PL[k]); } /* LAB_PV_LOOK */ const BROOM = (PL && PL.broom) || ['#e4c62e', '#d8b622', '#ecd145', '#7f8c3a', '#c9ab26', '#6f7d34']; /* PV_BROOM: broom yellow, with its green */
  const unders = [], uinks = [], mounds = [], minks = [], caps = [], lumps = [], links = [], stumps = [], stones = [], sinks = [], tufts = [];
  const lowAt = (u, v, r) => { let g = groundHeight(u, v); for (let j = 0; j < 4; j++) g = Math.min(g, groundHeight(u + Math.cos(j * 1.571) * r, v + Math.sin(j * 1.571) * r)); return g; }; /* (on a slope: sat into it, not perched) */
  const SPC = ['#24402a', '#2c4a2e', '#203a25', '#335233'], FESC = ['#a8743e', '#b7854c', '#9a6a3c', '#8f7442', '#b0803f'], pines = [], pinks = []; if (PL && PL.fescue) FESC.splice(0, FESC.length, ...PL.fescue); /* LAB_PV_LOOK */
  for (const [u, v, a, b, rot, k, h] of I.isl) if (k === 5) { if (BUILD_TSLICE && bsDue()) yield; const g0 = groundHeight(u, v) - .05, nt = 2 + (h > 2 ? 1 : 0); /* a scrub pitch pine in the sand (the style photo): dark tiers on a short trunk */
    stumps.push({ p: W(u, v, g0), m: new THREE.Matrix4().compose(W(u, v, g0), new THREE.Quaternion(), new THREE.Vector3(.8, h * .35, .8)), r: h });
    for (let t = 0; t < nt; t++) { const y0 = g0 + h * (.18 + t * .26), rr2 = a * (1.15 - t * .3) * (.9 + R() * .2), hh2 = h * (.5 - t * .06), cp = W(u + (R() - .5) * .15, v + (R() - .5) * .15, y0); e.set((R() - .5) * .12, R() * 6.28, (R() - .5) * .12); q.setFromEuler(e);
      const m = new THREE.Matrix4().compose(cp, q.clone(), new THREE.Vector3(rr2, hh2, rr2 * (.85 + R() * .15))); pines.push({ p: cp, m, c: C(SPC[Math.floor(R() * SPC.length)]), r: h }); pinks.push({ p: cp, m: m.clone().multiply(new THREE.Matrix4().makeScale(1.08, 1.05, 1.08)), r: h }); } }
  let hedN = 0; /* CD_HEDGE_CLEAR */ for (const [u, v, a, b, rot, k0, h] of I.isl) { const hid = k0 === 8 ? 1e5 + hedN++ : undefined; if (BUILD_TSLICE && bsDue()) yield; if (k0 === 5) continue; if (k0 === 7 || k0 === 8) { if (!CD_GORSE) continue; const GO = k0 === 8 ? ['#2f4a22', '#365428', '#2a431f', '#3d5d2c', '#324f25', '#446630'] /* CD_HEDGE */ : ['#2e3d1c', '#34441f', '#29371a', '#3a4a22', '#30411f', '#3f4d25'], n = 3; for (let i = 0; i < n; i++) { const f = i ? .55 + R() * .25 : 1, t = R() * 6.283, dd = i ? .35 + R() * .35 : 0, cu = u + Math.cos(t) * dd * a, cv = v + Math.sin(t) * dd * b, ra = a * f * (.62 + R() * .12), rb = b * f * (.62 + R() * .12), hh = h * (i ? .62 + R() * .2 : 1), yy = lowAt(cu, cv, Math.min(ra, 2) * .5) - .1, lp = W(cu, cv, yy + hh * .42); e.set((R() - .5) * .12, rot + R() * .8, (R() - .5) * .12); const lq = new THREE.Quaternion().setFromEuler(e), sc = new THREE.Vector3(ra, hh * .62, rb), rr = Math.max(ra, rb, hh) + .3; lumps.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc), c: C(GO[Math.floor(R() * GO.length)]), r: rr, tid: hid }); links.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc.clone().addScalar(.14)), r: rr, tid: hid }); }
      if (k0 === 7 && R() < .6) { const nb = 2 + Math.floor(R() * 2), y0 = lowAt(u, v, 1) - .1; for (let i = 0; i < nb; i++) { const t = R() * 6.283, f = Math.sqrt(R()) * .7, cu = u + Math.cos(t) * f * a * .62, cv = v + Math.sin(t) * f * b * .62, r = .32 + R() * .28, lp = W(cu, cv, y0 + h * .42 + h * .62 * .82 * Math.sqrt(Math.max(0, 1 - f * f))); lumps.push({ p: lp, m: new THREE.Matrix4().compose(lp, new THREE.Quaternion(), new THREE.Vector3(r * 1.3, r * .7, r * 1.3)), c: C(BROOM[Math.floor(R() * 3)]), r: r + .3 }); } }
      continue; } /* CD_GORSE: a gorse mass: a big rounded lump and two or three more round it, dark olive, inked; often a few yellow bloom flecks on top (the shrub clumps' own instanced lumps) */ const k = k0 === 4 ? 0 : PV_BROOM && k0 === 6 ? 1 : k0, fes = k0 === 4, brm = PV_BROOM && k0 === 6; /* (PV_BROOM) */
    const y = lowAt(u, v, Math.min(a, 2) * .7) - .04, p = W(u, v, y); e.set(0, rot, 0); q.setFromEuler(e); const rr = Math.max(a, b) + .5;
    const mh = k === 0 ? h : k === 2 ? .1 : .2 + R() * .12; /* the mound: a grass pad, an olive shrub base, or a near-black pit */
    mounds.push({ p, m: new THREE.Matrix4().compose(p, q, S.set(a, mh, b).clone()), c: C(k === 0 || k === 3 ? SKIRT[Math.floor(R() * SKIRT.length)] : k === 2 ? PIT : BASE[Math.floor(R() * BASE.length)]), r: rr }); /* a pad (0) or a big clump (3): a raised sand mound ... */
    if (k === 0) { const cp = W(u, v, y + mh * .22), ck = .9 + R() * .06; caps.push({ p: cp, m: new THREE.Matrix4().compose(cp, q, S.set(a * ck, mh * .9, b * ck).clone()), c: C(fes ? FESC[Math.floor(R() * FESC.length)] : PAD[Math.floor(R() * PAD.length)]), r: rr }); } /* ... with its turf on top (nearly to its edge: no ring); a fescue island (4): rusty-orange grass */
    minks.push({ p, m: new THREE.Matrix4().compose(p, q, S.set(a + .1, mh + .07, b + .1).clone()), r: rr });
    if (k === 2) { if (R() < .45) { const sp = W(u, v, y + .02); e.set((R() - .5) * .3, R() * 6.28, (R() - .5) * .3); q.setFromEuler(e); stumps.push({ p: sp, m: new THREE.Matrix4().compose(sp, q.clone(), S.set(1.1, .25 + R() * .3, 1.1).clone()), r: .6 }); } continue; }
    const n = k === 1 ? Math.max(2, Math.min(9, Math.round(a * b / .8))) : k === 3 ? Math.max(6, Math.min(18, Math.round(a * b / .35))) : (R() < .45 ? 1 + Math.floor(R() * 2) : 0); /* 3: a big low rounded clump on its sand pad (the Golf Digest photo) */ /* shrubs: a clump of dark round bushes; a pad: now and then a bush or two on it */
    for (let i = 0; i < n; i++) { const t = R() * 6.283, d = Math.sqrt(R()) * .65, lu = Math.cos(t) * d * a, lv = Math.sin(t) * d * b, cu = u + lu * Math.cos(rot) - lv * Math.sin(rot), cv = v + lu * Math.sin(rot) + lv * Math.cos(rot);
      const r = (k === 1 ? .45 + R() * .5 : k === 3 ? .38 + R() * .32 : .35 + R() * .3) * Math.min(1.25, .6 + .25 * Math.min(a, b)), hh = k === 1 ? Math.min(h, .55 + r * 1.4) : k === 3 ? .45 + r * 1.1 : r * 1.1, yy = lowAt(cu, cv, r * .6) + (k === 0 || k === 3 ? mh * .7 : mh * .5), lp = W(cu, cv, yy + hh * .38);
      e.set((R() - .5) * .2, R() * 6.28, (R() - .5) * .2); const lq = new THREE.Quaternion().setFromEuler(e), sc = new THREE.Vector3(r, hh * .8, r);
      lumps.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc), c: C(brm ? BROOM[Math.floor(R() * BROOM.length)] : SHR[Math.floor(R() * SHR.length)]), r: r * 1.3 + .3 }); links.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc.clone().addScalar(.13)), r: r * 1.3 + .3 }); } }
  const UC = ['#3f6230', '#456b33', '#3a5a2b', '#4c7236', '#35542a']; if (PL && PL.under) UC.splice(0, UC.length, ...PL.under); /* LAB_PV_LOOK */
  for (const [u, v, r, h] of I.under || []) { if (BUILD_TSLICE && bsDue()) yield; const p = W(u, v, lowAt(u, v, r * .6) + h * .42); e.set((R() - .5) * .15, R() * 6.28, (R() - .5) * .15); q.setFromEuler(e); const sc = new THREE.Vector3(r, h * .62, r * (.8 + R() * .2)); /* the understory: dark masses along the woods' edge */
    unders.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), sc), c: C(UC[Math.floor(R() * UC.length)]), r: r + .6 }); uinks.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), sc.clone().addScalar(.16)), r: r + .6 }); }
  for (const [u, v, r, yaw] of I.stones || []) { if (BUILD_TSLICE && bsDue()) yield; const p = W(u, v, groundHeight(u, v) + r * .12); e.set((R() - .5) * .5, yaw, (R() - .5) * .5); q.setFromEuler(e); const sc = new THREE.Vector3(r, r * .55, r * .8);
    stones.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), sc), c: C(['#4f4b42', '#5a554b', '#45413a'][Math.floor(R() * 3)]), r: r + .3 }); sinks.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), sc.clone().addScalar(.08)), r: r + .3 }); }
  const RUST = ['#a8703a', '#b9824a', '#94603a', '#c08e52', '#86583a', '#9b7a44']; if (PV_LIPS && PL && PL.lip) LIPC.splice(0, LIPC.length, ...PL.lip); if (PV_LIPS && PL && PL.rust) RUST.splice(0, RUST.length, ...PL.rust); const LQ = new THREE.Quaternion(), LA = new THREE.Vector3(), LEAN = PV_LIPS && PV_LIP_VARS[PV_LIP_VAR] && PV_LIP_VARS[PV_LIP_VAR].gen ? PV_LIP_VARS[PV_LIP_VAR].gen.lean : (PL && PL.lean) || .42, mops = []; /* (PV_LIPS) */ const LV = PV_LIP_VARS[PV_LIP_VAR] || PV_LIP_VARS.r4; /* (PV_LIP_VAR) */ if (PV_LIPS && !Gm.mop) Gm.mop = (() => { const P = [], K = [], Rm = rng(733); for (let b = 0; b < LV.nf + LV.nb; b++) { const back = b >= LV.nf, a = back ? Math.PI + (b - LV.nf - (LV.nb - 1) / 2) * LV.sb + (Rm() - .5) * .3 : (b / (LV.nf - .5) - .5) * LV.sp + (Rm() - .5) * .25, l = back ? LV.b0 + Rm() * LV.br : LV.l0 + Rm() * LV.lr, w = .035 + Rm() * .03, c = Math.cos(a), sn = Math.sin(a), px = -sn * w, pz = c * w, by = back ? .03 : .09, tx = c * (back ? l * .6 : l), tz = sn * (back ? l * .6 : l), ty = back ? l * .8 : -LV.d0 - Rm() * LV.dr, tip = b % 3 === 1 ? [1, .96, .78] : [.9, .95, .82]; P.push(px, by, pz, -px, by, -pz, tx, ty, tz); K.push(.68, .74, .62, .68, .74, .62, ...tip); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); SHARED.add(g); return g; })(); /* PV_LIPS: a fringe of long thin blades (12 triangles): nine fanned out along +x and hanging down over it (the sand side, once the mop is turned to face the sand), three short ones standing up behind on the turf; darker at the base, every third with a pale wheat tip (vertex colours) */ for (const [u, v, ang, f, sk] of I.lip || []) { const lk = PV_LIPS && sk ? sk : 0, p = W(u, v, groundHeight(u, v) - .03), s = (f ? .55 + R() * .5 : .45 + R() * .4) * (lk || 1); e.set((R() - .5) * .25, R() * 6.28, (R() - .5) * .25); q.setFromEuler(e); if (lk) { e.y = Math.PI + ang + (e.y - 3.14) * .15; q.setFromEuler(e); q.premultiply(LQ.setFromAxisAngle(LA.set(Math.sin(ang), 0, Math.cos(ang)), LEAN)); } /* PV_LIPS: leaning out over the sand (ang: the edge's normal toward the grass) */ (lk ? mops : tufts).push({ p, m: new THREE.Matrix4().compose(p, q.clone(), lk ? new THREE.Vector3(s, s, s) : new THREE.Vector3(s * 1.1, s, s * 1.1)), c: C(f ? RUST[Math.floor(R() * RUST.length)] : LIPC[Math.floor(R() * LIPC.length)]), r: s + .3 }); } /* (f: the style photo's rusty fescue lips) */
  const mat = toon(0xffffff), grass = toon(0xffffff, { side: THREE.DoubleSide });
  const TCI = PV_TRI_CAP && AUGD && AUGD.LAB && AUGD.LAB.triCap, farL = (s, k, hemi) => { if (!s) return null; const key = s.join('x') + '/' + k + (hemi ? 'h' : ''); return Gm.lumpF[key] || (Gm.lumpF[key] = (() => { const g = hemi ? new THREE.SphereGeometry(1, s[0], s[1], 0, 6.283, 0, 1.571) : new THREE.SphereGeometry(1, s[0], s[1]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + k * Math.sin(x * 5.3 + z * 2.1) + k * .8 * Math.sin(z * 6.1 - x * 3.7); p.setXYZ(i, x * n, Math.max(0, y) * n, z * n); } g.computeVertexNormals(); SHARED.add(g); return g; })()); }; /* PV_TRI_CAP: the same lumpy shape in fewer facets */
  if (BUILD_TSLICE && bsDue()) yield; if (unders.length) { const lo = TCI && TCI.ulumpFar ? { lod: farL(TCI.ulumpFar, .12) } : {}; yield* cullInstG(Gm.ulump, mat, unders, lo); yield* cullInstG(Gm.ulump, inkMat, uinks, TCI && TCI.ulumpFar ? { lod: lo.lod, farCut: TCI.inkCut || 0 } : lo); }
  if (BUILD_TSLICE && bsDue()) yield; const loM = TCI && TCI.moundFar ? { lod: farL(TCI.moundFar, .07, true) } : {}, loMI = TCI && TCI.moundFar ? { lod: loM.lod, farCut: TCI.inkCut || 0 } : {}; /* PV_TRI_CAP: the mounds and caps */
  const capInk = () => caps.map(c => ({ p: c.p, m: c.m.clone().scale(new THREE.Vector3(1.04, 1.06, 1.04)), r: c.r }));
  if (TRI_MERGE && TRI_MERGE.mounds && mounds.length && caps.length) { yield* cullInstG(Gm.mound, mat, mounds.concat(caps), loM); yield* cullInstG(Gm.mound, inkMat, minks.concat(capInk()), loMI); } else { /* TRI_MERGE: one group, the mounds first */
  if (mounds.length) { yield* cullInstG(Gm.mound, mat, mounds, loM); yield* cullInstG(Gm.mound, inkMat, minks, loMI); }
  if (caps.length) { yield* cullInstG(Gm.mound, mat, caps, loM); yield* cullInstG(Gm.mound, inkMat, capInk(), loMI); } }
  if (BUILD_TSLICE && bsDue()) yield; if (lumps.length) { const lo = TCI && TCI.lumpFar ? { lod: farL(TCI.lumpFar, .09) } : {}; yield* cullInstG(Gm.lump, mat, lumps, lo); yield* cullInstG(Gm.lump, inkMat, links, TCI && TCI.lumpFar ? { lod: lo.lod, farCut: TCI.inkCut || 0 } : lo); }
  if (BUILD_TSLICE && bsDue()) yield; if (stones.length) { const sF = CD_STONE_FAR && TCI && TCI.stoneFar != null ? { lod: Gm['stoneF' + TCI.stoneFar] || (Gm['stoneF' + TCI.stoneFar] = (() => { const g = new THREE.IcosahedronGeometry(1, TCI.stoneFar), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + .12 * Math.sin(x * 5.3 + z * 2.1) + .12 * .8 * Math.sin(z * 6.1 - x * 3.7); p.setXYZ(i, x * n, Math.max(0, y) * n, z * n); } g.computeVertexNormals(); SHARED.add(g); return g; })()) } : {}; /* CD_STONE_FAR: the same lumpy stone in fewer facets */ yield* cullInstG(Gm.stone, mat, stones, sF); yield* cullInstG(Gm.stone, inkMat, sinks, sF); }
  if (BUILD_TSLICE && bsDue()) yield; if (stumps.length) yield* cullInstG(Gm.stump, toon(0x3a2d20), stumps);
  if (BUILD_TSLICE && bsDue()) yield; if (pines.length) { yield* cullInstG(Gm.cone, mat, pines); yield* cullInstG(Gm.cone, inkMat, pinks); }
  if (BUILD_TSLICE && bsDue()) yield; if (PV_LIPS && AUGD && AUGD.LAB && AUGD.LAB.bunkerLip && AUGD.LAB.bunkerLip.mops && AUGD.BUNK) { const CFB = CF_STRAW && AUGD.course === 'pinevalley', BL = Object.assign({}, AUGD.LAB.bunkerLip.mops, LV.gen || {}, CFB ? CF_STRAW_MOPS : {}), Rl = rng(4407), GP = AUGD.GREEN.poly, TP = (AUGD.TEES || []).map(t => t[1]); const add = (u, v, ang, k) => { const p = W(u, v, groundHeight(u, v) - .03), s = (.45 + Rl() * .4) * k; e.set((Rl() - .5) * .25, Math.PI + ang + (Rl() - .5) * .9, (Rl() - .5) * .25); q.setFromEuler(e); q.premultiply(LQ.setFromAxisAngle(LA.set(Math.sin(ang), 0, Math.cos(ang)), LEAN)); mops.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), new THREE.Vector3(s, s, s)), c: C(CFB ? CF_MOP_COL[Math.floor(Rl() * CF_MOP_COL.length)] : LIPC[Math.floor(Rl() * LIPC.length)]), r: s + .3 }); }; /* (CF_STRAW: straw / tan mops) */ for (const P of AUGD.BUNK) { if (BUILD_TSLICE && bsDue()) yield; const n = P.length; if (n < 3) continue; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const ccw = A > 0, ph = [Rl() * 6.28, Rl() * 6.28, Rl() * 6.28], fr = [6.283 / (3.5 + Rl() * 2.5), 6.283 / (1.6 + Rl()), 6.283 / (.9 + Rl() * .4)]; let s0 = 0, carry = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = ccw ? tv : -tv, nv = ccw ? -tu : tu, ang = Math.atan2(nv, nu); let t = carry; while (t < L) { const S = s0 + t, nz = .55 * Math.sin(fr[0] * S + ph[0]) + .3 * Math.sin(fr[1] * S + ph[1]) + .15 * Math.sin(fr[2] * S + ph[2]), u = a[0] + tu * t, v = a[1] + tv * t; if (nz > BL.gap) { const o = (BL.o0 || 0) + Rl() * .25, pu = u + nu * o, pv = v + nv * o; if (!inPoly(pu, pv, GP) && !TP.some(T => inPoly(pu, pv, T))) add(pu, pv, ang, BL.k0 + .2 * nz + .25 * Rl()); if (Rl() < BL.p1) { const o2 = -.1 + .2 * Rl(); add(u + nu * o2, v + nv * o2, ang, BL.k1 + .25 * Rl()); } if (Rl() < BL.p2) { const o3 = -(BL.o3 || 0) - .3 - .5 * Rl(); add(u + nu * o3, v + nv * o3, ang, .8 + .25 * Rl()); } } t += BL.step * (1 + .66 * Rl()); } carry = t - L; s0 += L; } } } /* PV_LIPS: every bunker's rim, made here from its outline (d.LAB.bunkerLip.mops: the gaps, sizes, rows and spacing): a dense ragged collar of mops on the turf edge leaning over the sand, a second row on the edge, now and then one down the face; its own seeded draws */ if (CF_STRAW && PV_LIPS && AUGD && AUGD.course === 'pinevalley' && AUGD.PINE && AUGD.PINE.length) { const K = CF_WASTE_MOPS, Rw = rng(4419), GP = AUGD.GREEN.poly, TP = (AUGD.TEES || []).map(t => t[1]), FW = lipPolys(AUGD.FWY || []), CL = AUGD.CL && AUGD.CL.length > 1 ? AUGD.CL : [[0, 0], [0, 400]]; const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < CL.length; i++) m = Math.min(m, lipSegD(u, v, CL[i - 1], CL[i])); return m; }; const add = (u, v, ang, k) => { if (inPoly(u, v, GP) || TP.some(T => inPoly(u, v, T)) || lipNear(FW, u, v, .6) < .6) return; const p = W(u, v, groundHeight(u, v) - .03), s = (.42 + Rw() * .4) * k; e.set((Rw() - .5) * .25, Math.PI + ang + (Rw() - .5) * 1.1, (Rw() - .5) * .25); q.setFromEuler(e); q.premultiply(LQ.setFromAxisAngle(LA.set(Math.sin(ang), 0, Math.cos(ang)), LEAN * 1.2)); mops.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), new THREE.Vector3(s, s * (.85 + Rw() * .4), s)), c: C(CF_MOP_COL[Math.floor(Rw() * CF_MOP_COL.length)]), r: s + .3 }); }; for (const P of AUGD.PINE) { if (BUILD_TSLICE && bsDue()) yield; const n = P.length; if (n < 3) continue; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const ccw = A > 0, ph = [Rw() * 6.28, Rw() * 6.28], fr = [6.283 / (4 + Rw() * 4), 6.283 / (1.4 + Rw())]; let s0 = 0, carry = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = ccw ? tv : -tv, nv = ccw ? -tu : tu, ang = Math.atan2(nv, nu); let t = carry; while (t < L) { const S = s0 + t, u = a[0] + tu * t, v = a[1] + tv * t, nz = .65 * Math.sin(fr[0] * S + ph[0]) + .35 * Math.sin(fr[1] * S + ph[1]); if (nz > K.gap && dCL(u, v) < K.near) { const o = Rw() * .3; add(u + nu * o, v + nv * o, ang, K.k + .2 * nz + .25 * Rw()); if (Rw() < .35) { const o2 = -.15 - .6 * Rw(); add(u + nu * o2, v + nv * o2, ang, .75 + .25 * Rw()); } } t += K.step * (1 + .8 * Rw()); } carry = t - L; s0 += L; } } } /* CF_STRAW (v1.63): the waste beds' edges near the line get straw mops too, sparser, in runs with long bare gaps, now and then one down in the sand; into the same mop draw (none on a fairway, green or tee); its own seeded draws */ if (BUILD_TSLICE && bsDue()) yield; if (tufts.length) yield* cullInstG(Gm.blade, grass, tufts, { hideBeyond: 260 }); if (mops.length) { const MM = toon(0xffffff, { side: THREE.DoubleSide, vertexColors: true }), MA = mops.filter((_, i) => i % 2), MB = mops.filter((_, i) => !(i % 2)); if (PV_MOP1 && MA.length && MB.length) { const fA = I.tuftFar || 100, fB = I.tuftNear || 60, FA = new Float32Array(MA.length + MB.length); FA.fill(fA, 0, MA.length); FA.fill(fB, MA.length); yield* cullInstG(Gm.mop, MM, MA.concat(MB), { hideBeyond: Math.max(fA, fB), farA: FA }); } else { /* PV_MOP1: one draw */ if (MA.length) yield* cullInstG(Gm.mop, MM, MA, { hideBeyond: I.tuftFar || 100 }); if (MB.length) yield* cullInstG(Gm.mop, MM, MB, { hideBeyond: I.tuftNear || 60 }); } } /* (PV_LIPS distance LOD: every mop within tuftNear, half of them out to tuftFar, none past it: the painted lip carries the rim there) */ } /* (PV_LIPS: the lip mops, two more instanced draws) */
function lipSm(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
function lipBox(P, m = 0) { let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of P) { if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; } return [u0 - m, u1 + m, v0 - m, v1 + m]; }
function lipArea(P) { let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } return A / 2; }
function lipSegD(u, v, a, b) { const ex = b[0] - a[0], ey = b[1] - a[1], q = Math.max(0, Math.min(1, ((u - a[0]) * ex + (v - a[1]) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(u - a[0] - ex * q, v - a[1] - ey * q); }
function lipRingD(u, v, P, open) { let m = 1e9; const n = P.length; for (let i = 0; i < (open ? n - 1 : n); i++) { const d = lipSegD(u, v, P[i], P[(i + 1) % n]); if (d < m) m = d; } return m; }
function lipPolys(L) { return (L || []).filter(P => P && P.length > 2).map(P => ({ P, b: lipBox(P) })); }
function lipNear(S, u, v, r) { let m = 1e9; for (const s of S) { const b = s.b; if (u < b[0] - r || u > b[1] + r || v < b[2] - r || v > b[3] + r) continue; if (inPoly(u, v, s.P)) return 0; const d = lipRingD(u, v, s.P); if (d < m) m = d; } return m; } /* the distance to the nearest of a set of areas (0 inside one), looked at only within r */
function lipJag(P, R, w, o, hard) { /* pv18_build.jag in the game: the outline resampled every ~0.45 yd and pushed in / out by three seeded waves (o.amp) and, where w(u, v) > .5, grass fingers (o.fing: depth, half-width, spacing; o.round: a broad rounded tongue); w(u, v) 0..1 weights it per point; a push out onto hard ground is dropped; a finger is kept under 45% of the sand's width there */
  const n0 = P.length; if (n0 < 3) return P; const ccw = lipArea(P) > 0, cum = [0]; for (let i = 0; i < n0; i++) { const a = P[i], b = P[(i + 1) % n0]; cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } const L = cum[n0]; if (L < 4) return P;
  const at = s => { s = ((s % L) + L) % L; let i = 0; while (i < n0 - 1 && cum[i + 1] < s) i++; const a = P[i], b = P[(i + 1) % n0], t = (s - cum[i]) / ((cum[i + 1] - cum[i]) || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const nrm = s => { const p = at(s), q = at(s + .2), tu = q[0] - p[0], tv = q[1] - p[1], l = Math.hypot(tu, tv) || 1; return ccw ? [tv / l, -tu / l] : [-tv / l, tu / l]; }; /* outward */
  const inner = (p, nn) => { let m = 1e9; for (let i = 0; i < n0; i++) { const a = P[i], b = P[(i + 1) % n0], ex = b[0] - a[0], ey = b[1] - a[1], dx = -nn[0], dy = -nn[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den, s2 = ((a[0] - p[0]) * dy - (a[1] - p[1]) * dx) / den; if (t > .05 && s2 >= 0 && s2 <= 1 && t < m) m = t; } return m; }; /* the sand's width straight in from p */
  const Wv = o.amp.map(a => [1.2 + R() * 1.8, R() * 6.28, a]), F = []; if (o.fing) { let s0 = R() * 5; while (s0 < L) { const p = at(s0), nn = nrm(s0); F.push([s0, Math.min(o.fing[0] + R() * (o.fing[1] - o.fing[0]), .45 * inner(p, nn)), o.fing[2] + R() * (o.fing[3] - o.fing[2])]); s0 += o.fing[4] + R() * (o.fing[5] - o.fing[4]); } }
  const N = Math.max(16, Math.floor(L / .45)), out = [];
  for (let k = 0; k < N; k++) { const s = k * L / N, p = at(s), nn = nrm(s), wt = w(p[0], p[1]); let d = 0; for (const [lam, ph, a] of Wv) d += a * Math.sin(6.2832 * s / lam + ph); d *= wt;
    if (wt > .5) for (const [s0, dep, hw] of F) { let ds = Math.abs(s - s0); ds = Math.min(ds, L - ds); if (ds < hw) d -= dep * (o.round ? Math.pow(.5 + .5 * Math.cos(Math.PI * ds / hw), .6) : 1 - ds / hw) * wt; }
    const q = [Math.round((p[0] + nn[0] * d) * 10) / 10, Math.round((p[1] + nn[1] * d) * 10) / 10]; out.push(d > 0 && hard(q[0], q[1]) ? [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] : q); }
  return Math.abs(lipArea(out)) > .5 * Math.abs(lipArea(P)) ? out : P; }
function lipPrep(d, course, n) { const it = lipPrepG(d, course, n); while (!it.next().done); } /* (UNPACK: all at once) */
function* lipPrepG(d, course, n) { /* (end of normHole) LIP_OSL / LIP_HUNT: the treated bunkers' outlines jagged, and what the step, the painter and the mops need (d.LIP) */
  const C = LIP_OSL && course === 'osler' ? LIP_OSL_CFG[n] : null, Hu = LIP_HUNT && course === 'hunt'; if (!C && !Hu) return; if (!d.BUNK || !d.BUNK.length) return;
  const R = rng((Hu ? 9300 : 9100) + n), GP = d.GREEN.poly, HD = lipPolys([GP, ...d.TEES.map(t => t[1]), ...d.FWY, ...d.OG.map(g => Array.isArray(g) ? g : g.poly)]), hard = (u, v) => lipNear(HD, u, v, .4) < .4, T = [];
  if (C) { const F = lipPolys(d.FESCUE); if (!F.length) return;
    d.BUNK = yield* unpMapG(d.BUNK, (P, i) => { const b = lipBox(P, 3.5); let near = false; for (const s of F) if (!(s.b[1] < b[0] || s.b[0] > b[1] || s.b[3] < b[2] || s.b[2] > b[3])) { for (let k = 0; k < P.length && !near; k++) if (lipNear([s], P[k][0], P[k][1], 3.5) < 3.5) near = true; } if (!near) return P; T.push(i);
      return lipJag(P, R, (u, v) => 1 - lipSm((lipNear(F, u, v, 6) - 1.5) / 4), { amp: [.45, .3, .18], fing: [1.2, 2.2, .4, .7, 3, 7] }, hard); });
    d.LIP = { treated: T, dip: { d: .5, w: 1.8, g: .8, gw: 2, up: 0 }, paint: LIP_PAINT, osl: C }; }
  else { d.BUNK = yield* unpMapG(d.BUNK, (P, i) => { T.push(i); const A = Math.abs(lipArea(P)); let per = 0; for (let k = 0; k < P.length; k++) { const a = P[k], c = P[(k + 1) % P.length]; per += Math.hypot(c[0] - a[0], c[1] - a[1]); } const Q = per * per / (12.566 * (A || 1)); /* Q: how lobed it already is (1 a circle; Hole 1's traced bunker 4.4) */
      return lipJag(P, R, () => 1, { amp: [.04, .025, 0], fing: A < 50 || Q >= 3.2 ? null : Q < 2.3 ? [1.6, 2.8, 1, 1.6, 6, 10] : [1, 1.6, .8, 1.2, 9, 14], round: 1 }, hard); }); /* (tongues where the outline is still plain, fewer and smaller on a lobed one, none on a deeply lobed one: it keeps its own) */
    d.LIP = { treated: T, dip: { d: .32, w: 1.6, g: .45, gw: 2, up: .22 }, paint: LIP_PAINT_H }; } }
function* lipDipGridG(A) { /* LIP_GRID_FAST: lipDipGrid's grids, each cell's distance taken only from the outline segments within reach (max(w, 3) yd, +1 cell); a cell none reaches is past the easing, where the value is the same either way. Yields every 24 segments / 24 rows (LIP_GRID_PRE) */
  const L = A.LIP, D = L.dip, G = [], GP = A.GREEN.poly, GS = lipPolys([GP]);
  for (const i of L.treated) { const P = A.BUNK[i]; if (!P || P.length < 3) continue; let gd = 1e9; for (let k = 0; k < P.length; k += 2) gd = Math.min(gd, lipNear(GS, P[k][0], P[k][1], 3)); const gs = gd < 3, dep = gs ? D.g : D.d, wid = gs ? D.gw : D.w, pad = D.up ? 3 : .5, b = lipBox(P, pad), s = .5, nu = Math.ceil((b[1] - b[0]) / s) + 1, nv = Math.ceil((b[3] - b[2]) / s) + 1, a = new Float32Array(nu * nv);
    const r = Math.max(wid, D.up ? 3 : 0), dm = new Float64Array(nu * nv).fill(1e9), n = P.length; yield;
    for (let k = 0; k < n; k++) { const p = P[k], q = P[(k + 1) % n]; if (k % 24 === 23) yield;
      const x0 = Math.max(0, Math.floor((Math.min(p[0], q[0]) - r - b[0]) / s) - 1), x1 = Math.min(nu - 1, Math.ceil((Math.max(p[0], q[0]) + r - b[0]) / s) + 1), y0 = Math.max(0, Math.floor((Math.min(p[1], q[1]) - r - b[2]) / s) - 1), y1 = Math.min(nv - 1, Math.ceil((Math.max(p[1], q[1]) + r - b[2]) / s) + 1);
      for (let y = y0; y <= y1; y++) { const v = b[2] + y * s, o = y * nu; for (let x = x0; x <= x1; x++) { const d = lipSegD(b[0] + x * s, v, p, q); if (d < dm[o + x]) dm[o + x] = d; } } }
    for (let y = 0; y < nv; y++) { if (y % 24 === 23) yield; for (let x = 0; x < nu; x++) { const u = b[0] + x * s, v = b[2] + y * s, dd = dm[y * nu + x]; a[y * nu + x] = inPoly(u, v, P) ? dep * lipSm(dd / wid) : D.up && dd < 3 ? -D.up * (1 - lipSm(dd / 3)) : 0; } }
    G.push({ b, s, nu, nv, a }); }
  return G; }
function lipDipGrid(A) { if (LIP_GRID_FAST) { const it = lipDipGridG(A); let r; while (!(r = it.next()).done); return r.value; } /* LIP_GRID_FAST */ /* the step: per treated bunker a 0.5-yd grid of how far the ground drops (inside, easing in over its first w yd; deeper by the green) or rises (up: the Hunt's mounded lip, 3 yd out) */
  const L = A.LIP, D = L.dip, G = [], GP = A.GREEN.poly, GS = lipPolys([GP]);
  for (const i of L.treated) { const P = A.BUNK[i]; if (!P || P.length < 3) continue; let gd = 1e9; for (let k = 0; k < P.length; k += 2) gd = Math.min(gd, lipNear(GS, P[k][0], P[k][1], 3)); const gs = gd < 3, dep = gs ? D.g : D.d, wid = gs ? D.gw : D.w, pad = D.up ? 3 : .5, b = lipBox(P, pad), s = .5, nu = Math.ceil((b[1] - b[0]) / s) + 1, nv = Math.ceil((b[3] - b[2]) / s) + 1, a = new Float32Array(nu * nv);
    for (let y = 0; y < nv; y++) for (let x = 0; x < nu; x++) { const u = b[0] + x * s, v = b[2] + y * s, dd = lipRingD(u, v, P); a[y * nu + x] = inPoly(u, v, P) ? dep * lipSm(dd / wid) : D.up && dd < 3 ? -D.up * (1 - lipSm(dd / 3)) : 0; }
    G.push({ b, s, nu, nv, a }); }
  return G; }
function lipDip(A, u, v) { const L = A.LIP, G = L.G || (L.G = lipDipGrid(A)); let t = 0; for (const g of G) { const b = g.b; if (u <= b[0] || u >= b[1] || v <= b[2] || v >= b[3]) continue; const x = (u - b[0]) / g.s, y = (v - b[2]) / g.s, i = Math.min(g.nu - 2, x | 0), j = Math.min(g.nv - 2, y | 0), fx = x - i, fy = y - j, k = j * g.nu + i, a = g.a, h = (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + g.nu] * (1 - fx) + a[k + g.nu + 1] * fx) * fy; if (Math.abs(h) > Math.abs(t)) t = h; } return t; } /* (terrainH: the drop here; the largest where two bunkers' grids meet) */
function lipRuns(P, keep, lowIn) { /* a closed outline -> the open runs (every 0.5 yd) where keep(u, v), turned so the low side is on their left: the polygon (lowIn: sand, water) or its outside (a tall-grass area) */
  const n0 = P.length; if (n0 < 3) return []; let Q = P; if ((lipArea(P) > 0) !== !!lowIn) Q = P.slice().reverse(); const pts = []; for (let i = 0; i < n0; i++) { const a = Q[i], b = Q[(i + 1) % n0], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / .5)); for (let j = 0; j < k; j++) pts.push([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]); }
  const ok = pts.map(p => keep(p[0], p[1])); if (ok.every(x => x)) return [pts.concat([pts[0]])]; const k0 = ok.indexOf(false), out = []; let run = [];
  for (let i = 0; i <= pts.length; i++) { const k = (k0 + i) % pts.length; if (i < pts.length && ok[k]) { run.push(pts[k]); continue; } if (run.length > 3) out.push(run); run = []; } return out; }
function lipGeo() { if (LIPM.geo) return LIPM.geo; const P = [], K = [], Rm = rng(733);
  for (let b = 0; b < 12; b++) { const back = b >= 9, a = back ? Math.PI + (b - 10) * .7 + (Rm() - .5) * .3 : (b / 8.5 - .5) * 2.6 + (Rm() - .5) * .25, l = back ? .3 + Rm() * .1 : .65 + Rm() * .3, w = .035 + Rm() * .03, c = Math.cos(a), sn = Math.sin(a), px = -sn * w, pz = c * w, by = back ? .03 : .09, tx = c * (back ? l * .6 : l), tz = sn * (back ? l * .6 : l), ty = back ? l * .8 : -.12 - Rm() * .22, tip = b % 3 === 1 ? [1, .96, .78] : [.9, .95, .82]; P.push(px, by, pz, -px, by, -pz, tx, ty, tz); K.push(.68, .74, .62, .68, .74, .62, ...tip); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); SHARED.add(g); return LIPM.geo = g; } /* PV_LIPS's mop, as is: 12 thin blades, nine fanned out over +x hanging down (the low side), three short ones standing behind; pale wheat tips */
function lipAdd(mops, R, pal, u, v, y, ang, k) { if (!LIPM.t) LIPM.t = { e: new THREE.Euler(), q: new THREE.Quaternion(), LQ: new THREE.Quaternion(), LA: new THREE.Vector3() }; const { e, q, LQ, LA } = LIPM.t;
  const p = W(u, v, y == null ? groundHeight(u, v) - .03 : y), s = (.45 + R() * .4) * k; e.set((R() - .5) * .25, Math.PI + ang + (R() - .5) * .9, (R() - .5) * .25); q.setFromEuler(e); q.premultiply(LQ.setFromAxisAngle(LA.set(Math.sin(ang), 0, Math.cos(ang)), .28));
  mops.push({ p, m: new THREE.Matrix4().compose(p, q.clone(), new THREE.Vector3(s, s, s)), c: new THREE.Color(pal[Math.floor(R() * pal.length)]), r: s + .3 }); } /* (PV_LIPS's add: turned to face the low side, leaning out over it) */
function lipMops(mops, far) { if (mops.length) cullInst(lipGeo(), toon(0xffffff, { side: THREE.DoubleSide, vertexColors: true }), mops, { hideBeyond: far || 125 }); return mops.length; } /* one instanced draw; hidden past far yd (LIP_FAR) */
function lipBuild() { const it = lipBuildG(); while (!it.next().done); } /* (all at once) */
function* lipBuildG() { /* a hole build step (LIP_OSL / LIP_PAL): the edge lines from the hole's own fescue, ponds and barranca, and PV_LIPS's rows of mops along them (the grass on a line's right, the low side on its left) */
  const A = AUGD; if (!A || !A.HOLE) return; const lines = [], n = A.HOLE.n, CL = A.CL && A.CL.length > 1 ? A.CL : [[0, 0], A.PIN], GP = A.GREEN.poly, GS = lipPolys([GP]), gc = A.GREEN.c, BK = lipPolys(A.BUNK);
  const PL = lipPolys([...(A.FWY || []), ...(A.TEES || []).map(t => t[1])]), play = (u, v, r) => Math.min(lipNear(PL, u, v, r), lipNear(GS, u, v, r)) < r, corr = (u, v, c, g) => lipRingD(u, v, CL, true) < c || lipNear(GS, u, v, g) < g;
  if (LIP_OSL && A.course === 'osler' && A.LIP && A.LIP.osl) { const C = A.LIP.osl, F = lipPolys(A.FESCUE);
    for (const i of A.LIP.treated) { if (LIPB_SLICE) yield; for (const r of lipRuns(A.BUNK[i], (u, v) => lipNear(F, u, v, 3) < 3, true)) lines.push({ p: r }); } /* the treated bunkers' rims, on their fescue side */
    for (const s of F) { if (LIPB_SLICE) yield; for (const r of lipRuns(s.P, (u, v) => corr(u, v, 42, 55) && lipNear(BK, u, v, 2.5) >= 2.5, false)) lines.push({ p: r, r: C.fesR || { step: .3, p1: .6, p2: 0, gap: -.45 }, c: 'fes' }); } /* the fescue's own edges near the hole */
    if (C.banks !== 0) for (const P of A.WATER || []) { if (LIPB_SLICE) yield; for (const r of lipRuns(P, (u, v) => (corr(u, v, 42, 55) || (C.reach && lipNear(GS, u, v, C.reach) < C.reach)) && Math.hypot(u - gc[0], v - gc[1]) > (C.stone || 0) && !play(u, v, 1), true)) lines.push({ p: r, r: { step: .34, p1: .5, p2: 0, gap: -.35, k0: 1.2, k1: 1 }, c: C.bankC || 'bank' }); } } /* the pond banks (not over a fairway, tee or green) */
  else if (LIP_PAL && A.course === 'riviera' && A.BARR && A.BARR.length) { for (const i of A.BARR) { const P = A.WATER[i]; if (!P) continue; for (const r of lipRuns(P, (u, v) => corr(u, v, 55, 60) && lipNear(BK, u, v, 1.5) >= 1.5 && !play(u, v, .01) && lipNear(GS, u, v, 2) >= 2, false)) lines.push({ p: r, r: { k0: 1.45, k1: 1.2, p2: 0 }, c: 'bar' }); } } /* the barranca's banks, drooping out over the rough */
  else return;
  const R = rng(4407), mops = [], TP = (A.TEES || []).map(t => t[1]);
  for (const Ln of lines) { if (LIPB_SLICE) yield; const P = Ln.p, BL = Object.assign({}, LIP_ROWS, Ln.r || {}), pal = LIP_COL[Ln.c || 'main'], ph = [R() * 6.28, R() * 6.28, R() * 6.28], fr = [6.283 / (3.5 + R() * 2.5), 6.283 / (1.6 + R()), 6.283 / (.9 + R() * .4)]; let s0 = 0, carry = 0;
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = tv, nv = -tu, ang = Math.atan2(nv, nu); let t = carry;
      while (t < L) { const S = s0 + t, nz = .55 * Math.sin(fr[0] * S + ph[0]) + .3 * Math.sin(fr[1] * S + ph[1]) + .15 * Math.sin(fr[2] * S + ph[2]), u = a[0] + tu * t, v = a[1] + tv * t;
        if (nz > BL.gap) { const o = R() * .25, pu = u + nu * o, pv = v + nv * o; if (!inPoly(pu, pv, GP) && !TP.some(T => inPoly(pu, pv, T))) lipAdd(mops, R, pal, pu, pv, null, ang, BL.k0 + .2 * nz + .25 * R()); if (R() < BL.p1) { const o2 = -.1 + .2 * R(); lipAdd(mops, R, pal, u + nu * o2, v + nv * o2, null, ang, BL.k1 + .25 * R()); } if (R() < BL.p2) { const o3 = -.3 - .5 * R(); lipAdd(mops, R, pal, u + nu * o3, v + nv * o3, null, ang, .8 + .25 * R()); } }
        t += BL.step * (1 + .66 * R()); } carry = t - L; s0 += L; } }
  if (LIPB_SLICE) yield; lipMops(mops, LIP_FAR[A.course]); }
function lipRock(stones, items) { /* LIP_OSL (OslerBrook 1's boulder face, 9's stone wall; called from OSLER_SRC): mops on the top course's stones, at their water edge, draping over their face */
  const A = AUGD, C = LIP_OSL && A && A.course === 'osler' && A.LIP && A.LIP.osl, K = C && C.rock; if (!K) return; const R = rng(4471), mops = [], pal = LIP_COL[K.c || 'main'], sc = new THREE.Vector3();
  items.forEach((it, i) => { const st = stones[i]; if (!st || st[4] !== 3 || st[6] == null) return; const lu = st[6], lv = st[7], tx = st[2], ty = st[3], ang = Math.atan2(lv, lu); sc.setFromMatrixScale(it.m);
    for (let k = 0; k < K.n; k++) { const o = (R() - .5) * (K.bld ? 1.3 : .95), top = it.p.y + sc.y * (K.bld ? .8 : .5) + .02, b = -(K.bld ? .35 * sc.x : .22) + R() * .2; lipAdd(mops, R, pal, st[0] + tx * o + lu * b, st[1] + ty * o + lv * b, top, ang, K.k * (.9 + .3 * R())); } });
  lipMops(mops); }
function buildBridges() { const it = buildBridgesG(false); while (!it.next().done); } /* all at once */
const LAB_SA_FENCE = true; /* lab, St Andrews 18: a hole's LAB.fence lines (OSM barrier=fence) drawn as a white post-and-rail fence (two instanced draws). false = no fence */
const LAB_SA_TOWN = true; /* lab, St Andrews 18: LAB.townCards - the R&A, the Hamilton Grand, the obelisk, The Links' terrace with the Rusacks and the old town's far skyline as ink-style painted cards at their own places (one atlas, one draw, 2 triangles each). false = none */
const LAB_SA_SEA = true; /* lab, St Andrews 18: LAB.sea - St Andrews Bay beyond the R&A and the West Sands: a flat sea sheet off the north shore plus two painted horizon cards (18 triangles, 4 draws). false = none */
const LAB_SA_SHADE = true; /* lab, St Andrews 18: LAB.shade - a low sun's hillshade from the hole's own heights painted into its map (the ground is unlit, so the humps and the Valley of Sin only read if painted); out of bounds left plain. false = none */
const LAB_SA_GOLD = true; /* lab, St Andrews 18: LAB.gold - the map's fairway / rough greens blended this share toward dry-links straw (the putting green is its own art and stays rich green). false = none */
const LAB_SA_BURNRIM = true; /* lab, St Andrews 18: LAB.burnRim - the Swilken Burn's walled banks: a coursed-stone rim painted along the water's edge, on the land side. false = none */
const LAB_SA_DECK = true; /* lab, St Andrews 18: a lab hole's BRIDGE.turf colours the bridge deck (the Swilcan's worn stone setts; the game's default deck is turf green). false = turf for all */
const LAB_SA_ROAD = true; /* lab refine, St Andrews 18: a lab hole's roads can carry col (the tarmac's colour) and plain (no centre dashes): Granny Clark's Wynd and The Links are plain dark tarmac, not a dashed highway. false = the course road for all */
const LAB_SA_PATCH = true; /* lab refine, St Andrews 18: LAB.goldPatch - the links straw laid on in broad uneven patches (Neil's Rusacks photo: a dry, mottled fairway), on top of LAB.gold. false = an even blend */
const LAB_SA_DIRECT = true; /* lab refine (3 Dec): the lab's map passes (St Andrews' shade / gold / burn rim, Pine Valley's woods floor and turf) also run when the map came back from the map worker as raw pixels (MAP_DIRECT: no canvas, so they used to skip, and a background-built lab hole lost them). false = canvas maps only, as v804 */
const LAB_SA_OBPLAIN = true; /* lab, St Andrews 18: LAB.noObGrey - this hole's out of bounds (the town side of the fence) not painted grey or staked; it still plays as out of bounds. false = grey, as the course says */
function labSAScene() { /* lab (St Andrews 18): the fence and the town cards, built with the hole's bridges (only for a hole whose data carries LAB.fence / LAB.townCards) */
  const D = AUGD, L = D && D.LAB; if (!L) return; const gh = (u, v) => groundHeight(u, v);
  if (LAB_SA_FENCE && L.fence && L.fence.lines && L.fence.lines.length) try { /* square open posts (8 triangles) every SP yd, two rails per straight run of up to 12 yd following the ground at their ends */
    const F = L.fence, SP = F.post || 2.8, RL = 12, posts = [], rails = [];
    for (const P of F.lines) for (let i = 0; i < P.length - 1; i++) { const [u0, v0] = P[i], [u1, v1] = P[i + 1], l = Math.hypot(u1 - u0, v1 - v0); if (l < .2) continue;
      const kp = Math.max(1, Math.round(l / SP)); for (let j = 0; j < kp; j++) posts.push([u0 + (u1 - u0) * j / kp, v0 + (v1 - v0) * j / kp]); if (i === P.length - 2) posts.push([u1, v1]);
      const kr = Math.max(1, Math.ceil(l / RL)); for (let j = 0; j < kr; j++) rails.push([u0 + (u1 - u0) * j / kr, v0 + (v1 - v0) * j / kr, u0 + (u1 - u0) * (j + 1) / kr, v0 + (v1 - v0) * (j + 1) / kr]); }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), P3 = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), dir = new THREE.Vector3(), wm = toon(F.color || 0xf3f2ec), ph = F.h || 1.15;
    const pg = new THREE.CylinderGeometry(.08, .09, ph, 4, 1, true); pg.rotateY(Math.PI / 4);
    const pm = new THREE.InstancedMesh(pg, wm, posts.length); posts.forEach(([u, v], i) => pm.setMatrixAt(i, M.makeTranslation(u, gh(u, v) + ph / 2 - .02, -v))); HS.add(pm); scReg(pm); /* STATIC_CULL */
    const rg = new THREE.CylinderGeometry(.05, .05, 1, 4, 1, true); rg.rotateZ(Math.PI / 2); rg.rotateX(Math.PI / 4);
    const rm = new THREE.InstancedMesh(rg, wm, rails.length * 2); let k = 0;
    for (const [a, b, u, v] of rails) { const ya = gh(a, b), yb = gh(u, v); dir.set(u - a, yb - ya, -(v - b)); const l = dir.length(); dir.normalize(); Q.setFromUnitVectors(X, dir);
      for (const h of [ph * .43, ph * .86]) rm.setMatrixAt(k++, M.compose(P3.set((a + u) / 2, (ya + yb) / 2 + h, -(b + v) / 2), Q, Sc.set(l + .1, 1, 1))); }
    HS.add(rm); scReg(rm); /* STATIC_CULL */ D.labFenceTris = posts.length * 8 + rails.length * 16; } catch (e) { console.error('labSAScene fence', e); }
  if (LAB_SA_SEA && L.sea) try { /* the bay: north of the course (left of 1 and 18) and round behind the town; the sheet sits just over the far land, the cards' feet under it */
    const S = L.sea, R0 = rng(1818); let hf = 0; { const sm = []; for (let v = -20; v <= 420; v += 40) sm.push(gh(MAP.U0 + 1, v), gh(MAP.U1 - 1, v)); sm.sort((p, q) => p - q); hf = typeof D.hFar === 'number' ? D.hFar : sm[sm.length >> 1]; }
    const flat = (pts, y, mat) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v)))); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.y = y; m.renderOrder = -.4; HS.add(m); };
    const shore = S.shore || [[-150, -900], [-150, 700], [60, 830], [420, 910], [3200, 960]], land = shore.map(([u, v], i) => i === 0 || i === shore.length - 1 ? [u + 26, v] : [u + 24, v - 14]);
    flat([...shore, [3200, 3400], [-3400, 3400], [-3400, -900]], hf + .3, new THREE.MeshBasicMaterial({ color: S.color || '#4fb4e0', fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    flat([...shore, ...land.slice().reverse()], hf + .33, new THREE.MeshBasicMaterial({ color: '#e8d6a6', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    const CW = 4096, CH = 72, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'); x.lineJoin = 'round';
    x.fillStyle = S.color || '#4fb4e0'; x.fillRect(0, 12, CW, 16); x.fillStyle = '#8fd0ee'; x.fillRect(0, 12, CW, 2.5); x.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 90; k++) x.fillRect(R0() * CW, 16 + R0() * 10, 10 + R0() * 18, 1.5);
    x.fillStyle = '#e8d6a6'; x.fillRect(0, 27, CW, 8); x.beginPath(); x.moveTo(0, CH); const top = []; for (let px = 0; px <= CW; px += 24) { const y = 31 + 6 * Math.sin(px * .011 + 1) + 3 * Math.sin(px * .037) - (R0() < .2 ? 4 : 0); top.push([px, y]); x.lineTo(px, y); } x.lineTo(CW, CH); x.closePath(); x.fillStyle = '#a9b47c'; x.fill();
    x.beginPath(); top.forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); x.strokeStyle = '#4f5f3d'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#6f8f45'; x.fillRect(0, 46, CW, CH - 46);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .05, fog: false, depthWrite: false }), Hd = 40;
    for (const [cx, cz, wd, ry] of [[-250, -1350, 2800, 0], [-1100, -400, 2200, Math.PI / 2]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(wd, Hd), mat); pl.position.set(cx, hf - 22 + Hd / 2, cz); pl.rotation.y = ry; pl.renderOrder = -.5; HS.add(pl); }
  } catch (e) { console.error('labSAScene sea', e); }
  if (LAB_SA_TOWN && L.townCards && L.townCards.quads) try {
    const { c, REG, CW, CH } = labSATownArt(), tex = new THREE.CanvasTexture(c); tex.anisotropy = Math.min(4, maxAniso);
    const P = [], U = [], I = []; let q = 0;
    for (const Cq of L.townCards.quads) { const px = REG[Cq.img], a = Cq.a, b = Cq.b; if (!px) continue; const h = Math.hypot(b[0] - a[0], b[1] - a[1]) * px[3] / px[2] * (Cq.k || 1), y0 = Math.min(gh(...a), gh(...b)) - (Cq.sink ?? .6); /* a, b: bottom corners (u, v), left to right as seen from the hole */
      for (const [p, s, t] of [[a, 0, 0], [b, 1, 0], [b, 1, 1], [a, 0, 1]]) { P.push(p[0], y0 + t * h, -p[1]); U.push((px[0] + s * px[2]) / CW, 1 - (px[1] + (1 - t) * px[3]) / CH); }
      I.push(q, q + 1, q + 2, q, q + 2, q + 3); q += 4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeBoundingSphere();
    HS.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .1, side: THREE.DoubleSide }))); D.labTownTris = I.length / 3; } catch (e) { console.error('labSAScene town', e); } }
function labPostPaint(cv) { /* lab: the painted map's post passes, on a canvas or (LAB_SA_DIRECT) on MAP_DIRECT's pixels through a scratch canvas. Runs labSAPaint, then Pine Valley's labPVPaint where that patch is in */
  const L = AUGD && AUGD.LAB; if (!L || !cv) return cv; const run = c => { c = labSAPaint(c); if (typeof labPVPaint === 'function') c = labPVPaint(c); return c; };
  if (cv.getContext) return run(cv); if (LAB_SA_DIRECT && cv.__direct && cv.__direct.buf && (L.shade || L.gold || L.burnRim || L.woodsFloor || L.turfMul)) try { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d'); g.putImageData(new ImageData(cv.__direct.buf, cv.width, cv.height), 0, 0); run(c); cv.__direct.buf.set(g.getImageData(0, 0, c.width, c.height).data); c.width = c.height = 1; } catch (e) { console.error('labPostPaint', e); } return cv; }
function labSAPaint(cv) { /* lab (St Andrews 18): on the hole's painted map - the burn's stone rim, the dry-links gold, the low-sun hillshade (each only if the hole's LAB asks) */
  const L = AUGD && AUGD.LAB; if (!L || !cv || !cv.getContext || !(L.shade || L.gold || L.burnRim)) return cv; try {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, ppy = W / (MAP.U1 - MAP.U0), X = u => (u - MAP.U0) * ppy, Y = v => (MAP.V1 - v) * ppy;
    if (LAB_SA_GOLD && L.gold) { const id = g.getImageData(0, 0, W, H), a = id.data, k = Math.min(1, +L.gold), GP = LAB_SA_PATCH && L.goldPatch ? +L.goldPatch : 0, S1 = 2 * Math.PI / (ppy * 38), S2 = 2 * Math.PI / (ppy * 17), nx = new Float32Array(W), ny = new Float32Array(H), mx = new Float32Array(W), my = new Float32Array(H); if (GP) { for (let x = 0; x < W; x++) { nx[x] = Math.sin(x * S1 + 1.7); mx[x] = Math.sin(x * S2 * 1.3 + .4); } for (let y = 0; y < H; y++) { ny[y] = Math.sin(y * S1 * .8 + .3); my[y] = Math.cos(y * S2 + 2.1); } } /* LAB_SA_PATCH: two crossed wave fields (~35 and ~16 yd), per row and column: cheap */ for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2]; let w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)) * k; if (GP && w > 0) { const p = i >> 2, x = p % W, y = (p / W) | 0; w = Math.max(0, Math.min(1, w * (1 + GP * (.6 * nx[x] * ny[y] + .4 * mx[x] * my[y])))); } if (w <= 0) continue;
        const Lm = (r + gg + b) / 3; a[i] = r + (Math.min(255, Lm * 1.38) - r) * w; a[i + 1] = gg + (Math.min(255, Lm * 1.2) - gg) * w; a[i + 2] = b + (Lm * .72 - b) * w; } g.putImageData(id, 0, 0); } /* (toward straw-tan at the pixel's own brightness) */
    if (LAB_SA_BURNRIM && L.burnRim && AUGD.water && AUGD.water.length) { const rw = (L.burnRim.w || .9) * ppy, edge = () => { g.beginPath(); for (const q of AUGD.water) { q.P.forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); g.closePath(); } };
      g.save(); g.beginPath(); g.rect(0, 0, W, H); for (const q of AUGD.water) { q.P.forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); g.closePath(); } g.clip('evenodd'); /* the land side of the water's edge only */
      g.lineJoin = 'round'; edge(); g.lineWidth = rw * 2; g.strokeStyle = L.burnRim.mortar || '#5b544a'; g.stroke(); /* mortar, then the coursed stones over it with gaps for the joints */
      edge(); g.setLineDash([ppy * .62, ppy * .13]); g.strokeStyle = L.burnRim.col || '#948b7c'; g.stroke(); g.setLineDash([]); g.restore();
      g.save(); edge(); g.lineWidth = 1.8; g.strokeStyle = '#1d2a1a'; g.stroke(); g.restore(); } /* (the water's own inked edge on top) */
    if (LAB_SA_SHADE && L.shade) { const S = L.shade, st = .75, nu = Math.ceil((MAP.U1 - MAP.U0) / st), nv = Math.ceil((MAP.V1 - MAP.V0) / st), c2 = document.createElement('canvas'); c2.width = nu; c2.height = nv; const x2 = c2.getContext('2d'), im = x2.createImageData(nu, nv), d = im.data;
      const Lv = S.sun || [-.45, .32, -1], Ln = Math.hypot(...Lv), lx = Lv[0] / Ln, ly = Lv[1] / Ln, lz = Lv[2] / Ln, K = S.k || 1, h = (u, v) => AUGD.hAt(u, v), obq = AUGD.ob || []; /* the light from behind the player and a touch left, ~17 deg up (his evening photo) */
      for (let j = 0; j < nv; j++) { const v = MAP.V1 - (j + .5) * st; for (let i = 0; i < nu; i++) { const u = MAP.U0 + (i + .5) * st, k = (j * nu + i) * 4; if (obq.some(o => inPB(u, v, o))) continue;
        const du = (h(u + .6, v) - h(u - .6, v)) / 1.2, dv = (h(u, v + .6) - h(u, v - .6)) / 1.2, n = Math.hypot(du, 1, dv), s = ((-du) * lx + ly + (-dv) * lz) / n - ly;
        if (s < 0) { d[k] = 22; d[k + 1] = 40; d[k + 2] = 30; d[k + 3] = Math.min(150, -s * 520 * K); } else { d[k] = 255; d[k + 1] = 240; d[k + 2] = 196; d[k + 3] = Math.min(95, s * 330 * K); } } }
      x2.putImageData(im, 0, 0); g.save(); g.imageSmoothingEnabled = true; g.drawImage(c2, 0, 0, W, H); g.restore(); }
  } catch (e) { console.error('labSAPaint', e); } return cv; }
function labSATownArt() { /* lab (St Andrews 18): the town cards' atlas (2048 x 1024), ink outlines and flat fills, a warm / cool cast per face and a soft contact shadow at each foot. Regions (x, y, w, h):
     ra the R&A clubhouse, hg the Hamilton Grand, ob the Martyrs' Monument, sk the old town's far skyline (hazy), tr The Links' terrace with the Rusacks */
  const CW = 2048, CH = 1024, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; const INK = '#2a3346';
  let sd = 18; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const poly = (P, fill, lw = 4, ink = INK) => { x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); } };
  const rect = (x0, y0, w, h, fill, lw = 0, ink = INK) => poly([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], fill, lw, ink);
  const lg = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const atop = f => { x.save(); x.globalCompositeOperation = 'source-atop'; f(); x.restore(); };   /* (shading only on what's already painted, never on the sky) */
  const cast = (x0, y0, w, h, warmLeft = false) => atop(() => rect(x0, y0, w, h, lg(x0, 0, x0 + w, 0, warmLeft ? [[0, 'rgba(255,214,160,.13)'], [1, 'rgba(120,140,175,.13)']] : [[0, 'rgba(120,140,175,.12)'], [1, 'rgba(255,214,160,.12)']])));
  const foot = (x0, x1, yb, h = 16, a = .42) => atop(() => rect(x0, yb - h, x1 - x0, h, lg(0, yb - h, 0, yb, [[0, 'rgba(25,32,24,0)'], [1, `rgba(25,32,24,${a})`]])));   /* the contact shadow */
  const win = (cx, y0, w, h, pane = '#3b4550', bar = 'rgba(235,240,245,.55)', sur = null) => { if (sur) rect(cx - w / 2 - 3, y0 - 3, w + 6, h + 6, sur); rect(cx - w / 2, y0, w, h, pane, 1.6); x.fillStyle = bar; x.fillRect(cx - .8, y0 + 2, 1.6, h - 4); x.fillRect(cx - w / 2 + 2, y0 + h * .45, w - 4, 1.6); };
  const chim = (cx, yb, h, w, col) => { rect(cx - w / 2, yb - h, w, h, col, 3); rect(cx - w / 2 - 2, yb - h - 4, w + 4, 5, col, 2.5); for (let k = 0; k < Math.max(1, Math.round(w / 9)); k++) rect(cx - w / 2 + 3 + k * 8, yb - h - 11, 5, 7, '#9a6b52', 1.5); };
  { /* ---- ra (0, 0, 760 x 300): the R&A clubhouse - a heavy grey-cream sandstone block, two storeys over a raised base, slate roofs, six chimneys, the great bay window
       to the 1st tee and the 18th, the iron balcony along the first floor, the clock gable */
    x.save(); const yb = 300, st = '#d6cfbb', stL = '#e3dccb', stS = '#b9b19c', sl = '#5b6570', slD = '#48515a';
    poly([[58, 132], [104, 70], [664, 70], [706, 132]], sl, 4); poly([[104, 70], [664, 70], [652, 84], [116, 84]], slD, 0); x.beginPath(); x.moveTo(104, 70); x.lineTo(664, 70); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
    for (const [cx, h] of [[150, 46], [236, 40], [330, 44], [430, 44], [518, 40], [640, 46]]) chim(cx, 86, h, 22, stS);
    rect(46, 132, 668, yb - 132, st, 5); cast(46, 132, 668, yb - 132); rect(42, 124, 676, 12, stL, 3.5);   /* the walls, the cornice */
    rect(42, 270, 676, 30, stS, 3);   /* the raised base */
    poly([[22, 300], [22, 112], [104, 36], [186, 112], [186, 300]], stL, 5); x.beginPath(); x.arc(104, 82, 12, 0, 7); x.fillStyle = '#3b4550'; x.fill(); x.lineWidth = 3; x.stroke(); cast(22, 112, 164, 188, true);
    for (const y0 of [146, 214]) for (const cx of [58, 104, 150]) win(cx, y0, 20, 46, '#3b4550', undefined, stL);
    poly([[552, 132], [612, 40], [672, 132]], stL, 5); x.beginPath(); x.arc(612, 96, 17, 0, 7); x.fillStyle = '#f3efe3'; x.fill(); x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(612, 96); x.lineTo(612, 84); x.moveTo(612, 96); x.lineTo(621, 99); x.lineWidth = 2.5; x.stroke();
    for (const cx of [222, 262, 520, 560, 600, 640, 680]) { win(cx, 146, 20, 48, '#3b4550', undefined, stL); win(cx, 216, 22, 50, '#3b4550', undefined, stL); }
    rect(286, 196, 10, 104, stS); rect(474, 196, 10, 104, stS);   /* the bay's returns, in shade */
    rect(296, 116, 178, 184, stL, 5); cast(296, 116, 178, 184, true); rect(292, 106, 186, 12, stL, 3); for (let bx = 298; bx < 472; bx += 8) { x.fillStyle = INK; x.fillRect(bx, 108, 2, 9); }   /* the bay, its balustrade */
    for (const cx of [326, 385, 444]) { win(cx, 134, 34, 56, '#34404c', 'rgba(235,240,245,.6)'); win(cx, 214, 34, 66, '#34404c', 'rgba(235,240,245,.6)'); }
    x.lineWidth = 3; x.strokeStyle = '#24292e'; x.beginPath(); x.moveTo(196, 197); x.lineTo(712, 197); x.moveTo(196, 206); x.lineTo(712, 206); x.stroke(); x.lineWidth = 1.6; x.beginPath(); for (let bx = 198; bx < 712; bx += 6) { if (bx > 288 && bx < 486) continue; x.moveTo(bx, 197); x.lineTo(bx, 206); } x.stroke();   /* the iron railing */
    x.restore(); foot(20, 720, yb, 18, .45); }
  { /* ---- hg (780, 0, 440 x 520): the Hamilton Grand - red sandstone, seven floors, a steep slate mansard with two rows of dormers, the round corner turret with its pointed cap */
    x.save(); x.translate(780, 0); const yb = 520, rd = '#a64c3b', rL = '#bf6550', rS = '#86392c', sl = '#525c66';
    for (const cx of [150, 250, 350, 405]) chim(cx, 80, 52, 20, rd);
    poly([[78, 168], [104, 66], [408, 66], [432, 168]], sl, 4); rect(104, 60, 304, 8, '#3f474f', 3);
    for (let k = 0; k < 7; k++) { const cx = 122 + k * 44; poly([[cx - 12, 160], [cx - 12, 126], [cx, 112], [cx + 12, 126], [cx + 12, 160]], '#e8e6e0', 3); rect(cx - 7, 130, 14, 24, '#3b4550'); }
    for (let k = 0; k < 6; k++) { const cx = 144 + k * 44; rect(cx - 8, 80, 16, 22, '#e8e6e0', 2.5); rect(cx - 5, 84, 10, 15, '#3b4550'); }
    rect(70, 168, 362, yb - 168, rd, 5); rect(404, 168, 28, yb - 168, rS); cast(70, 168, 334, yb - 168, true);   /* the walls; the side return in shade */
    for (const y0 of [168, 222, 276, 330, 384, 438]) rect(68, y0, 366, 5, rL, 1.5);   /* the floor bands */
    for (const bx of [176, 296]) { rect(bx, 222, 40, 270, rL, 3); rect(bx + 34, 222, 6, 270, rS); }   /* two oriels */
    for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) { const cx = 112 + k * 44, y0 = 180 + r * 54; win(cx, y0, 18, 36, '#3a2f30', 'rgba(240,230,220,.5)'); }
    for (let k = 0; k < 7; k++) { const cx = 112 + k * 44; x.beginPath(); x.moveTo(cx - 12, 512); x.lineTo(cx - 12, 466); x.arc(cx, 466, 12, Math.PI, 0); x.lineTo(cx + 12, 512); x.closePath(); x.fillStyle = '#3a2f30'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); }
    rect(6, 128, 92, yb - 128, lg(6, 0, 98, 0, [[0, rL], [.45, rd], [1, rS]]), 5);   /* the turret, round */
    for (let r = 0; r < 7; r++) win(44, 150 + r * 52, 16, 32, '#3a2f30', 'rgba(240,230,220,.5)');
    rect(2, 120, 100, 10, rL, 3); poly([[0, 124], [52, 18], [104, 124]], lg(0, 0, 104, 0, [[0, '#f1f3f4'], [.5, '#d7dde0'], [1, '#aab3b9']]), 4);
    x.beginPath(); x.moveTo(52, 18); x.lineTo(52, 2); x.lineWidth = 3.5; x.strokeStyle = INK; x.stroke(); x.restore(); x.save(); x.translate(780, 0); foot(0, 436, yb, 20, .45); x.restore(); }
  { /* ---- ob (1240, 0, 80 x 330): the Martyrs' Monument - a slim obelisk on its plinth, lit on its left face */
    x.save(); x.translate(1240, 0); rect(10, 300, 60, 30, '#cfc1a3', 3.5); rect(18, 288, 44, 14, '#d8ccb0', 3); poly([[28, 288], [36, 58], [44, 58], [44, 288]], '#e2d7bf', 0); poly([[44, 288], [44, 58], [46, 58], [54, 288]], '#c2b496', 0);
    poly([[28, 288], [36, 58], [46, 58], [54, 288]], null, 3.5); poly([[36, 58], [41, 30], [46, 58]], '#dcd0b6', 3); x.restore(); x.save(); x.translate(1240, 0); foot(6, 74, 330, 10, .4); x.restore(); }
  { /* ---- sk (0, 540, 1400 x 200): the old town far off, hazy, low contrast: roofs, St Salvator's tower and spire, St Rule's tower, the cathedral's east gable */
    x.save(); x.translate(0, 540); const yb = 200, f = '#c4ccd4', f2 = '#b8c1ca', ink = '#a2adb8';
    for (let bx = 0; bx < 1400;) { const bw = 40 + R() * 70, h = 26 + R() * 34, top = yb - h; poly([[bx, yb], [bx, top], [bx + bw * .5, top - 10 - R() * 8], [bx + bw, top], [bx + bw, yb]], R() < .5 ? f : f2, 2, ink); if (R() < .6) rect(bx + bw * .7, top - 16, 8, 12, f2, 1.5, ink); bx += bw * (.8 + R() * .15); }
    rect(880, 70, 40, 130, f2, 2.5, ink); poly([[876, 72], [900, 0], [924, 72]], f2, 2.5, ink); rect(894, 96, 12, 18, '#a9b3bd');   /* St Salvator's */
    rect(1120, 52, 30, 148, f2, 2.5, ink);   /* St Rule's tower */
    for (const tx of [1210, 1262]) { rect(tx, 60, 16, 140, f2, 2.5, ink); poly([[tx, 62], [tx + 8, 40], [tx + 16, 62]], f2, 2.5, ink); } rect(1226, 96, 36, 104, f, 2.5, ink); x.beginPath(); x.ellipse(1244, 118, 9, 16, 0, 0, 7); x.fillStyle = '#aeb8c2'; x.fill();   /* the cathedral's east gable, its turrets */
    atop(() => rect(0, 0, 1400, yb, 'rgba(214,224,232,.32)')); x.restore(); }
  { /* ---- tr (0, 760, 2048 x 220): The Links' terrace, the green end at the left: three- and four-storey stone townhouses, each its own shade, gables, dormers, bays, chimney stacks;
       the Rusacks, a bigger five-storey sandstone block with its clock, near the 18th green */
    x.save(); x.translate(0, 760); const yb = 220, PAL = ['#c4a676', '#b99b6e', '#cfc0a2', '#a8a49b', '#c8ad80', '#b7ad9c', '#d6cbb3', '#9d998f', '#bfa47a', '#cbb995'], sl = ['#56616b', '#4f5963', '#5e6973'];
    const house = (bx, bw, n, col) => { const sh = 31, top = yb - n * sh - 6, kind = R(), rh = 24 + R() * 8, slc = sl[Math.floor(R() * sl.length)];
      if (kind < .32) { poly([[bx + 2, top], [bx + 8, top - rh * .7], [bx + bw - 8, top - rh * .7], [bx + bw - 2, top]], slc, 3); poly([[bx + bw * .18, top], [bx + bw * .5, top - rh * 1.25], [bx + bw * .82, top]], col, 3.5); win(bx + bw * .5, top - rh * .62, 10, 16); }   /* a front gable */
      else { poly([[bx + 2, top], [bx + 10, top - rh], [bx + bw - 10, top - rh], [bx + bw - 2, top]], slc, 3); if (kind < .75) for (let k = 0, nd = bw > 70 ? 2 : 1; k < nd; k++) { const cx = bx + bw * (nd === 1 ? .5 : .3 + k * .4); poly([[cx - 9, top - 2], [cx - 9, top - rh * .62], [cx, top - rh * .86], [cx + 9, top - rh * .62], [cx + 9, top - 2]], '#e6e3db', 2.5); rect(cx - 5, top - rh * .58, 10, 12, '#3b4550'); } }
      chim(bx + 6, top - rh * .55, 26 + R() * 10, 14, col); rect(bx, top, bw, yb - top, col, 3.5); cast(bx, top, bw, yb - top, R() < .5); rect(bx - 1, top - 3, bw + 2, 5, 'rgba(255,255,255,.25)');
      const bay = R() < .55 && bw > 56, cols = bw > 76 ? 3 : 2;
      for (let s = 0; s < n; s++) for (let k = 0; k < cols; k++) { const cx = bx + bw * (k + .5) / cols, y0 = top + 8 + s * sh; if (s === n - 1 && k === 0) { rect(cx - 7, y0 + 2, 14, sh - 4, '#3a3f45', 1.5); continue; } win(cx, y0, 11, 19); }   /* the door at the foot */
      if (bay) { const bwb = bw * .42, cx = bx + bw * .62, y0 = yb - 2 * sh - 6; rect(cx - bwb / 2, y0, bwb, 2 * sh + 6, col, 3); rect(cx - bwb / 2, y0, 4, 2 * sh + 6, 'rgba(40,50,60,.25)'); rect(cx + bwb / 2 - 4, y0, 4, 2 * sh + 6, 'rgba(40,50,60,.25)'); rect(cx - bwb / 2 - 2, y0 - 4, bwb + 4, 5, 'rgba(255,255,255,.35)', 1.5);
        for (let s = 0; s < 2; s++) win(cx, y0 + 6 + s * sh, bwb * .55, 20); } };
    for (let bx = 0; bx < CW;) {
      if (bx >= 800 && bx < 1120) { const x0 = 815, x1 = 1120, n = 5, sh = 31, top = yb - n * sh - 6, col = '#cbb58c'; if (bx < x0) { house(bx, x0 - bx, 3, PAL[Math.floor(R() * PAL.length)]); }   /* the Rusacks */
        poly([[x0 + 2, top], [x0 + 16, top - 30], [x1 - 16, top - 30], [x1 - 2, top]], '#56616b', 3); for (let k = 0; k < 7; k++) { const cx = x0 + 30 + k * 40; poly([[cx - 9, top - 2], [cx - 9, top - 20], [cx, top - 28], [cx + 9, top - 20], [cx + 9, top - 2]], '#e6e3db', 2.5); rect(cx - 5, top - 18, 10, 12, '#3b4550'); }
        for (const cx of [x0 + 18, x0 + 120, x1 - 120, x1 - 18]) chim(cx, top - 22, 30, 16, col);
        rect(x0, top, x1 - x0, yb - top, col, 4.5); cast(x0, top, x1 - x0, yb - top); rect(x0 - 2, top - 4, x1 - x0 + 4, 7, '#d8c6a2', 3);
        poly([[x0 + 120, top], [x0 + 152, top - 52], [x0 + 184, top]], col, 4); x.beginPath(); x.arc(x0 + 152, top - 22, 11, 0, 7); x.fillStyle = '#f3efe3'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(x0 + 152, top - 22); x.lineTo(x0 + 152, top - 29); x.moveTo(x0 + 152, top - 22); x.lineTo(x0 + 157, top - 20); x.stroke();
        for (const bxx of [x0 + 34, x1 - 70]) { rect(bxx, top + 2, 36, yb - top - 2, '#d4bf98', 3); rect(bxx + 32, top + 2, 4, yb - top - 2, 'rgba(40,50,60,.25)'); }
        for (let s = 0; s < n; s++) for (let k = 0; k < 13; k++) { const cx = x0 + 14 + k * 23.5, y0 = top + 8 + s * sh; win(cx, y0, 11, 19); }
        bx = x1; continue; }
      const bw = 52 + R() * 36, n = R() < .62 ? 3 : 4; house(bx, Math.min(bw, CW - bx), n, PAL[Math.floor(R() * PAL.length)]); bx += bw; }
    foot(0, CW, yb, 14, .45); x.restore(); }
  return { c, REG: { ra: [0, 0, 760, 300], hg: [780, 0, 440, 520], ob: [1240, 0, 80, 330], sk: [0, 540, 1400, 200], tr: [0, 760, 2048, 220] }, CW, CH }; }
const LAB_SAW_STANDS = true; /* lab refine, Sawgrass 17 (Neil's photos): d.LAB.stands - the tournament hospitality pavilions and tents round the 17th as painted cards (white two-tier pavilions with rails over a navy skirt, peaked white marquees; no logos or text): one atlas, one draw, 2 triangles each. false = none */
function labSawStands() { /* LAB_SAW_STANDS: S.quads [{ img: 'pav' | 'tent', a: [u, v], b: [u, v], h (yd) }] */
  const S = AUGD.LAB.stands, CW = 1024, CH = 512, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'), INKC = '#1d2a3a'; x.lineJoin = 'round';
  const rect = (x0, y0, w, h, f, lw) => { x.fillStyle = f; x.fillRect(x0, y0, w, h); if (lw) { x.lineWidth = lw; x.strokeStyle = INKC; x.strokeRect(x0, y0, w, h); } };
  { /* pav (0, 0, 1024 x 256): a two-tier pavilion - navy skirt, open lower deck with a crowd, white rail, upper deck under a row of white peaked roofs */
    const yb = 252; rect(6, 150, 1012, yb - 150, '#23324a', 3); for (let i = 0; i < 1012; i += 6) { x.fillStyle = ['#e8e2d6', '#3b5d8a', '#cfd8e0', '#9db6cf', '#f2efe6', '#5d7da6'][(i * 7) % 6]; x.fillRect(10 + i, 160 + (i % 4), 4, 10); } /* the lower deck's crowd */
    rect(6, 96, 1012, 54, '#f4f2ec', 3); for (let i = 0; i < 1012; i += 5) { x.fillStyle = ['#ffffff', '#2f4a70', '#d8d2c4', '#7f9fc3', '#e7e2d8'][(i * 3) % 5]; x.fillRect(10 + i, 104 + (i % 3), 3, 9); } rect(6, 118, 1012, 6, '#ffffff', 1.5); for (let i = 6; i <= 1018; i += 24) { x.fillStyle = '#ffffff'; x.fillRect(i, 118, 2, 32); }
    for (let i = 6; i < 1018; i += 128) { x.beginPath(); x.moveTo(i, 96); x.lineTo(i + 64, 40); x.lineTo(i + 128, 96); x.closePath(); x.fillStyle = '#fbfaf6'; x.fill(); x.lineWidth = 3; x.strokeStyle = INKC; x.stroke(); x.beginPath(); x.moveTo(i + 64, 40); x.lineTo(i + 64, 96); x.strokeStyle = 'rgba(120,130,150,.45)'; x.lineWidth = 2; x.stroke(); }
    rect(6, 96, 1012, 4, '#dfe4ea', 0); for (let i = 6; i <= 1018; i += 128) { x.fillStyle = '#ffffff'; x.fillRect(i - 2, 96, 4, 156); x.strokeStyle = INKC; x.lineWidth = 1.2; x.strokeRect(i - 2, 96, 4, 156); }
    const gr = x.createLinearGradient(0, yb - 18, 0, yb); gr.addColorStop(0, 'rgba(20,28,24,0)'); gr.addColorStop(1, 'rgba(20,28,24,.45)'); x.fillStyle = gr; x.fillRect(6, yb - 18, 1012, 18); }
  { /* tent (0, 256, 512 x 256): a peaked white marquee with open sides and its shadow */
    const y0 = 256, yb = y0 + 250; rect(8, y0 + 120, 496, yb - (y0 + 120), '#e9edf0', 3); x.fillStyle = 'rgba(40,52,70,.55)'; x.fillRect(14, y0 + 150, 484, yb - (y0 + 150) - 4);
    for (let i = 8; i < 504; i += 124) { x.beginPath(); x.moveTo(i, y0 + 120); x.lineTo(i + 62, y0 + 50); x.lineTo(i + 124, y0 + 120); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 3; x.strokeStyle = INKC; x.stroke(); }
    for (let i = 8; i <= 504; i += 62) { x.fillStyle = '#ffffff'; x.fillRect(i - 2, y0 + 120, 4, yb - (y0 + 120)); } }
  const REG = { pav: [0, 0, 1024, 256], tent: [0, 256, 512, 256] }, tex = new THREE.CanvasTexture(c); tex.anisotropy = Math.min(4, maxAniso);
  const P = [], U = [], I = []; let q = 0;
  for (const Q of S.quads || []) { const R = REG[Q.img]; if (!R) continue; const a = Q.a, b = Q.b, h = Q.h || 8, y0 = Math.min(groundHeight(...a), groundHeight(...b)) - .3;
    for (const [p, s, t] of [[a, 0, 0], [b, 1, 0], [b, 1, 1], [a, 0, 1]]) { P.push(p[0], y0 + t * h, -p[1]); U.push((R[0] + s * R[2]) / CW, 1 - (R[1] + (1 - t) * R[3]) / CH); } I.push(q, q + 1, q + 2, q, q + 2, q + 3); q += 4; }
  if (!q) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .1, side: THREE.DoubleSide })); m.userData.ink = false; m.name = 'labSawStands'; HS.add(m); }
function* buildBridgesG(sl) { if (LAB_SAW_STANDS && AUGD && AUGD.LAB && AUGD.LAB.stands) labSawStands(); /* LAB_SAW_STANDS */ if (AUGD && AUGD.LAB) labSAScene(); /* lab (St Andrews 18): LAB.fence, LAB.townCards */ if (AUGD && AUGD.BRIDGE) for (const B of AUGD.BRIDGE) { if (sl) yield; /* SLICE_MORE (sl): a pause before each bridge and between its parts (the same numbers in the same order) */
  if (B.slab) { if (AUG_SARAZEN === true) buildSlab(B); continue; } /* AUG_SARAZEN: a flat slab bridge (15's Sarazen) has its own builder */
  const [A, Z] = [B.pts[0], B.pts[B.pts.length - 1]], du = Z[0] - A[0], dv = Z[1] - A[1], L = Math.hypot(du, dv), fu = du / L, fv = dv / L, ru = fv, rv = -fu; /* along the bridge, and its right */
  const NS = 30, hw = 1.4, pw = .28, ph = B.ph ?? .24, gA = groundHeight(A[0], A[1]), gZ = groundHeight(Z[0], Z[1]), st = [];
  for (let i = 0; i <= NS; i++) { const t = i / NS, u = A[0] + du * t, v = A[1] + dv * t; let lo = 1e9; for (const x of [-hw, 0, hw]) lo = Math.min(lo, groundHeight(u + ru * x, v + rv * x));
    const top = Math.max(lo + .1, lerp(gA, gZ, t) + .05 + (B.rise ?? 1.3) * Math.sin(Math.PI * t)); st.push({ t, u, v, bot: lo - .4, top, wet: AUGD.wAt(u, v) > -.5, hc: AUGD.hAt(u, v) }); }
  const wetS = st.filter(q => q.wet), yw = wetS.length ? wetS.reduce((a, q) => a + q.hc, 0) / wetS.length - .16 : -1e9; /* the creek's surface: the level of its edge */
  for (const q of st) if (q.wet) q.bot = Math.max(q.bot, yw); /* over the water the walls stop at its surface: the reflection carries on below */ if (sl) yield;
  const yLo = Math.min(...st.map(q => q.bot)), yHi = Math.max(...st.map(q => q.top)) + ph, yn = y => (y - yLo) / (yHi - yLo);
  /* the atlas: stone face with its arches (top), turf (bottom left), plain stone (bottom right) */
  const c = document.createElement('canvas'), RX = B.rubble ? 4 : 1, RY = B.rubble ? 2 : 1; c.width = 512 * RX; c.height = 256 * RY; const FH = 160, face = function* (g) { const Rs = rng(31); if (B.rubble) g.setTransform(RX, 0, 0, RY, 0, 0); /* (TEX_WORKER2: the atlas's painting, on c or written down for the worker) */ /* (B.rubble, 12's AUG12_BRIDGE2: 4x2 the pixels, same 512 x 256 layout) */
  g.fillStyle = B.mortar || '#8f8068'; g.fillRect(0, 0, 512, 256); /* mortar; then coursed stone blocks in warm greys and tans, each with a lit top edge */
  const STONE = B.stone || ['#c9b796', '#bba98a', '#d3c3a3', '#b3a589', '#c4b08c', '#a99a80']; /* (B.stone / mortar / rim: 13's bridges, a weathered grey-brown) */
  if (B.rubble) { const pu = 512 / L, pv = FH / (yHi - yLo), sz = B.rubble, LT = B.lite || STONE; /* rubble (AUG12_BRIDGE2): rounded fieldstones about sz yd across, dark with a few light ones, in dark mortar; px per yd along (pu) and up (pv) so they come out round on the bridge */ for (let y = 0, ry0 = 0; y < 262; y += sz * pv * .78) { if (sl && ++ry0 % 4 === 0) yield; for (let x = -Rs() * sz * pu; x < 518; x += sz * pu * (.78 + Rs() * .3)) { const rx = sz * pu * (.4 + Rs() * .16), ry = sz * pv * (.32 + Rs() * .12), cx = x + (Rs() - .5) * rx * .4, cy = y + (Rs() - .5) * ry * .5, lt = Rs() < (B.light ?? .2), a0 = Rs() * 6.28; g.fillStyle = lt ? LT[(Rs() * LT.length) | 0] : STONE[(Rs() * STONE.length) | 0]; g.beginPath(); for (let k = 0; k < 7; k++) { const a = a0 + k * .8976, j = .78 + Rs() * .3; g.lineTo(cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j); } g.closePath(); g.fill(); g.fillStyle = lt ? 'rgba(255,250,235,.3)' : 'rgba(255,240,215,.16)'; g.beginPath(); g.ellipse(cx - rx * .12, cy - ry * .3, rx * .62, ry * .4, 0, 0, 7); g.fill(); } } } else for (let y = 0, row = 0; y < 256; y += 10, row++) for (let x = -Rs() * 20; x < 512; ) { const w = 14 + Rs() * 16; g.fillStyle = STONE[(Rs() * STONE.length) | 0]; g.fillRect(x + 1, y + 1, w - 2, 8); g.fillStyle = 'rgba(255,248,230,.35)'; g.fillRect(x + 1, y + 1, w - 2, 1.5); g.fillStyle = 'rgba(60,48,32,.25)'; g.fillRect(x + 1, y + 7.5, w - 2, 1.5); x += w; }
  const nA = B.arches || 3; for (let k = 0; k < nA; k++) { const tc = .5 + (k - (nA - 1) / 2) * (B.as ?? .19), q = st[Math.round(tc * NS)], aw = B.aw ?? .07, top = yn(q.bot + (q.top - q.bot) * (B.ah ?? .72)), base = yn(q.bot + .1), x0 = (tc - aw) * 512, x1 = (tc + aw) * 512, yb = FH * (1 - base), yt = FH * (1 - top), rx = (x1 - x0) / 2, ry = B.ar ? Math.min(rx * FH / (yHi - yLo) * L / 512 * B.ar, yb - yt) : rx * .9; /* B.ar (AUG12_BRIDGE2): the arch's rise as a share of its half-span on the bridge itself */
    g.beginPath(); g.moveTo(x0, yb); g.lineTo(x0, yt + ry); g.ellipse((x0 + x1) / 2, yt + ry, rx, ry, 0, Math.PI, 0); g.lineTo(x1, yb); g.closePath(); g.fillStyle = '#1d2a1a'; g.fill(); /* the dark opening */
    g.lineWidth = 6; g.strokeStyle = B.rim || '#8d7a5c'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#1d2a1a'; g.stroke(); }
  if (wetS.length) { const yr = FH * (1 - yn(yw)); const mg = g.createLinearGradient(0, yr - 16, 0, yr); mg.addColorStop(0, 'rgba(62,92,40,0)'); mg.addColorStop(1, 'rgba(62,92,40,.6)'); g.fillStyle = mg; g.fillRect(0, yr - 16, 512, 16); } /* moss and damp at the waterline */
  g.fillStyle = '#1d2a1a'; g.fillRect(0, 0, 512, 4); /* inked top edge of the face */
  g.fillStyle = (LAB_SA_DECK && AUGD.LAB && B.turf) || '#61a53d'; g.fillRect(0, FH, 256, 256 - FH); for (let i = 0; i < 700; i++) { g.fillStyle = Rs() < .5 ? 'rgba(40,95,35,.3)' : 'rgba(170,215,110,.25)'; g.fillRect(Rs() * 256, FH + Rs() * (256 - FH), 2, 5); } /* the deck's grass: a shade under the fairway paint (the deck is lit, the ground isn't); tuned so the lit deck reads as the fairway beside it */ if (LAB_BRIDGE && B.deck && AUGD && AUGD.LAB && AUGD.LAB.bridgeDeck) { g.fillStyle = B.deck; g.fillRect(0, FH, 256, 256 - FH); for (let x = 0; x < 256; x += 5) { g.fillStyle = 'rgba(70,62,50,.3)'; g.fillRect(x, FH, 1, 256 - FH); g.fillStyle = 'rgba(255,252,240,.3)'; g.fillRect(x + 1, FH, 1, 256 - FH); } } /* LAB_BRIDGE: a pale plank deck (B.deck) over the turf */
  }; const tj = TEX_WORKER2 ? yield* twPaintG(c, face) : (yield* face(c.getContext('2d')), null); /* TEX_WORKER2 */
  if (sl) yield; const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; if (tj) MAPW.twOn(tex, tj);
  const prof = q => [[-hw, q.bot], [hw, q.bot], [hw, q.top + ph], [hw - pw, q.top + ph], [hw - pw, q.top], [-hw + pw, q.top], [-hw + pw, q.top + ph], [-hw, q.top + ph]];
  const KIND = ['plain', 'face', 'plain', 'plain', 'turf', 'plain', 'plain', 'face'], uvOf = (kind, t, y, side) => kind === 'face' ? [side ? 1 - t : t, 1 - FH / 256 * (1 - yn(y))] : kind === 'turf' ? [t * .5, .1 + .2 * side] : [.5 + t * .5, .1 + .2 * side];
  const at = (q, x, y, e = 0) => new THREE.Vector3(q.u + ru * x, y, -(q.v + rv * x));
  const build = e => { const pos = [], uv = [], off = P => P.map(([x, y], i) => { if (!e) return [x, y]; const a = P[(i + 7) % 8], b = P[(i + 1) % 8], n1 = [a[1] - y, x - a[0]], n2 = [y - b[1], b[0] - x], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1; return [x - (n1[0] / l1 + n2[0] / l2) * e * .5, y - (n1[1] / l1 + n2[1] / l2) * e * .5]; });
    for (let i = 0; i < NS; i++) { const q0 = st[i], q1 = st[i + 1], P0 = off(prof(q0)), P1 = off(prof(q1));
      for (let k = 0; k < 8; k++) { const k2 = (k + 1) % 8, a = at(q0, ...P0[k]), bb = at(q0, ...P0[k2]), cc = at(q1, ...P1[k2]), d = at(q1, ...P1[k]), side = k === 7 ? 1 : 0;
        const ua = uvOf(KIND[k], q0.t, P0[k][1], side), ub = uvOf(KIND[k], q0.t, P0[k2][1], side), uc = uvOf(KIND[k], q1.t, P1[k2][1], side), ud = uvOf(KIND[k], q1.t, P1[k][1], side);
        for (const [p, w] of [[a, ua], [cc, uc], [bb, ub], [a, ua], [d, ud], [cc, uc]]) { pos.push(p.x, p.y, p.z); uv.push(w[0], w[1]); } } }
    for (const [q, fwd] of [[st[0], -1], [st[NS], 1]]) { const P = off(prof(q)), tri = THREE.ShapeUtils.triangulateShape(P.map(([x, y]) => new THREE.Vector2(x, y)), []); /* end caps, wound to face out along the bridge */
      for (const [i0, i1, i2] of tri) { let T = [i0, i1, i2]; const p0 = at(q, ...P[T[0]]), p1 = at(q, ...P[T[1]]), p2 = at(q, ...P[T[2]]), n = p1.clone().sub(p0).cross(p2.clone().sub(p0)); if ((n.x * fu - n.z * fv) * fwd < 0) T = [T[0], T[2], T[1]];
        for (const j of T) { const p = at(q, ...P[j]); pos.push(p.x, p.y, p.z); uv.push(.75, .1); } } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); return geo; };
  const g0 = build(0); if (sl) yield; const m = new THREE.Mesh(g0, toon(0xffffff, { map: tex })), ink = new THREE.Mesh(build(.09), inkMat); m.userData.bridge = B.name; HS.add(m, ink);
  if (wetS.length) { /* its reflection in the creek, faked: the bridge mirrored under the water's surface, drawn straight after the ground (no extra pass, no
       render target) and only where the view ray meets the creek (a small water mask); darker and bluer, broken by a few wavy streaks */
    if (sl) yield; const rg = build(0), P = rg.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 2 * yw - P.getY(i)); rg.computeVertexNormals(); if (sl) yield;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const q of st) { u0 = Math.min(u0, q.u); u1 = Math.max(u1, q.u); v0 = Math.min(v0, q.v); v1 = Math.max(v1, q.v); } u0 -= 8; u1 += 8; v0 -= 8; v1 += 8;
    const MW = Math.ceil(u1 - u0) * 2, MH = Math.ceil(v1 - v0) * 2, md = new Uint8Array(MW * MH * 4); for (let j = 0; j < MH; j++) { if (sl && j && j % 24 === 0) yield; for (let i = 0; i < MW; i++) { const k = (j * MW + i) * 4, w = AUGD.wAt(u0 + (i + .5) / 2, v1 - (j + .5) / 2) > 0 ? 255 : 0; md[k] = md[k + 1] = md[k + 2] = w; md[k + 3] = 255; } }
    const mask = new THREE.DataTexture(md, MW, MH, THREE.RGBAFormat); mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.needsUpdate = true; /* x = u, y = world z (-v): row 0 at the far end */
    const rm = bridgeReflMat(tex, mask, new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0), yw, new THREE.Vector4(A[0], -A[1], fu, -fv)); /* (SHADER_WARM: its shader is set up at launch) */
    const refl = new THREE.Mesh(rg, rm); refl.renderOrder = -1; refl.userData.ink = false; HS.add(refl); /* -1: after the ground (-2 on Augusta), before everything that stands on it */
  }
} }
function buildSlab(B) { /* AUG_SARAZEN (refine_aug2): a flat stone span along a pond's edge, 15's Sarazen bridge. A pale flagstone deck just above the water, its stone face down to the water with moss at the waterline, a low coursed sandstone parapet on the land side only (a plain bronze plate near the first end), ends flush with the turf. B.pts run along the water-side face, water on the right. Built as buildBridges' are: one toon mesh on a canvas atlas, its ink hull and its reflection in the water (3 draw calls where on screen) */
  const [A, Z] = [B.pts[0], B.pts[B.pts.length - 1]], du = Z[0] - A[0], dv = Z[1] - A[1], L = Math.hypot(du, dv), fu = du / L, fv = dv / L, ru = fv, rv = -fu; /* along it, and its right (the water) */
  const W = B.w ?? 2.6, pw = B.pw ?? .5, ph = B.ph ?? 1, NS = Math.max(8, Math.round(L)), st = [];
  for (let i = 0; i <= NS; i++) { const t = i / NS, u = A[0] + du * t, v = A[1] + dv * t; let hi = -1e9, lo = 1e9; for (const x of [-W - pw - .2, -W, -W * .5, -.4]) { const g = groundHeight(u + ru * x, v + rv * x); if (x >= -W) hi = Math.max(hi, g); lo = Math.min(lo, g); }
    const wu = u + ru * .8, wv = v + rv * .8; st.push({ t, u, v, hi, lo, wet: AUGD.wAt(wu, wv) > .3, hc: AUGD.hAt(wu, wv) }); }
  const wetS = st.filter(q => q.wet), yw = (wetS.length ? wetS.reduce((a, q) => a + q.hc, 0) / wetS.length : Math.min(...st.map(q => q.lo))) - .16; /* the pond's surface: the level of its edge (as buildBridges) */
  for (const q of st) q.t0 = Math.max(q.hi + .03, yw + (B.lift ?? .3)); /* the deck: on the turf at its ends, a little above the water along it */
  st.forEach((q, i) => { q.top = Math.max(q.hi + .03, (st[Math.max(0, i - 1)].t0 + 2 * q.t0 + st[Math.min(NS, i + 1)].t0) / 4); q.bw = yw - .35; q.bl = q.lo - .4; });
  const tm = st.reduce((a, q) => a + q.top, 0) / st.length;
  /* the atlas (1024 x 512, ~60 px a yd both ways): A (y 0-64) the parapet's inner face, B (64-192) its outer face, C (192-256) the face to the water, D (256-424) the deck's flagstones, E (424-512) the parapet's cap */
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), Rs = rng(151);
  const TAN = B.stone || ['#d4bf9c', '#c8b08a', '#dccbad', '#bca37f', '#cfb994', '#b39a78', '#e0d2b8', '#c2a888'], DARK = ['#9c8b6c', '#8c7c60', '#a5937a', '#857558'];
  const courses = (y0, y1, h0, h1, lit, P = TAN) => { for (let y = y0; y < y1 - .5; ) { const h = Math.min(y1 - y, h0 + Rs() * (h1 - h0)); for (let x = -Rs() * 30; x < 1024; ) { const w = h * (1.2 + Rs() * 3.8); g.fillStyle = P[(Rs() * P.length) | 0]; g.fillRect(x + .8, y + .8, w - 1.6, h - 1.6); const tn = Rs(); if (tn < .45) { g.fillStyle = tn < .25 ? 'rgba(96,72,44,.22)' : 'rgba(255,246,226,.18)'; g.fillRect(x + .8, y + .8, w - 1.6, h - 1.6); } g.fillStyle = 'rgba(255,250,232,' + lit + ')'; g.fillRect(x + .8, y + .8, w - 1.6, 1.2); g.fillStyle = 'rgba(90,70,40,.22)'; g.fillRect(x + .8, y + h - 2, w - 1.6, 1.2); x += w; } y += h; } }; /* coursed stone in even rows, each with a lit top edge */
  g.fillStyle = B.mortar || '#6f604c'; g.fillRect(0, 0, 1024, 512);
  courses(0, 10, 9, 10, .5); courses(10, 64, 6, 10, .35); courses(64, 74, 9, 10, .5); courses(74, 192, 6, 10, .3); /* A and B: a deeper course at the top under the cap */
  if (B.plate != null) { const x0 = (B.plate ? .905 : .035) * 1024, x1 = x0 + 60, y0 = 10, y1 = 46; g.fillStyle = '#3f2c1c'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); const pg = g.createLinearGradient(x0, y0, x1, y1); pg.addColorStop(0, '#9a7246'); pg.addColorStop(1, '#6b4a2b'); g.fillStyle = pg; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.strokeStyle = 'rgba(255,226,170,.35)'; g.lineWidth = 1.5; g.strokeRect(x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6); } /* the bronze plate: plain, no text */
  const yl = 194 + (tm - yw) * 64; courses(194, 256, 5, 8, .15, DARK); g.fillStyle = '#e2d3b0'; g.fillRect(0, 192, 1024, 9); g.fillStyle = 'rgba(255,252,238,.5)'; g.fillRect(0, 192, 1024, 1.5); g.fillStyle = 'rgba(60,46,28,.55)'; g.fillRect(0, 200, 1024, 1.5); /* C: the deck slab's thick pale edge over darker, weathered stone */
  { const mg = g.createLinearGradient(0, yl - 9, 0, yl + 3); mg.addColorStop(0, 'rgba(70,104,44,0)'); mg.addColorStop(.75, 'rgba(70,104,44,.85)'); mg.addColorStop(1, 'rgba(38,58,28,.9)'); g.fillStyle = mg; g.fillRect(0, yl - 9, 1024, 12); g.fillStyle = 'rgba(38,52,30,.55)'; g.fillRect(0, yl + 3, 1024, 256 - yl); } /* the moss line at the waterline, damp below */
  for (let y = 258; y < 424; ) { const h = Math.min(424 - y, 22 + Rs() * 26); for (let x = -Rs() * 40; x < 1024; ) { const w = 30 + Rs() * 55; g.fillStyle = ['#ddd0b8', '#d2bfa2', '#c9ae92', '#c49c8a', '#b98f80', '#d8c6aa', '#a98e7e', '#cdb9a2', '#b7aa98'][(Rs() * 9) | 0]; g.fillRect(x + 1.2, y + 1.2, w - 2.4, h - 2.4); g.fillStyle = 'rgba(255,250,236,.25)'; g.fillRect(x + 1.2, y + 1.2, w - 2.4, 1.5); x += w; } y += h; } /* D: the deck's flagstones, tan, buff and rose */
  courses(426, 512, 16, 22, .45); /* E: the cap stones */
  g.fillStyle = '#1d2a1a'; g.fillRect(0, 0, 1024, 2); g.fillRect(0, 62, 1024, 2); g.fillRect(0, 192, 1024, 1.5); /* inked edges: the cap's, where the parapet meets the deck, the deck's edge */
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4;
  const prof = q => [[0, q.bw], [0, q.top], [-W, q.top], [-W, q.top + ph], [-W - pw, q.top + ph], [-W - pw, q.bl]], KIND = ['wf', 'dk', 'pi', 'cp', 'po', 'bt']; /* the cross-section (x to the right, counter-clockwise): water face, deck, parapet (inner face, cap, outer face), bottom */
  const V = py => 1 - py / 512, uvOf = (k, t, x, y, q) => k === 'pi' ? [t, V(2 + clamp((q.top + ph - y) / ph, 0, 1) * 60)] : k === 'po' ? [1 - t, V(66 + clamp(q.top + ph - y, 0, 1.9) * 64)] : k === 'wf' ? [t, V(194 + clamp(q.top - y, 0, .95) * 64)] : k === 'dk' ? [t, V(258 + clamp(-x / W, 0, 1) * 164)] : k === 'cp' ? [t, V(432 + clamp((x + W + pw) / pw, 0, 1) * 70)] : [t, V(500)];
  const at = (q, x, y, s) => new THREE.Vector3(q.u + fu * s + ru * x, y, -(q.v + fv * s + rv * x)), N3 = (p, q) => new THREE.Vector3(ru * (q[1] - p[1]), p[0] - q[0], -rv * (q[1] - p[1])); /* an edge's outward normal */
  const build = e => { const pos = [], uv = [], off = P => P.map(([x, y], i) => { if (!e) return [x, y]; const n = P.length, a = P[(i + n - 1) % n], b = P[(i + 1) % n], n1 = [a[1] - y, x - a[0]], n2 = [y - b[1], b[0] - x], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1; return [x - (n1[0] / l1 + n2[0] / l2) * e * .5, y - (n1[1] / l1 + n2[1] / l2) * e * .5]; }), sh = i => e ? (i === 0 ? -e : i === NS ? e : 0) : 0; /* (the ink hull: the profile pushed out, and a little past each end) */
    const tri = (a, b, cc, ua, ub, uc, n) => { const T = b.clone().sub(a).cross(cc.clone().sub(a)).dot(n) < 0 ? [[a, ua], [cc, uc], [b, ub]] : [[a, ua], [b, ub], [cc, uc]]; for (const [p, w] of T) { pos.push(p.x, p.y, p.z); uv.push(w[0], w[1]); } };
    for (let i = 0; i < NS; i++) { const q0 = st[i], q1 = st[i + 1], P0 = off(prof(q0)), P1 = off(prof(q1)), s0 = sh(i), s1 = sh(i + 1);
      for (let k = 0; k < 6; k++) { const k2 = (k + 1) % 6, a = at(q0, ...P0[k], s0), b = at(q0, ...P0[k2], s0), cc = at(q1, ...P1[k2], s1), d = at(q1, ...P1[k], s1), n = N3(P0[k], P0[k2]);
        const ua = uvOf(KIND[k], q0.t, ...P0[k], q0), ub = uvOf(KIND[k], q0.t, ...P0[k2], q0), uc = uvOf(KIND[k], q1.t, ...P1[k2], q1), ud = uvOf(KIND[k], q1.t, ...P1[k], q1); tri(a, b, cc, ua, ub, uc, n); tri(a, cc, d, ua, uc, ud, n); } }
    for (const [i, fwd] of [[0, -1], [NS, 1]]) { const q = st[i], P = off(prof(q)), s = sh(i), nf = new THREE.Vector3(fu * fwd, 0, -fv * fwd), cu = ([x, y]) => [.02 + clamp(-x / (W + pw), 0, 1) * .2, V(66 + clamp(q.top + ph - y, 0, 1.9) * 64)]; /* end caps: coursed stone */
      for (const [i0, i1, i2] of THREE.ShapeUtils.triangulateShape(P.map(([x, y]) => new THREE.Vector2(x, y)), [])) tri(at(q, ...P[i0], s), at(q, ...P[i1], s), at(q, ...P[i2], s), cu(P[i0]), cu(P[i1]), cu(P[i2]), nf); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); return geo; };
  const m = new THREE.Mesh(build(0), toon(0xffffff, { map: tex })), ink = new THREE.Mesh(build(.06), inkMat); m.userData.bridge = B.name; HS.add(m, ink);
  if (wetS.length) { /* its reflection in the pond (buildBridges' own: the mirrored mesh, only where the view ray meets the water) */
    const rg = build(0), P = rg.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 2 * yw - P.getY(i)); rg.computeVertexNormals(); m.geometry.computeBoundingSphere(); rg.boundingSphere = m.geometry.boundingSphere.clone(); /* culled with the bridge itself: no call for it unless the bridge is in view */
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const q of st) for (const x of [0, -W - pw]) { const u = q.u + ru * x, v = q.v + rv * x; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } u0 -= 8; u1 += 8; v0 -= 8; v1 += 8;
    const MW = Math.ceil(u1 - u0) * 2, MH = Math.ceil(v1 - v0) * 2, md = new Uint8Array(MW * MH * 4); for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const k = (j * MW + i) * 4, w = AUGD.wAt(u0 + (i + .5) / 2, v1 - (j + .5) / 2) > 0 ? 255 : 0; md[k] = md[k + 1] = md[k + 2] = w; md[k + 3] = 255; }
    const mask = new THREE.DataTexture(md, MW, MH, THREE.RGBAFormat); mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.needsUpdate = true;
    const refl = new THREE.Mesh(rg, bridgeReflMat(tex, mask, new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0), yw, new THREE.Vector4(A[0], -A[1], fu, -fv))); refl.renderOrder = -1; refl.userData.ink = false; HS.add(refl); }
}
function bridgeReflMat(tex, mask, box, yw, axis) { /* a bridge's reflection in the creek (Augusta 12, 13 and 15). One function, so SHADER_WARM's copy is the very same shader */
  const m = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: TEX_WORKER2 ? null : tex }, mask: { value: mask }, box: { value: box }, yw: { value: yw }, axis: { value: axis } }]), /* (TEX_WORKER2: the map put in after the merge, which copies textures: the reflection samples the bridge's own texture, the same pixels, one upload, not a copy of its canvas made before the worker's picture is in) */
      vertexShader: `varying vec2 vUv; varying vec3 vW;
        #include <fog_pars_vertex>
        void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
        }`,
      fragmentShader: `uniform sampler2D map; uniform sampler2D mask; uniform vec4 box; uniform float yw; uniform vec4 axis; varying vec2 vUv; varying vec3 vW;
        #include <fog_pars_fragment>
        void main(){ if (vW.y > yw) discard; vec3 d = vW - cameraPosition; if (d.y > -1e-4) discard; vec3 Pw = cameraPosition + d * ((yw - cameraPosition.y) / d.y);
          vec2 m = (Pw.xz - box.xy) / box.zw; if (m.x < 0.0 || m.y < 0.0 || m.x > 1.0 || m.y > 1.0 || texture2D(mask, m).r < 0.5) discard;
          vec2 rel = Pw.xz - axis.xy; float along = dot(rel, axis.zw), across = dot(rel, vec2(-axis.w, axis.z));
          float s = fract(across * 0.55 + sin(along * 0.9) * 0.12 + sin(along * 2.3 + across) * 0.05);
          vec3 water = vec3(0.247, 0.698, 0.878), c = texture2D(map, vUv).rgb * vec3(0.62, 0.74, 0.86);
          float k = 0.62 * smoothstep(0.0, 0.1, s) * (1.0 - smoothstep(0.82, 0.9, s) * 0.55) * smoothstep(yw - 3.2, yw - 0.15, vW.y + 0.0 * along); gl_FragColor = vec4(mix(water, c, k), 1.0);
        #include <fog_fragment>
        }`, fog: true, side: THREE.BackSide, depthTest: false, depthWrite: false }); if (TEX_WORKER2) m.uniforms.map.value = tex; return m; }
const SHADER_WARM = true; /* Neil 11-21: the one shader a round meets late (the bridge reflection, Augusta 12) took ~210 ms to set up on an iPhone, mid-round. Set it up once behind the opening titles instead (same shader, so nothing looks different). false = set up when hole 12 is built, as before */
const SHADER_KEEP = []; /* its warm-up material stays alive: dropping it would drop the shader too */
const SHADER_WARM_PLAY = { delay: 2500, per: 1, ms: 4 }; /* v1.57 SHADER_WARM_PLAY (Neil 20 Dec, approved: shader warm-up, nothing visible changes). Census (glprobe: every program link, every hole of all five courses built from home, a round's swing, bunker, pin cam, holed putt and next hole, the tutorial): all but two programs are set up under the loading cover or the intro. The two: the geese's sprite (alphaTest .05: Hunt 9's flock, Osler's, set up by the build of the hole before, mid-round) and the clubhouse flag (cflagMat: Coniferous 18, during 17). Without KHR_parallel_shader_compile (Safari) each links on the main thread inside a build slice. Now the very same materials are set up and drawn once (1-px, as SHADER_WARM_LIT) on a home-screen frame delay ms after the intro's warm-up, one new program a frame (and no more than ms of set-ups that find their program already made), linked first in parallel where the browser can. GL_RESTORE: after a lost context comes back every program is gone; three set up again only what the restored hole draws (ASYNC_COMPILE's kick, with the extension), so SHADER_WARM's, REED_WARM's and these warm copies and any hidden effect in the scene (confetti, splashes, sparks, ...) would link at first use: they are set up again, the same way, on calm frames once the restore is done. null = as v1.56 */
const SWP = { objs: [], q: null, at: 0, al: null, kicked: false, made: false, first: false, runs: 0, n: 0, ms: 0, max: 0 }; /* SHADER_WARM_PLAY: the warm copies (kept: their programs stay), the queue ({ o, own }), when it may start, a parallel link in flight, counts (?prof, tests) */
function swpMake() { /* SHADER_WARM_PLAY: the two late programs' warm copies, from the very constructors their builds use */
  if (SWP.made) return; SWP.made = true; const out = [];
  const t1 = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); t1.needsUpdate = true; /* (a 1-px map: the program keys on there being a map, not on its picture) */
  try { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t1, transparent: true, alphaTest: .05 })); sp.frustumCulled = false; out.push(sp); } catch (e) { console.error(e); } /* the geese (GEESE build) */
  try { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); const fm = new THREE.Mesh(g, cflagMat({ flag: 'us', w: 1 }, t1)); fm.frustumCulled = false; out.push(fm); } catch (e) { console.error(e); } /* the clubhouse flag (CFLAG) */
  if (FESC_WARM) try { out.push(FESCUE_FX.warm()); } catch (e) { console.error(e); } /* the blades round a ball in the fescue (placeBall) */
  if (GHOST_WARM) try { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); const gm = new THREE.InstancedMesh(g, GHOST_MAT, 1); gm.frustumCulled = false; gm.setMatrixAt(0, new THREE.Matrix4()); out.push(gm); } catch (e) { console.error(e); } /* GHOST_WARM: a ghosted tree (cullGroup's gm: instanced, no instance colours) */
  for (const o of out) SWP.objs.push(o); return out; }
function swpQueue(own, sc, ms) { /* SHADER_WARM_PLAY: own warm copies (drawn 1-px in the scene) and hidden scene objects whose material has no program yet (compiled in place); from ms from now */
  const q = []; for (const o of own) q.push({ o, own: true }); if (sc) { const P = renderer.properties, seen = new Set(); scene.traverse(o => { const m = o.material; if (!m || Array.isArray(m) || seen.has(m)) return; seen.add(m); if (!P.get(m).program) q.push({ o, own: false }); }); }
  SWP.q = q.length ? q : null; SWP.at = performance.now() + ms; SWP.al = null; SWP.kicked = false; }
function swpFirst() { if (!SHADER_WARM_PLAY || SWP.first) return; SWP.first = true; swpQueue(swpMake(), false, SHADER_WARM_PLAY.delay); } /* SHADER_WARM_PLAY: once, after the intro's warm-up */
function swpRestored() { if (!SHADER_WARM_PLAY) return; swpMake(); swpQueue(SWP.objs, true, 300); } /* SHADER_WARM_PLAY: after GL_RESTORE's hole on screen is back */
function swpFrame(calm) { /* SHADER_WARM_PLAY: on a frame about to be drawn (its own draw paints over the 1-px warm-up), at most per programs */
  if (!SWP.q || !calm || (GL_RESTORE && GLR.lost) || performance.now() < SWP.at) return; const t0 = performance.now();
  try { if (SWP.al) { if (!acDone(SWP.al) && performance.now() - SWP.al.t0 < ASYNC_COMPILE.wait) return; SWP.al = null; }
    if (!SWP.kicked) { SWP.kicked = true; const AL = ASYNC_COMPILE ? acKick(SWP.q.map(e => e.o)) : null; if (AL && AL.length) { AL.t0 = t0; SWP.al = AL; return; } } /* (linked in parallel first, where the browser can) */
    const n0 = renderer.info.programs.length; let k = 0; while (SWP.q.length && k < SHADER_WARM_PLAY.per && performance.now() - t0 < SHADER_WARM_PLAY.ms) { const e = SWP.q.shift(); if (e.own) warmLit([e.o]); else acCompile([e.o]); if (renderer.info.programs.length > n0) k++; }
    if (PROG_PIN) pinProgs(); SWP.n += renderer.info.programs.length - n0; if (!SWP.q.length) { SWP.q = null; SWP.runs++; } }
  catch (e) { console.error(e); SWP.q = null; } const d = performance.now() - t0; SWP.ms += d; if (d > SWP.max) SWP.max = d; }

function shaderWarm() { if (!SHADER_WARM || shaderWarm.done) return; shaderWarm.done = true;
  try { const t1 = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); t1.needsUpdate = true; const m = bridgeReflMat(t1, t1, new THREE.Vector4(0, 0, 1, 1), 0, new THREE.Vector4(0, 0, 1, 0));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2));
    const o = new THREE.Mesh(g, m), sc = new THREE.Scene(); o.frustumCulled = false; sc.fog = scene.fog; sc.add(o); const t0 = performance.now();
    if (SHADER_WARM_LIT) { const W = [o]; if (SHADER_WARM_HUNT) { const gc = g.clone(); gc.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1], 3)); const lk = new THREE.Mesh(gc, lakeMat()), /* (a colour attribute of 3, as the lake's: three keys the shader by it too) */ fo = new THREE.Mesh(g, fountainMat(t1)); lk.frustumCulled = fo.frustumCulled = false; W.push(lk, fo); } if (SHADER_WARM_PLAY) for (const w of W) SWP.objs.push(w); /* SHADER_WARM_PLAY: kept, for a restore */ if (SWP_EARLY && SHADER_WARM_PLAY && !SWP.first) { SWP.first = true; SWP.early = 0; try { for (const x of swpMake() || []) { W.push(x); SWP.early++; } } catch (e) { console.error(e); } } /* SWP_EARLY (v3.52): the play warm copies in this same covered beat (swpMake keeps them in SWP.objs itself; swpFirst then has nothing to queue) */ const AL = ASYNC_COMPILE ? acKick(W) : null; if (AL && AL.length) return acWait(AL).then(() => { const t2 = performance.now(); try { warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); } catch (e) { console.error(e); } shaderWarm.ms = performance.now() - t2; swpFirst(); }); /* (SHADER_WARM_PLAY) */ /* ASYNC_COMPILE: linked first, then drawn as before */ warmLit(W); for (const w of W) SHADER_KEEP.push(w.material); swpFirst(); } /* SHADER_WARM_LIT / SHADER_WARM_HUNT */ /* (SHADER_WARM_PLAY) */
    else { renderer.compile(sc, camera); cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(sc, camera); renderer.setScissorTest(false); SHADER_KEEP.push(m); } shaderWarm.ms = performance.now() - t0; /* (?prof shows it) */
  } catch (e) { console.error(e); } }
const SHADER_WARM_LIT = true; /* perf508: SHADER_WARM's copy was drawn in a scene of its own, with no lights, and three keys a shader by the lights in the scene too, so the bridge reflection's warm copy got a shader of its own and Augusta 12 still set its up mid-round (census: a new program at 12's build, and again at 15's: the first copy was dropped with 13). Now the warm copies are drawn in the game's own scene (everything else hidden, one 1-px draw, as the hole warm-up does): the very shader the holes use, kept alive by SHADER_KEEP. Nothing drawn differs. false = as v508 */
const SHADER_WARM_HUNT = true; /* (Neil 11-22: on) */ /* perf508 (with SHADER_WARM_LIT): the two other shaders a round meets late, both the Hunt's: Lake Ontario's sheet (first at hole 2's build, while you play 1) and hole 5's pond fountain (at 5's build, while you play 4). Set up behind the titles with the bridge's. Same materials (lakeMat / fountainMat, used by buildLake / buildFountain). false = as v508 */
function warmLit(objs) { /* SHADER_WARM_LIT: compile + draw objs once into a 1-px scissor inside the real scene (its lights and fog), everything else hidden; then put the scene back */
  const top = scene.children.map(c => [c, c.visible]); for (const c of scene.children) if (!c.isLight) c.visible = false; for (const o of objs) scene.add(o);
  try { cvTouched(); renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } finally { for (const o of objs) scene.remove(o); for (const [c, v] of top) c.visible = v; renderer.setScissorTest(false); } }
const lakeMat = () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }); /* the Hunt's Lake Ontario sheet (buildLake; SHADER_WARM_HUNT warms the same) */
/* ---- Lake Ontario off the bluff down the right (the Hunt only) ---- */
const FOUNT_T = { value: 0 }; /* the pond fountain's clock: frame() sets it, its shaders do the rest */
let fountTex = null; /* its sticker art, drawn once and shared by every hole that has the pond */
function fountainArt() { /* 512 x 672: a tall central jet (Neil: "a touch higher": its top is 1.3 x the 4.5-yd base height) that breaks into spray falling back, a fan of thinner arcing sprays, mist and a foamy foot; white with an ink edge. Mist is drawn pale blue (b > r): the shader sparkles it */
  const c = document.createElement('canvas'); c.width = 512; c.height = 672; const B = 660, cx = 256, T = 52, art = x => { const R = rng(31); x.lineCap = 'round'; x.lineJoin = 'round'; /* (TEX_WORKER2: the art, on c or written down for the worker) */
  const arcs = []; for (let k = 0; k < 10; k++) { const s = k % 2 ? 1 : -1, j = k >> 1, reach = 60 + j * 34 + R() * 14, up = 250 - j * 34 + R() * 20; arcs.push([s * reach, up, 7 - j * .8]); }
  const tops = []; for (let k = 0; k < 8; k++) { const s = k % 2 ? 1 : -1, j = k >> 1; tops.push([s * (26 + j * 15 + R() * 8), 70 + j * 34 + R() * 16, 5 - j * .7]); } /* the jet's top breaking over and falling back */
  const jet = () => { x.beginPath(); x.moveTo(cx - 22, B); x.bezierCurveTo(cx - 14, 420, cx - 10, 200, cx - 13, T + 30); x.quadraticCurveTo(cx - 20, T, cx, T - 14); x.quadraticCurveTo(cx + 20, T, cx + 13, T + 30); x.bezierCurveTo(cx + 10, 200, cx + 14, 420, cx + 22, B); x.closePath(); };
  const fan = (dw) => { for (const [dx, up, w] of arcs) { x.lineWidth = w + dw; x.beginPath(); x.moveTo(cx + dx * .06, B - 6); x.quadraticCurveTo(cx + dx * .55, B - up * 1.9, cx + dx, B - up * .35); x.stroke(); }
    for (const [dx, dn, w] of tops) { x.lineWidth = w + dw; x.beginPath(); x.moveTo(cx + dx * .15, T - 6); x.quadraticCurveTo(cx + dx * .8, T - 22, cx + dx, T + dn); x.stroke(); } };
  x.strokeStyle = INK; fan(5); x.fillStyle = INK; x.lineWidth = 5; jet(); x.stroke();
  x.strokeStyle = '#ffffff'; fan(0); x.fillStyle = '#ffffff'; jet(); x.fill();
  x.fillStyle = '#d9efff'; for (let i = 0; i < 260; i++) { const [dx, up] = arcs[i % arcs.length], t = .55 + R() * .5, px = cx + dx * t + (R() - .5) * 18, py = B - up * (.95 * t * (1 - t) * 2 + .35 * t * t) + (R() - .5) * 18; x.beginPath(); x.arc(px, Math.min(py, B - 4), 1.5 + R() * 2.2, 0, 7); x.fill(); }
  for (let i = 0; i < 140; i++) { const [dx, dn] = tops[i % tops.length], t = R(), px = cx + dx * (.4 + t * .7) + (R() - .5) * 12, py = T - 10 + dn * t * t * 1.15 + (R() - .5) * 14; x.beginPath(); x.arc(px, py, 1.4 + R() * 2.2, 0, 7); x.fill(); } /* the falling spray off the top */
  x.fillStyle = INK; x.beginPath(); x.ellipse(cx, B, 66, 13, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, B, 62, 10, 0, 0, 7); x.fill(); /* the foam at its foot */
  }; const tj = TEX_WORKER2 ? twPaint(c, art) : (art(c.getContext('2d')), null); /* TEX_WORKER2 */
  const t = new THREE.CanvasTexture(c); t.anisotropy = 2; SHARED.add(t); if (tj) MAPW.twOn(t, tj); if (TEX_WORKER2 && TW_STEP) t.__twUp = true; /* (TEX_WORKER2: sent with the build that made it, not at its first draw) */ return t; }
const GEESE_ROAM = { courses: ['hunt', 'osler'], at: 240, min: 150, toGreen: 110, side: 24 }; /* GEESE_ROAM (Neil 3 Dec 14:47, "can we have the geese appear once randomly per nine at hunt and osler too, they should be around where your tee shot will land there too"): on the Toronto Hunt and OslerBrook one par 4 or 5 in each nine, picked at random once per visit (kept for the tab, so a reload doesn't move them), has the practice hole's flock grazing on the fairway at about at yd along the hole's line (at least min, and toGreen short of the green), where a good drive comes down; if the line there is off the fairway they shift up to side yd across to find it. Same art, timing and honk as the practice hole's geese. null = none */
function geeseRoamSpots() { /* GEESE_ROAM: this hole's flock (spots, yd) if it's the nine's goose hole, else null */
  const n = HOLE.n, nine = n <= 9 ? 0 : 1, key = CID + ':' + nine; let pick = null;
  try { const o = JSON.parse(sessionStorage.getItem('tp_geese') || '{}'); pick = o[key]; if (!pick) { const hs = HOLES.filter(h => h && (h.n <= 9 ? 0 : 1) === nine && h.par >= 4).map(h => h.n); if (!hs.length) return null; pick = hs[Math.floor(Math.random() * hs.length)]; o[key] = pick; sessionStorage.setItem('tp_geese', JSON.stringify(o)); } } catch (e) { return null; }
  if (pick !== n || HOLE.par < 4 || !AUGD || !AUGD.CL || AUGD.CL.length < 2) return null;
  const P = AUGD.CL, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = cum[cum.length - 1], Q = GEESE_ROAM;
  const s = clamp(Q.at, Q.min, L - Q.toGreen); let i = 1; while (i < P.length - 1 && cum[i] < s) i++; const a = P[i - 1], b = P[i], sl = cum[i] - cum[i - 1] || 1, t = (s - cum[i - 1]) / sl, du = (b[0] - a[0]) / sl, dv = (b[1] - a[1]) / sl, cu = a[0] + (b[0] - a[0]) * t, cv = a[1] + (b[1] - a[1]) * t;
  let base = null; for (const off of [0, 6, -6, 12, -12, 18, -18, Q.side, -Q.side]) { const u = cu - dv * off, v = cv + du * off; if (lieAt(u, v) === 'fairway') { base = [u, v]; break; } } if (!base) return null;
  const out = []; for (const [x, y] of [[-5, -3], [-.5, 0], [2, -6], [-3, 4], [4.5, 1], [.5, 7], [-8, 1], [7, -4]]) { const u = base[0] + du * y + dv * x, v = base[1] + dv * y - du * x, l = lieAt(u, v); if (l === 'fairway' || l === 'rough' || l === 'fringe') out.push([u, v]); } /* (the practice hole's flock shape: x across, y along the hole) */
  return out.length >= 4 ? out : null; }
function buildTutDecor() { /* TUT_SCENE: the practice hole's extras, in the hole's group: the lake and its skyline, the range balls, the geese */
  const S = TUT_SCENE, W = (u, y, v) => new THREE.Vector3(u, y, -v), yw = groundHeight(PIN.u, PIN.v) + .4, D = S.push || 0, grp = new THREE.Group(); grp.name = 'tutDecor';
  if (S.sky) { /* a lake beyond the hole out to the skyline: one flat sheet under the far ground's edge, and the skyline as one hand-inked picture (a far pale layer, the downtown, a tower, a stadium dome) */
    const wat = new THREE.Mesh(new THREE.PlaneGeometry(4000, 1800), new THREE.MeshBasicMaterial({ color: '#4fb4e0', fog: false })); wat.rotation.x = -Math.PI / 2; wat.position.copy(W(0, yw, 520 + D + 900)); grp.add(wat);
    const CW = 4096, CH = 900, GL = 880, K = .5, c = document.createElement('canvas'); c.width = CW * K; c.height = CH * K; const x = c.getContext('2d'); x.scale(K, K); x.lineJoin = 'round'; x.lineCap = 'round';
    let sd = 11; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, bell = (p, m, w) => Math.exp(-Math.pow((p - m) / w, 2));
    const bld = (bx, bw, bh, fill, ink, lw, win, kind) => { const top = GL - bh; x.beginPath();
      if (kind === 'step') { const s1 = bw * .18, h1 = bh * .22; x.moveTo(bx, GL); x.lineTo(bx, top + h1); x.lineTo(bx + s1, top + h1); x.lineTo(bx + s1, top); x.lineTo(bx + bw - s1, top); x.lineTo(bx + bw - s1, top + h1); x.lineTo(bx + bw, top + h1); x.lineTo(bx + bw, GL); }
      else if (kind === 'spire') { x.moveTo(bx, GL); x.lineTo(bx, top + bw * .5); x.lineTo(bx + bw / 2, top - bw * .35); x.lineTo(bx + bw, top + bw * .5); x.lineTo(bx + bw, GL); }
      else if (kind === 'slant') { x.moveTo(bx, GL); x.lineTo(bx, top + bw * .45); x.lineTo(bx + bw, top); x.lineTo(bx + bw, GL); }
      else if (kind === 'round') { x.moveTo(bx, GL); x.lineTo(bx, top + bw / 2); x.arc(bx + bw / 2, top + bw / 2, bw / 2, Math.PI, 0); x.lineTo(bx + bw, GL); }
      else { x.moveTo(bx, GL); x.lineTo(bx, top); x.lineTo(bx + bw, top); x.lineTo(bx + bw, GL); }
      x.closePath(); x.fillStyle = fill; x.fill();
      if (win) { x.save(); x.clip(); x.fillStyle = win; for (let yy = top + 26; yy < GL - 14; yy += 22) for (let xx = bx + 9; xx < bx + bw - 12; xx += 17) if (R() > .18) x.fillRect(xx, yy, 9, 11); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(bx, top - 60, bw * .28, bh + 60); x.restore(); }
      x.lineWidth = lw; x.strokeStyle = ink; x.stroke();
      if (kind === 'spire' || (kind === 'flat' && R() > .6)) { x.beginPath(); const ax = bx + bw / 2, ay = kind === 'spire' ? top - bw * .35 : top; x.moveTo(ax, ay); x.lineTo(ax, ay - 26 - R() * 30); x.lineWidth = lw * .8; x.stroke(); } };
    for (let bx = 120; bx < CW - 160;) { const bw = 70 + R() * 110, bh = 90 + R() * 120 + 260 * bell(bx, 2000, 900); bld(bx, bw, bh, '#c3d0e0', '#7d8ca4', 4, null, ['flat', 'flat', 'step', 'slant'][Math.floor(R() * 4)]); bx += bw * (.55 + R() * .3); }
    { const tx = 2330, podY = 330, sk = '#d3d9e0', ink = '#2a3346'; x.lineWidth = 7; x.strokeStyle = ink; /* the tower */
      x.beginPath(); x.moveTo(tx - 40, GL); x.lineTo(tx - 13, podY + 40); x.lineTo(tx - 10, 175); x.lineTo(tx + 10, 175); x.lineTo(tx + 13, podY + 40); x.lineTo(tx + 40, GL); x.closePath(); x.fillStyle = sk; x.fill(); x.stroke();
      x.beginPath(); x.moveTo(tx - 4, 175); x.lineTo(tx - 3, 40); x.lineTo(tx + 3, 40); x.lineTo(tx + 4, 175); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(tx, podY + 8, 62, 22, 0, 0, 7); x.fillStyle = '#c7ced7'; x.fill(); x.stroke(); x.beginPath(); x.rect(tx - 58, podY - 26, 116, 32); x.fillStyle = sk; x.fill(); x.stroke(); x.beginPath(); x.ellipse(tx, podY - 26, 58, 14, 0, 0, 7); x.fillStyle = '#e3e8ee'; x.fill(); x.stroke();
      x.fillStyle = '#7f93ad'; x.fillRect(tx - 54, podY - 16, 108, 9); x.beginPath(); x.ellipse(tx, 205, 20, 9, 0, 0, 7); x.fillStyle = sk; x.fill(); x.stroke(); }
    const fills = ['#8fa3bd', '#9cb0c8', '#7f95b0', '#a8b9cd', '#93a7c0', '#b2a99a', '#8a9fb7'];
    for (let bx = 760; bx < 3500;) { const k = bell(bx, 2050, 520), bw = 60 + R() * 95 + 50 * k, bh = 60 + R() * 70 + 520 * k * (.55 + R() * .45);
      if (Math.abs(bx + bw / 2 - 2330) < 70 && bh > 300) { bx += 40; continue; } /* (the tower's shaft stays clear) */
      const kind = bh > 330 ? ['spire', 'step', 'flat', 'slant', 'flat', 'step', 'round'][Math.floor(R() * 7)] : ['flat', 'flat', 'step', 'slant'][Math.floor(R() * 4)];
      bld(bx, bw, bh, fills[Math.floor(R() * fills.length)], '#2a3346', 6, 'rgba(225,235,246,.55)', kind); bx += bw * (.72 + R() * .25); }
    { const cx = 2140, hw = 150, wallH = 62, dH = 92, ink = '#2a3346', y0 = GL - wallH; x.lineWidth = 6; x.strokeStyle = ink; /* the stadium dome at the tower's foot */
      x.beginPath(); x.rect(cx - hw, y0, hw * 2, wallH); x.fillStyle = '#d6dbe1'; x.fill(); x.stroke();
      x.fillStyle = '#8fa3bd'; for (let ax = cx - hw + 12; ax < cx + hw - 20; ax += 26) { x.beginPath(); x.moveTo(ax, GL - 8); x.lineTo(ax, y0 + 22); x.arc(ax + 9, y0 + 22, 9, Math.PI, 0); x.lineTo(ax + 18, GL - 8); x.closePath(); x.fill(); }
      x.beginPath(); x.moveTo(cx - hw, y0 + 10); x.lineTo(cx + hw, y0 + 10); x.lineWidth = 4; x.stroke(); x.lineWidth = 6;
      x.beginPath(); x.moveTo(cx - hw + 6, y0); x.ellipse(cx, y0, hw - 6, dH, 0, Math.PI, 0); x.closePath(); x.fillStyle = '#e4e8ec'; x.fill(); x.stroke();
      x.save(); x.beginPath(); x.ellipse(cx, y0, hw - 6, dH, 0, Math.PI, 0); x.clip(); x.lineWidth = 3.5; x.strokeStyle = '#7d8ca4';
      for (let k = 1; k < 4; k++) { x.beginPath(); x.ellipse(cx, y0, (hw - 6) * (1 - k * .02), dH * (1 - k * .24), 0, Math.PI, 0); x.stroke(); }
      for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(cx + k * 36, y0); x.quadraticCurveTo(cx + k * 30, y0 - dH * .9, cx + k * 6, y0 - dH); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(cx - hw * .35, y0 - dH * .55, hw * .25, dH * .18, -.35, 0, 7); x.fill(); x.restore(); }
    x.fillStyle = '#6f9a6a'; x.strokeStyle = '#2a3346'; x.lineWidth = 5; for (let bx = 200; bx < CW - 200; bx += 34 + R() * 30) { x.beginPath(); x.arc(bx, GL - 6, 16 + R() * 12, Math.PI, 0); x.fill(); x.stroke(); } /* the waterfront's trees */
    x.fillStyle = '#c9c1ad'; x.fillRect(0, GL - 4, CW, 30);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; const Wd = 1700, Hd = Wd * CH / CW;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(Wd, Hd), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .05, fog: false, depthWrite: false })); pl.position.copy(W(-80, yw - Hd * (CH - GL) / CH + Hd / 2, 1950 + D)); pl.renderOrder = -.5; grp.add(pl); }
  if (S.balls) { /* a pyramid of range balls on a little mat beside the tee: three instanced draws (balls, their ink, their pink stripes) and the mat */
    const u0 = 3, v0 = -4.6, yT = groundHeight(u0, v0), r = .1, bg = new THREE.IcosahedronGeometry(r, 2), tg = new THREE.TorusGeometry(r * .99, .012, 4, 16), P = [];
    for (let L = 0; L < 5; L++) for (let a = 0; a < 5 - L; a++) for (let b = 0; b < 5 - L; b++) P.push([u0 + (a - (4 - L) / 2) * 2 * r, yT + .04 + r + L * r * 1.414, v0 + (b - (4 - L) / 2) * 2 * r, a * 1.7 + L, b * 2.3]);
    const ballI = new THREE.InstancedMesh(bg, toon('#fbf7ec'), P.length), inkI = new THREE.InstancedMesh(bg, inkFor(inkMat, true), P.length), strI = new THREE.InstancedMesh(tg, toon('#ff4f9a'), P.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), big = new THREE.Vector3(1.12, 1.12, 1.12);
    P.forEach(([u, y, v, rx, ry], i) => { q.setFromEuler(e.set(rx, ry, 0)); const p = W(u, y, v); m.compose(p, q, one); ballI.setMatrixAt(i, m); strI.setMatrixAt(i, m); m.compose(p, q, big); inkI.setMatrixAt(i, m); });
    grp.add(ballI, inkI, strI); scReg(ballI, inkI, strI); /* STATIC_CULL */
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.3, .04, 1.3), toon('#3c8a4a')); mat.position.copy(W(u0, yT + .02, v0)); const mi = new THREE.Mesh(mat.geometry, inkMat); mi.scale.setScalar(1.02); mat.add(mi); grp.add(mat); }
  if (S.geese) { let gs = [[-3, 182], [1.5, 185], [4, 179], [-1, 189], [6.5, 186], [2.5, 192], [-6, 186], [9, 181]].map(([u, v]) => TUT_SCENE.geeseAt ? tutSceneXY(u, v + TUT_SCENE.geeseAt) : [u, v + D + 10]); /* (geeseAt: TUT_SCENE) */
    const TUT_GEESE_FW = true; /* TUT_GEESE_FW (v889): the flock centred across the fairway's width at its distance */ if (TUT_GEESE_FW) { const cu = gs.reduce((a, p) => a + p[0], 0) / gs.length, cv = gs.reduce((a, p) => a + p[1], 0) / gs.length; let a = null, b = null; try { for (let u = -70; u <= 90; u += 1) if (lieAt(u, cv) === 'fairway') { if (a === null) a = u; b = u; } } catch (e) {} if (a !== null && b - a > 12) { const dx = (a + b) / 2 - cu; gs = gs.map(([u, v]) => [u + dx, v]); } }
    GEESE.build(grp, gs); }
  HS.add(grp); }
__SP.GEESE = () => ((() => { /* TUT_SCENE: geese grazing in the drive zone. Sprites (one draw each); each grazes (head down, head up), now and then waddles a few steps, and the flock takes off,
     with a quiet honk or two, when a ball comes past or lands near: up and away from the ball, wings beating, then gone for the rest of the hole */
  const T = {}, R = Math.random;
  function art(kind, flip) { /* TUT_GEESE2 (Neil 3 Dec 13:35, "improve geese art"): a Canada goose side-on, facing left, inked like the rest: a long black neck and head with the white chinstrap, a brown back with scalloped feather edges, a pale breast, white under the tail, a black tail, dark legs and webbed feet. Drawn on a 640 x 480 grid at half size */
    const c = document.createElement('canvas'); c.width = 320; c.height = 240; const g = c.getContext('2d'); g.scale(.5, .5); g.lineJoin = g.lineCap = 'round'; if (flip) { g.translate(640, 0); g.scale(-1, 1); }
    const IK = INK, LW = 11, fly = kind === 'fly1' || kind === 'fly2', down = kind === 'down', walk = kind === 'walk';
    const path = (pts, close = true) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); } if (close) g.closePath(); };
    const fillInk = (fill, lw = LW) => { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = IK; g.stroke(); };
    if (!fly) { /* legs and webbed feet */
      g.lineWidth = 14; g.strokeStyle = IK; g.beginPath(); const lx = walk ? [300, 360] : [310, 350]; g.moveTo(lx[0], 370); g.lineTo(lx[0] - (walk ? 14 : 0), 452); g.moveTo(lx[1], 372); g.lineTo(lx[1] + (walk ? 10 : 0), 452); g.stroke();
      g.lineWidth = 8; g.strokeStyle = '#3a3a35'; g.stroke();
      for (const fx of [lx[0] - (walk ? 14 : 0), lx[1] + (walk ? 10 : 0)]) { path([[fx + 6, 448], [fx - 26, 452], [fx - 30, 462], [fx + 10, 460]]); fillInk('#3a3a35', 7); } }
    if (kind === 'fly1') { path([[300, 270], [270, 150, 330, 40], [380, 10], [400, 90, 390, 270]]); fillInk('#5e4e3d'); g.save(); g.clip(); g.fillStyle = '#2b2620'; g.fillRect(300, 0, 140, 70); g.restore(); path([[300, 270], [270, 150, 330, 40], [380, 10], [400, 90, 390, 270]]); g.lineWidth = LW; g.strokeStyle = IK; g.stroke(); }
    /* the tail: black, then white under it */
    path([[470, 285], [540, 262, 560, 286], [540, 312, 476, 322]]); fillInk('#24211d');
    path([[440, 322], [490, 330, 510, 312], [470, 350, 430, 346]]); fillInk('#f6f2ea', 8);
    /* the body: a long teardrop, low at the breast */
    path([[190, 300], [190, 230, 300, 225], [420, 222, 480, 276], [500, 330, 420, 360], [300, 395, 220, 360], [180, 340, 190, 300]]); fillInk('#8c7a62');
    g.save(); path([[190, 300], [190, 230, 300, 225], [420, 222, 480, 276], [500, 330, 420, 360], [300, 395, 220, 360], [180, 340, 190, 300]]); g.clip();
    g.fillStyle = '#e9e0cc'; g.beginPath(); g.ellipse(255, 345, 95, 48, -.15, 0, 7); g.fill(); /* the pale breast */
    g.fillStyle = '#d8ccb4'; g.beginPath(); g.ellipse(330, 380, 120, 30, 0, 0, 7); g.fill(); /* belly */
    if (!fly) { g.fillStyle = '#665441'; g.beginPath(); g.moveTo(250, 262); g.quadraticCurveTo(360, 215, 480, 268); g.quadraticCurveTo(470, 318, 400, 322); g.quadraticCurveTo(310, 320, 250, 262); g.fill(); /* the folded wing */
      g.strokeStyle = '#4b3d2f'; g.lineWidth = 5; for (const [x, y, r] of [[300, 268, 26], [340, 262, 28], [382, 262, 28], [422, 270, 26], [330, 292, 26], [372, 294, 26], [414, 300, 24]]) { g.beginPath(); g.arc(x, y, r, .35, Math.PI - .35); g.stroke(); } /* scalloped feather edges */ }
    g.restore(); path([[190, 300], [190, 230, 300, 225], [420, 222, 480, 276], [500, 330, 420, 360], [300, 395, 220, 360], [180, 340, 190, 300]]); g.lineWidth = LW; g.strokeStyle = IK; g.stroke();
    if (kind === 'fly2') { path([[300, 290], [260, 380, 320, 470], [372, 452], [400, 380, 392, 296]]); fillInk('#5e4e3d'); }
    /* the neck and head */
    const H = down ? { nk: [[215, 282], [140, 300, 112, 400]], hx: 96, hy: 418, a: 1.25 } : fly ? { nk: [[205, 290], [140, 286, 70, 270]], hx: 60, hy: 262, a: .1 } : { nk: [[218, 272], [168, 230, 150, 110]], hx: 140, hy: 92, a: -.1 };
    g.beginPath(); g.moveTo(H.nk[0][0], H.nk[0][1]); g.quadraticCurveTo(H.nk[1][0], H.nk[1][1], H.nk[1][2], H.nk[1][3]); g.lineWidth = 60; g.strokeStyle = IK; g.stroke(); g.lineWidth = 40; g.strokeStyle = '#1c1b19'; g.stroke();
    g.save(); g.translate(H.hx, H.hy); g.rotate(H.a);
    g.beginPath(); g.moveTo(-70, 4); g.lineTo(-34, -10); g.lineTo(-30, 14); g.closePath(); fillInk('#1c1b19', 8); /* the bill */
    g.beginPath(); g.ellipse(0, 0, 44, 30, 0, 0, 7); fillInk('#1c1b19', 10);
    g.beginPath(); g.moveTo(-10, 8); g.quadraticCurveTo(14, 2, 30, 18); g.quadraticCurveTo(10, 34, -10, 20); g.closePath(); g.fillStyle = '#fbf8f0'; g.fill(); /* the chinstrap */
    g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(-18, -9, 4.5, 0, 7); g.fill(); g.restore(); /* the eye's glint */
    const t = new THREE.CanvasTexture(c); SHARED.add(t); memFree(t, () => art(kind, flip).image); /* MEM_FREE */ return t; }
  const tex = (k, f) => T[k + f] || (T[k + f] = art(k, f));
  const _r = new THREE.Vector3();
  function build(grp, spots) { const L = []; for (const [u, v] of spots) { const m = new THREE.SpriteMaterial({ map: tex('up', 0), transparent: true, alphaTest: .05 }), s = new THREE.Sprite(m); s.center.set(.5, 0); s.scale.set(2, 1.5, 1); s.position.copy(new THREE.Vector3(u, groundHeight(u, v), -v)); grp.add(s);
      L.push({ s, m, u, v, u0: u, v0: v, y: 0, st: 'graze', down: R() < .5, t: R() * 3, face: R() < .5 ? 1 : 0, wu: 0, wv: 0, wt: 0, d: 0, du: 0, dv: 0, f: 0 }); }
    HS.ud.geese = { L, gone: false, t0: 0 }; }
  function update(dt) { const G0 = HS && HS.ud && HS.ud.geese; if (!G0 || MENU.on || !dt) return; const L = G0.L;
    _r.setFromMatrixColumn(camera.matrixWorld, 0); const bu = ball.position.x, bv = -ball.position.z, bh = ball.position.y - groundHeight(bu, bv), fl = G.view === 'flight';
    if (!G0.gone) for (const g of L) { const d = Math.hypot(bu - g.u, bv - g.v); if (TUT_SCENE.geese2 ? (fl ? d < TUT_SCENE.geese2.d && bh < TUT_SCENE.geese2.h : d < 14) : ((fl && d < 32 && bh < 30) || d < 14)) { /* (geese2, Neil 3 Dec 13:35 "they leave a touch early": only once the ball is coming down near them, under h yd within d yd, or rolling in; was any ball in the air within 32 yd under 30) */ G0.gone = true; G0.t0 = performance.now();
        for (const q of L) { const a = Math.atan2(q.v - bv, q.u - bu) + (R() - .5) * .9; Object.assign(q, { st: 'off', d: R() * .7, du: Math.cos(a), dv: Math.sin(a), f: R() }); }
        { const p = L[0].s.position.clone(); SND.honk(p, 1); setTimeout(() => SND.honk(p, .7), 280); if (R() < .6) setTimeout(() => SND.honk(p, .55), 700); }
        break; } }
    for (const g of L) { const s = g.s; if (!s.visible) continue;
      if (g.st === 'graze') { g.t -= dt; if (g.t <= 0) { if (R() < .35) { g.st = 'walk'; g.wt = .8 + R() * 1.4; const a = R() * 6.283; g.wu = Math.cos(a) * .35; g.wv = Math.sin(a) * .35; g.down = false; } else g.down = !g.down; g.t = 1 + R() * 3.5; } }
      else if (g.st === 'walk') { g.wt -= dt; g.u += g.wu * dt; g.v += g.wv * dt; if (g.wt <= 0) { g.st = 'graze'; g.t = .6 + R() * 2; } }
      else if (g.st === 'off') { if (g.d > 0) { g.d -= dt; } else { const sp = 11; g.u += g.du * sp * dt; g.v += g.dv * sp * dt; g.y = Math.min(32, g.y + 3.6 * dt); g.f += dt; if (g.f > 9) { s.visible = false; continue; } } }
      const mv = g.st === 'walk' ? [g.wu, g.wv] : g.st === 'off' ? [g.du, g.dv] : null; if (mv) g.face = (mv[0] * _r.x - mv[1] * _r.z) > 0 ? 1 : 0;
      const k = g.st === 'off' && g.d <= 0 ? (Math.floor(g.f / .14) % 2 ? 'fly1' : 'fly2') : g.st === 'walk' ? (Math.floor(g.wt / .16) % 2 ? 'walk' : 'up') : g.down && g.st === 'graze' ? 'down' : 'up', t = tex(k, g.face); if (g.m.map !== t) { g.m.map = t; g.m.needsUpdate = true; }
      const bob = g.st === 'walk' ? .05 * Math.abs(Math.sin(g.wt * 9)) : 0; s.position.set(g.u, groundHeight(g.u, g.v) + g.y + bob, -g.v); } }
  function reset() { const G0 = HS && HS.ud && HS.ud.geese; if (!G0) return; G0.gone = false; G0.t0 = 0; for (const g of G0.L) { Object.assign(g, { u: g.u0, v: g.v0, y: 0, st: 'graze', down: R() < .5, t: R() * 3, d: 0, f: 0, wt: 0 }); g.s.visible = true; g.s.position.set(g.u, groundHeight(g.u, g.v), -g.v); } } /* TUT_AGAIN_INPLACE: back grazing where they started */
  const KINDS = ['up', 'down', 'walk', 'fly1', 'fly2'], sentW = new WeakSet(); /* TUT_PRE geese: every frame update() can show */
  function preOne() { for (const k of KINDS) for (const f of [0, 1]) if (!T[k + f]) return tex(k, f); return null; } /* the next missing frame drawn (its texture; null: none left) */
  return { build, update, reset, preOne, texs: () => Object.values(T), sent: (t, v) => v ? sentW.add(t) : sentW.has(t) }; })());
function buildFountain() { const F = AUGD && AUGD.FOUNTAIN; if (!F) return; /* Hunt 5 and 6: the pond's aerating fountain. One quad, turned to the camera about the vertical in its vertex shader; no lights, no shadow, no ball contact */
  const Wd = F.h * 1.12, H = Wd * 672 / 512, gy = groundHeight(F.u, F.v), geo = new THREE.PlaneGeometry(Wd, H); geo.translate(0, H / 2 - 12 / 672 * H, 0); /* the art's foot sits 12 px off its bottom edge */ fountainMat(null, geo, F, gy); }
function fountainMat(tex, geo, F, gy) { /* the fountain's material, and with geo its mesh into the hole (buildFountain); SHADER_WARM_HUNT takes the material alone (geo null), the very same shader */
  const m = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, t: { value: 0 } }]), transparent: true, depthWrite: false, fog: true,
    vertexShader: `uniform float t; varying vec2 vUv;
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 f = cameraPosition - c; f.y = 0.0; f = length(f) > 1e-3 ? normalize(f) : vec3(0.0, 0.0, 1.0); vec3 r = vec3(f.z, 0.0, -f.x);
        float k = uv.y * uv.y, pulse = 1.0 + 0.035 * sin(t * 2.3) + 0.02 * sin(t * 5.7 + 1.3); /* the jet breathes; the top sways a touch */
        vec3 wp = c + r * (position.x + k * 0.12 * sin(t * 1.7)) + vec3(0.0, position.y * pulse, 0.0); vec4 mvPosition = viewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform float t; varying vec2 vUv;
      #include <fog_pars_fragment>
      void main(){ vec4 c = texture2D(map, vUv); float mist = step(0.04, c.b - c.r) * c.a; /* the mist dots flicker as they fall */
        float n = fract(sin(dot(floor(vec2(vUv.x * 64.0, vUv.y * 64.0 + t * 22.0)), vec2(12.9898, 78.233))) * 43758.5453);
        float a = c.a * mix(1.0, 0.25 + 0.75 * step(0.45, n), mist); if (a < 0.06) discard; gl_FragColor = vec4(mix(c.rgb, vec3(1.0), mist * 0.6), a);
        #include <fog_fragment>
      }` });
  m.uniforms.map.value = tex || fountTex || (fountTex = fountainArt()); m.uniforms.t = FOUNT_T; if (!geo) return m; /* (merge copies uniforms: the clock is put back as the shared one) */
  const mesh = new THREE.Mesh(geo, m); mesh.position.copy(W(F.u, F.v, gy - .05)); mesh.renderOrder = 4; mesh.userData.ink = false; mesh.castShadow = mesh.receiveShadow = false; HS.add(mesh); }
let OSLX = null;
const oslx = () => { if (OSLX || !(OSLER_DEV && typeof OSLER_SRC !== 'undefined')) return OSLX; OSLX = eval(OSLER_SRC); if (REED_WARM && SHADER_WARM_LIT) try { const t1 = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat); t1.needsUpdate = true; const g = new THREE.PlaneGeometry(1, 1), W = [false, true].map(col => { const o = new THREE.InstancedMesh(g, OSLX.reedMat(t1), 1); o.setMatrixAt(0, new THREE.Matrix4()); if (col) o.setColorAt(0, new THREE.Color()); o.frustumCulled = false; return o; }); if (!(GPU_PACE && ASYNC_COMPILE && BOOT_HOLD && !BUILD_SYNC && acKick(W))) warmLit(W); /* GPU_PACE: under the loading screen the reeds' two shaders are only sent (OslerBrook's hole finishes them with its own, after the wait), not waited for here */ for (const o of W) SHADER_KEEP.push(o.material); if (SHADER_WARM_PLAY) for (const o of W) SWP.objs.push(o); /* (SHADER_WARM_PLAY: kept, for a restore) */ } catch (e) { console.error(e); } return OSLX; };
/* REED_WARM (Neil 11-22): the first time OslerBrook's scenery is set up (its first hole's build, behind the intro or the home screen), the reeds' one shared shader (REED_ONE) is set up too, so hole 2 doesn't set it up mid-round. Same pixels. */ /* OSLER_PUBLIC: evaluated the first time an OslerBrook hole is built (its data may arrive late) */ __SP.$db80ae31 = () => { if (OSLER_DEV && OSL_M && !OSLER_PUBLIC) oslx();
}; /* OSLER_LIVE: OslerBrook's scenery functions (OSLER_SRC, from osler.<hash>.js), in this scope */
function buildLake() { if (AUGD && AUGD.lake) { /* the Hunt's data holes: Lake Ontario below the bluff, out to the horizon. One sheet, one draw call: flat at lake level from under the bluff out past the shore,
     then rising gently with distance so its far edge meets the sky at the horizon. Inland it lies under the land (buildOuter holds the ground under it only past the lip), so it never shows on the course */
    const K = AUGD.lake, [nu, nv] = K.n, tu = -nv, tv = nu, Y0 = AUGD.bluff ? AUGD.bluff.lakeY : K.y, rim = AUGD.hFar - 1.5, cu = (MAP.U0 + MAP.U1) / 2, cv = (MAP.V0 + MAP.V1) / 2, s0 = K.s(cu, cv), fu = cu - nu * s0, fv = cv - nv * s0;
    const CD = LAKE_OPT === 'C' || LAKE_OPT === 'D', cor = [[MAP.U0, MAP.V0], [MAP.U1, MAP.V0], [MAP.U0, MAP.V1], [MAP.U1, MAP.V1]].map(([u, v]) => [K.s(u, v), (u - fu) * tu + (v - fv) * tv]), Lt = t => CD ? clamp(Math.min(...cor.map(([s, tc]) => s + Math.sqrt(Math.max(0, 2450 * 2450 - (t - tc) * (t - tc))))) - K.shore, 300, 3400) : 3400; /* TEMP C/D: the far edge (where the water meets the sky) pulled in, column by column, to within 2450 yd of every corner of the map, so the camera's far plane (2600) never cuts the band short of its horizon */
    const S = [-80, 0, 300, 800, 1500, 2400, 3400], T = CD ? [-4500, -2400, -1600, -800, 0, 800, 1600, 2400, 4500] : [-4500, -1500, 0, 1500, 4500], CDS = LOOK_COURSE ? COURSE_TINT && COURSE_TINT[AUGD.course] && COURSE_TINT[AUGD.course].sea : CD_ON && AUGD.course === 'countydown' && COURSE_TINT && COURSE_TINT.countydown && COURSE_TINT.countydown.sea, near = new THREE.Color(CDS ? CDS[0] : LAKE_OPT === 'A' ? 0x5aa8d8 : 0x2f7fb8), farC = new THREE.Color(CDS ? CDS[1] : LAKE_OPT === 'A' ? 0xa6cfe4 : 0x5f9fc8) /* (CD_SEA: the bay's own blues, warming to the low sun's glow at the horizon) */, C = new THREE.Color(), pos = [], col = [], idx = [];
    S.forEach((r, j) => T.forEach(t => { const Lc = Lt(t), s = j ? K.shore + r * Lc / 3400 : r, q = clamp((s - K.shore) / Lc, 0, 1), y = Y0 + (rim - Y0) * q * q; C.copy(near).lerp(farC, Math.pow(q, .7)); pos.push(fu + nu * s + tu * t, y, -(fv + nv * s + tv * t)); col.push(C.r, C.g, C.b); }));
    for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < T.length - 1; i++) { const a = j * T.length + i, c = a + T.length; idx.push(a, a + 1, c + 1, a, c + 1, c); }
    if (LAKE_OPT === 'C') { /* TEMP C: a faint inked line along the horizon and a scatter of sticker wave dashes, all in this mesh (no extra draw) */
      const Q = (a, b, c, d, cl) => { const k = pos.length / 3; [a, b, c, d].forEach(([s, t, y]) => { pos.push(fu + nu * s + tu * t, y, -(fv + nv * s + tv * t)); col.push(cl.r, cl.g, cl.b); }); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }, sF = t => K.shore + Lt(t) - 2, ink = new THREE.Color(0x2a4c66);
      for (let i = 0; i < T.length - 1; i++) Q([sF(T[i]), T[i], rim - .4], [sF(T[i + 1]), T[i + 1], rim - .4], [sF(T[i + 1]), T[i + 1], rim + 2.6], [sF(T[i]), T[i], rim + 2.6], ink); /* stands on the far edge: about a px and a half tall from the course */
      const Rw = rng(17), wc = new THREE.Color(0xeaf5fb); for (let i = 0; i < 40; i++) { const f = .4 + .55 * Rw(), t = (Rw() * 2 - 1) * 1900, s = K.shore + Lt(t) * f, d = s + 450, w = d * (.012 + .01 * Rw()), hh = d * .0022, y = Y0 + (rim - Y0) * f * f + .05; /* a short, lens-ended dash standing on the water, sized to read the same at any distance */
        const k = pos.length / 3; [[s, t - w, y + hh * .5], [s, t - w * .6, y], [s, t + w * .6, y], [s, t + w, y + hh * .5], [s + hh * .4, t + w * .6, y + hh], [s + hh * .4, t - w * .6, y + hh]].forEach(([a, b, c]) => { pos.push(fu + nu * a + tu * b, c, -(fv + nv * a + tv * b)); col.push(wc.r, wc.g, wc.b); }); idx.push(k, k + 1, k + 5, k + 1, k + 2, k + 4, k + 1, k + 4, k + 5, k + 2, k + 3, k + 4); } }
    if (!(CD_ON && AUGD.course === 'countydown')) { /* (CD_SEA: not the Hunt's headland) */ /* far off to the north-east the shore swings out into the lake (the Scarborough Bluffs past Bluffer's Park): a hazy headland on the horizon, its cliff face toward us. Same mesh, same draw */
      const wy = (s, t) => Y0 + (rim - Y0) * Math.pow(clamp((s - K.shore) / Lt(t), 0, 1), 2), top = AUGD.hFar - 2.5, cTop = new THREE.Color(0xb3c2ad), cFace = new THREE.Color(0xd9cfb6), cFoot = new THREE.Color(0xc8d3cf), P = (s, t, y, c) => { pos.push(fu + nu * s + tu * t, y, -(fv + nv * s + tv * t)); col.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
      let prev = null; for (let t = 1600; t <= 5600; t += 400) { const x = smooth(1600, 5600, t), se = 30 + 1700 * x, k = [P(-20, t, top, cTop), P(se, t, top, cTop), P(se, t, top, cFace), P(se, t, CD ? Math.min(wy(se, t) - .5, top - 1) : wy(se, t) - .5, cFoot)];
        if (prev) idx.push(prev[0], k[0], k[1], prev[0], k[1], prev[1], prev[2], k[2], k[3], prev[2], k[3], prev[3]); prev = k; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeBoundingSphere();
    const lake = new THREE.Mesh(g, lakeMat()); lake.userData.ink = false; lake.renderOrder = -3; HS.add(lake); return; }
  if (AUGD && AUGD.bluff) { const B = AUGD.bluff; /* a data hole's bluff: the lake at its foot (the land beyond the map is held under it: buildOuter) */
    const lake = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: 0x5aa8d8, fog: false })); lake.rotation.x = -Math.PI / 2; lake.position.set(B.mid[0] + B.n[0] * 1990, B.lakeY, -(B.mid[1] + B.n[1] * 1990));
    lake.userData.ink = false; lake.renderOrder = -3; HS.add(lake); } /* drawn before the ground (-2 on data holes), so the ground over it wins */
  if (!AUGD) (() => { const lake = new THREE.Mesh(new THREE.PlaneGeometry(4000, 5200), new THREE.MeshBasicMaterial({ color: 0x5aa8d8, fog: false }) /* the lake stays blue to the horizon (the haze would wash it out) */);
  lake.rotation.x = -Math.PI / 2; lake.position.set(0 + 2000, BLUFF_D - .7, -200); lake.userData.ink = false; lake.renderOrder = -2; HS.add(lake); /* drawn first so the ground under it fails the depth test */
  const pts = []; for (let v = -60; v <= 420; v += 6) pts.push(new THREE.Vector3(bluffU(v) + 21.6, BLUFF_D - .55, -v)); // a pale line of beach at the foot of the bluff
  const g = new THREE.BufferGeometry().setFromPoints(pts); const beach = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xece0c2, fog: true })); beach.userData.ink = false; HS.add(beach); })(); }
function coastPastFast(lipP, ns, nrm) { /* COAST_PAST_FAST: past() over runs of 16 segments, each with its box */
  const CH = 16, R = []; for (let s = 1; s < ns; s += CH) { const e = Math.min(ns, s + CH); let x0 = 1e18, x1 = -1e18, y0 = 1e18, y1 = -1e18; for (let k = s - 1; k < e; k++) { const p = lipP[k]; if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } R.push([s, e, x0, x1, y0, y1]); }
  const LB = new Float64Array(R.length);
  return (u, v) => { let ib = -1, lbm = 1e300; for (let r = 0; r < R.length; r++) { const b = R[r], ex = u < b[2] ? b[2] - u : u > b[3] ? u - b[3] : 0, ey = v < b[4] ? b[4] - v : v > b[5] ? v - b[5] : 0, l = ex * ex + ey * ey; LB[r] = l; if (l < lbm) { lbm = l; ib = r; } }
    let ub = 1e18; if (ib >= 0) for (let k = R[ib][0]; k < R[ib][1]; k++) { const A = lipP[k - 1], B = lipP[k], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - A[0] - bx * t, dy = v - A[1] - by * t, q = dx * dx + dy * dy; if (q < ub) ub = q; }
    const cut = ub * (1 + 1e-9) + 1e-9; let best = 1e18, k0 = 1, t0 = 0, dx0 = 0, dy0 = 0;
    for (let r = 0; r < R.length; r++) { if (LB[r] > cut) continue; for (let k = R[r][0]; k < R[r][1]; k++) { const A = lipP[k - 1], B = lipP[k], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - A[0] - bx * t, dy = v - A[1] - by * t, q = dx * dx + dy * dy; if (q < best) { best = q; k0 = k; t0 = t; dx0 = dx; dy0 = dy; } } }
    const N = nrm(k0); return { d: (dx0 * N[0] + dy0 * N[1] > 0 ? -1 : 1) * Math.sqrt(best), end: (k0 === 1 && t0 === 0) || (k0 === ns - 1 && t0 === 1) }; }; }
function coastFor(n) { /* HUNT_COAST_ON: Lake Ontario and the Scarborough Bluffs (HUNT_COAST, from the lidar) in the Hunt hole n's frame (yards; heights vs its tee), made once per hole. null = no data */
  if (!HUNT_COAST_ON || typeof HUNT_COAST === 'undefined' || !HUNT_COAST.F[n]) return null; const Q = coastFor.q || (coastFor.q = {}); if (Q[n]) return Q[n];
  const C = HUNT_COAST, [a, b, c, d, e, f, zt] = C.F[n], o = H4_TIPS && HUNT_TIPS[n] ? HUNT_TIPS[n].at : [0, 0] /* (H4_TIPS: hole 4 re-origined on its tips box) */, YDm = .9144, U = (x, y) => [a * x + b * y + c - o[0], d * x + e * y + f - o[1]], Yh = m => (m - zt) / YDm, det = a * e - b * d;
  const toXY = (u, v) => { const du = u + o[0] - c, dv = v + o[1] - f; return [(e * du - b * dv) / det, (-d * du + a * dv) / det]; };
  const u8 = s => { const r = atob(s), o = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }, P8 = u8(C.prof), L = C.land, L8 = u8(L.b64);
  const st = C.st, ns = st.length / 4, [d0, ds, nd] = C.dd;
  const hm = (k, dm) => { const t = clamp((dm - d0) / ds, 0, nd - 1.001), i = Math.floor(t), w = t - i, o = k * nd; return C.z0 + (P8[o + i] * (1 - w) + P8[o + i + 1] * w) / 4; }; /* ground (m) dm metres inland of station k, along its normal */
  const at = (k, dm) => U(st[k * 4] + st[k * 4 + 2] * dm, st[k * 4 + 1] + st[k * 4 + 3] * dm);
  const nrm = k => { const nx = st[k * 4 + 2], ny = st[k * 4 + 3], q = [a * nx + b * ny, d * nx + e * ny], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; }; /* inland, in the hole frame */
  const lipP = []; for (let k = 0; k < ns; k++) lipP.push(at(k, C.lip[k]));
  const pastF = COAST_PAST_FAST && ns > 1 ? coastPastFast(lipP, ns, nrm) : null; /* COAST_PAST_FAST */ const past = (u, v) => { if (pastF) return pastF(u, v); let best = 1e18, k0 = 1, t0 = 0, dx0 = 0, dy0 = 0; /* yards past the lip toward the lake (+), and whether the nearest lip point is an end of the data (off its ends) */
    for (let k = 1; k < ns; k++) { const A = lipP[k - 1], B = lipP[k], bx = B[0] - A[0], by = B[1] - A[1], t = clamp(((u - A[0]) * bx + (v - A[1]) * by) / (bx * bx + by * by || 1), 0, 1), dx = u - A[0] - bx * t, dy = v - A[1] - by * t, q = dx * dx + dy * dy; if (q < best) { best = q; k0 = k; t0 = t; dx0 = dx; dy0 = dy; } }
    const N = nrm(k0); return { d: (dx0 * N[0] + dy0 * N[1] > 0 ? -1 : 1) * Math.sqrt(best), end: (k0 === 1 && t0 === 0) || (k0 === ns - 1 && t0 === 1) }; };
  const land = (u, v) => { const [x, y] = toXY(u, v), gx = (x - L.x0) / L.d, gy = (L.y0 - y) / L.d; if (!(gx >= 0 && gy >= 0 && gx <= L.nx - 1 && gy <= L.ny - 1)) return null; /* the 10 m bare earth round the course (null: off the lidar) */
    const i = Math.min(L.nx - 2, Math.floor(gx)), j = Math.min(L.ny - 2, Math.floor(gy)), fx = gx - i, fy = gy - j, q = (ii, jj) => L8[jj * L.nx + ii];
    return Yh(C.z0 + ((q(i, j) * (1 - fx) + q(i + 1, j) * fx) * (1 - fy) + (q(i, j + 1) * (1 - fx) + q(i + 1, j + 1) * fx) * fy) / 4); };
  return (Q[n] = { C, ns, U, Yh, toXY, hm, at, nrm, lipP, past, land, lake: Yh(C.lake) }); }
function coastLip(n, j) { /* HUNT_COAST_ON: a Hunt hole's bluff lip (its hazard line and the painted face, beach and water's edge) from the lidar, the stretch within 80 yd of its crop; tw / sw: yards from the lip to the face's foot / the water's edge, per lip point; sgn: the lake side for mkBluff */
  const K = coastFor(n), cr = j && j.crop; if (!K || !cr) return null; const m = 80, ks = []; for (let k = 0; k < K.ns; k++) { const p = K.lipP[k]; if (p[0] > cr.U0 - m && p[0] < cr.U1 + m && p[1] > cr.V0 - m && p[1] < cr.V1 + m) ks.push(k); }
  if (ks.length < 5) return null; const k0 = ks[0], k1 = ks[ks.length - 1], K2 = []; for (let k = k0; k <= k1; k++) K2.push(k);
  const lip = K2.map(k => K.lipP[k]), mi = K2[K2.length >> 1], A = K.lipP[Math.max(k0, mi - 1)], B = K.lipP[Math.min(k1, mi + 1)], N = K.nrm(mi), tu = B[0] - A[0], tv = B[1] - A[1]; /* (the right-hand normal of the lip, as mkBluff makes it, against the way inland) */
  return { lip, tw: K2.map(k => (K.C.lip[k] - K.C.toe[k]) / .9144), sw: K2.map(k => (K.C.lip[k] - K.C.shore[k]) / .9144), lakeY: K.lake + .25, sgn: tv * N[0] - tu * N[1] > 0 ? -1 : 1 }; }
function coastRingH(K, pu, pv, d, hl) { /* HUNT_COAST_ON: the land round a Hunt hole (buildOuter's rings): the lidar bare earth, eased in from the map's edge; past the lidar lip, under the lake (the face strip and the lake are drawn there). null = as before (off the lidar's ends) */
  const p = K.past(pu, pv); if (p.end) return null; if (p.d > 8) return K.lake - 2.2; /* (the first 8 yd over the lip keep the land's height: no dip in the rings along the edge) */
  if (!HUNT_COAST_LAND) return null; const g = K.land(pu, pv); return g == null ? null : lerp(AUGD.hAt(pu, pv), g, smooth(0, 45, d)); }
function buildCoast() { const it = buildCoastG(); while (!it.next().done); } /* (all at once) */
function* buildCoastG() { /* HUNT_COAST_ON: the bluff face, the beach and the shallows from the lidar along the whole Hunt shore, off the hole's own painted map (one strip in chunks of 48 stations (~290 m), each culled on its own); the lidar's crowns on the face (instanced far crowns + ink, as HUNT_BLUFF); the groynes where the lidar has them (instanced stones + ink, as HUNT_GROYNES) */
  const K = coastFor(HOLE.n); if (!K || !AUGD) return; const M = MAP, C = K.C, ns = K.ns, inMap = (u, v) => u > M.U0 + 1 && u < M.U1 - 1 && v > M.V0 + 1 && v < M.V1 - 1, dM = (u, v) => Math.hypot(Math.max(M.U0 - u, 0, u - M.U1), Math.max(M.V0 - v, 0, v - M.V1)); /* (dM: yards off the hole's map) */
  const R = rng(5150 + HOLE.n), FR = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1], TOP = [1.5];
  const cWet = new THREE.Color(0xcdbf9e), cSand = new THREE.Color(0xe6dcc4), cScrub = new THREE.Color(0x5b7d38), cClay = new THREE.Color(0xa98a5f), cDark = new THREE.Color(0x3a5e2c), cGrass = new THREE.Color(0x5f8a3e), cc = new THREE.Color();
  const rowsOf = k => { const sh = C.shore[k], toe = C.toe[k], lip = C.lip[k], r = [[sh - 24, 0], [sh - 12, 0], [sh - 3, 0], [sh + 1, 1], [sh + (toe - sh) * .55, 1]]; FR.forEach(t => r.push([toe + (lip - toe) * t, t < .95 ? 2 : 3])); TOP.forEach(x => r.push([lip + x, 3])); return r; };
  const NR = rowsOf(0).length, CH = 48, CK = []; /* (CK: the chunks, SWING_DRAWS.merge) */
  for (let k0 = 0; k0 < ns - 1; k0 += CH) { if (COAST_SLICE && k0) yield; const k1 = Math.min(ns - 1, k0 + CH), pos = [], col = [], idx = [], nk = k1 - k0 + 1;
    for (let k = k0; k <= k1; k++) { if (COAST_SLICE && (k - k0) % 12 === 11) yield; rowsOf(k).forEach(([dm, ty], j) => { const [u, v] = K.at(k, dm); let y = K.Yh(K.hm(k, dm)) - .2; if (ty === 0) y = Math.min(y, K.lake - .5);
      if (ty === 0) cc.copy(cWet); else if (ty === 1) cc.copy(cSand); else if (ty === 2) { cc.copy(cScrub).lerp(R() < .3 ? cClay : cDark, .25 + R() * .45); } else cc.copy(cGrass).lerp(cScrub, R() * .2);
      pos.push(u, y, -v); col.push(cc.r, cc.g, cc.b); }); }
    if (COAST_SLICE) yield; for (let i = 0; i < nk - 1; i++) for (let j = 0; j < NR - 1; j++) { const a = i * NR + j, b = a + NR, P = q => [pos[q * 3], -pos[q * 3 + 2]]; if ([a, a + 1, b, b + 1].every(q => inMap(...P(q)))) continue; idx.push(a, b, a + 1, a + 1, b, b + 1); } /* (quads wholly on the hole's own map are left to it) */
    if (!idx.length) continue; if (COAST_SLICE) yield; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, toon(0xffffff, { vertexColors: true })); m.userData.ink = false; m.name = 'coast'; m.userData.coast = 'strip'; HS.add(m); CK.push(m); }
  if (SWING_DRAWS && SWING_DRAWS.merge && PARTS_ONE && CK.length > 1) { if (BUILD_TSLICE && S4_BG) yield* partsOneG(CK); else partsOne(CK); } /* SWING_DRAWS.merge: the chunks three draws back to back are one draw (PARTS_ONE) */
  const G = TREES.geo && TREES.geo.blobFar, CR = AUGD.CROP || M; if (G && C.crown.length) { const L = [], I = [], cols = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e', '#44753a', '#335f29', '#2b4f22', '#4d6e2a', '#5e7d31', '#6b8a36'], Rh = rng(6161);
    const F23 = HUNT_T23_FACE && typeof HUNT_FACE23 !== 'undefined' ? HUNT_FACE23 : null, cC = [cols[0], cols[2], cols[5], cols[6]], cB = [cols[1], cols[3], cols[4], cols[7], cols[8], cols[9]]; /* HUNT_T23_FACE: conifers in the palette's dark greens, broadleaf in its lighter and yellow ones */
    if (F23) for (let i = 0; i < F23.length; i += 6) { if (COAST_SLICE && i % 480 === 474) yield; const [u, v] = K.U(F23[i] / 10, F23[i + 1] / 10), hm = F23[i + 2] / 2, zg = C.z0 + F23[i + 3] / 4, P = F23[i + 5] ? cC : cB, cl = P[(Rh() * P.length) | 0], sp = Rh() * 6.28, sy = .78 + Rh() * .15;
      if ((u > CR.U0 && u < CR.U1 && v > CR.V0 && v < CR.V1) || dM(u, v) > 200) continue; const sc = F23[i + 4] / 10, p = new THREE.Vector3(u, K.Yh(zg + hm) - sc * sy * .85, -v), mtx = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sp, 0)), new THREE.Vector3(sc, sc * sy, sc));
      L.push({ p, m: mtx, c: new THREE.Color(cl), r: sc * 1.1 }); I.push({ p, m: mtx.clone().scale(new THREE.Vector3(1 + .3 / sc, 1 + .3 / sc, 1 + .3 / sc)), r: sc * 1.1 + .3 }); }
    for (let i = 0; i < (F23 ? 0 : C.crown.length); i += 4) { if (COAST_SLICE && i % 320 === 316) yield; const [u, v] = K.U(C.crown[i], C.crown[i + 1]); const hm = C.crown[i + 2] / 2, zg = C.z0 + C.crown[i + 3] / 4, cl = cols[(Rh() * cols.length) | 0], sp = Rh() * 6.28, sy = .78 + Rh() * .15;
      if ((u > CR.U0 && u < CR.U1 && v > CR.V0 && v < CR.V1) || dM(u, v) > 200) continue; /* inside the crop: the hole's own lidar trees; 200+ yd off the hole's map: not this hole's (Neil 12:53: the ones farthest from the camera paths go first) */
      const sc = clamp(hm * .36 / .9144, 3.8, 7.5), p = new THREE.Vector3(u, K.Yh(zg + hm) - sc * sy * .85, -v), mtx = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sp, 0)), new THREE.Vector3(sc, sc * sy, sc));
      L.push({ p, m: mtx, c: new THREE.Color(cl), r: sc * 1.1 }); I.push({ p, m: mtx.clone().scale(new THREE.Vector3(1 + .3 / sc, 1 + .3 / sc, 1 + .3 / sc)), r: sc * 1.1 + .3 }); }
    if (COAST_SLICE) yield; for (const [u, v, r, h] of AUGD.FACE || []) { const cl = cols[(Rh() * cols.length) | 0], sp = Rh() * 6.28, sy = .78 + Rh() * .15, sc = clamp(r, 3.5, 8), p = new THREE.Vector3(u, groundHeight(u, v) + h - sc * sy * .85, -v), mtx = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sp, 0)), new THREE.Vector3(sc, sc * sy, sc)); /* the hole's own lidar trees well over the lip (normHole: FACE): the same dark canopy */
      L.push({ p, m: mtx, c: new THREE.Color(cl), r: sc * 1.1 }); I.push({ p, m: mtx.clone().scale(new THREE.Vector3(1 + .3 / sc, 1 + .3 / sc, 1 + .3 / sc)), r: sc * 1.1 + .3 }); }
    if (L.length) { if (COAST_SLICE) yield; cullInst(G, toon(0xffffff), L, { hideBeyond: 700, ud: { coast: 'crown' } }); if (COAST_SLICE) yield; cullInst(G, inkMat, I, { hideBeyond: 700, ud: { coast: 'crown' } }); if (COAST_SLICE) yield; } } /* (past 700 yd the face's crowns aren't drawn: a few px each by then) */
  if (C.groyne.length) { const Rg = rng(8181), geo = new THREE.IcosahedronGeometry(1, 0), L = [], I = [], q = new THREE.Quaternion(), e = new THREE.Euler(), cols = ['#8d877c', '#a29a8c', '#77716a', '#9a8e7c', '#b3ab9c'];
    for (let i = 0; i < C.groyne.length; i += 5) { const [x0, y0, x1, y1, k] = C.groyne.slice(i, i + 5), len = Math.hypot(x1 - x0, y1 - y0), nx = C.st[k * 4 + 2], ny = C.st[k * 4 + 3]; if (dM(...K.U(x0, y0)) > 250) continue; /* (250+ yd off the hole's map: not drawn) */
      for (let s = 0; s < len; s += 1.7 * (.8 + Rg() * .4)) { const t = s / len, x = x0 + (x1 - x0) * t + (Rg() - .5) * .5, y = y0 + (y1 - y0) * t + (Rg() - .5) * .5, dm = (x - C.st[k * 4]) * nx + (y - C.st[k * 4 + 1]) * ny, [u, v] = K.U(x, y), r = (.6 + Rg() * .45) * 1.25 * (1 - t * .3), gy = Math.max(K.Yh(K.hm(k, dm)), K.lake) - .55 + r * .25;
        e.set(Rg() * 3, Rg() * 3, Rg() * 3); q.setFromEuler(e); const p = new THREE.Vector3(u, gy, -v); L.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r, r * .7, r)), c: new THREE.Color(cols[(Rg() * cols.length) | 0]), r: r + .3 }); I.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r + .12, r * .7 + .1, r + .12)), r: r + .3 }); } }
    if (L.length) { cullInst(geo, toon(0xffffff), L, { ud: { coast: 'groyne' } }); cullInst(geo, inkMat, I, { ud: { coast: 'groyne' } }); } } }
function coastFace(n, d) { /* HUNT_COAST_ON, a bluff hole (1, 2, 5): its lidar trees 4+ yd over the lip leave the hole's trees and join the face's dark canopy (buildCoast: far crowns, varied dark and yellow greens, no hit boxes: the face is a hazard) */
  const K = coastFor(n); if (!K) return; const keep = [], face = []; for (const t of d.TREE) (K.past(t[0], t[1]).d > 4 ? face : keep).push(t); if (face.length) { d.TREE = keep; d.FACE = face.map(t => [t[0], t[1], t[2], t[3]]); } }
function buildHuntSkyline() { /* HUNT_SKYLINE: a far, hazy skyline card (no fog: the haze is painted in) */
  const S = HUNT_SKYLINE, CW = 1024, CH = 256, GL = 238, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'); let sd = 29; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, bell = (p, m, w) => Math.exp(-Math.pow((p - m) / w, 2)); x.lineJoin = 'round';
  for (let bx = 170; bx < 860;) { const bw = 12 + R() * 22, bh = 18 + R() * 26 + 64 * bell(bx, 540, 150); x.fillStyle = '#d5dde5'; x.fillRect(bx, GL - bh, bw, bh); bx += bw * (.55 + R() * .45); } /* the far pale towers */
  for (let bx = 300; bx < 760;) { const bw = 13 + R() * 20, bh = 14 + R() * 22 + 78 * bell(bx, 520, 95); x.beginPath(); x.rect(bx, GL - bh, bw, bh); x.fillStyle = '#c3cdd8'; x.fill(); x.lineWidth = 1.6; x.strokeStyle = 'rgba(96,110,132,.6)'; x.stroke(); bx += bw * (.7 + R() * .5); } /* the downtown */
  { const tx = 612, ink = 'rgba(70,82,104,.75)', sk = '#cfd6de'; x.lineWidth = 2.2; x.strokeStyle = ink; x.fillStyle = sk; /* the tower: a tapering shaft, the pod, the mast */
    x.beginPath(); x.moveTo(tx - 9, GL); x.lineTo(tx - 3.2, 92); x.lineTo(tx + 3.2, 92); x.lineTo(tx + 9, GL); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.ellipse(tx, 96, 12, 5, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.rect(tx - 10, 84, 20, 9); x.fill(); x.stroke(); x.beginPath(); x.ellipse(tx, 66, 4.5, 2.4, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(tx - 1.6, 84); x.lineTo(tx - .8, 14); x.lineTo(tx + .8, 14); x.lineTo(tx + 1.6, 84); x.closePath(); x.fill(); x.stroke(); }
  const hz = x.createLinearGradient(0, GL - 60, 0, CH); hz.addColorStop(0, 'rgba(234,240,241,0)'); hz.addColorStop(.75, 'rgba(234,240,241,.85)'); hz.addColorStop(1, 'rgba(234,240,241,1)'); x.fillStyle = hz; x.fillRect(0, GL - 60, CW, CH - GL + 60); /* the haze at its foot */
  const ed = x.createLinearGradient(0, 0, CW, 0); ed.addColorStop(0, 'rgba(0,0,0,1)'); ed.addColorStop(.12, 'rgba(0,0,0,0)'); ed.addColorStop(.88, 'rgba(0,0,0,0)'); ed.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = ed; x.fillRect(0, 0, CW, CH); x.globalCompositeOperation = 'source-over'; /* soft ends */
  const tex = new THREE.CanvasTexture(c), y0 = groundHeight(0, 0) + S.y, pl = new THREE.Mesh(new THREE.PlaneGeometry(S.w, S.h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: S.op, fog: false, depthWrite: false }));
  pl.position.set(S.at[0], y0 + S.h / 2, -S.at[1]); pl.lookAt(0, y0 + S.h / 2, -200); pl.renderOrder = -.5; pl.userData.ink = false; HS.add(pl); }
function buildH9Canopy() { /* H9_GREEN.canopy: leafy crowns filling Hunt 9's ravine (as buildHuntBluff fills Hunt 1's face): the trees' far crown mesh, instanced with its ink, no hit boxes (inside the hazard), each top under the playable ground beside it; its own random stream */
  const K = H9_GREEN.canopy, G = TREES.geo && TREES.geo.blobFar, A = AUGD, at = A && A.rav; if (!G || !at || !at.ref || !A.haz) return; const Rh = rng(9191), L = [], I = [], cols = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e', '#44753a', '#335f29', '#4b7d36'];
  for (let v = 6; v < H9_BUSH.v1; v += K.step) for (let u = MAP.U0 + 2; u < MAP.U1 - 2; u += K.step) { const x = u + (Rh() - .5) * K.step * .8, y = v + (Rh() - .5) * K.step * .8, sc = K.s0 + Rh() * (K.s1 - K.s0), r0 = at.ref(y), rot = Rh() * 6.28, sy = .78 + Rh() * .15, c = cols[(Rh() * cols.length) | 0];
    if (!A.haz(x, y) || at(x, y) > r0 - K.min || A.fwy.some(q => inPB(x, y, q)) || TREES.some(t => Math.abs(t.u - x) < (t.r || 3) + 1 && Math.abs(t.v - y) < (t.r || 3) + 1)) continue; /* (deep in the ravine, off the fairway, clear of the trees kept in it) */
    const gy = groundHeight(x, y), cy = Math.min(gy + sc * .7, r0 - sc * sy - .3); if (cy < gy - sc * .3) continue; /* (the top under the playable ground; a crown that would sink into the floor is left out) */
    const p = new THREE.Vector3(x, cy, -y), m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(sc, sc * sy, sc)); L.push({ p, m, c: new THREE.Color(c), r: sc * 1.1 }); I.push({ p, m: m.clone().scale(new THREE.Vector3(1 + .3 / sc, 1 + .3 / sc, 1 + .3 / sc)), r: sc * 1.1 + .3 }); }
  if (L.length) { cullInst(G, toon(0xffffff), L); cullInst(G, inkMat, I); } buildH9Canopy.n = L.length; }
function buildHuntBluff() { /* HUNT_BLUFF: crowns down the bluff face, rows by height (the face drops ~66 yd over ~16), each crown sat on the slope and leaning out over it; its own random stream */
  const K = HUNT_BLUFF, G = TREES.geo && TREES.geo.blobFar; if (!G) return; const Rh = rng(6161), L = [], I = [], cols = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e', '#44753a', '#335f29'];
  for (let v = K.v0; v <= K.v1; v += K.dv) { const bu = bluffU(v), hl = groundHeight(bu - .5, v); /* (hl: the lip's height) */
    for (let y = hl + K.y0 + (Rh() - .5) * 3; y > BLUFF_D + 4; y -= K.dy * (.85 + Rh() * .3)) { let a = 0, b = 16; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (groundHeight(bu + m, v) > y) a = m; else b = m; } /* where the face is at this height */
      const sc = K.s0 + Rh() * (K.s1 - K.s0), vv = v + (Rh() - .5) * K.dv * .8, u = bu + a + sc * (.3 + Rh() * .3), cy = Math.min(y + sc * .35, hl - sc * .95 - .5), p = new THREE.Vector3(u, cy, -vv); /* (cy: the crown's top stays under the lip) */
      const m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Rh() * 6.28, 0)), new THREE.Vector3(sc, sc * (.78 + Rh() * .15), sc));
      L.push({ p, m, c: new THREE.Color(cols[(Rh() * cols.length) | 0]), r: sc * 1.1 }); I.push({ p, m: m.clone().scale(new THREE.Vector3(1 + .3 / sc, 1 + .3 / sc, 1 + .3 / sc)), r: sc * 1.1 + .3 }); } }
  cullInst(G, toon(0xffffff), L); cullInst(G, inkMat, I); }
function buildHuntGroynes() { /* HUNT_GROYNES: lines of boulders from the beach out into the lake, square to the shore; instanced (stones + ink) */
  const K = HUNT_GROYNES, Rg = rng(8181), geo = new THREE.IcosahedronGeometry(1, 0), L = [], I = [], q = new THREE.Quaternion(), e = new THREE.Euler(), cols = ['#8d877c', '#a29a8c', '#77716a', '#9a8e7c', '#b3ab9c'];
  for (let k = 0; k < K.n; k++) { const v = K.v0 + k * K.dv + (Rg() - .5) * 10, a = (Rg() - .5) * .25; for (let s = 0; s < K.len; s += K.step * (.8 + Rg() * .4)) { const u = bluffU(v) + 19.5 + s, vv = v + s * a + (Rg() - .5) * .6, r = (.55 + Rg() * .4) * (K.r || 1) * (1 - s / K.len * .35), y = BLUFF_D - .7 + r * .25 - s * .02;
      e.set(Rg() * 3, Rg() * 3, Rg() * 3); q.setFromEuler(e); const p = new THREE.Vector3(u, y, -vv); L.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r, r * .7, r)), c: new THREE.Color(cols[(Rg() * cols.length) | 0]), r: r + .3 }); I.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(r + .12, r * .7 + .1, r + .12)), r: r + .3 }); } }
  cullInst(geo, toon(0xffffff), L); cullInst(geo, inkMat, I); }
const BIRDS_OVER_CLOUDS = true; /* v874: false = birds can pass behind clouds, as before */
/* ---- hills, tufts, clouds, flag, tee markers ---- */
function buildScenery() { const it = buildSceneryG(); while (!it.next().done); } /* (all at once) */
function labClubDraw(x, CW, CH, GL, INKC) { /* LAB_BACKDROP: the Pinehurst clubhouse, hand-inked (Neil's photo; no flags, logos or text): the two-storey white clapboard main block (centre-right) under a big hipped terracotta roof, two rows of white sash windows with dark shutters, a small lantern on the ridge; the lower left wing with its own hipped roof, arched porch and white chimney; the long one-storey colonnade of rounded arches, deep shade in each, the full front; dark box hedges along the base. Drawn in metres: M px a metre, x = 0 the card's left edge, y up from the ground line */
  const M = CW / 70, X = m => m * M, Y = m => GL - m * M, R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const WALL = '#f7f3e8', CREAM = '#e9e1cd', SHD = '#d6ccb4', ROOF = '#c4553b', ROOFL = '#d16a4d', ROOFD = '#93372a', SHUT = '#2f3f35', GLASS = '#5d6f6a', ARCH = '#3e4540', ARCHB = '#59605a', HEDGE = '#2e5733', HEDGEL = '#467a49', INK = INKC || '#232a1f';
  x.lineJoin = 'round'; x.lineCap = 'round';
  const poly = (pts, fill, lw = 3.2, ink = INK) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b))); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (lw) { x.lineWidth = lw; x.strokeStyle = ink; x.stroke(); } };
  const rect = (a, b, w, h, fill, lw = 3.2) => poly([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], fill, lw);
  const hip = (a0, a1, eave, ridge, ov, ink) => { /* a hipped roof from the front: the front slope a trapezoid, its two hip ends shaded (left lit, right in shade), darker eaves */
    const r0 = a0 + (ridge - eave) * 1.25, r1 = a1 - (ridge - eave) * 1.25;
    poly([[a0 - ov, eave], [a1 + ov, eave], [r1, ridge], [r0, ridge]], ROOF, 3.4, ink);
    poly([[a0 - ov, eave], [r0, ridge], [r0 + (ridge - eave) * .35, eave + (ridge - eave) * .1]], ROOFL, 0);
    poly([[a1 + ov, eave], [r1, ridge], [r1 - (ridge - eave) * .35, eave + (ridge - eave) * .1]], ROOFD, 0);
    x.strokeStyle = 'rgba(120,40,28,.45)'; x.lineWidth = 2; for (let k = 1; k < 6; k++) { const t = k / 6, y = eave + (ridge - eave) * t, l = a0 - ov + (r0 - a0 + ov) * t, r = a1 + ov + (r1 - a1 - ov) * t; x.beginPath(); x.moveTo(X(l + .3), Y(y)); x.lineTo(X(r - .3), Y(y)); x.stroke(); }
    poly([[a0 - ov, eave], [a1 + ov, eave], [r1, ridge], [r0, ridge]], null, 3.4, ink);
    rect(a0 - ov, eave - .22, a1 - a0 + 2 * ov, .22, ROOFD, 2.2); };
  const sash = (cx, y0, w, h, shut) => { /* a white sash window: frame, two panes, glazing bars, dark shutters */
    if (shut) { rect(cx - w / 2 - w * .42, y0, w * .38, h, SHUT, 2); rect(cx + w / 2 + w * .04, y0, w * .38, h, SHUT, 2); }
    rect(cx - w / 2, y0, w, h, '#ffffff', 2.4); rect(cx - w / 2 + .1, y0 + .1, w - .2, h / 2 - .14, GLASS, 0); rect(cx - w / 2 + .1, y0 + h / 2 + .04, w - .2, h / 2 - .14, GLASS, 0);
    x.strokeStyle = '#ffffff'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(X(cx), Y(y0 + .1)); x.lineTo(X(cx), Y(y0 + h - .1)); x.moveTo(X(cx - w / 2), Y(y0 + h * .25)); x.lineTo(X(cx + w / 2), Y(y0 + h * .25)); x.moveTo(X(cx - w / 2), Y(y0 + h * .75)); x.lineTo(X(cx + w / 2), Y(y0 + h * .75)); x.stroke(); };
  const clap = (a, b, w, h) => { x.strokeStyle = 'rgba(150,140,115,.28)'; x.lineWidth = 1.2; x.beginPath(); for (let y = b + .3; y < b + h; y += .3) { x.moveTo(X(a + .1), Y(y)); x.lineTo(X(a + w - .1), Y(y)); } x.stroke(); }; /* clapboard lines */
  /* the left wing: one storey, x 4-24, walls to 5 m, hipped roof to 8 m, a white chimney */
  rect(4, 0, 20, 5.0, WALL); clap(4, 0, 20, 5.0);
  hip(4, 24, 5.0, 8.0, .7);
  rect(10.2, 6.6, 1.3, 2.6, WALL, 3); rect(10.0, 9.0, 1.7, .35, CREAM, 2.4); /* the chimney */
  /* the main block: two storeys, x 24-66, walls to 8.6 m; its hipped roof to 12 m; the lantern on the ridge */
  rect(24, 0, 42, 8.6, WALL); clap(24, 4.6, 42, 4.0); rect(24, 8.0, 42, .6, CREAM, 0);
  for (let c = 26.6; c < 65; c += 3.05) sash(c, 5.4, 1.15, 2.1, true);
  hip(24, 66, 8.6, 12.1, .8);
  { const cx = 45, b = 11.6; rect(cx - .9, b, 1.8, 1.7, WALL, 3); x.fillStyle = GLASS; x.beginPath(); x.moveTo(X(cx - .4), Y(b + .3)); x.lineTo(X(cx - .4), Y(b + 1.05)); x.arc(X(cx), Y(b + 1.05), .4 * M, Math.PI, 0); x.lineTo(X(cx + .4), Y(b + .3)); x.closePath(); x.fill();
    poly([[cx - 1.2, b + 1.7], [cx + 1.2, b + 1.7], [cx, b + 3.0]], ROOF, 3); x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(X(cx), Y(b + 3.0)); x.lineTo(X(cx), Y(b + 3.6)); x.stroke(); }
  /* the colonnade: one storey, x 1.5-68.5, the full front: a white entablature over 14 rounded arches, deep shade inside each, the wall behind dimly seen */
  const c0 = 1.5, c1 = 68.5, top = 4.7, n = 14, sp = (c1 - c0) / n, pw = sp * .3;
  rect(c0, 0, c1 - c0, top, WALL); rect(c0 - .3, top - .1, c1 - c0 + .6, .55, WALL, 3); rect(c0 - .3, top - .1, c1 - c0 + .6, .16, CREAM, 0);
  for (let i = 0; i < n; i++) { const a = c0 + i * sp + pw / 2, w = sp - pw, r = w / 2, spring = 2.55;
    x.beginPath(); x.moveTo(X(a), Y(0)); x.lineTo(X(a), Y(spring)); x.arc(X(a + r), Y(spring), r * M, Math.PI, 0); x.lineTo(X(a + w), Y(0)); x.closePath();
    const gr = x.createLinearGradient(0, Y(spring + r), 0, Y(0)); gr.addColorStop(0, ARCH); gr.addColorStop(.55, ARCHB); gr.addColorStop(1, '#6d726a'); x.fillStyle = gr; x.fill();
    x.save(); x.clip(); x.fillStyle = 'rgba(20,24,20,.35)'; x.fillRect(X(a), Y(spring + r), r * .5 * M, (spring + r) * M); /* the arch's shaded left reveal */
      if (i % 2 === 0) { x.fillStyle = 'rgba(230,224,206,.22)'; x.fillRect(X(a + r - .55), Y(2.2), 1.1 * M, 2.2 * M); } x.restore(); /* a door glimpsed in the shade */
    x.lineWidth = 3.2; x.strokeStyle = INK; x.stroke();
    x.strokeStyle = SHD; x.lineWidth = 2; x.beginPath(); x.arc(X(a + r), Y(spring), (r + .12) * M, Math.PI * 1.02, Math.PI * 1.98); x.stroke(); /* the arch's moulding */ }
  for (let i = 1; i < n; i++) { const a = c0 + i * sp - pw / 2; x.fillStyle = 'rgba(214,204,180,.55)'; x.fillRect(X(a + pw * .62), Y(top - .1), pw * .38 * M, (top - .1) * M); } /* each pier's shade side */
  rect(c0 - .3, 0, c1 - c0 + .6, .28, CREAM, 2.4); /* the step */
  /* box hedges along the base: dark rounded shrubs in a broken row, a few bigger ones */
  let hx = .5; while (hx < 69.5) { const w = .9 + R() * 1.4 + (R() < .15 ? 1.6 : 0), h = .7 + R() * .6 + (w > 2.4 ? .7 : 0); if (R() < .82) { const cx = hx + w / 2;
      x.beginPath(); x.ellipse(X(cx), Y(h * .5), w / 2 * M, h / 2 * M, 0, 0, 7); x.rect(X(hx), Y(h * .5), w * M, h * .5 * M); x.fillStyle = HEDGE; x.fill(); x.lineWidth = 3; x.strokeStyle = INK; x.stroke();
      x.beginPath(); x.ellipse(X(cx - w * .14), Y(h * .68), w * .26 * M, h * .18 * M, 0, 0, 7); x.fillStyle = HEDGEL; x.fill(); }
    hx += w + (R() < .3 ? .4 + R() * 1.2 : .05); }
  x.fillStyle = '#7fae5d'; x.fillRect(0, GL - 2, CW, CH - GL + 2); /* the lawn under it, to the card's foot */ }
const LAB_WASTE_DEF = { sand: '#e7ddc3', mottle: ['#f7f1e2', '#d9cdb0', '#cbbd99'], scrub: '#78805a', straw: '#a5622c', tufts: 1, tuftCol: ['#dcb862', '#e9d7a6', '#9ea65e', '#bb8649'], dabs: 1, edge: .8, hummocks: [] }; /* LAB_WASTE: Pinehurst 18's native areas (the defaults; a hole's LAB.waste overrides any key) */
function labWasteCfg(d) { return Object.assign({}, LAB_WASTE_DEF, (d && d.LAB && d.LAB.waste) || {}); }
function labHexA(h, a) { const n = parseInt(String(h).slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
function labWastePts(d) { return bsRun(labWastePtsG(d)); } /* (all at once) */
function* labWastePtsG(d) { /* (BUILD_TSLICE: with pauses) LAB_WASTE: the hole's wiregrass tussocks [u, v, size, tone], once (cached on d; the map's painted tufts and the 3D ones are the same): a clustered scatter in the PINE beds within 95 yd of the hole line, clusters 1.6-4.5 yd across (one per ~19 sq yd of bed, plus a single per ~16), denser along the fairway edge and round the bunkers; none on the fairways, sand, paths or the straw under the crowns. Seeded: the same every build */
  if (d._labWP) return d._labWP; const K = labWasteCfg(d), Rw = rng(1818), out = [], k0 = +K.tufts || 0;
  if (!k0 || !d.PINE || !d.PINE.length) return (d._labWP = out);
  const bb = P => { let a = 1e9, b = -1e9, c = 1e9, e = -1e9; for (const [u, v] of P) { a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); e = Math.max(e, v); } return [a, b, c, e]; };
  const L = A => (A || []).map(P => ({ P, b: bb(P) })), FW = L(d.FWY), BK = L(d.BUNK), C = d.CL && d.CL.length > 1 ? d.CL : [[0, 0], d.PIN || [0, 400]];
  const inL = (Q, u, v) => Q.some(q => u >= q.b[0] && u <= q.b[1] && v >= q.b[2] && v <= q.b[3] && inPoly(u, v, q.P));
  const near = (Q, u, v, r) => { for (let k = 0; k < 8; k++) { const a = k * .785; if (inL(Q, u + Math.cos(a) * r, v + Math.sin(a) * r)) return true; } return false; };
  const dSeg = (u, v, A, B) => { const ex = B[0] - A[0], ey = B[1] - A[1], q = clamp(((u - A[0]) * ex + (v - A[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1); return Math.hypot(u - A[0] - ex * q, v - A[1] - ey * q); };
  const dCL = (u, v) => { let m = 1e9; for (let i = 1; i < C.length; i++) m = Math.min(m, dSeg(u, v, C[i - 1], C[i])); return m; };
  const SG = []; for (const p of d.PATHS || []) for (let i = 1; i < p.length; i++) SG.push([p[i - 1], p[i]]);
  const onPath = (u, v) => SG.some(([A, B]) => u > Math.min(A[0], B[0]) - 1.5 && u < Math.max(A[0], B[0]) + 1.5 && v > Math.min(A[1], B[1]) - 1.5 && v < Math.max(A[1], B[1]) + 1.5 && dSeg(u, v, A, B) < 1.3);
  const TG = new Map(); for (const t of d.TREE || []) { if (t[7] === 'bk' || t[7] === 9) continue; const key = Math.floor(t[0] / 8) + ',' + Math.floor(t[1] / 8); (TG.get(key) || TG.set(key, []).get(key)).push(t); }
  const straw = (u, v) => { const cu = Math.floor(u / 8), cv = Math.floor(v / 8); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const t of TG.get((cu + a) + ',' + (cv + b)) || []) if (Math.hypot(u - t[0], v - t[1]) < Math.max(2, t[2] * .8)) return true; return false; };
  const ok = (P, u, v) => inPoly(u, v, P) && !inL(FW, u, v) && !inL(BK, u, v) && !straw(u, v) && !onPath(u, v);
  const pick = () => { const r = Rw(); return r < .62 ? 0 : r < .85 ? 1 : r < .95 ? 2 : 3; };
  for (const P of d.PINE) { const [u0, u1, v0, v1] = bb(P), A = (u1 - u0) * (v1 - v0);
    for (let i = 0, n = Math.round(A / 19 * k0); i < n && out.length < 6000 * Math.max(1, k0); i++) { if (BUILD_TSLICE && (i & 7) === 7 && bsDue()) yield; const cu = u0 + Rw() * (u1 - u0), cv = v0 + Rw() * (v1 - v0), ra = 1.6 + Rw() * 2.9, nb = 3 + Rw() * 7;
      if (!inPoly(cu, cv, P) || dCL(cu, cv) > 95) continue;
      const boost = 1 + (near(FW, cu, cv, 3) ? 1.6 : near(FW, cu, cv, 6) ? .8 : 0) + (near(BK, cu, cv, 3.5) ? 1 : 0);
      for (let j = 0, m = Math.max(1, Math.floor(nb * boost)); j < m; j++) { const a = Rw() * 6.283, r = ra * Math.sqrt(Rw()), u = cu + Math.cos(a) * r, v = cv + Math.sin(a) * r, s = .75 + Rw() * .5, tn = pick(); if (ok(P, u, v)) out.push([u, v, s, tn]); } }
    for (let i = 0, n = Math.round(A / 16 * k0); i < n; i++) { if (BUILD_TSLICE && (i & 31) === 31 && bsDue()) yield; const u = u0 + Rw() * (u1 - u0), v = v0 + Rw() * (v1 - v0), s = .6 + Rw() * .4, tn = Rw() < .7 ? 0 : 1; if (dCL(u, v) <= 95 && ok(P, u, v)) out.push([u, v, s, tn]); } }
  return (d._labWP = out); }
let labTuftTex = null;
function* labWasteTuftsG() { /* LAB_WASTE: the wiregrass tussocks in 3D: fountain-shaped spiky clumps, straw-gold (LAB.waste.tuftCol, per instance), inked; three crossed cut-out quads each (6 tris), one instanced draw, fading out from ~120 yd (the painted ones carry it further out). Scenery only: the lie is the bed's */
  const pts = labWastePts(AUGD); if (!pts.length) return; const K = labWasteCfg(AUGD), far = +K.far || 120;
  if (!labTuftTex) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'), Rr = rng(1819); x.lineCap = 'round'; const B = [];
    for (let i = 0; i < 30; i++) { const sp = (Rr() - .5) * 2, a = -Math.PI / 2 + sp * 1.25, len = 24 + Rr() * 30 * (1 - Math.abs(sp) * .45); B.push([a, len, sp, Rr()]); }
    B.sort((p, q) => Math.abs(q[2]) - Math.abs(p[2]));
    const blade = ([a, len, sp]) => { const bx = 32 + sp * 6, ex = bx + Math.cos(a) * len, ey = 63 + Math.sin(a) * len, cx = bx + Math.cos(a) * len * .45 - sp * 2, cy = 63 + Math.sin(a) * len * .7; x.beginPath(); x.moveTo(bx, 63); x.quadraticCurveTo(cx, cy, ex + sp * 6, ey + Math.abs(sp) * 6); };
    for (const b of B) { blade(b); x.lineWidth = 3.4; x.strokeStyle = INK; x.stroke(); }
    for (const b of B) { blade(b); x.lineWidth = 1.7; x.strokeStyle = b[3] < .3 ? '#cfc4a6' : b[3] < .7 ? '#fff6dc' : '#f2e3b8'; x.stroke(); }
    x.fillStyle = 'rgba(60,52,32,.55)'; x.beginPath(); x.ellipse(32, 62, 13, 3, 0, 0, 7); x.fill();
    labTuftTex = new THREE.CanvasTexture(c); labTuftTex.anisotropy = 4; SHARED.add(labTuftTex); }
  const mat = new THREE.MeshBasicMaterial({ map: labTuftTex, alphaTest: .5, side: THREE.DoubleSide, alphaToCoverage: true });
  mat.onBeforeCompile = sh => { sh.uniforms.uFadeK = FADE_K; sh.uniforms.uLF = { value: far }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLD;').replace('#include <project_vertex>', '#include <project_vertex>\nvLD = -mvPosition.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLD;\nuniform float uFadeK;\nuniform float uLF;').replace('#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(uLF, uLF - 40.0, vLD / uFadeK);\n' + grassAT()); }; /* GRASS_SOFT */
  mat.customProgramCacheKey = () => 'labTuft';
  const pos = [], uv = [], idx = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, cx = Math.cos(a) * .5, sz = Math.sin(a) * .5, o = pos.length / 3; pos.push(-cx, 0, -sz, cx, 0, sz, cx, 1, sz, -cx, 1, -sz); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const cols = (K.tuftCol && K.tuftCol.length ? K.tuftCol : LAB_WASTE_DEF.tuftCol).map(h => new THREE.Color(h)), Rt = rng(1820), e = new THREE.Euler(), q = new THREE.Quaternion(), items = [];
  for (let i = 0; i < pts.length; i++) { const [u, v, s, tn] = pts[i], w = (.95 + Rt() * .35) * s, h = (.62 + Rt() * .32) * s, p = W(u, v, groundHeight(u, v) - .04); e.set(0, Rt() * 3.14, 0); q.setFromEuler(e);
    items.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(w, h, w)), c: cols[tn % cols.length].clone().multiplyScalar(.9 + Rt() * .2), r: Math.max(w, h) }); if (BUILD_CHUNK2 && i && i % 800 === 0) yield; }
  cullInst(geo, mat, items, { ud: { tuft: true }, hideBeyond: far }); }
function labBackdrop(outer) { /* LAB_BACKDROP: the far forest and the clubhouse card (Pinehurst 18, option D), into HS with the hole */
  const L = AUGD.LAB, hF = AUGD.hFar ?? 0;
  if (L.canopyRing) { /* three cylinder bands of painted pine canopy round the hole's middle (near: longleaf pines over a dark mass; mid: dense crowns; far: a soft rolling band), one geometry, one material: 1 draw, 432 tris; no fog (pre-hazed) */
    const CR = L.canopyRing, warm = CR.palette === 'warm', P = warm ? { mass: '#4b5a30', near: '#5f6e38', nearHi: '#a59a4c', rim: '#f0c26a', ink: '#2c291b', trunk: '#5b3f2b', mid: '#9a8c5e', midHi: '#b6a26c', midInk: 'rgba(60,48,30,.5)', far: '#d6b48d', farHi: '#e5c7a0', glow: ['rgba(255,196,138,.85)', 'rgba(255,214,160,.45)', 'rgba(255,230,190,0)'], outer: [.78, .7, .45] }
      : { mass: '#3d6338', near: '#4d7a45', nearHi: '#6f9c5d', ink: '#22311e', trunk: '#5b3f2b', mid: '#6b8f69', midHi: '#80a37b', midInk: 'rgba(34,49,30,.55)', far: '#9fb8a3', farHi: '#b4c8b5', glow: null, outer: [.52, .62, .46] }; if (LAB_PV_LOOK && CR.pal) Object.assign(P, CR.pal); /* LAB_PV_LOOK: the hole's own wall colours */
    const Wc = 2048, RH = 256, pk = MEM_SHARE ? 'pvC' + JSON.stringify(P) : '', MS = MEM_SHARE && MEMS.get(pk), pc = () => { /* MEM_SHARE: one per palette; MEM_FREE: painted again from the same seed */ const c = document.createElement('canvas'); c.width = Wc; c.height = RH * 3; const x = c.getContext('2d'); x.lineJoin = 'round'; x.lineCap = 'round'; const R = rng(18);
    const wrap = (fn, X) => { fn(X); if (X < 120) fn(X + Wc); if (X > Wc - 120) fn(X - Wc); };
    { const GL = RH - 6; if (P.glow) { const g = x.createLinearGradient(0, GL - 40, 0, 4); g.addColorStop(0, P.glow[0]); g.addColorStop(.45, P.glow[1]); g.addColorStop(1, P.glow[2]); x.fillStyle = g; x.fillRect(0, 4, Wc, GL - 4); }
      x.fillStyle = P.far; x.beginPath(); x.moveTo(0, GL); for (let X = 0; X <= Wc; X += 8) x.lineTo(X, GL - (70 + 22 * Math.sin(X / Wc * Math.PI * 6) + 10 * Math.sin(X / Wc * Math.PI * 22 + 1) + 5 * Math.sin(X / Wc * Math.PI * 70))); x.lineTo(Wc, GL); x.closePath(); x.fill();
      x.fillStyle = P.farHi; for (let X = 0; X < Wc; X += 14 + R() * 14) wrap(X => { x.beginPath(); x.arc(X, GL - 64 - 22 * Math.sin(X / Wc * Math.PI * 6) - R() * 8, 7 + R() * 7, Math.PI, 0); x.fill(); }, X); }
    { const GL = RH * 2 - 6; x.fillStyle = P.mid; x.beginPath(); x.moveTo(0, GL); for (let X = 0; X <= Wc; X += 8) x.lineTo(X, GL - 92 - 16 * Math.sin(X / Wc * Math.PI * 8 + 2)); x.lineTo(Wc, GL); x.closePath(); x.fill();
      for (let X = 0; X < Wc; X += 18 + R() * 16) { const top = GL - 96 - 16 * Math.sin(X / Wc * Math.PI * 8 + 2) - R() * 26, r = 12 + R() * 10; wrap(X => { x.beginPath(); x.ellipse(X, top, r * 1.3, r * .8, 0, 0, 7); x.fillStyle = R() < .5 ? P.mid : P.midHi; x.fill(); x.strokeStyle = P.midInk; x.lineWidth = 2; x.stroke(); }, X); } }
    { const GL = RH * 3 - 4; x.fillStyle = P.mass; x.beginPath(); x.moveTo(0, GL); for (let X = 0; X <= Wc; X += 8) x.lineTo(X, GL - 120 - 14 * Math.sin(X / Wc * Math.PI * 10)); x.lineTo(Wc, GL); x.closePath(); x.fill();
      for (let X = 6; X < Wc; X += 22 + R() * 26) { const th = 150 + R() * 70, cy = GL - th, cw = 20 + R() * 16, lean = (R() - .5) * 10;
        wrap(X => { x.strokeStyle = P.trunk; x.lineWidth = 4; x.beginPath(); x.moveTo(X, GL); x.lineTo(X + lean, cy + 8); x.stroke(); x.strokeStyle = P.ink; x.lineWidth = 1.2; x.stroke();
          for (let k = 0; k < 4; k++) { const bx = X + lean + (R() - .5) * cw * 1.4, by = cy + (R() - .3) * 22, br = cw * (.45 + R() * .35); x.beginPath(); x.ellipse(bx, by, br * 1.25, br * .7, 0, 0, 7); x.fillStyle = k % 2 ? P.near : P.nearHi; x.fill(); x.strokeStyle = P.ink; x.lineWidth = 2.4; x.stroke();
            if (P.rim) { x.beginPath(); x.ellipse(bx, by, br * 1.2, br * .66, 0, Math.PI * 1.1, Math.PI * 1.75); x.strokeStyle = P.rim; x.lineWidth = 2.2; x.stroke(); } } }, X); } }
    return c; }, tex = MS ? MS.t : new THREE.CanvasTexture(pc()); if (!MS) { tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4; if (MEM_SHARE) { SHARED.add(tex); MEMS.set(pk, { t: tex }); } memFree(tex, pc, !MEM_SHARE); }
    const rad = CR.radii || [430, 680, 1050], hts = CR.heights || [62, 58, 80], cv = (AUGD.PIN ? AUGD.PIN[1] : 400) * .7, base = hF - 3, N = 72, pos = [], uv = [], idx = []; let k = 0;
    [[rad[0], hts[0], 2], [rad[1], hts[1], 1], [rad[2], P.glow ? 150 : hts[2], 0]].forEach(([Rr, H, row]) => { const reps = Math.round(2 * Math.PI * Rr / 520), v0 = (2 - row) / 3 + .004, v1 = (3 - row) / 3 - .004;
      for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, X = Math.cos(a) * Rr, Z = -(cv + Math.sin(a) * Rr); pos.push(X, base, Z, X, base + H, Z); uv.push(i / N * reps, v0, i / N * reps, v1); }
      for (let i = 0; i < N; i++) { const a = k + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } k += (N + 1) * 2; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .02, depthWrite: true, side: THREE.DoubleSide, fog: false })); m.frustumCulled = false; m.userData.ink = false; m.name = 'labCanopy'; HS.add(m); /* (the near band first in the index list: it draws first) */
    try { const gm = outer && outer.material.uniforms && outer.material.uniforms.gmul; if (gm) gm.value.set(P.outer[0], P.outer[1], P.outer[2]); } catch (e) {} /* the outer land: forest-floor green */ }
  if (L.clubhouseCard) { /* the clubhouse as one hand-inked picture (labClubDraw, Neil's photo), 70 m across (width_m) at true scale: main roof ridge ~12 m, lantern tip 15 m (the DSM has the roofs at 7-10 m, its peak 17 m); one plane facing the tee at v_plane, its ground line on the ground there */
    const K = L.clubhouseCard, CW = 3072, CH = 720, GL = 700, c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d'); labClubDraw(x, CW, CH, GL, INK);
    const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; const Wd = (K.width_m || 70) / .9144, Hd = Wd * CH / CW, uc = K.uc ?? ((K.u0 ?? -60) + (K.u1 ?? 70)) / 2, vv = K.v_plane ?? 480; /* (uc: the card's centre across the hole; the main block sits right of it) */
    const gy = Math.min(groundHeight(uc, vv), groundHeight(uc - Wd / 2, vv), groundHeight(uc + Wd / 2, vv)) - .4, m = new THREE.Mesh(new THREE.PlaneGeometry(Wd, Hd), new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, fog: true }));
    m.position.set(uc, gy - Hd * (CH - GL) / CH + Hd / 2, -vv); m.userData.ink = false; m.name = 'labClub'; HS.add(m); } }
function* tuftRufG() { /* v2.98: the rough tufts' sampling (was inline in buildSceneryG) */
  const list = []; const RtK = TUFT_KEEP && AUGD && !pinRot(CID) ? tuftRng(21, 'ruf') : null, Rt = RtK ? RtK.f : rng(21); /* TUFT_KEEP */
  const TN = AUGD ? Math.round(2200 * (PIN.v + 50) / 350) : 2200, TVL = AUGD ? PIN.v + 30 : 330, TVC = AUGD ? PIN.v : 300; /* Augusta: the same density down a shorter or longer hole */
  const KR = RtK ? tuftKeepTake(RtK, () => [PIN.v, TN, TVL, TVC, FW_V0, FW_V1, Array.from({ length: 49 }, (_, i) => { const v = -20 + i * TVL / 48; return [centerU(clamp(v, 0, TVC)), fwHalf(v)]; })]) : null; /* TUFT_KEEP */ if (KR) for (const p of KR) list.push(p); else
  for (let i = 0; i < TN * 4.1 && list.length < TN; i++) { if (BUILD_CHUNK2 && i && (i % 500 === 0 || (BUILD_TSLICE && i % 25 === 0 && bsDue()))) yield;
    const v = -20 + Rt() * TVL, cu = centerU(clamp(v, 0, TVC)), side = Rt() < .5 ? -1 : 1;
    const u = (v < 20 && Rt() < .5) ? (Rt() - .5) * 60 : cu + side * (Math.max(fwHalf(v), 6) + 1 + Rt() * 34);
    const l = lieAt(u, v); if (l !== 'rough' && l !== 'deep') continue; if (LAB_SMOOTH && l === 'rough' && AUGD && AUGD.LAB && AUGD.LAB.smoothRough) continue; /* LAB_SMOOTH */ list.push([u, v]);
  }
  if (RtK && !KR) tuftKeepMade(RtK, list, 2, 0); /* TUFT_KEEP */ return { list, Rt }; }
function* tuftPinG() { /* v2.98: the pine straw's sampling (was inline in buildSceneryG) */
    const RpK = TUFT_KEEP && AUGD ? tuftRng(23, 'pin') : null, Rp = RpK ? RpK.f : rng(23), sets = [[], []]; const KN = RpK ? tuftKeepTake(RpK, () => [PINE]) : null; if (KN) KN.forEach((p, i) => sets[i < KN.k ? 0 : 1].push(p)); /* TUFT_KEEP */
    if (!KN) for (const P of PINE) { if (BUILD_CHUNK2) yield; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; P.forEach(([u, v]) => { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); });
      const want = Math.min(1000, (u1 - u0) * (v1 - v0) * .7); let got = 0; for (let i = 0; i < want * 4 && got < want && sets[0].length + sets[1].length < 2200; i++) { if (BUILD_TSLICE && (i & 31) === 31 && bsDue()) yield; const u = u0 + Rp() * (u1 - u0), v = v0 + Rp() * (v1 - v0); if (!inPoly(u, v, P) || lieAt(u, v) !== 'pine') continue; sets[Rp() < .1 ? 1 : 0].push([u, v]); got++; } } /* only where it plays as straw: none on the fringe collar, sand, water or in the azaleas (a lone cone on 12's fringe read as a stray brown blob) */
    if (RpK && !KN) tuftKeepMade(RpK, sets[0].concat(sets[1]), 2, sets[0].length); /* TUFT_KEEP */ return { sets, Rp }; }
function* buildSceneryG() { /* BUILD_CHUNK2: yields between its parts and through its long loops */
  const geo = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); const R = rng(5);
  const cols = ['#5d9a45', '#68a54e', '#548f40', '#72ad55'];
  const hills = [];
  // background hills must never overlap the playable area (+ room for the cameras), or a camera can end up inside one
  const HB = AUGD ? { x0: MAP.U0 - 40, x1: MAP.U1 + 40, z0: -MAP.V1 - 40, z1: -MAP.V0 + 40, cx: (MAP.U0 + MAP.U1) / 2, cz: -(MAP.V0 + MAP.V1) / 2, y: AUGD.hFar - 2 } : { x0: -170, x1: 170, z0: -480, z1: 70, cx: 0, cz: -200, y: -2 }; /* Augusta: hills all the way round, clear of its map */
  const clearOf = (x, z, r) => { const dx = Math.max(HB.x0 - x, 0, x - HB.x1), dz = Math.max(HB.z0 - z, 0, z - HB.z1); return Math.hypot(dx, dz) > r + 6; };
  const K = AUGD && AUGD.lake, OE = OSLER_DEV && AUGD && AUGD.osl; if (K || OE) { /* the Hunt (data holes): no domes. Lake Ontario lies off the bluff (buildLake); inland, toward Kingston Rd, a low, dark, inked line of the streets' trees rings the land side.
     Three rows of low-poly crowns, one draw (culled per frame like the trees) plus one for their ink */
    const Rk = rng(5), tc = ['#2f5a2b', '#36652f', '#2a5228', '#3d6b34', '#31592c'], crowns = [], E = (x, z) => Math.hypot(Math.max(MAP.U0 - x, 0, x - MAP.U1), Math.max(MAP.V0 + z, 0, -z - MAP.V1));
    const RW = [[8, 5, 25, 40, .55], [12, 6, 75, 60, .5], [16, 8, 150, 90, .42]]; /* per row: radius, + random, set back, + random, height / radius */
    for (const [r0, rr, back, br, hk] of RW) for (let a = Rk() * .05; a < Math.PI * 2;) { const r = r0 + Rk() * rr; let d = 120; while (!clearOf(HB.cx + Math.cos(a) * d, HB.cz + Math.sin(a) * d, r)) d += 10; d += back + Rk() * br;
      const x = HB.cx + Math.cos(a) * d, z = HB.cz + Math.sin(a) * d; a += .95 * r / d;
      if (K && ((x - HB.cx) * K.n[0] - (z - HB.cz) * K.n[1] > .2 * d || K.s(x, -z) > -60 - r || (AUGD.bluff && AUGD.bluff.past(x, -z) > -r))) continue; /* only on the land side, well back from the bluff: the lake stays open behind the greens (Neil: 4) */
      crowns.push({ p: new THREE.Vector3(x, lerp(AUGD.hAt(x, -z), AUGD.hFar, smooth(20, 380, E(x, z))) - .2 * r, z), s: new THREE.Vector3(r * (1 + Rk() * .25), r * (hk + Rk() * .2), r), c: tc[(Rk() * tc.length) | 0] });
      if (CD_NORTH && AUGD.LAB && AUGD.LAB.north && Math.abs(Math.atan2(x - HB.cx, HB.cz - z)) < 1.35) { const o = crowns[crowns.length - 1], q = (o.s.x * 7.3) % 1; o.s.y *= .34; o.p.y += .1 * r; o.s.x *= 1.15; o.c = q < .62 ? ['#46502c', '#3d4828', '#525c34'][(q * 30 | 0) % 3] : ['#a59a62', '#8f8a56', '#b3a76e'][(q * 30 | 0) % 3]; } } /* CD_NORTH: low dune scrub and gorse, under the farmland */
    const cg = new THREE.SphereGeometry(1, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), Qk = new THREE.Quaternion(), Sk = new THREE.Vector3();
    cullInst(cg, toon(0xffffff), crowns.map(h => ({ p: h.p, m: new THREE.Matrix4().compose(h.p, Qk, h.s), c: new THREE.Color(LOOK_COURSE ? lookLeaf(h.c, 'ring') : h.c), r: Math.max(h.s.x, h.s.z) + 2.5 })));
    { const ik = OE ? 1.1 : 2.5; cullInst(cg, inkMat, crowns.map(h => ({ p: h.p, m: new THREE.Matrix4().compose(h.p, Qk, Sk.set(h.s.x + ik, h.s.y + ik, h.s.z + ik)), r: Math.max(h.s.x, h.s.z) + 2.5 }))); }
    if (OE) { if (BUILD_TSLICE && S4_BG && oslx().oslerEscG) yield* oslx().oslerEscG(); else oslx().oslerEsc(); } /* (BUILD_TSLICE: with pauses) */
  } else if (!NO_DOMES || (AUG_DOMES && AUGD && AUGD.course === 'augusta')) { /* (AUG_DOMES: Augusta's come back, every other one) */
  for (let i = 0; i < 16; i++) { const a = R() * Math.PI * 2, r = 110 + R() * 140; let d = 420 + R() * 380; while (!clearOf(HB.cx + Math.cos(a) * d, HB.cz + Math.sin(a) * d, r)) d += 15; if (Math.cos(a) * d - r < 60 && false) continue; if (!AUGD && Math.cos(a) * d > 40) continue; hills.push({ p: new THREE.Vector3(HB.cx + Math.cos(a) * d, HB.y, HB.cz + Math.sin(a) * d), s: new THREE.Vector3(r, r * (.22 + R() * .18), r), c: cols[i % 4], ink: true }); }
  if (NO_DOMES && AUG_DOMES) for (let i = hills.length - 1; i >= 0; i--) if (i % 2) hills.splice(i, 1); if (NO_DOMES && AUG_DOMES) for (const h of hills) { h.s.y *= AUG_DOMES_K.h; h.s.x *= AUG_DOMES_K.r; h.s.z *= AUG_DOMES_K.r; } /* (AUG_DOMES_K: low, gentle rises, not hills) */ /* AUG_DOMES: the same domes as before NO_DOMES, every other one (8 of 16) */
  const hm = new THREE.InstancedMesh(geo, toon(0xffffff), hills.length), inked = hills.filter(h => h.ink), ho = new THREE.InstancedMesh(geo, inkFor(inkMat, true), inked.length); /* (inkFor: INK_INST) */
  const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), C0 = new THREE.Color(), S0 = new THREE.Vector3();
  hills.forEach((h, i) => { hm.setMatrixAt(i, M4.compose(h.p, Q0, h.s)); hm.setColorAt(i, C0.set(LOOK_COURSE ? lookLeaf(h.c, 'hill') : h.c)); });
  inked.forEach((h, i) => ho.setMatrixAt(i, M4.compose(h.p, Q0, S0.set(h.s.x + 2.5, h.s.y + 2.5, h.s.z + 2.5))));
  HS.add(hm, ho); scReg(hm, ho); /* STATIC_CULL */ }
  if (BUILD_CHUNK2) yield;
  // tufts
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.lineCap = 'round'; [[-14, -4], [-6, -9], [2, -1], [9, -7], [15, 3]].forEach(([dx, lean], i) => { g.beginPath(); g.moveTo(32 + dx, 63); g.quadraticCurveTo(32 + dx + lean * .3, 40, 32 + dx + lean, 14 + (i % 2) * 10); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = i % 2 ? '#6cbf48' : '#4f9d39'; g.stroke(); });
  const tt = new THREE.CanvasTexture(c);
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0, 0, 0, -.5, 0, 0, .5, 0, 1, .5, 0, 1, -.5], 3));
  tg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
  tg.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const { list, Rt } = yield* tuftRufG(); /* v2.98: the sampling, a generator of its own (the same statements; tools/hk_sig.js runs it alone) */ for (const [tu, tv] of TUFTED) for (let k = 0; k < 26; k++) { const a = Rt() * 6.28, r = .7 + Rt() * 1.8; list.push([tu + Math.cos(a) * r, tv + Math.sin(a) * r]); } // the skirts of long grass round the fairway trees
  if (BUILD_CHUNK2) yield;
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  { const tm = tuftMat(tt), f = ([u, v]) => { const s = .45 + Rt() * .55; e.set(0, Rt() * 3, 0); q.setFromEuler(e); const p = W(u, v, groundHeight(u, v) - .03); return { p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(s, s * (.8 + Rt() * .5), s)), r: 1.6 }; };
    let IT = null; if (BUILD_TSLICE && S4_BG) { IT = []; for (let i = 0; i < list.length; i++) { IT.push(f(list[i])); if ((i & 63) === 63 && bsDue()) yield; } } else IT = list.map(f); /* BUILD_TSLICE: the same pieces in the same order, with pauses */
    if (BUILD_TSLICE && S4_BG) yield* cullInstG(tg, tm, IT, { ud: { tuft: true }, hideBeyond: 88 }); else cullInst(tg, tm, IT, { ud: { tuft: true }, hideBeyond: 88 }); }
  if (BUILD_CHUNK2) yield;
  // pine straw up close: flat clusters of needles (and the odd cone) lying on the beds, so there are real needles at your feet (fades out with distance like the tufts)
  if (PINE.length) { const mk = cone => { const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const x = c2.getContext('2d'), Rn = rng(cone ? 77 : 78); x.lineCap = 'round';
      const nd = (n, cols, w) => { for (let i = 0; i < n; i++) { const cx = 16 + Rn() * 96, cy = 16 + Rn() * 96, a = Rn() * 6.283, L = 20 + Rn() * 24; for (let k = 0, m = Rn() < .45 ? 2 : 1; k < m; k++) { const aa = a + k * (.12 + Rn() * .1), ex = cx + Math.cos(aa) * L, ey = cy + Math.sin(aa) * L; if (ex < 3 || ex > 125 || ey < 3 || ey > 125) continue; x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey); x.strokeStyle = cols[Math.floor(Rn() * cols.length)]; x.lineWidth = w; x.stroke(); } } };
      if (AUG_STRAW_RED && (AUGD && AUGD.course === 'augusta')) { nd(18, ['#4f2410'], 4.5); nd(30, ['#b45c2c', '#c66e38', '#9a441e'], 3); nd(16, ['#e2925a', '#eda56e'], 2.2); } else { nd(18, ['#5e3818'], 4.5); nd(30, ['#c28642', '#d39a50', '#a5682f'], 3); nd(16, ['#ecbd74', '#f5d394'], 2.2); } /* AUG_STRAW_RED: the same draws, redder needles */
      if (cone) { x.save(); x.translate(64, 64); x.rotate(.6); x.fillStyle = INK; x.beginPath(); x.ellipse(0, 0, 15, 22, 0, 0, 7); x.fill(); x.fillStyle = '#6e3f1d'; x.beginPath(); x.ellipse(0, 0, 12, 19, 0, 0, 7); x.fill(); x.strokeStyle = '#c07d3f'; x.lineWidth = 2.6;
        for (let r = -2; r <= 2; r++) for (let k = -1; k <= 1; k++) { const yy = r * 7, xx = k * 7 + (r % 2 ? 3.5 : 0); if (Math.abs(xx) > 10 - Math.abs(yy) * .3) continue; x.beginPath(); x.moveTo(xx - 4, yy + 2); x.quadraticCurveTo(xx, yy - 4, xx + 4, yy + 2); x.stroke(); } x.restore(); }
      const t = new THREE.CanvasTexture(c2); t.anisotropy = 4; return t; };
    const fg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), { sets, Rp } = yield* tuftPinG(); /* v2.98 (as tuftRufG) */ const qq = new THREE.Quaternion(), ee = new THREE.Euler();
    if (BUILD_TSLICE && S4_BG) for (let k = 0; k < sets.length; k++) { const L = sets[k]; if (!L.length) continue; const tm = tuftMat(mk(k === 1)), IT = []; /* BUILD_TSLICE: as below, with pauses */
      for (let i = 0; i < L.length; i++) { const [u, v] = L[i], sz = k ? .42 + Rp() * .18 : .7 + Rp() * .6; ee.set(0, Rp() * 6.28, 0); qq.setFromEuler(ee); const p = W(u, v, groundHeight(u, v) + .025); IT.push({ p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(sz, 1, sz)), r: sz }); if ((i & 63) === 63 && bsDue()) yield; }
      yield* cullInstG(fg, tm, IT, { ud: { tuft: true }, hideBeyond: 70 }); if (bsDue()) yield; } else
    sets.forEach((L, k) => { if (!L.length) return; cullInst(fg, tuftMat(mk(k === 1)), L.map(([u, v]) => { const sz = k ? .42 + Rp() * .18 : .7 + Rp() * .6; ee.set(0, Rp() * 6.28, 0); qq.setFromEuler(ee); const p = W(u, v, groundHeight(u, v) + .025); return { p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(sz, 1, sz)), r: sz }; }), { ud: { tuft: true }, hideBeyond: 70 }); });
  }
  if (BUILD_CHUNK2) yield;
  if (OSLER_DEV && AUGD && AUGD.osl) yield* oslx().oslerWaterEdgeG();
  if ((LAB_SAW_BULKHEAD || LAB_SAW_ISLET) && AUGD && AUGD.LAB && (AUGD.LAB.bulkhead || AUGD.LAB.islet)) yield* labSawSceneryG(); /* LAB (Sawgrass 17) */
  if (OSL_ROCK && OSLER_DEV && AUGD && AUGD.osl && TREES.some(t => t.rock)) oslx().oslerRock(); /* OSL_ROCK: hole 14's glacial boulder */
  if (FESCUE) yield* FESCUE_FX.buildG(); /* FESCUE: the hole's tall fescue tufts */
  if (CF_MARRAM && FESCUE && AUGD && AUGD.course === 'pinevalley') yield* FESCUE_FX.strawG(); /* CF_MARRAM (v1.63): straw marram in the waste beds */ hkTuft(); /* v2.98 */
  if (LAB_WASTE && AUGD && AUGD.LAB && AUGD.LAB.waste) yield* labWasteTuftsG(); /* LAB_WASTE: the wiregrass tussocks */
  // clouds
  const cc = document.createElement('canvas'); cc.width = 256; cc.height = 128; const cg = cc.getContext('2d');
  const puffs = [[70, 80, 34], [115, 58, 44], [165, 72, 36], [200, 88, 26], [45, 95, 22], [130, 95, 30]];
  cg.fillStyle = INK; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x, y, r + 4, 0, 7); cg.fill(); });
  const CDC = LOOK_COURSE ? AUGD && COURSE_TINT && COURSE_TINT[AUGD.course] && COURSE_TINT[AUGD.course].cloud : CD_ON && AUGD && AUGD.course === 'countydown' && COURSE_TINT && COURSE_TINT.countydown && COURSE_TINT.countydown.cloud; /* (LOOK_COURSE: any course's own; Course 6's as before) */ /* CD_SKY: golden-hour clouds */ cg.fillStyle = CDC ? CDC[0] : '#fff'; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x, y, r, 0, 7); cg.fill(); }); if (CDC) { cg.fillStyle = CDC[2]; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x - 3, y - 5, r * .72, Math.PI, 0); cg.fill(); }); } /* (CD_SKY: lit peach tops) */
  cg.fillStyle = CDC ? CDC[1] : 'rgba(150,200,235,.45)'; puffs.forEach(([x, y, r]) => { cg.beginPath(); cg.arc(x + 4, y + 8, r * .7, 0, Math.PI); cg.fill(); });
  const ct = new THREE.CanvasTexture(cc); const Rc = rng(31);
  for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, fog: false, depthWrite: false })); if (SPRITE_ONE) SPB.add(s, o => HS.add(o)); /* SPRITE_ONE */ const a = Rc() * Math.PI * 2, d = 700 + Rc() * 500; s.position.set(Math.cos(a) * d, 110 + Rc() * 140, -200 + Math.sin(a) * d); const w = (160 + Rc() * 140) * (LOOK_COURSE && AUGD && COURSE_TINT && COURSE_TINT[AUGD.course] && COURSE_TINT[AUGD.course].cloudK || 1); s.scale.set(w, w / 2, 1); HS.add(s); } /* (LOOK_COURSE: cloudK, a course's cloud size) */
  // low clouds over the hole, at ball-flight height: the chase camera flies past them
  const lc = HS.ud.lowClouds = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.SpriteMaterial({ map: ct, transparent: true, opacity: .92, depthWrite: false, fog: true });
    const sp = new THREE.Sprite(m); sp.userData.lowCloud = true; if (SPRITE_ONE) SPB.add(sp, o => HS.add(o)); /* SPRITE_ONE */
    const v = 30 + Rc() * (AUGD ? PIN.v + 30 : 330), u = centerU(clamp(v, 0, AUGD ? PIN.v : 300)) + (Rc() < .5 ? -1 : 1) * (45 + Rc() * 85), w = 30 + Rc() * 38;
    sp.position.set(u, 62 + Rc() * 48 + (AUGD ? Math.max(0, groundHeight(u, v)) + 16 : 0), -v); /* Augusta: up over the tall pines */ sp.scale.set(w, w / 2, 1); sp.renderOrder = 3; HS.add(sp);
    lc.push({ sp, u0: u, y0: sp.position.y, ph: Rc() * 6.28, sp0: .8 + Rc() * 1.4 });
  }
  // little flags on the practice green (the Hunt's)
  if (BUILD_TSLICE && bsDue()) yield; const P1 = { tm: [], ti: [], pp: [], pf: [] }; /* (PARTS_ONE: the sets joined below) */
  if (!AUGD) [[-80, 205], [-91, 236], [-104, 262]].forEach(([u, v], i) => { const y = groundHeight(u, v), pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1.9, 6), toon(0xfffaf0)); pole.position.copy(W(u, v, y + .95)); HS.add(pole); P1.pp.push(pole);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(.75, .45), new THREE.MeshBasicMaterial({ color: [0xff4f9a, 0xffd23f, 0x5fe0b5][i], side: THREE.DoubleSide })); fl.position.copy(W(u + .38, v, y + 1.65)); HS.add(fl); P1.pf.push(fl); });
  if (BUILD_TSLICE && bsDue()) yield; if (HAZ_EDGE && HAZ_EDGE.stakes && AUGD && AUGD.bluff && AUGD.bluff.edge && AUGD.CROP) { const B = AUGD.bluff, C = AUGD.CROP, list = []; for (let s = HAZ_EDGE.stakes / 2; s < B.L; s += HAZ_EDGE.stakes) { const p = B.at(s, -.4); if (p[0] > C.U0 + 1 && p[0] < C.U1 - 1 && p[1] > C.V0 + 1 && p[1] < C.V1 - 1) list.push(p); } /* HAZ_EDGE: red stakes along the bluff's hazard line, just inside it */
    if (list.length) { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .09, 1.1, 6), toon(0xe0383a), list.length), M = new THREE.Matrix4(); list.forEach(([u, v], i) => im.setMatrixAt(i, M.makeTranslation(u, groundHeight(u, v) + .55, -v))); HS.add(im); scReg(im); } }
  // white out-of-bounds stakes along the cart path
  if (BUILD_TSLICE && bsDue()) yield; if (AUGD && ((COURSE_DEF[CID].obGrey && !(LAB_SA_OBPLAIN && AUGD.LAB && AUGD.LAB.noObGrey)) || (LAB_OB && AUGD.LAB && AUGD.LAB.ob && AUGD.LAB.ob.stakes)) && AUGD.ob.length) { /* LAB_OB: stakes on a staked lab hole too */ const C = AUGD.CROP, edge = (u, v) => Math.abs(u - C.U0) < .6 || Math.abs(u - C.U1) < .6 || Math.abs(v - C.V0) < .6 || Math.abs(v - C.V1) < .6, list = [];
    for (const q of AUGD.ob) { const P = q.P; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1 || (edge(a[0], a[1]) && edge(b[0], b[1]))) continue;
      for (let d = 7; d < L; d += 14) { const u = a[0] + (b[0] - a[0]) * d / L, v = a[1] + (b[1] - a[1]) * d / L; if (!edge(u, v) && !(H2_WIDE && CID === 'hunt' && HOLE.n === 2 && (u > C.U1 + 8 || v > C.V1 || v < C.V0 + 1)) /* H2_WIDE: none round its far sides */) list.push([u, v]); } } }
    if (list.length) { const sg = new THREE.CylinderGeometry(.09, .09, 1.1, 6), im = new THREE.InstancedMesh(sg, toon(red2() ? 0xe0383a : 0xffffff), list.length), M = new THREE.Matrix4(); list.forEach(([u, v], i) => im.setMatrixAt(i, M.makeTranslation(u, groundHeight(u, v) + .55, -v))); HS.add(im); scReg(im); /* STATIC_CULL */ } }
  if (BUILD_TSLICE && bsDue()) yield; if (LAB_BARRANCA && AUGD && AUGD.LAB && (AUGD.BARR || AUGD.LAB.obStakes)) labStakes(); /* LAB_BARRANCA */
  if (BUILD_TSLICE && bsDue()) yield; if (!AUGD) { const sg = new THREE.CylinderGeometry(.09, .09, 1.1, 6), sm = toon(red2() ? 0xe0383a : 0xffffff), list = []; for (let v = 20; v <= 330; v += 14) list.push([pathU(v) - 1.6, v]);
    const im = new THREE.InstancedMesh(sg, sm, list.length), M = new THREE.Matrix4(); list.forEach(([u, v], i) => im.setMatrixAt(i, M.makeTranslation(u, groundHeight(u, v) + .55, -v))); HS.add(im); scReg(im); /* STATIC_CULL */ }
  // tee markers (Augusta: either side of its tee, square to the line off it)
  if (BUILD_TSLICE && bsDue()) yield; (TEE_MARK_IN ? teeMarks() : AUGD ? (() => { const f = AUGD.f0, rt = { u: f.v, v: -f.u }, T = AUGD.tees.find(q => q.used) || AUGD.tees[0], ws = T.P.map(([u, v]) => u * rt.u + v * rt.v), hw = clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - .6, 2.4, 4.2);
    return [-1, 1].map(k => [f.u * 3 + rt.u * hw * k, f.v * 3 + rt.v * hw * k]); })() : [[-4.2, 3], [4.2, 3]]).forEach(([u, v], i, L) => { const cube = TEE_CUBE && L.length === 2, m = new THREE.Mesh(cube ? new THREE.BoxGeometry(TEE_CUBE.w, TEE_CUBE.h, TEE_CUBE.w) : new THREE.SphereGeometry(.22, 14, 10), toon(cube ? TEE_CUBE.col : PINK)); m.position.copy(W(u, v, groundHeight(u, v) + (cube ? TEE_CUBE.h / 2 + .01 : .18))); if (cube) m.rotation.y = Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]); if (cube && TEE_MARK2) teeSeat(m, u, v); /* (TEE_MARK2) */ HS.add(m); const o = new THREE.Mesh(m.geometry, inkMat); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.setScalar(cube ? TEE_CUBE.ink : 1.25); HS.add(o); P1.tm.push(m); P1.ti.push(o); }); if (BUILD_TSLICE && bsDue()) yield; if (TEE_CUBE && TEE_EDGES && P1.tm.length === 2 && P1.tm[0].geometry.type === 'BoxGeometry') HS.add(teeEdgesMesh(P1.tm)); /* TEE_EDGES */ /* TEE_CUBE: square to the line between the pair */
  if (PARTS_ONE) { if (BUILD_TSLICE && bsDue()) yield; partsOne(P1.tm); if (BUILD_TSLICE && bsDue()) yield; partsOne(P1.ti); if (BUILD_TSLICE && bsDue()) yield; partsOne(P1.pp); if (BUILD_TSLICE && bsDue()) yield; partsOne(P1.pf); } /* PARTS_ONE: the tee markers, their ink, the practice-green poles and flags */
  if (BUILD_TSLICE && bsDue()) yield; if (TEE_SIGN) try { if (BUILD_TSLICE && S4_BG) yield* teeSignG(); else teeSign(); } catch (e) { console.error(e); } /* TEE_SIGN */
  if (BUILD_TSLICE && bsDue()) yield; if (COURSE_FLAGS) try { courseFlags(); } catch (e) { console.error(e); } /* COURSE_FLAGS */
}
__SP.TEE_NUM = () => ({ hunt: '#ffffff', osler: '#ffffff', riviera: '#ffffff', tut: '#1d2a1a', ...(PV_SIGN ? { pinevalley: '#ffffff' } : {}), ...(CD_ON ? { countydown: '#ffffff' } : {}) }); /* (PV_SIGN) (CD_ON) */ /* Neil 3 Dec 23:23: the hole number on the tee sign is white on Riviera, the Hunt and OslerBrook, black on the tutorial (cream outline); Peach National keeps its green (TEE_SIGN_INV); any other course: yellow. null = yellow everywhere, as v804 */
__SP.TEE_SIGN = () => ({ w: 1.9, post: 1, side: 4.5, col: { hunt: '#b7312f', augusta: '#1f6b3a', osler: '#2b4f7a', tut: '#ff4f9a', ...(RIV_SIGN ? { riviera: '#006649' } : {}) /* RIV_SIGN */, ...(PV_SIGN ? { pinevalley: '#5e1420' } : {}) /* PV_SIGN */, ...(CD_ON && CD_SIGN ? { countydown: CD_SIGN } : {}) /* CD_SIGN */ } }); /* Neil 11-29 22:33 (tee signs: "Enamel plate looks good", "Do one for practice too"): every hole's tee has a round enamel sign on a pole in the course's colour (the Hunt red, Augusta green, OslerBrook navy): HOLE, the number, par and yards; the practice hole's is pink: PRACTICE, its number, par and yards. It stands just outside the tee box, front-left (else front-right, then level with the ball, then further up), angled to face the golfer behind the ball, never in water, sand or a tree. w: its width in yards; post: the pole's height under it. Built with the hole (its texture goes up with the hole's). null = no sign, as v679 */
let TS_SHADOW = null;
const TEE_SIGN_INV = { augusta: { bg: '#fffaf0', fg: '#1f6b3a' }, osler: { bg: '#ffd23f', fg: '#1d2a1a' } /* Neil 3 Dec 23:45: OslerBrook's sign yellow with black writing (option B) */ }; /* TEE_SIGN_INV (Neil 3 Dec 19:07, "make the tee sign at peach national white with green writing"): Peach National's enamel tee sign is white with its writing and inner ring in the course green (no ink outline on the small line, it reads on white). Other courses as before. null = as v800 */
const TEE_SIGN_SHARP = { bias: -1 }; /* v953 (Neil 13 Dec): the sign's mipmap read one level sharper (see teeSign). null = as v952 */
function teeSign() { const it = teeSignG(); while (!it.next().done); } /* (all at once) */
function* teeSignG() { /* TEE_SIGN (BUILD_TSLICE: with pauses) */
  const C = TEE_SIGN, f = AUGD ? AUGD.f0 : { u: 0, v: 1 }, rt = { u: f.v, v: -f.u }, P = AUGD ? (AUGD.tees.find(q => q.used) || AUGD.tees[0]).P : [[-5, -7], [5, -7], [5, 7], [-5, 7]];
  const at = (a, w, k) => [f.u * a + rt.u * w * k, f.v * a + rt.v * w * k]; let pos = null;
  for (const a of [.5, -1, -2.5, -4]) { for (const k of [-1, 1]) { let e = 0; while (e < 15 && inPoly(...at(a, e, k), P)) e += .25; const [u, v] = at(a, Math.max(e + 1.3, TEE_SIGN.side || 4.5), k); /* (Neil 11-29 23:17, Augusta 1: 'can never be in the way of the shot': never ahead of the ball, and at least side yd off its line; it used to sit 2.4 yd ahead, and where the ball was near the box's front edge that put it 1.3 yd off the line, in front of the ball) */ let l = ''; try { l = lieAt(u, v); } catch (x) {} if (/water|sand|ob|trees/.test(l)) continue; if (TREES.some(t => Math.hypot(t.u - u, t.v - v) < (t.r || 1) + 1.2)) continue; pos = [u, v]; break; } if (pos) break; }
  if (!pos) return; const [cu, cv] = pos, prac = CID === 'tut', inv = TEE_SIGN_INV && TEE_SIGN_INV[CID], col = inv ? inv.bg : C.col[CID] || C.col.augusta, tc = inv ? inv.fg : (PV_SIGN && CID === 'pinevalley') || (CD_ON && CID === 'countydown') ? '#ffffff' : '#fffaf0'; /* (PV_SIGN: white writing) */ /* (TEE_SIGN_INV) */
  if (BUILD_TSLICE && bsDue()) yield; const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; let g = cvs.getContext('2d'); const R = 236, X = 256; /* (TEX_WORKER2: g, the recorder while the worker's copy is written down) */
  const txt = (t, y, px, fill, stroke, lw) => { g.font = `${px}px "Luckiest Guy", sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(t, X, y); } g.fillStyle = fill; g.fillText(t, X, y); };
  const paint = () => { g.clearRect(0, 0, 512, 512); g.beginPath(); g.arc(X, X, R, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(X, X, R - 30, 0, 7); g.lineWidth = 9; g.strokeStyle = tc; g.stroke();
    g.save(); g.beginPath(); g.arc(X, X, R, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(X - 76, X - 132, 206, 76, -.5, 0, 7); g.fill(); g.restore();
    txt(prac ? 'PRACTICE' : 'HOLE', X - 96, prac ? 42 : 48, tc);
    txt(String(labNo()), X + 66, labNo() > 9 ? 168 : 186, inv ? inv.fg : (TEE_NUM && TEE_NUM[CID]) || '#ffd23f', TEE_NUM && TEE_NUM[CID] === INK ? '#fffaf0' : INK, inv ? 10 : 18); /* (TEE_NUM) */ /* (TEE_SIGN_INV: the number in green too) */ /* (Neil 11-29 22:45: the practice sign carries a 1 too, no star) */
    txt(`PAR ${HOLE.par} · ${HOLE.yds}`, X + 138, 44, tc, inv ? null : INK, 9); };
  const tj = TEX_WORKER2 ? twPaint(cvs, gg => { const g0 = g; g = gg; try { paint(); } finally { g = g0; } }) : (paint(), null); /* TEX_WORKER2 */ if (BUILD_TSLICE && bsDue()) yield; const tex = new THREE.CanvasTexture(cvs); tex.anisotropy = Math.min(4, maxAniso || 1); if (tj) MAPW.twOn(tex, tj); tex.__tk = 'sign:' + CID + HOLE.n; /* PIC_FILES */ memFree(tex, () => { cvs.width = cvs.height = 512; paint(); return cvs; }, true); /* MEM_FREE (the font's late repaint below: painted again by the setter) */
  if (document.fonts && !document.fonts.check('96px "Luckiest Guy"')) document.fonts.ready.then(() => { if (TEX_WORKER2) MAPW.twDrop(tex); paint(); tex.needsUpdate = true; }).catch(() => {});
  const grp = new THREE.Group(); grp.position.copy(W(cu, cv, groundHeight(cu, cv))); const lu = -f.u * 7 - cu, lv = -f.v * 7 - cv; grp.rotation.y = Math.atan2(lu, -lv); /* faces the golfer behind the ball */
  const bw = C.w, face = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4 })); face.position.y = C.post + bw / 2; grp.add(face); if (TEE_SIGN_SHARP) { const fm = face.material, bs = (+TEE_SIGN_SHARP.bias).toFixed(2); fm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec4 texelColor = texture2D( map, vUv, ' + bs + ' ); texelColor = mapTexelToLinear( texelColor ); diffuseColor *= texelColor;'); }; fm.customProgramCacheKey = () => 'teeSignSharp' + bs; } /* TEE_SIGN_SHARP */
  const back = new THREE.Mesh(new THREE.CircleGeometry(bw * .46, 24), new THREE.MeshBasicMaterial({ color: 0x8a9296 })); back.rotation.y = Math.PI; back.position.copy(face.position); back.position.z -= .012; grp.add(back);
  const pg = new THREE.CylinderGeometry(.045, .045, C.post + bw * .5, 8), pole = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: 0xc9ced1 })); pole.position.set(0, (C.post + bw * .5) / 2, -.06); grp.add(pole);
  const ink = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide })); ink.position.copy(pole.position); ink.scale.set(1.4, 1.01, 1.4); grp.add(ink);
  if (!TS_SHADOW) { const sc = document.createElement('canvas'); sc.width = sc.height = 64; const sg = sc.getContext('2d'), gr = sg.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(20,32,16,.4)'); gr.addColorStop(1, 'rgba(20,32,16,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64); TS_SHADOW = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }); }
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(bw * .7, bw * .35), TS_SHADOW); sh.rotation.x = -Math.PI / 2; sh.position.set(0, .03, .1); grp.add(sh);
  if (TS_ONE && PARTS_ONE) partsOne([back, pole]); /* TS_ONE: the back disc and the pole (one look: plain colour, front faces, same parent and order) one draw where both draw */
  grp.name = 'teeSign'; HS.add(grp); }
const COURSE_FLAGS = { pinevalley: { 18: [{ u: 8, v: 474, h: 32, w: 9.1, fh: 4.8, flag: 'us' }] }, osler: { 10: [{ u: 22, v: -66, h: 18.5, w: 6.4, fh: 3.2, flag: 'ca' }] } }; /* Neil 7 Dec ("USA flag works"; "a big Canada flag behind osler 10 tee"): big national flags on tall flagpoles, by course id and hole number. u, v: the pole's foot (hole yd); h: pole height (yd); w x fh: the flag's fly x hoist (yd) (Neil 7 Dec: pole +15%, flag ~+45% on his first look); flag: 'us' | 'ca'. Coniferous 18: the pole at the right edge of the sand behind the green, beside a small tree (his photos; its shadow on the aerial). OslerBrook 10: the pole on the island of the clubhouse turnaround, 66 yd behind the 10th tee (a lone 1 m-wide 12+ m spike in the 2022 lidar surface). null = no flagpoles, as v868 */
const CFLAG_WAVE = true; /* the big flags ripple in the vertex shader on the fountain's clock (no per-frame CPU work); false = the same ripple, held still */
const CFLAG = { cv: {}, live: [], ang: 0, k: { value: 1 }, dr: { value: 0 }, t0: { value: 0 } };
const CFLAG_LEAF = [1.0188,0.9229,1.0094,0.7431,1.0109,0.7345,1.016,0.7274,1.0237,0.7232,1.0325,0.7227,1.2115,0.7542,1.1873,0.6875,1.1865,0.6834,1.1869,0.6792,1.1887,0.6754,1.1915,0.6723,1.3875,0.5135,1.3433,0.4929,1.3394,0.4901,1.3367,0.486,1.3356,0.4813,1.3362,0.4765,1.375,0.3573,1.2621,0.3812,1.2575,0.3814,1.2531,0.38,1.2494,0.3772,1.2469,0.3733,1.225,0.3219,1.1369,0.4165,1.1293,0.4205,1.1209,0.4192,1.1149,0.4131,1.1138,0.4046,1.1562,0.1854,1.0881,0.2248,1.0829,0.2266,1.0774,0.2261,1.0726,0.2235,1.0692,0.2192,1.0,0.0833,0.9308,0.2192,0.9274,0.2235,0.9226,0.2261,0.9171,0.2266,0.9119,0.2248,0.8438,0.1854,0.8862,0.4046,0.8851,0.4131,0.8791,0.4192,0.8707,0.4205,0.8631,0.4165,0.775,0.3219,0.7531,0.3733,0.7506,0.3772,0.7469,0.38,0.7425,0.3814,0.7379,0.3812,0.625,0.3573,0.6637,0.4765,0.6644,0.4813,0.6633,0.486,0.6606,0.4901,0.6567,0.4929,0.6125,0.5135,0.8085,0.6723,0.8113,0.6754,0.8131,0.6792,0.8135,0.6834,0.8127,0.6875,0.7885,0.7542,0.9675,0.7227,0.9763,0.7232,0.984,0.7274,0.9891,0.7345,0.9906,0.7431,0.9812,0.9229];
function cflagPaint(kind) { /* each national flag painted once a page (1024 x 512), with an ink border; the cloth's folds are shaded in the shader */
  if (CFLAG.cv[kind]) return CFLAG.cv[kind]; const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), Wd = 1024, Hd = 512, I = '#1d2a1a', lw = 18, o = lw / 2;
  const body = () => { x.beginPath(); const r = 14; x.moveTo(o + r, o); x.lineTo(Wd - o - r, o); x.quadraticCurveTo(Wd - o, o, Wd - o, o + r); x.lineTo(Wd - o, Hd - o - r); x.quadraticCurveTo(Wd - o, Hd - o, Wd - o - r, Hd - o); x.lineTo(o + r, Hd - o); x.quadraticCurveTo(o, Hd - o, o, Hd - o - r); x.lineTo(o, o + r); x.quadraticCurveTo(o, o, o + r, o); x.closePath(); };
  x.clearRect(0, 0, Wd, Hd); x.save(); body(); x.clip();
  if (kind === 'us') { /* 13 stripes (7 red, 6 white, red top and bottom), the canton 7 stripes deep and 0.76 of the hoist wide, 50 five-point stars in 9 rows of 6 and 5 (US flag spec: hoist 1, fly 1.9) */
    const sx = Wd / 1.9, sy = Hd, L = sy / 13; for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#fffaf0' : '#c42a3a'; x.fillRect(0, Math.floor(i * L), Wd, Math.ceil(L) + 1); }
    x.fillStyle = '#2b3a73'; x.fillRect(0, 0, .76 * sx, 7 * L); x.fillStyle = '#fffaf0';
    for (let r = 0; r < 9; r++) for (let j = r % 2; j < 11; j += 2) { const cx = .063 * (j + 1) * sx, cy = .054 * (r + 1) * sy, R = .0308; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? R * .382 : R; x.lineTo(cx + Math.cos(a) * q * sx, cy + Math.sin(a) * q * sy); } x.closePath(); x.fill(); } }
  else { /* Canada: red-white-red 1:2:1, the 11-point red maple leaf in the white square */
    x.fillStyle = '#d52b1e'; x.fillRect(0, 0, Wd, Hd); x.fillStyle = '#fffaf0'; x.fillRect(Wd / 4, 0, Wd / 2, Hd); const k = Hd; x.fillStyle = '#d52b1e'; x.beginPath(); for (let i = 0; i < CFLAG_LEAF.length; i += 2) x.lineTo(CFLAG_LEAF[i] * k, CFLAG_LEAF[i + 1] * k); x.closePath(); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(0, lw, Wd, 10); /* a lit top edge, as the pin flag's */
  x.restore(); body(); x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = I; x.stroke(); return CFLAG.cv[kind] = c; }
function cflagMat(F, wt) { const tex = wt || new THREE.CanvasTexture(cflagPaint(F.flag)); if (!wt) tex.anisotropy = Math.min(4, maxAniso || 1); /* (wt: SHADER_WARM_PLAY's 1-px stand-in map; without it, as before) */
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: .5 }), uW = { value: F.w };
  m.onBeforeCompile = sh => { sh.uniforms.uT = CFLAG_WAVE ? FOUNT_T : CFLAG.t0; sh.uniforms.uK = CFLAG.k; sh.uniforms.uDr = CFLAG.dr; sh.uniforms.uW = uW;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform float uK; uniform float uDr; uniform float uW; varying float vSh;')
      .replace('#include <begin_vertex>', 'vec3 transformed = vec3(position); float fx = clamp(position.x / uW, 0.0, 1.0), ph = fx * 7.0 - uT * 3.0 + position.y / uW * 1.6; transformed.z += (sin(ph) * .085 + sin(ph * .5 + 1.3) * .028) * uW * fx * uK; transformed.y -= position.x * uDr; vSh = 1.0 - .16 * cos(ph) * min(1.0, fx * 1.6);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSh;').replace('#include <map_fragment>', '#include <map_fragment>\n  diffuseColor.rgb *= vSh;'); };
  m.customProgramCacheKey = () => 'cflag'; return m; }
function cflagGeo(parts) { /* merges indexed geometries (each [geometry, dy, colour]) into one, with vertex colours: one draw */
  let nv = 0, ni = 0; for (const [g] of parts) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), IX = new Uint32Array(ni); let ov = 0, oi = 0;
  for (const [g, dy, col] of parts) { const p = g.attributes.position, n = g.attributes.normal, cc = new THREE.Color(col); for (let i = 0; i < p.count; i++) { P[(ov + i) * 3] = p.getX(i); P[(ov + i) * 3 + 1] = p.getY(i) + dy; P[(ov + i) * 3 + 2] = p.getZ(i); N.set([n.getX(i), n.getY(i), n.getZ(i)], (ov + i) * 3); C.set([cc.r, cc.g, cc.b], (ov + i) * 3); }
    for (let i = 0; i < g.index.count; i++) IX[oi + i] = g.index.getX(i) + ov; ov += p.count; oi += g.index.count; g.dispose(); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.setIndex(new THREE.BufferAttribute(IX, 1)); G.computeBoundingSphere(); return G; }
function cflagBuild(F) { const grp = new THREE.Group(), h = F.h, sk = Math.pow(h / 28, .35), rt = .09 * sk, rb = .18 * sk, br = .3 * sk, ink = .06; grp.position.copy(W(F.u, F.v, groundHeight(F.u, F.v) - .15));
  const pole = new THREE.Mesh(cflagGeo([[new THREE.CylinderGeometry(rt, rb, h, 10, 1, true), h / 2, 0xf4f1ea], [new THREE.SphereGeometry(br, 12, 8), h + br * .8, 0xe2b23a], [new THREE.CylinderGeometry(rb * 2.6, rb * 3, .35, 10), .1, 0xd8d2c4]]), toon(0xffffff, { vertexColors: true })); grp.add(pole); /* the pole, its gold ball and a little concrete foot */
  const hull = new THREE.Mesh(cflagGeo([[new THREE.CylinderGeometry(rt + ink, rb + ink, h, 10, 1, true), h / 2, 0], [new THREE.SphereGeometry(br + ink * 1.3, 12, 8), h + br * .8, 0], [new THREE.CylinderGeometry(rb * 2.6 + ink, rb * 3 + ink, .35 + ink, 10), .1, 0]]), inkMat); grp.add(hull); /* its ink */
  const fg = new THREE.PlaneGeometry(F.w, F.fh, 24, 6); fg.translate(F.w / 2, 0, 0); const flag = new THREE.Mesh(fg, cflagMat(F)); flag.position.set(rt + .03, h - F.fh / 2 - .12, 0); grp.add(flag);
  grp.rotation.y = CFLAG.ang; grp.name = 'courseFlag'; CFLAG.live.push(grp); if (CFLAG.live.length > 6) CFLAG.live.shift(); return grp; }
function courseFlags() { const L = COURSE_FLAGS && HOLE && (COURSE_FLAGS[CID] || {})[HOLE.n]; if (!L) return; for (const F of L) HS.add(cflagBuild(F)); } /* COURSE_FLAGS: called in the hole's build, after the tee sign */
function cflagAim(w) { const k = clamp(w.mph / 16, 0, 1); CFLAG.ang = w.ang; CFLAG.k.value = .7 + .55 * k; CFLAG.dr.value = .32 * (1 - k) * (1 - k) * .35; for (const g of CFLAG.live) g.rotation.y = w.ang; } /* once per hole (the pin flag's aim): downwind, drooping a little in a light wind */
function teeSeat(m, u, v) { /* TEE_MARK2: a cube sits flat on the ground under it, leaning with the slope (the plane through the ground at its middle and 8 points round its corners), lowered by any hollow so no corner stands off the ground; it was upright on the ground at its middle, and on a slope (a box's edge bank) one corner stood up to 8 cm off it (Hunt 1, Clover Links 6) */
  const r = TEE_CUBE.w * .7072, g0 = groundHeight(u, v), H = [], yaw = m.rotation.y; let su = 0, sv = 0, sh = g0;
  for (let k = 0; k < 8; k++) { const du = r * Math.cos(k * Math.PI / 4), dv = r * Math.sin(k * Math.PI / 4), h = groundHeight(u + du, v + dv); H.push([du, dv, h]); su += h * du; sv += h * dv; sh += h; }
  const bu = su / (4 * r * r), bv = sv / (4 * r * r), a = sh / 9; let lo = g0 - a; for (const [du, dv, h] of H) lo = Math.min(lo, h - (a + bu * du + bv * dv));
  const n = new THREE.Vector3(-bu, 1, bv).normalize(); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)); m.position.copy(W(u, v, a + lo)).addScaledVector(n, TEE_CUBE.h / 2 + .01); }
function teeMarks() { /* TEE_MARK_IN: the two tee markers on the tee box (Neil, 11-16: one sat off Augusta 2's): square to the line off the tee, symmetric about the ball's line, 3 yds ahead of the ball
     at the usual width where they fit (kept as before if both are already .7 yd on), else narrower, then nearer or behind the ball, else centred on the box; each at least IN yds in from the box's edge. Hunt 1: its hand-drawn 10 x 14 box */
  const f = AUGD ? AUGD.f0 : { u: 0, v: 1 }, rt = { u: f.v, v: -f.u }, P = AUGD ? (AUGD.tees.find(q => q.used) || AUGD.tees[0]).P : [[-5, -7], [5, -7], [5, 7], [-5, 7]], IN = TEE_MARK2 ? TEE_MARK2.edge : 1, E1 = TEE_MARK2 ? TEE_MARK2.edge : .7, CUT = TEE_MARK2 ? TEE_MARK2.edge : .6, MXH = TEE_MARK2 ? TEE_MARK2.maxhw : 1e9; /* (TEE_MARK2) */
  const ed = (u, v) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const ax = P[j][0], ay = P[j][1], bx = P[i][0] - ax, by = P[i][1] - ay, t = clamp(((u - ax) * bx + (v - ay) * by) / (bx * bx + by * by || 1), 0, 1); m = Math.min(m, Math.hypot(u - ax - bx * t, v - ay - by * t)); } return inPoly(u, v, P) ? m : -m; };
  const ws = P.map(([u, v]) => u * rt.u + v * rt.v), hw0 = Math.min(MXH, AUGD ? clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - CUT, 2.4, 4.2 * TEE_SPREAD) : 4.2 * TEE_SPREAD), hw1 = Math.min(hw0, AUGD ? clamp(Math.min(-Math.min(...ws), Math.max(...ws)) - CUT, 2.4, 4.2) : 4.2), at = (a, w, k) => [f.u * a + rt.u * w * k, f.v * a + rt.v * w * k];
  for (let w = hw0; w >= hw1 - 1e-6; w -= .1) if (ed(...at(3, w, -1)) >= E1 && ed(...at(3, w, 1)) >= E1) return [at(3, w, -1), at(3, w, 1)]; /* (TEE_SPREAD: as wide as fits, down to the old width) */ /* already well on the box (Hunt 1, most of Augusta): where they always were */
  if (TEE_MARK2) { let B = null; /* TEE_MARK2: the widest pair that fits, not the first width at the first spot (Coniferous 3 at a 0.6-yd edge: 2.6 yds on a 20-yd box) */
    for (const pass of [0, 1]) { for (const a of [3, 2.5, 3.5, 2, 4, 1.5, 1, .5, 0, -.5, -1, -1.5, -2]) { if ((a < 0) !== (pass === 1)) continue; /* (spots behind the ball only when none ahead of it fits) */
        let s = 0; for (let w = hw0; w >= 1.2 - 1e-6; w -= .05) if (ed(...at(a, w, -1)) >= IN - 1e-6 && ed(...at(a, w, 1)) >= IN - 1e-6) { s = w; break; } /* square about the ball's line */
        let lo = 1e9, hi = -1e9; for (let t = -12; t <= 12.001; t += .05) if (ed(...at(a, t, 1)) >= IN - 1e-6) { lo = Math.min(lo, t); hi = Math.max(hi, t); }
        const ow = Math.min(hw0, (hi - lo) / 2), m = clamp(0, lo + ow, hi - ow), o = hi > lo && m - ow <= -1 && m + ow >= 1 && ed(...at(a, m - ow, 1)) >= IN - 1e-6 && ed(...at(a, m + ow, 1)) >= IN - 1e-6 ? ow : 0; /* or slid across as little as the box needs, the ball still a yard in from each (a ball near one side of a narrow box: Peach 2) */
        const c = o >= s + .5 ? { a, w: o, m } : s ? { a, w: s, m: 0 } : null; if (c && (!B || c.w > B.w + .2 || (c.w >= hw0 - 1e-6 && B.w < hw0 - 1e-6))) B = c; } /* (square unless sliding gains a yard; an earlier spot unless a later one is 0.2 yd a side wider or reaches the full width) */
      if (B) break; }
    if (B) return [at(B.a, B.m - B.w, 1), at(B.a, B.m + B.w, 1)]; }
  else for (const a of [3, 2.5, 3.5, 2, 4, 1.5, 1, .5, 0, -.5, -1, -1.5, -2]) for (let k = 0; hw0 - k * .1 >= 1.2; k++) { const w = hw0 - k * .1, A = at(a, w, -1), B = at(a, w, 1); if (ed(...A) >= IN - 1e-6 && ed(...B) >= IN - 1e-6) return [A, B]; }
  for (const a of [3, 2.5, 3.5, 2, 4, 1.5, 1, .5, 0]) { let lo = 1e9, hi = -1e9; for (let t = -10; t <= 10.001; t += .05) if (ed(...at(a, t, 1)) >= IN - 1e-6) { lo = Math.min(lo, t); hi = Math.max(hi, t); } /* the ball sits near one side of the box (a slid tee): the pair square to the line, centred on the box instead */
    if (hi - lo >= 2.4) { const m = (lo + hi) / 2, w = Math.min(hw0, (hi - lo) / 2); return [at(a, m - w, 1), at(a, m + w, 1)]; } }
  const c = P.reduce((q, p) => [q[0] + p[0] / P.length, q[1] + p[1] / P.length], [0, 0]); /* no symmetric pair fits: each walked in toward the box's middle until it's IN yds in */
  return [-1, 1].map(k => { let [u, v] = at(3, hw0, k); for (let i = 0; i < 40 && ed(u, v) < IN; i++) { u += (c[0] - u) * .1; v += (c[1] - v) * .1; } return [u, v]; }); }
const CUP_DRAPE = { lift: .006 }; /* CUP_DRAPE (Neil 14 Dec, Palisade 4 putt view: "the hole looks cut in half here; if I zoom out I can see it again"): the cup's disc and rim lay flat at groundHeight + .012 on the slope's plane, but the green is drawn from the ground tiles' ~1.5 yd triangles, up to ~1.2 cm off groundHeight between grid points (more on a fold): where a triangle came up through the disc the two z-fought and the green cut it along the triangle's line (the polygon offset is worth ~0.04 mm at 5 yd and grows as the camera pulls back: zooming out brought it back). Now the disc and rim are draped onto the drawn triangles, at least lift yd over them everywhere; the wall's columns hang from the rim. null = as v0.30 */
function cupTiles() { if (!HS) return []; return (HS.ud && HS.ud.gtiles ? HS.ud.gtiles.map(T => T.fine) : HS.group.children.filter(m => m.userData && m.userData.courseTile)).concat(HS.ud && HS.ud.cdFine ? [HS.ud.cdFine.m] : []).filter(m => { const P = m && m.geometry && m.geometry.parameters, pa = m && m.geometry && m.geometry.attributes.position; return !!(P && pa && P.widthSegments != null && m.rotation.x === -Math.PI / 2 && !m.rotation.y && !m.rotation.z && pa.count === (P.widthSegments + 1) * (P.heightSegments + 1)); }); } /* CUP_DRAPE: the hole's full-detail ground tiles (PlaneGeometry grids laid flat, as terrainSteps makes them) */
function cupCell(m, u, v, free) { const P = m.geometry.parameters, x = u - m.position.x, y = v + m.position.z; if (!free && (x < -P.width / 2 - 1e-6 || x > P.width / 2 + 1e-6 || y < -P.height / 2 - 1e-6 || y > P.height / 2 + 1e-6)) return null; return [(x + P.width / 2) / (P.width / P.widthSegments), (P.height / 2 - y) / (P.height / P.heightSegments)]; } /* CUP_DRAPE: u, v in the tile's cell units (columns, rows down from its top edge); null off the tile unless free (a micron's slack: a point on a seam between tiles is on both) */
function cupTileH(m, fx, fy) { const P = m.geometry.parameters, gx = P.widthSegments, g1 = gx + 1, pa = m.geometry.attributes.position, ix = Math.min(gx - 1, Math.max(0, Math.floor(fx))), iy = Math.min(P.heightSegments - 1, Math.max(0, Math.floor(fy))), sx = fx - ix, ty = fy - iy;
  const ha = pa.getZ(ix + g1 * iy), hb = pa.getZ(ix + g1 * (iy + 1)), hq = pa.getZ(ix + 1 + g1 * (iy + 1)), hd = pa.getZ(ix + 1 + g1 * iy); return m.position.y + (sx + ty <= 1 ? ha + sx * (hd - ha) + ty * (hb - ha) : hq + (1 - sx) * (hb - hq) + (1 - ty) * (hd - hq)); } /* CUP_DRAPE: the tile's height there, on the triangle the GPU draws (faces a-b-d and b-c-d of each cell, as GROUND_MORPH reads them) */
function cupGroundH(L, u, v) { let b = null; for (const m of L) { const c = cupCell(m, u, v); if (!c) continue; const h = cupTileH(m, c[0], c[1]); if (b === null || h > b) b = h; } return b; } /* CUP_DRAPE: the drawn ground's height at u, v (on a seam between tiles: the higher, the same edge); null where no tile covers it */
function cupDrape(g, n, flat, wall) { /* CUP_DRAPE: the cup's disc and rim (flat: indexed geometries at height 0 in the group's tilted frame) moved straight up or down to lift yd over the drawn ground; the wall's columns moved as the rim above them */
  const pu = g.position.x, pv = -g.position.z, L = cupTiles().filter(m => { const P = m.geometry.parameters, mu = m.position.x, mv = -m.position.z; return Math.abs(pu - mu) <= P.width / 2 + .5 && Math.abs(pv - mv) <= P.height / 2 + .5; }), lift = CUP_DRAPE.lift, w = new THREE.Vector3(), K = new Map(); /* (only the tiles within half a yard of the pin) */
  const at = (x, z) => { const k = Math.round(x * 1e5) + ',' + Math.round(z * 1e5); let o = K.get(k); if (!o) { w.set(x, 0, z).applyQuaternion(g.quaternion).add(g.position); const h = cupGroundH(L, w.x, -w.z); o = { k, u: w.x, v: -w.z, y0: w.y, y: h === null ? null : h + lift, up: 0 }; K.set(k, o); } return o; }; /* per spot (shared by the disc's edge, the rim's inner edge and the wall's columns): its world place, its height in the plane, its draped height (null: no tile, left in the plane) and how much its triangles need it raised */
  const box = (m, C) => { const P = m.geometry.parameters; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of C) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); } return x1 >= 0 && x0 <= P.widthSegments && y1 >= 0 && y0 <= P.heightSegments; }; /* (the points' box meets the tile) */
  const EC = new Map(), edge = (a, b) => { const ek = a.k < b.k ? a.k + '|' + b.k : b.k + '|' + a.k; let d = EC.get(ek); if (d !== undefined) return d; d = 0; /* how far the ground comes above (draped height - lift) along an edge: at its crossings of every tile's grid lines and cell diagonals (between them both are straight); once per edge */
    for (const m of L) { const ca = cupCell(m, a.u, a.v, true), cb = cupCell(m, b.u, b.v, true); if (!box(m, [ca, cb])) continue; /* (every tile under it: a cup on a seam between tiles crosses both grids) */
      for (let f = 0; f < 3; f++) { const s0 = f === 2 ? ca[0] + ca[1] : ca[f], s1 = f === 2 ? cb[0] + cb[1] : cb[f]; if (s0 === s1) continue;
        for (let k = Math.ceil(Math.min(s0, s1)); k <= Math.floor(Math.max(s0, s1)); k++) { const s = (k - s0) / (s1 - s0), h = cupGroundH(L, a.u + (b.u - a.u) * s, a.v + (b.v - a.v) * s); if (h !== null) d = Math.max(d, h + lift - (a.y + (b.y - a.y) * s)); } } }
    EC.set(ek, d); return d; };
  for (const geo of flat) { const pa = geo.attributes.position, ix = geo.index, O = []; for (let i = 0; i < pa.count; i++) O.push(at(pa.getX(i), pa.getZ(i)));
    for (let t = 0; t + 2 < ix.count; t += 3) { const T = [O[ix.getX(t)], O[ix.getX(t + 1)], O[ix.getX(t + 2)]]; if (T[0].y === null || T[1].y === null || T[2].y === null) continue; /* each triangle against the ground's breaks under it: its edges' crossings and the grid points inside it */
      let d = Math.max(edge(T[0], T[1]), edge(T[1], T[2]), edge(T[2], T[0]));
      for (const m of L) { const C = T.map(o => cupCell(m, o.u, o.v, true)); if (!box(m, C)) continue; const P = m.geometry.parameters, [p, q, r] = C, D = (q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]); if (Math.abs(D) < 1e-12) continue;
        for (let i = Math.max(0, Math.ceil(Math.min(p[0], q[0], r[0]))); i <= Math.min(P.widthSegments, Math.floor(Math.max(p[0], q[0], r[0]))); i++) for (let j = Math.max(0, Math.ceil(Math.min(p[1], q[1], r[1]))); j <= Math.min(P.heightSegments, Math.floor(Math.max(p[1], q[1], r[1]))); j++) {
          const lb = ((q[0] - i) * (r[1] - j) - (r[0] - i) * (q[1] - j)) / D, lc = ((r[0] - i) * (p[1] - j) - (p[0] - i) * (r[1] - j)) / D, la = 1 - lb - lc; if (la < 0 || lb < 0 || lc < 0) continue;
          d = Math.max(d, cupTileH(m, i, j) + lift - (la * T[0].y + lb * T[1].y + lc * T[2].y)); } }
      if (d > 0) for (const o of T) o.up = Math.max(o.up, d); } } /* (raised by the shortfall: the whole triangle then clears the ground by lift) */
  const e = new THREE.Vector3(0, 1, 0).applyQuaternion(g.quaternion.clone().invert()); /* straight up in the world, in the group's frame: each spot moves only up or down, never sideways (on a steep fold a move along the tilted up drifted cm) */
  for (const geo of wall ? flat.concat([wall]) : flat) { const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const o = at(pa.getX(i), pa.getZ(i)); if (o.y === null) continue; const d = o.y + o.up - o.y0; pa.setXYZ(i, pa.getX(i) + e.x * d, pa.getY(i) + e.y * d, pa.getZ(i) + e.z * d); } pa.needsUpdate = true; geo.computeBoundingSphere(); } }
function buildCup() { return (() => { /* the cup (per hole: HOLESYS keeps it in CUPMESH) */
  const gy = groundHeight(PIN.u, PIN.v), gd = gradUV(PIN.u, PIN.v), n = new THREE.Vector3(-gd.u, 1, gd.v).normalize();
  const g = new THREE.Group(); g.position.set(PIN.u, gy + .012, -PIN.v); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
  const stencil = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.KeepStencilOp };
  const hole = new THREE.Mesh(CUP_DRAPE ? new THREE.RingGeometry(0, CUP.R, 40, 4).rotateX(-Math.PI / 2) : new THREE.CircleGeometry(CUP.R, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ /* (CUP_DRAPE: rings, so the disc can bend with the ground's triangles) */ color: 0x0e150d, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
  hole.renderOrder = 4;
  // inner wall: dark, lighter near the top where the white liner sits (vertex colours)
  const wg = new THREE.CylinderGeometry(CUP.R, CUP.R, .34, 40, 4, true); wg.translate(0, -.17, 0);
  const col = []; const pa = wg.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i); const k = clamp(1 + y * 2.6, .18, 1); col.push(k, k * .99, k * .95); }
  wg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const wall = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, ...stencil })); wall.renderOrder = 5;
  const rim = new THREE.Mesh(new THREE.RingGeometry(CUP.R, CUP.R + .028, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: INK, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); rim.renderOrder = 4.5; rim.userData.ink = true;
  if (CUP_DRAPE) cupDrape(g, n, [hole.geometry, rim.geometry], wall.geometry); /* CUP_DRAPE */
  g.add(hole, wall, rim); HS.add(g);
  return { g, stencil };
})(); }
const TUT_SQ_AHEAD = true; /* Neil 11-29 ('make sure the tutorial has birds and squirrels'): its squirrels sat in the trees behind the tee, out of sight; on the tutorial hole they pick trees ahead of the ball (up to 95 yd). false = as v657 */
const SQ_LIFE = true; /* ROLLBACK: false -> as v582 (3 squirrels that only sit, or hop tree to tree when one is 5-16 yd away). Neil (24 Nov): "Do the background squirrels move? ... he seemed to just be static" -> both: idle life while sitting (tail flicks, a little bob, head-down nibbles, turning about) and, with no tree close by, a hop out onto the grass to forage and back; and 5 squirrels, not 3. Two new atlas frames in the spare cells (same texture size, same one draw call) */
__SP.CRITTERS = () => ((() => {
  // background life: a couple of loose flocks circling high over the course and a few squirrels hopping between trunks near the ball.
  // All of them are camera-facing stickers from one small atlas, drawn in ONE instanced draw call; the CPU work is ~12 tiny updates a frame.
  /* 128px cells (drawn at 2x on a 64-unit grid), 16 to a row: two squirrel frames, then nine per bird (an eight-step wingbeat + a glide) */
  const FW = 128, COLS = 16, NF = SQ_LIFE ? 40 : 38, c = document.createElement('canvas'); let ROWS = Math.ceil(NF / COLS); /* (CD_GULLS: a fourth row, the first time Course 6 is played) */ c.width = FW * COLS; c.height = FW * ROWS; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
  const fr = (i, f) => { x.save(); x.translate((i % COLS) * FW, Math.floor(i / COLS) * FW); x.scale(FW / 64, FW / 64); f(); x.restore(); };
  const sq = (run, pose) => { /* squirrel; pose (SQ_LIFE): 'flick' = tail swept out behind, 'nibble' = head down over an acorn */ const fl = pose === 'flick', nb = pose === 'nibble'; //, facing right, feet at the bottom of the frame
    x.fillStyle = '#b36f3c'; x.strokeStyle = INK; x.lineWidth = 3.2;
    x.beginPath(); if (run) { x.moveTo(14, 44); x.bezierCurveTo(2, 36, 0, 20, 12, 16); x.bezierCurveTo(22, 13, 22, 28, 16, 34); } else if (fl) { x.moveTo(22, 56); x.bezierCurveTo(7, 50, 6, 18, 21, 9); x.bezierCurveTo(32, 3, 35, 17, 27, 16); x.bezierCurveTo(20, 17, 20, 32, 25, 38); } else { x.moveTo(20, 56); x.bezierCurveTo(4, 50, 2, 24, 14, 14); x.bezierCurveTo(26, 6, 30, 26, 22, 34); } x.fill(); x.stroke(); // tail
    x.beginPath(); if (run) x.ellipse(32, 46, 15, 9, -.15, 0, 7); else if (nb) x.ellipse(31, 47, 10, 13, .38, 0, 7); else x.ellipse(30, 46, 10, 14, .1, 0, 7); x.fill(); x.stroke(); // body
    x.beginPath(); if (run) x.ellipse(47, 39, 8, 7, 0, 0, 7); else if (nb) x.ellipse(42, 38, 7.5, 7, .3, 0, 7); else x.ellipse(37, 29, 7.5, 7, 0, 0, 7); x.fill(); x.stroke(); // head
    x.beginPath(); if (run) { x.moveTo(45, 32); x.lineTo(47, 26); x.lineTo(50, 32); } else if (nb) { x.moveTo(38, 33); x.lineTo(40, 26); x.lineTo(43, 32); } else { x.moveTo(34, 23); x.lineTo(36, 16); x.lineTo(39, 22); } x.fill(); x.stroke(); // ear
    x.fillStyle = '#ecc89a'; x.beginPath(); if (run) x.ellipse(32, 50, 9, 3.5, -.1, 0, 7); else if (nb) x.ellipse(34, 50, 5, 7.5, .38, 0, 7); else x.ellipse(32, 49, 5, 8, .1, 0, 7); x.fill(); // belly
    x.fillStyle = INK; x.beginPath(); if (run) x.arc(50, 38, 1.6, 0, 7); else if (nb) x.arc(45, 37, 1.6, 0, 7); else x.arc(40, 28, 1.6, 0, 7); x.fill(); // eye
    if (nb) { x.fillStyle = '#8a5a2b'; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.ellipse(47, 48, 3.4, 4, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#5a3a1c'; x.beginPath(); x.ellipse(47, 44.6, 3.8, 1.8, 0, 0, 7); x.fill(); x.stroke(); } /* the acorn in its paws */
    x.strokeStyle = INK; x.lineWidth = 2.6; x.beginPath(); if (run) { x.moveTo(22, 53); x.lineTo(18, 60); x.moveTo(42, 53); x.lineTo(47, 60); } else { x.moveTo(26, 59); x.lineTo(34, 59); } x.stroke(); };
  /* birds of the course, seen from below as they pass over: robin, blue jay, cardinal and a red-tailed hawk. Each gets five frames: up · half · level · down · glide */
  const SPC = [ /* wing, wing trim, body, breast, head, tail, span, chord */
    { w: '#5d5249', tr: '#463d36', b: '#5d5249', br: '#e2702d', hd: '#24201e', tl: '#3a332e', sp: 26, ch: 8.5 }, /* robin */
    { w: '#3d82d6', tr: '#f4f7fb', b: '#e9eef3', br: '#e9eef3', hd: '#4a8ad8', tl: '#3d82d6', sp: 26, ch: 9, crest: 1, bars: 1 }, /* blue jay */
    { w: '#c8232a', tr: '#99171d', b: '#d9282e', br: '#e3393c', hd: '#d9282e', tl: '#b81e24', sp: 25, ch: 8.5, crest: 1, mask: 1 }, /* cardinal */
    { w: '#f1e4c9', tr: '#6b4a2e', b: '#f1e4c9', br: '#f1e4c9', hd: '#7a5434', tl: '#c4592c', sp: 29, ch: 11.5, hawk: 1 } /* red-tailed hawk */
  ];
  const bird = (S, tipY, bow, fold = 0) => {
    const sp = S.sp * (1 - fold * .14), ch = S.ch * (1 - fold * .2); /* the wing tucks a little at the top of the upstroke */
    const wingPath = side => { const sx = 32 + side * 3, mx = 32 + side * sp * .5, tx = 32 + side * sp; x.beginPath(); x.moveTo(sx, 30); x.quadraticCurveTo(mx, 30 - bow, tx, tipY); x.quadraticCurveTo(mx, 30 + ch - bow * .5, sx, 30 + ch); x.closePath(); return { sx, mx, tx }; };
    const wing = side => { x.fillStyle = S.w; x.strokeStyle = INK; x.lineWidth = 2; const w = wingPath(side); x.fill();
      x.save(); wingPath(side); x.clip();
      if (S.bars) { x.strokeStyle = S.tr; x.lineWidth = 3.2; x.beginPath(); x.moveTo(w.sx, 30 + ch + 1); x.quadraticCurveTo(w.mx, 30 + ch - bow * .5 + 1, w.tx, tipY + 1); x.stroke(); /* white trailing edge */
        x.strokeStyle = INK; x.lineWidth = 1.3; for (let k = .3; k < .95; k += .17) { const ax = lerp(w.sx, w.tx, k), ay = lerp(30, tipY, k * k) - bow * 2 * k * (1 - k); x.beginPath(); x.moveTo(ax, ay - 1); x.lineTo(ax + side * 1.5, ay + ch * (1 - k) + 2); x.stroke(); } }
      else if (S.hawk) { x.strokeStyle = S.tr; x.lineWidth = 3.4; x.beginPath(); x.moveTo(w.sx, 29.5); x.quadraticCurveTo(w.mx, 29.5 - bow, w.tx, tipY); x.stroke(); /* dark leading edge */
        x.fillStyle = '#3b2a1c'; x.beginPath(); x.arc(w.tx - side * 1.5, tipY + 1.5, 6.5, 0, 7); x.fill(); /* dark fingertips */
        x.beginPath(); x.ellipse(lerp(w.sx, w.tx, .58), lerp(30, tipY, .34) - bow * .5 + 2.6, 2.3, 1.5, side * .3, 0, 7); x.fill(); /* the dark 'comma' at the wrist */
        x.fillStyle = 'rgba(107,74,46,.22)'; x.beginPath(); x.moveTo(w.sx, 30 + ch); x.quadraticCurveTo(w.mx, 30 + ch - bow * .5, w.tx, tipY); x.lineTo(w.tx, tipY + 4); x.quadraticCurveTo(w.mx, 30 + ch - bow * .5 + 4, w.sx, 30 + ch + 4); x.fill(); }
      else { x.strokeStyle = S.tr; x.lineWidth = 3; x.beginPath(); x.moveTo(w.sx, 30 + ch + .5); x.quadraticCurveTo(w.mx, 30 + ch - bow * .5 + .5, w.tx, tipY + .5); x.stroke(); }
      x.restore(); wingPath(side); x.stroke(); };
    /* tail, fanned behind the body */
    const tw = S.hawk ? 7 : 4.5, tlen = S.hawk ? 15 : 13; x.fillStyle = S.tl; x.strokeStyle = INK; x.lineWidth = 2;
    x.beginPath(); x.moveTo(32 - 2.5, 37); x.lineTo(32 - tw, 30 + tlen + 4); x.quadraticCurveTo(32, 30 + tlen + 7, 32 + tw, 30 + tlen + 4); x.lineTo(32 + 2.5, 37); x.closePath(); x.fill(); x.stroke();
    wing(-1); wing(1);
    /* body and breast */
    const bw = S.hawk ? 5.2 : 4.6, bh = S.hawk ? 7.5 : 6.6; x.fillStyle = S.b; x.beginPath(); x.ellipse(32, 35, bw, bh, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = S.br; x.beginPath(); x.ellipse(32, 36, bw - 1.4, bh - 2, 0, 0, 7); x.fill();
    if (S.hawk) { x.strokeStyle = '#6b4a2e'; x.lineWidth = 1.4; x.fillStyle = '#6b4a2e'; for (const dx of [-3, -1, 1, 3]) { x.beginPath(); x.arc(32 + dx, 38.3 + Math.abs(dx) * -.25, .95, 0, 7); x.fill(); } } /* the speckled belly band */
    if (S.bars) { x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.arc(32, 30.5, 3.6, .35, Math.PI - .35); x.stroke(); } /* the jay's black necklace */
    /* head */
    x.strokeStyle = INK; x.lineWidth = 2; x.fillStyle = S.hd;
    if (S.crest) { x.beginPath(); x.moveTo(29.4, 27.5); x.quadraticCurveTo(30.5, 21, 34.5, 19.8); x.quadraticCurveTo(33.5, 23.5, 35, 27.5); x.closePath(); x.fill(); x.stroke(); }
    const hr = S.hawk ? 4.2 : 3.8; x.beginPath(); x.arc(32, 28.5, hr, 0, 7); x.fill(); x.stroke();
    if (S.crest) { x.beginPath(); x.moveTo(29.6, 27); x.quadraticCurveTo(31, 22.5, 34.2, 21.3); x.quadraticCurveTo(33.3, 24, 34.6, 27); x.fill(); } /* crest blends into the head */
    if (S.mask) { x.fillStyle = INK; x.beginPath(); x.ellipse(32, 30, 2.8, 2, 0, 0, 7); x.fill(); }
    x.fillStyle = S.mask ? '#f08a2a' : S.hawk ? '#d9b445' : S.bars ? INK : '#e8b23a'; x.beginPath(); x.moveTo(30.6, 29.6); x.lineTo(32, 32.6 + (S.hawk ? .4 : 0)); x.lineTo(33.4, 29.6); x.closePath(); x.fill(); /* beak */
    if (!S.mask) { x.fillStyle = S.hawk ? '#3b2a1c' : INK; x.beginPath(); x.arc(30.2, 27.6, .9, 0, 7); x.arc(33.8, 27.6, .9, 0, 7); x.fill(); }
    if (!S.crest && !S.hawk) { x.strokeStyle = '#f4f1ea'; x.lineWidth = .8; x.beginPath(); x.arc(30.2, 27.6, 1.6, -2.6, -.6); x.stroke(); x.beginPath(); x.arc(33.8, 27.6, 1.6, -2.6, -.6); x.stroke(); } /* robin's white eye-arcs */ };
  /* CD_GULLS: Clover Links' seaside birds, in the atlas's fourth row (added only once Course 6 is played): a herring gull seen from below (eight wingbeat steps, a glide, a banking glide and the
     hang into the wind) and an oystercatcher side-on (stand, probe, walk, two wingbeats). Same 64-unit cells, same ink as the land birds */
  const GUC = { w: '#f1f3f4', tr: '#c6ced5', b: '#fdfdfb', tip: '#202326', bill: '#f3c531', spot: '#d9442a', foot: '#eaa08c' };
  const gull = (tipY, bow, fold, mode) => { /* mode: 0 a wingbeat step or the glide, 1 banking (the left wing tipped up, so foreshortened; mirrored for the right), 2 hanging in the wind (wings crooked, tips swept back, tail fanned, feet down) */
    const C = GUC, hang = mode === 2;
    const wing = side => {
      const k = mode === 1 && side < 0 ? .6 : 1, sp = 29.5 * k * (1 - fold * .12), ch = 6.4 * (1 - fold * .15) * (k < 1 ? .8 : 1), ty = mode === 1 ? (side < 0 ? tipY - 6 : tipY + 2.5) : tipY;
      const sx = 32 + side * 3.2, wx = 32 + side * (hang ? 11.5 : 13.5) * k, wy = hang ? 26.5 - bow : 29 - bow * .55, tx = 32 + side * sp, tyy = hang ? ty + 8 : ty;
      const path = () => { x.beginPath(); x.moveTo(sx, 30.5); x.quadraticCurveTo(lerp(sx, wx, .5), wy - 1, wx, wy); x.quadraticCurveTo(lerp(wx, tx, .55), lerp(wy, tyy, .35) - bow * .35, tx, tyy);
        x.quadraticCurveTo(lerp(wx, tx, .45), lerp(wy, tyy, .55) + ch * .95, wx + side * .6, wy + ch); x.quadraticCurveTo(lerp(sx, wx, .5), 30.5 + ch + .6, sx, 30.5 + ch + 1.4); x.closePath(); };
      x.fillStyle = C.w; path(); x.fill(); x.save(); path(); x.clip();
      x.strokeStyle = C.tr; x.lineWidth = 2.8; x.beginPath(); x.moveTo(sx, 30.5 + ch + 1.4); x.quadraticCurveTo(lerp(sx, wx, .5), 30.5 + ch + .6, wx + side * .6, wy + ch); x.quadraticCurveTo(lerp(wx, tx, .45), lerp(wy, tyy, .55) + ch * .95, tx, tyy); x.stroke(); /* the grey trailing edge */
      const bx = lerp(wx, tx, .44), by = lerp(wy, tyy, .44); x.fillStyle = C.tip; x.beginPath(); x.moveTo(bx - side * 1.5, by - 14); x.lineTo(bx + side * 3.5, by + 14); x.lineTo(32 + side * 40, by + 14); x.lineTo(32 + side * 40, by - 14); x.closePath(); x.fill(); /* the black wingtip */
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(lerp(wx, tx, .86), lerp(wy, tyy, .86) + 2.2, 1.25, 0, 7); x.fill(); /* its white mirror */
      x.restore(); path(); x.strokeStyle = INK; x.lineWidth = 1.7; x.stroke(); };
    x.strokeStyle = INK; x.lineWidth = 1.7;
    const tw = hang ? 6.6 : 4.4, tl = hang ? 47.5 : 46.5; x.fillStyle = C.b; x.beginPath(); x.moveTo(29.6, 38); x.lineTo(32 - tw, tl); x.quadraticCurveTo(32, tl + 1.6, 32 + tw, tl); x.lineTo(34.4, 38); x.closePath(); x.fill(); x.stroke(); /* the short square tail */
    if (hang) { x.fillStyle = C.foot; x.lineWidth = 1.4; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(32 + s * 1.6, 40); x.lineTo(32 + s * 3.4, 45.5); x.lineTo(32 + s * .6, 45.5); x.closePath(); x.fill(); x.stroke(); } x.lineWidth = 2; } /* the pink feet let down */
    wing(-1); wing(1);
    x.fillStyle = C.b; x.strokeStyle = INK; x.lineWidth = 1.7; x.beginPath(); x.ellipse(32, 34, 4.5, 8.2, 0, 0, 7); x.fill(); x.stroke(); /* the white body */
    x.fillStyle = C.bill; x.lineWidth = 1.5; x.beginPath(); x.moveTo(30.7, 23.2); x.lineTo(32, 18.4); x.lineTo(33.3, 23.2); x.closePath(); x.fill(); x.stroke(); /* the yellow bill */
    x.fillStyle = C.spot; x.beginPath(); x.arc(32.35, 20.6, .7, 0, 7); x.fill(); /* its red spot */
    x.fillStyle = C.b; x.lineWidth = 1.7; x.beginPath(); x.arc(32, 25.6, 3.8, 0, 7); x.fill(); x.stroke(); /* the head */
    x.fillStyle = INK; x.beginPath(); x.arc(30.3, 25, .85, 0, 7); x.arc(33.7, 25, .85, 0, 7); x.fill(); };
  const oyc = pose => { /* an oystercatcher side-on, facing right, feet at the foot of the cell: 'stand', 'probe' (bill down in the sand), 'walk', 'fly1' (wings up), 'fly2' (wings down) */
    const fly = pose === 'fly1' || pose === 'fly2', pr = pose === 'probe', wk = pose === 'walk', BK = '#1b1c1f', WH = '#fbfbf8', OR = '#ec5a1f', PK = '#efa7a1';
    x.lineJoin = x.lineCap = 'round';
    if (!fly) { const L = wk ? [[29, 48, 24.5, 61.5], [34, 48, 37.5, 61]] : [[29.5, 48, 28.5, 61.5], [34, 48, 35, 61.5]]; /* the pink legs */
      for (const [lw, col] of [[4, INK], [2.2, PK]]) { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); for (const [a, b, c2, d] of L) { x.moveTo(a, b); x.lineTo(c2, d); } x.stroke(); } }
    x.save(); if (pr) { x.translate(31, 47); x.rotate(.6); x.translate(-31, -47); } if (fly) { x.translate(0, -8); }
    if (fly) { x.strokeStyle = INK; x.lineWidth = 3.4; x.beginPath(); x.moveTo(20, 44.5); x.lineTo(13, 46); x.stroke(); x.strokeStyle = PK; x.lineWidth = 1.8; x.stroke(); } /* the legs trailed behind */
    const body = () => { x.beginPath(); x.moveTo(17, 41); x.quadraticCurveTo(22, 35.5, 32, 35); x.quadraticCurveTo(41, 35, 43, 40); x.quadraticCurveTo(43, 49, 32, 49.5); x.quadraticCurveTo(22, 49, 17, 41); x.closePath(); };
    x.fillStyle = WH; body(); x.fill(); x.save(); body(); x.clip(); x.fillStyle = BK; x.beginPath(); x.moveTo(10, 30); x.lineTo(50, 30); x.lineTo(50, 46); x.quadraticCurveTo(38, 44, 33, 42.5); x.quadraticCurveTo(24, 41, 10, 43); x.closePath(); x.fill(); x.restore(); /* black above, white below */
    x.strokeStyle = INK; x.lineWidth = 2; body(); x.stroke();
    if (!fly) { x.strokeStyle = WH; x.lineWidth = 1.3; x.beginPath(); x.moveTo(22, 41.2); x.quadraticCurveTo(28, 40.2, 34, 41.4); x.stroke(); } /* the white bar on the folded wing */
    x.fillStyle = BK; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.moveTo(37, 43); x.quadraticCurveTo(41, 34, 44, 31); x.lineTo(49, 33.5); x.quadraticCurveTo(46, 39, 43, 45); x.closePath(); x.fill(); x.stroke(); /* the neck */
    x.beginPath(); x.ellipse(46.3, 31.6, 4.1, 3.7, -.15, 0, 7); x.fill(); x.stroke(); /* the head */
    x.fillStyle = OR; x.lineWidth = 1.5; x.beginPath(); x.moveTo(50.5, 30.2); x.lineTo(62, 33.3); x.lineTo(62.2, 34.3); x.lineTo(50.6, 33.2); x.closePath(); x.fill(); x.stroke(); /* the long orange bill */
    x.fillStyle = '#d9261c'; x.beginPath(); x.arc(47.4, 30.6, 1.35, 0, 7); x.fill(); x.fillStyle = '#ffd25a'; x.beginPath(); x.arc(47.4, 30.6, .55, 0, 7); x.fill(); /* the red eye */
    if (fly) { const up = pose === 'fly1', wing = () => { x.beginPath(); x.moveTo(26, 39); if (up) { x.quadraticCurveTo(22, 24, 13, 8); x.quadraticCurveTo(25, 19, 36, 38); } else { x.quadraticCurveTo(22, 52, 11, 63); x.quadraticCurveTo(27, 55, 36, 42); } x.closePath(); };
      x.fillStyle = BK; wing(); x.fill(); x.save(); wing(); x.clip(); x.strokeStyle = WH; x.lineWidth = 2.6; x.beginPath(); if (up) { x.moveTo(29, 38); x.quadraticCurveTo(24, 25, 15, 11); } else { x.moveTo(30, 42); x.quadraticCurveTo(23, 52, 13, 61); } x.stroke(); x.restore(); /* the long white wing stripe */
      x.strokeStyle = INK; x.lineWidth = 2; wing(); x.stroke(); }
    x.restore(); };
  const GLA = { grown: false }, paintG = () => { for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2, cu = Math.cos(a); fr(48 + j, () => gull(28.5 - 11 * cu, 1.5 + 5 * cu, Math.max(0, cu) * (Math.sin(a) < 0 ? 1 : .4), 0)); } fr(56, () => gull(29.5, 3.5, 0, 0)); fr(57, () => gull(29.5, 3, 0, 1)); fr(58, () => gull(31, 5, 0, 2)); ['stand', 'probe', 'walk', 'fly1', 'fly2'].forEach((p, k) => fr(59 + k, () => oyc(p))); }; /* CD_GULLS: cells 48-63 */
  /* the wingbeat as a smooth cycle: tips from high over the back (0) down below the body (half way) and back up */
  const paintA = () => { fr(0, () => sq(false)); fr(1, () => sq(true)); /* (MEM_FREE: the frames, again on a restore) */
  if (SQ_LIFE) { fr(38, () => sq(false, 'flick')); fr(39, () => sq(false, 'nibble')); }
  SPC.forEach((S, k) => { for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI * 2, cu = Math.cos(a); fr(2 + k * 9 + j, () => bird(S, 28.5 - 16.5 * cu, 2 + 8 * cu, Math.max(0, cu) * (Math.sin(a) < 0 ? 1 : .4))); } fr(2 + k * 9 + 8, () => bird(S, 30, 5)); }); if (GLA.grown) paintG(); /* CD_GULLS */ }; paintA();
  window.__critterAtlas = c;
  const tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; /* mipmapped: crisp up close, no shimmer far off */ tex.__tk = 'critters'; /* PIC_FILES */ memFree(tex, () => { c.width = FW * COLS; c.height = FW * ROWS; x.lineJoin = x.lineCap = 'round'; paintA(); return c; }); /* MEM_FREE */
  const NB = 16, NS = SQ_LIFE ? 5 : 3, N = NB + NS + (CD_GULLS ? CD_GULLS.oyc || 0 : 0) /* (CD_GULLS: the oystercatchers, drawn only on Clover Links) */, base = new THREE.PlaneGeometry(1, 1); base.translate(0, .5, 0); // anchored at the feet
  const geo = new THREE.InstancedBufferGeometry(); geo.index = base.index; geo.setAttribute('position', base.attributes.position); geo.setAttribute('uv', base.attributes.uv);
  const iPos = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), iDat = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); // pos + screen roll; frame, size (signed = facing), alpha, pivot height
  iPos.setUsage(THREE.StreamDrawUsage); iDat.setUsage(THREE.StreamDrawUsage); geo.setAttribute('iPos', iPos); geo.setAttribute('iDat', iDat); geo.instanceCount = CD_GULLS ? NB + NS : N; /* (CD_GULLS: gHole sets it) */
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, fogC: { value: new THREE.Color() }, fogR: { value: new THREE.Vector2(240, 1050) }, ...(CD_GULLS ? { rowsN: { value: ROWS } } : {}) },
    vertexShader: `${CD_GULLS ? 'uniform float rowsN; ' : ''}attribute vec4 iPos; attribute vec4 iDat; varying vec2 vUv; varying float vA; varying float vD;
      void main(){ float s=iDat.y, f=iDat.x, col=mod(f,${COLS}.0), row=floor(f/${COLS}.0); vUv=vec2(((s<0.0?1.0-uv.x:uv.x)+col)/${COLS}.0,1.0-(row+1.0-uv.y)/${CD_GULLS ? 'rowsN' : ROWS + '.0'});
        vec4 mv=viewMatrix*vec4(iPos.xyz,1.0); float d=-mv.z; vD=d; vA=iDat.z*smoothstep(900.0,420.0,d);
        vec2 p=position.xy-vec2(0.0,iDat.w); float cr=cos(iPos.w), sr=sin(iPos.w); mv.xy+=vec2(cr*p.x-sr*p.y,sr*p.x+cr*p.y)*abs(s); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 fogC; uniform vec2 fogR; varying vec2 vUv; varying float vA; varying float vD;
      void main(){ vec4 t=texture2D(map,vUv); float a=t.a*vA; float w=max(fwidth(a),1e-3); a=clamp((a-.45)/w+.5,0.0,1.0); if(a<.02) discard; gl_FragColor=vec4(mix(t.rgb,fogC,smoothstep(fogR.x,fogR.y,vD)),a); }`, /* the same haze as the course: far birds sit back in the sky */ /* alpha-to-coverage: soft, anti-aliased edges that still sort in depth like solid stickers (clouds and trees cover them correctly) */
    alphaToCoverage: true, extensions: { derivatives: true } });
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.userData.ink = false; if (BIRDS_OVER_CLOUDS) { mat.transparent = true; mat.blending = THREE.NoBlending; mesh.renderOrder = 5; } /* BIRDS_OVER_CLOUDS (Neil 10 Dec, a bird went behind a cloud): the birds draw after the cloud stickers (which don't write depth), so they're always in front of them; still unblended (alpha-to-coverage edges), so they look the same */ scene.add(mesh);
  const R = rng(99), P = iPos.array, D = iDat.array; window.__birdP = P;
  // birds: two loose flocks on big slow loops ~25-40 yd up
  const flocks = [{ cu: -20, cv: 170, ru: 120, rv: 190, w: .045, ph: 0, h: 34 }, { cu: -35, cv: 140, ru: 90, rv: 150, w: -.06, ph: 2.6, h: 26 },
    { cu: 150, cv: 330, ru: 170, rv: 120, w: .035, ph: 1.2, h: 58, s: 3.2 }, { cu: -60, cv: 520, ru: 160, rv: 90, w: -.04, ph: 4, h: 64, s: 3.4 },
    { cu: 60, cv: 230, ru: 85, rv: 85, w: .085, ph: 1, h: 72, s: 7.5, hawk: 1 }];
  const FL0 = flocks.map(f => Object.assign({}, f)), place = () => { flocks.forEach((f, i) => Object.assign(f, FL0[i])); /* per hole (hole() below) */
  if (AUGD) flocks.forEach(f => { f.cv *= PIN.v / 297; f.cu += centerU(clamp(f.cv, 0, PIN.v)) + 25; f.h += 22 + Math.max(0, groundHeight(f.cu, f.cv)); }); }; place(); /* Augusta: over its own hole, and up above the tall pines */ /* + two far-off flocks up against the sky (out over the lake, and away beyond the green), and a lone hawk sweeping quick wide circles well above them all */
  const FK = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4], FSP = [[0], [1], [2], [1, 2], [3]], birds = []; for (let i = 0; i < NB; i++) birds.push({ f: flocks[FK[i]], k: FK.slice(0, i).filter(x => x === FK[i]).length, ou: (R() - .5) * 14, ov: (R() - .5) * 14, oh: (R() - .5) * 5, fl: R() * 6, rate: 6.5 + R() * 2.5, glide: R() * 8, sz: .85 + R() * .3, rot: 0, pu: NaN, pv: 0, ph2: 0 }); /* robins · jays · cardinals · jays and cardinals · hawks */
  birds.forEach((b, i) => { const L = FSP[FK[i]]; b.sp = L[b.k % L.length]; if (b.f.hawk) { b.rate = 2.6; b.ou = b.ov = b.oh = 0; b.sz = 1; } });
  // squirrels: sit by a trunk near the ball, now and then hop to a neighbouring tree
  const sqs = []; for (let i = 0; i < NS; i++) sqs.push({ u: 1e9, v: 0, tu: 0, tv: 0, st: 'sit', t: R() * 3, face: 1, hop: 0, hu: 0, hv: 0, nx: 'sit', fid: 1 + R() * 2, fk: 0, ft: 0, fd: 1 });
  const nearTrees = (u, v, r0, r1) => TREES.filter(t => { const d = Math.hypot(t.u - u, t.v - v); return d > r0 && d < r1; });
  const seat = (q) => { let c = nearTrees(G.ball.u, G.ball.v, 10, 55); if (TUT_SQ_AHEAD && CID === 'tut' && G.dir) { const fw = t => (t.u - G.ball.u) * G.dir.u + (t.v - G.ball.v) * G.dir.v, lat = t => Math.abs((t.u - G.ball.u) * G.dir.v - (t.v - G.ball.v) * G.dir.u), a = nearTrees(G.ball.u, G.ball.v, 10, 95).filter(t => fw(t) > 14 && lat(t) < fw(t) * .42); c = a.length ? a : G.lie === 'tee' ? [{ u: G.ball.u - 10, v: G.ball.v + 17 }, { u: G.ball.u + 12, v: G.ball.v + 21 }, { u: G.ball.u - 7, v: G.ball.v + 28 }] : c; } /* TUT_SQ_AHEAD: on the tutorial hole the squirrels pick trees out in front, where you're looking */ if (!c.length) { q.u = 1e9; return; } let t = c[Math.floor(R() * c.length)]; if (SQ_LIFE) for (let k = 0; k < 4 && sqs.some(o => o !== q && o.u < 1e8 && Math.hypot(o.hu - t.u, o.hv - t.v) < 3); k++) t = c[Math.floor(R() * c.length)]; const a = R() * 6.28, rr = (t.pine ? .9 : .7) + R() * .6; q.u = t.u + Math.cos(a) * rr; q.v = t.v + Math.sin(a) * rr; q.st = 'sit'; q.t = 1 + R() * 4; q.hu = q.u; q.hv = q.v; q.nx = 'sit'; q.ft = 0; };
  /* (SQ_LIFE) one squirrel's step: idle fidgets while it sits or forages, and its hops (to a near tree, or out onto the grass and back). Writes sqF (atlas frame) and sqL (lift) */
  const SQ_GRASS = { rough: 1, fairway: 1, deep: 1, pine: 1 }; let sqF = 0, sqL = 0;
  const sqStep = (q, dt) => { sqF = 0; sqL = 0;
    if (q.st === 'run') { const du = q.tu - q.u, dv = q.tv - q.v, L = Math.hypot(du, dv), sp = 4.2 * dt; sqF = 1; q.hop += dt * 5.5; sqL = Math.abs(Math.sin(q.hop * Math.PI)) * .22;
      if (L <= sp) { q.u = q.tu; q.v = q.tv; sqL = 0; sqF = 0; q.st = q.nx; if (q.nx === 'forage') q.t = 2 + R() * 3; else { q.t = 1.5 + R() * 4; q.hu = q.u; q.hv = q.v; } q.fid = .3 + R() * .8; q.ft = 0; } else { q.u += du / L * sp; q.v += dv / L * sp; q.face = (du * _r.x - dv * _r.z) >= 0 ? 1 : -1; } return; }
    const fo = q.st === 'forage';
    if (q.ft > 0) { q.ft -= dt; const p = 1 - Math.max(0, q.ft) / q.fd; /* a fidget playing out */
      if (q.fk === 0) sqF = (p * 4) % 2 < 1 ? 38 : 0; /* tail flicks: two quick twitches */
      else if (q.fk === 1) sqL = Math.abs(Math.sin(p * Math.PI * 2)) * .1; /* two little bobs */
      else if (q.fk === 2) { sqF = (p * 6) % 3 < 2.2 ? 39 : 0; sqL = sqF ? Math.abs(Math.sin(p * 40)) * .025 : 0; } /* head down nibbling, glancing up between bites */ }
    else { q.fid -= dt; if (q.fid <= 0) { const r = R(); q.fk = fo ? (r < .75 ? 2 : r < .9 ? 0 : 3) : (r < .35 ? 0 : r < .6 ? 1 : r < .8 ? 2 : 3); if (q.fk === 3) { q.face *= -1; q.ft = 0; } else { q.fd = q.ft = q.fk === 0 ? .5 : q.fk === 1 ? .6 : 1.2 + R() * 1.2; } q.fid = (fo ? .4 : 1.2) + R() * (fo ? 1 : 2.5); } }
    q.t -= dt; if (q.t > 0 || q.ft > 0) return;
    if (fo) { q.tu = q.hu + (R() - .5) * .8; q.tv = q.hv + (R() - .5) * .8; q.st = 'run'; q.nx = 'sit'; q.hop = 0; return; } /* back to its tree */
    const c = nearTrees(q.u, q.v, 5, 16); if (c.length && R() < .5) { const tr = c[Math.floor(R() * c.length)]; q.tu = tr.u + (R() - .5) * 1.4; q.tv = tr.v + (R() - .5) * 1.4; q.st = 'run'; q.nx = 'sit'; q.hop = 0; if (SND_SQUIRREL) try { SND.sqRun(q); } catch (e) {} return; } /* SND_SQUIRREL: a run starts */
    if (R() < .6) for (let k = 0; k < 4; k++) { const a = R() * 6.28, d = 3 + R() * 4, tu = q.hu + Math.cos(a) * d, tv = q.hv + Math.sin(a) * d; /* out onto the grass to forage, never near the ball */
      if (Math.hypot(tu - G.ball.u, tv - G.ball.v) > 5 && SQ_GRASS[lieAt(tu, tv)]) { q.tu = tu; q.tv = tv; q.st = 'run'; q.nx = 'forage'; q.hop = 0; if (SND_SQUIRREL) try { SND.sqRun(q); } catch (e) {} return; } }
    q.t = 1 + R() * 3; };
  const _r = new THREE.Vector3(), _up = new THREE.Vector3(); const TAU = Math.PI * 2;
  /* CD_GULLS: on Clover Links the sixteen land birds give their places to a few herring gulls (over the sea and the dunes) and two oystercatchers on the beach take two more; the same mesh, the same one draw */
  const GL = { grown: false, act: false, g: [], o: [], N0: NB + NS }; const _gp = []; /* (_gp: where each gull is, for SND's gull calls) */
  function gGrow() { if (GLA.grown) return; GLA.grown = true; ROWS = 4; if (mat.uniforms.rowsN) mat.uniforms.rowsN.value = ROWS; /* the atlas's fourth row: painted once, the first time Course 6 is played */
    if (tex.__rp && !c.width) { tex.needsUpdate = true; return; } /* (MEM_FREE: its canvas has gone: the repaint paints it at the new size) */
    c.width = FW * COLS; c.height = FW * ROWS; x.lineJoin = x.lineCap = 'round'; paintA(); tex.needsUpdate = true; }
  const gGH = (u, v, y0) => { let h = 0; try { h = groundHeight(u, v); } catch (e) {} return isFinite(h) ? Math.max(y0, h) : y0; };
  function gHole() { /* a new hole: CD_GULLS on Clover Links, else as before */
    GL.act = !!(CD_GULLS && CD_ON && CID === 'countydown' && AUGD && PIN); geo.instanceCount = GL.act ? N : GL.N0; GL.g = []; GL.o = []; _gp.length = 0;
    for (let i = GL.N0; i < N; i++) { D[i * 4 + 2] = 0; P[i * 4 + 1] = -50; }
    if (!GL.act) return; gGrow(); const Q = CD_GULLS, Lk = AUGD.lake, y0 = Lk ? Lk.y : 0, Rg = rng(((HOLE && HOLE.n) || 1) * 7919 + 31), sea = Lk ? (Math.sign(Lk.n[0]) || 1) : 1, vL = PIN.v;
    const n = Math.min(NB, Q.n), cu = v => { try { return centerU(clamp(v, 0, vL)); } catch (e) { return PIN.u * clamp(v / Math.max(1, vL), 0, 1); } };
    const role = ['sky', 'sea', 'dune', 'sky', 'sea', 'dune', 'sea', 'dune'];
    for (let i = 0; i < n; i++) { const ro = role[i % role.length] === 'sea' && !Lk ? 'dune' : role[i % role.length], sd = ro === 'dune' ? (Lk ? -sea : (i % 2 ? 1 : -1)) : sea; /* sky: over the hole ahead, low enough to sit in the sky band of the tee view and under the fly-over's camera; sea: out over the shore; dune: over the dunes on the other side */
      const va = ro === 'sky' ? lerp(vL * .35, vL * .8, Rg()) : lerp(-20, vL + 80, (i + Rg()) / n), ru = (ro === 'sky' ? 18 : 22) + Rg() * (ro === 'sky' ? 16 : 22), rv = ru * (1.15 + Rg() * .5), c0 = cu(va);
      let off = ro === 'sky' ? Rg() * 25 : Q.side[0] + Rg() * (Q.side[1] - Q.side[0]); if (ro === 'sea') { const us = c0 - Lk.s(c0, va) / Lk.n[0]; off = clamp((us - c0) * sd + 10 + Rg() * 40, 40, Q.side[1] + 90); } /* (out past the shore, but never so far out it can't be seen) */
      const u0 = c0 + sd * off, hi = ro === 'sky' ? Q.sky[0] + Rg() * (Q.sky[1] - Q.sky[0]) : Q.h[0] + Rg() * (Q.h[1] - Q.h[0]), sp = Q.speed * (.85 + Rg() * .3);
      GL.g.push({ cu: u0, cv: va, ru, rv, h: gGH(u0, va, y0) + hi, w: sp / ((ru + rv) / 2) * (Rg() < .5 ? -1 : 1), a: Rg() * 6.283, dph: Rg() * 6.283, hang: 0, hold: 0, hT: 4 + Rg() * 14, fN: 0, fT: 1 + Rg() * 6, ph2: 0, rot: 0, turn: 0, bk: 0, sz: Q.sz * (.88 + Rg() * .24) }); }
    if (!(Q.oyc > 0)) return; const vm = Math.min(vL * .55, 240), um = cu(vm); let best = null; /* the pair: on the beach if it's near the hole; else on the short rough at the dune edge by the drive zone, out of play (oystercatchers feed on short coastal grass too; never in the tall fescue, which would hide them) */
    if (Lk) { const tu = -Lk.n[1], tv = Lk.n[0], s0 = Lk.s(um, vm), bu = um - Lk.n[0] * s0, bv = vm - Lk.n[1] * s0;
      for (let k = -12; k <= 12; k++) { const pu = bu + tu * k * 10, pv = bv + tv * k * 10; let s = 30; for (; s >= -60; s -= 1) if (gGH(pu + Lk.n[0] * s, pv + Lk.n[1] * s, -1e9) > y0 + .25) break; if (s < -59 || s > 29) continue;
        const qu = pu + Lk.n[0] * (s - Q.oycIn), qv = pv + Lk.n[1] * (s - Q.oycIn), h = gGH(qu, qv, -1e9); if (!(h > y0 + .2 && h < y0 + 3.5) || Math.abs(qu - cu(qv)) < 32) continue;
        const d = Math.hypot(qu - um, qv - vm); if (d < Q.oycBeach && (!best || d < best.d)) best = { d, u: qu, v: qv, tu, tv }; } }
    if (!best) { const OK = { rough: 1 }; for (const sd of Lk ? [sea, -sea] : [1, -1]) { for (let off = 28; off <= 52 && !best; off += 4) for (let dv = 0; dv <= 60 && !best; dv += 10) for (const z of dv ? [dv, -dv] : [0]) { const qv = vm + z, qu = cu(qv) + sd * off; let lie = ''; try { lie = lieAt(qu, qv); } catch (e) {}
        if (OK[lie] && Math.abs(gGH(qu + 1, qv, -1e9) - gGH(qu - 1, qv, -1e9)) < .6 && Math.abs(gGH(qu, qv + 1, -1e9) - gGH(qu, qv - 1, -1e9)) < .6) best = { u: qu, v: qv, tu: 0, tv: 1 }; } if (best) break; } }
    if (!best) return; const nu = best.tv, nv = -best.tu; for (let m = 0; m < Math.min(Q.oyc, N - GL.N0); m++) GL.o.push({ u: best.u + best.tu * m * 1.7 + nu * m * .7, v: best.v + best.tv * m * 1.7 + nv * m * .7, hu: best.u, hv: best.v, st: 'stand', t: .5 + Rg() * 2, f: 59, face: Rg() < .5 ? 1 : -1, tu: 0, tv: 0, n: 0, y: 0, tw: best.tu, tz: best.tv, nu, nv, y0: -1e9 });
  }
  function gStep(dt, t) { /* the gulls: slow loops, long glides with now and then a few slow beats, a bank on the turns, and in a breeze, now and then, hanging into the wind */
    const Q = CD_GULLS, W = G.wind || { mph: 8, ang: 0 }, wu = Math.cos(W.ang), wv = Math.sin(W.ang), mph = W.mph || 0, TAU = Math.PI * 2;
    for (let i = 0; i < NB; i++) { const j = i * 4, g = GL.g[i]; if (!g) { D[j + 2] = 0; P[j + 1] = -50; continue; }
      g.hT -= dt; if (g.hT <= 0) { if (g.hold) { g.hold = 0; g.hT = 12 + R() * 20; } else if (mph >= Q.hangMph && R() < .65) { g.hold = 1; g.hT = 4 + R() * 5; } else g.hT = 6 + R() * 10; }
      g.hang += ((g.hold ? 1 : 0) - g.hang) * Math.min(1, dt * .8); const sp = 1 - g.hang; g.a += g.w * sp * dt;
      const dr = Math.sin(t * .021 + g.dph) * Q.drift * Math.min(1, mph / 12), u = g.cu + Math.cos(g.a) * g.ru + wu * dr, v = g.cv + Math.sin(g.a) * g.rv + wv * dr; /* (the loop wanders downwind and back with the breeze) */
      let fu = -Math.sin(g.a) * g.ru * Math.sign(g.w), fv = Math.cos(g.a) * g.rv * Math.sign(g.w); const fl = Math.hypot(fu, fv) || 1; fu = fu / fl * sp - wu * g.hang; fv = fv / fl * sp - wv * g.hang; /* the way it faces: along its loop, or into the wind as it hangs */
      const vx = fu * _r.x - fv * _r.z, vy = fu * _up.x - fv * _up.z, k = Math.min(1, Math.hypot(vx, vy) / (Math.hypot(fu, fv) || 1e-6) * 1.6);
      let goal = Math.atan2(vy, vx) - Math.PI / 2; goal = k * Math.atan2(Math.sin(goal), Math.cos(goal)); let d = goal - g.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); const st = d * Math.min(1, dt * 2.5); g.rot += st;
      if (dt > 0) g.turn += (st / dt - g.turn) * Math.min(1, dt * 2); if (Math.abs(g.turn) > Q.bank) g.bk = Math.sign(g.turn); else if (Math.abs(g.turn) < Q.bank * .55) g.bk = 0; /* (banked while it turns on screen; a little hysteresis) */
      let fr = 56, lift = 0; const sz = g.sz;
      if (g.fN > 0) { g.ph2 += dt * Q.rate * (1 + g.hang * .4); if (g.ph2 >= TAU * 1.25) { g.ph2 -= TAU; if (--g.fN <= 0) g.fT = 3 + R() * 8; } if (g.fN > 0) { fr = 48 + Math.floor(g.ph2 / TAU * 8) % 8; lift = Math.sin(g.ph2) * .05 * sz; } } /* a few slow beats, from wings level to wings level */
      else { g.fT -= dt; if (g.fT <= 0) { g.fN = 2 + (R() * 3 | 0); g.ph2 = TAU * .25; } fr = g.hang > .55 ? 58 : g.bk ? 57 : 56; }
      const h = g.h + Math.sin(t * .23 + g.dph) * 2.5 + Math.sin(t * 1.6 + g.dph) * .3 * g.hang + lift;
      let al = 1; if (Q.aimFade && G.aimT > .02 && !MENU.on) { const below = smooth(4, -2, h - camera.position.y); al = 1 - smooth(.15, .7, G.aimT) * below; } /* the aim view looks down on the course: a gull below the camera would sit on the grass under the aim, so it fades out there */
      P[j] = u; P[j + 1] = h; P[j + 2] = -v; P[j + 3] = g.rot; D[j] = fr; D[j + 1] = sz * (fr === 57 && g.bk < 0 ? -1 : 1); D[j + 2] = al; D[j + 3] = .5;
      const q = _gp[i] || (_gp[i] = { x: 0, y: 0, z: 0 }); q.x = u; q.y = h; q.z = -v; }
    _gp.length = GL.g.length; }
  function oStep(dt) { /* the oystercatchers: stand, walk a few steps along the tideline, probe the sand; a ball that lands near them puts them up, and they fly off low along the shore */
    const Q = CD_GULLS; for (let m = 0; m < N - GL.N0; m++) { const j = (GL.N0 + m) * 4, q = GL.o[m]; if (!q || q.st === 'gone') { D[j + 2] = 0; P[j + 1] = -50; continue; }
      if (q.st !== 'fly' && G.ball && Math.hypot(G.ball.u - q.u, G.ball.v - q.v) < Q.flush) { for (const o of GL.o) if (o.st !== 'gone') { o.st = 'fly'; o.t = 0; const s = (G.ball.u - o.u) * o.tw + (G.ball.v - o.v) * o.tz >= 0 ? -1 : 1; o.tu = o.tw * s; o.tv = o.tz * s; } }
      q.t -= dt;
      if (q.st === 'fly') { q.t += 2 * dt; q.u += q.tu * 9 * dt; q.v += q.tv * 9 * dt; q.y = Math.min(4, q.y + dt * 3); q.f = (q.t * 7 | 0) % 2 ? 63 : 62; q.face = (q.tu * _r.x - q.tv * _r.z) >= 0 ? 1 : -1; if (q.t > 7) q.st = 'gone'; }
      else if (q.st === 'walk') { const du = q.tu - q.u, dv = q.tv - q.v, L = Math.hypot(du, dv), s = .7 * dt; q.n += dt; q.f = (q.n * 5.5 | 0) % 2 ? 61 : 59; if (L <= s) { q.u = q.tu; q.v = q.tv; q.st = 'stand'; q.t = .8 + R() * 2.5; q.f = 59; } else { q.u += du / L * s; q.v += dv / L * s; q.face = (du * _r.x - dv * _r.z) >= 0 ? 1 : -1; } }
      else if (q.st === 'probe') { q.n -= dt; if (q.n <= 0) { q.f = q.f === 60 ? 59 : 60; q.n = q.f === 60 ? .35 + R() * .5 : .25 + R() * .4; } if (q.t <= 0) { q.st = 'stand'; q.f = 59; q.t = .6 + R() * 2; } }
      else if (q.t <= 0) { const r = R(); if (r < .5) { const a = (R() - .5) * 7, b = (R() - .5) * 1.4; let tu = q.hu + q.tw * a + q.nu * b, tv = q.hv + q.tz * a + q.nv * b; if (Math.hypot(tu - q.u, tv - q.v) < .8) { tu = q.u + q.tw * 2; tv = q.v + q.tz * 2; } q.tu = tu; q.tv = tv; q.st = 'walk'; q.n = 0; }
        else if (r < .85) { q.st = 'probe'; q.t = 1.5 + R() * 2.5; q.n = 0; q.f = 59; } else { q.face *= -1; q.t = .8 + R() * 2; } }
      P[j] = q.u; P[j + 1] = gGH(q.u, q.v, q.y0) + q.y - .02; P[j + 2] = -q.v; P[j + 3] = 0; D[j] = q.f; D[j + 1] = Q.oycSz * q.face; D[j + 2] = 1; D[j + 3] = 0; } }
  function update(dt, t) {
    if (RM) dt *= .5;
    _r.set(1, 0, 0).applyQuaternion(camera.quaternion); _up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    if (GL.act) gStep(dt, t); else /* CD_GULLS */ for (let i = 0; i < NB; i++) { const b = birds[i], f = b.f, a = f.ph + t * f.w - b.k * (f.gap || .018); // follow-the-leader along the loop
      const u = f.cu + Math.cos(a) * f.ru + b.ou + Math.sin(t * .4 + b.fl) * 2, v = f.cv + Math.sin(a) * f.rv + b.ov;
      const glide = Math.sin(t * .35 + b.glide) > (f.hawk ? -.55 : .45); /* an eight-step wingbeat, with long glides between */
      if (!glide) b.ph2 = (b.ph2 + dt * b.rate) % TAU; const sz = (f.s || 2.6) * b.sz, hb = f.h + b.oh + Math.sin(t * .7 + b.fl) * 1.2, h = hb + (glide ? 0 : Math.sin(b.ph2) * .07 * sz); /* the body lifts a touch on each downstroke */
      /* head leads the way: roll the sticker toward its direction of travel on screen (settling head-up when it flies straight at or away from you) */
      if (b.pu === b.pu && dt > 0) { const du = u - b.pu, dv = v - b.pv, m = Math.hypot(du, dv) || 1e-6;
        const vx = du * _r.x + (hb - b.ph) * _r.y - dv * _r.z, vy = du * _up.x + (hb - b.ph) * _up.y - dv * _up.z, k = Math.min(1, Math.hypot(vx, vy) / m * 1.6);
        let goal = Math.atan2(vy, vx) - Math.PI / 2; goal = k * Math.atan2(Math.sin(goal), Math.cos(goal)); let dr = goal - b.rot; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); b.rot += dr * Math.min(1, dt * 3.5); }
      b.pu = u; b.pv = v; b.ph = hb;
      P[i * 4] = u; P[i * 4 + 1] = h; P[i * 4 + 2] = -v; P[i * 4 + 3] = b.rot; D[i * 4] = 2 + b.sp * 9 + (glide ? 8 : Math.floor(b.ph2 / TAU * 8) % 8); D[i * 4 + 1] = sz; D[i * 4 + 2] = 1; D[i * 4 + 3] = .5; }
    for (let j = 0; j < NS; j++) { const q = sqs[j], i = NB + j;
      if (Math.hypot(q.u - G.ball.u, q.v - G.ball.v) > (TUT_SQ_AHEAD && CID === 'tut' ? 105 : 75) || q.u > 1e8) seat(q);
      let lift = 0, frame = 0;
      if (SQ_LIFE) { sqStep(q, dt); frame = sqF; lift = sqL; } else if (q.st === 'sit') { q.t -= dt; if (q.t <= 0) { const c = nearTrees(q.u, q.v, 5, 16); if (c.length && R() < .7) { const tr = c[Math.floor(R() * c.length)]; q.tu = tr.u + (R() - .5) * 1.4; q.tv = tr.v + (R() - .5) * 1.4; q.st = 'run'; q.hop = 0; } else { q.t = 1 + R() * 3; if (R() < .5) q.face *= -1; } } }
      else { const du = q.tu - q.u, dv = q.tv - q.v, L = Math.hypot(du, dv), sp = 4.2 * dt; frame = 1; q.hop += dt * 5.5; lift = Math.abs(Math.sin(q.hop * Math.PI)) * .22;
        if (L <= sp) { q.u = q.tu; q.v = q.tv; q.st = 'sit'; q.t = 1.5 + R() * 4; lift = 0; } else { q.u += du / L * sp; q.v += dv / L * sp; q.face = (du * _r.x - dv * _r.z) >= 0 ? 1 : -1; } }
      const ok = q.u < 1e8; P[i * 4] = ok ? q.u : 0; P[i * 4 + 1] = ok ? groundHeight(q.u, q.v) + lift - .02 : -50; P[i * 4 + 2] = ok ? -q.v : 0; P[i * 4 + 3] = 0; D[i * 4] = frame; D[i * 4 + 1] = .62 * q.face; D[i * 4 + 2] = ok ? 1 : 0; D[i * 4 + 3] = 0; }
    if (GL.act) oStep(dt); /* CD_GULLS */
    if (scene.fog) { mat.uniforms.fogC.value.copy(scene.fog.color); mat.uniforms.fogR.value.set(scene.fog.near, scene.fog.far); }
    iPos.needsUpdate = true; iDat.needsUpdate = true;
  }
  return { update, hole() { place(); for (const q of sqs) q.u = 1e9; if (CD_GULLS) gHole(); /* CD_GULLS */ }, sqs, get gulls() { return GL.act ? _gp : null; } }; /* (sqs: SND_SQUIRREL reads where they are) */ /* a new hole: the flocks move over it, the squirrels find new trees */
})());
const CONFETTI_LEAN = true; /* cf585 (Neil: frame rate drops at the hole-out confetti): every frame rebuilt the matrix (Euler -> quaternion -> compose -> copy) of all 420 pieces for 5 s, even the ones not flying this time (a par flies 40: 380 at scale 0 every frame), the second pop's pieces still waiting in the cup, and pieces lying settled on the grass. Those matrices are the same as last frame, so they're skipped until they change (a waiting piece until it starts, a settled one until its fade starts); every piece is written on the first frame. The buffer the GPU draws is the same. false = as v585 */
const HOLE_CALM = true; /* cf585: the next hole's background build (calm frames only) already waited out the roll and the card's camera move (~2.7 s from holed), then ran its slices (4.5 ms budget, single steps longer) under the confetti's last ~2.5 s. Now it also waits while the confetti is in the air (5 s from the pop). A tap on Next before it's done builds it under the loading pill exactly as before (that path ignores calm). false = as v585 */
const CONFETTI_HOIST = true; /* cf585: per piece per frame the confetti worked out four exp()s that are the same for every piece that frame (now once a frame), the cos/sin of a sway direction fixed at the burst (now once at the burst), and the ground height under pieces still rising (only a falling piece can land: the test needs v.y < 0). Same numbers, same flight. false = as v585 */
const CONFETTI_COUNT = true; /* cf585: draw and send to the GPU only the pieces that fly this time (par 40 ... ace 420) instead of all 420 every frame (the rest are at scale 0: nothing drawn). false = as v585 */
__SP.CONFETTI = () => ((() => {
  // sticker-book confetti: inked paper shapes from one small atlas (a single draw call), lit like paper so they glint as they flip.
  // Two pops from the cup, then the pieces flutter down (low terminal speed, sway, slowing tumble) and settle flat on the grass.
  const N = CONFETTI_SCALE ? 420 : 170, AC = 4, AR = 2, CS = 128;
  const atlas = (() => { const c = document.createElement('canvas'); c.width = CS * AC; c.height = CS * AR; const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
    const cell = (i, f) => { x.save(); x.translate((i % AC) * CS + CS / 2, Math.floor(i / AC) * CS + CS / 2); x.beginPath(); f(); x.restore(); };
    const shape = () => { x.fillStyle = '#fff'; x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke(); };
    const ribbon = () => { x.strokeStyle = INK; x.lineWidth = 26; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 13; x.stroke(); };
    const rr = (w, h, r) => { x.moveTo(-w + r, -h); x.arcTo(w, -h, w, h, r); x.arcTo(w, h, -w, h, r); x.arcTo(-w, h, -w, -h, r); x.arcTo(-w, -h, w, -h, r); x.closePath(); };
    cell(0, () => { rr(50, 31, 5); shape(); });                                   // paper square-ish
    cell(1, () => { rr(56, 15, 4); shape(); });                                   // strip
    cell(2, () => { x.arc(0, 0, 40, 0, 6.283); shape(); });                       // dot
    cell(3, () => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 22 : 52; x.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); } x.closePath(); shape(); }); // star
    cell(4, () => { x.moveTo(0, -46); x.lineTo(46, 36); x.lineTo(-46, 36); x.closePath(); shape(); });                  // triangle
    cell(5, () => { x.moveTo(-50, 0); x.bezierCurveTo(-30, -38, -10, 38, 10, 0); x.bezierCurveTo(22, -24, 38, -20, 50, 4); ribbon(); }); // squiggle streamer
    cell(6, () => { for (let a = 0; a < 8.5; a += .25) { const r = 10 + a * 4.6; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ribbon(); });  // curl
    cell(7, () => { x.moveTo(0, -48); x.lineTo(32, 0); x.lineTo(0, 48); x.lineTo(-32, 0); x.closePath(); shape(); });     // diamond
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; })();
  const SIZE = [.27, .32, .17, .27, .22, .38, .27, .2], SPINNY = [1, 1.6, .7, .9, 1, 1.3, 1.1, 1]; // world size per shape; strips spin like helicopters
  const geo = new THREE.PlaneGeometry(1, 1), aCell = new Float32Array(N), aCol = new Float32Array(N * 3);
  const cols = [SUN, PINK, MINT, '#6ec6ff', PAPER, '#ff7a3d', '#b48cff', SUN, PINK].map(c => new THREE.Color(c));
  const P = [];
  for (let i = 0; i < N; i++) { const cl = cols[i % cols.length], sh = [0, 0, 1, 1, 2, 3, 4, 5, 6, 7, 0, 1, 5, 0][(i * 5) % 14]; aCell[i] = sh; aCol.set([cl.r, cl.g, cl.b], i * 3);
    P.push({ sh, p: new THREE.Vector3(), v: new THREE.Vector3(), t0: 0, yaw: 0, ys: 0, tum: 0, tw: 0, tw1: 0, sw: 0, sf: 0, sa: 0, sd: 0, term: 1, s: 1, land: -1, fl: 0 }); }
  geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(aCell, 1)); geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(aCol, 3));
  const mat = new THREE.ShaderMaterial({ uniforms: { map: { value: atlas } }, side: THREE.DoubleSide,
    vertexShader: `attribute float aCell; attribute vec3 aCol; varying vec2 vUv; varying vec3 vCol; varying float vLit; varying float vGl;
      void main(){ float cx=mod(aCell,${AC}.0), cy=floor(aCell/${AC}.0); vUv=vec2((uv.x+cx)/${AC}.0,(uv.y+(${AR - 1}.0-cy))/${AR}.0); vCol=aCol;
        mat4 m=modelMatrix*instanceMatrix; vec4 wp=m*vec4(position,1.0); vec3 n=normalize(mat3(m)*vec3(0.0,0.0,1.0)); vec3 vd=normalize(cameraPosition-wp.xyz);
        vLit=.62+.38*abs(dot(n,normalize(vec3(.35,1.0,.25)))); vGl=pow(abs(dot(n,vd)),14.0)*.55; gl_Position=projectionMatrix*viewMatrix*wp; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec3 vCol; varying float vLit; varying float vGl;
      void main(){ vec4 t=texture2D(map,vUv); if(t.a<.5) discard; vec3 c=t.rgb*vCol*vLit*(gl_FrontFacing?1.0:.84); c=mix(c,vec3(1.0),vGl*t.r); gl_FragColor=vec4(c,1.0); }` });
  const m = new THREE.InstancedMesh(geo, mat, N); m.visible = false; m.frustumCulled = false; m.renderOrder = 8; scene.add(m); m.instanceMatrix.setUsage(THREE.StreamDrawUsage);
  // the "pop": a quick inked starburst over the cup
  const pop = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); x.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + (k % 2) * .12, r0 = k % 2 ? 62 : 50, r1 = k % 2 ? 96 : 118;
      for (const [w, col] of [[22, INK], [11, k % 3 ? SUN : PINK]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); } }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false })); s.visible = false; s.renderOrder = 9; scene.add(s); return s; })();
  let t = 0, on = false, K = 1; const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), SC = new THREE.Vector3(), cup = new THREE.Vector3();
  const R = (a, b) => a + Math.random() * (b - a);
  function burst(x, y, z, n = 170) {
    cup.set(x, y, z); K = clamp(camera.position.distanceTo(cup) / 13, 1, 2); on = true; t = 0; m.visible = true;
    pop.position.set(x, y + .35 * K, z); pop.material.rotation = Math.random() * 6.28; pop.visible = true;
    if (CONFETTI_COUNT) m.count = Math.min(N, n); for (const q of P) q.fz = 0; /* CONFETTI_COUNT: draw only the pieces that fly this time; CONFETTI_LEAN: every piece's matrix is written on the first frame */
    P.forEach((q, i) => { if (i >= n) { q.t0 = 99; q.land = -1; return; } /* CONFETTI_SCALE: only n pieces fly this time */ const second = i % 3 === 2, a = Math.random() * 6.283, c = Math.pow(Math.random(), .7) * (second ? .8 : .5), sp = (second ? R(4.6, 6.6) : R(6, 8.4)) * Math.sqrt(K);
      q.t0 = second ? R(.26, .34) : R(0, .05); q.p.set(x + Math.cos(a) * .08, y + .05, z + Math.sin(a) * .08); q.v.set(Math.cos(a) * Math.sin(c) * sp, Math.cos(c) * sp, Math.sin(a) * Math.sin(c) * sp);
      q.yaw = R(0, 6.28); q.ys = R(-3, 3); q.tum = R(0, 6.28); q.tw = R(9, 17) * SPINNY[q.sh] * (Math.random() < .5 ? -1 : 1); q.tw1 = R(2.5, 6) * SPINNY[q.sh] * Math.sign(q.tw);
      q.sw = R(0, 6.28); q.sf = R(2.2, 4); q.sa = R(.18, .4) * K; q.sd = R(0, 6.28); if (CONFETTI_HOIST) { q.cd = Math.cos(q.sd); q.sn = Math.sin(q.sd); } /* CONFETTI_HOIST: its sway direction, once */ q.term = R(.7, 1.35) * Math.sqrt(K) * (q.sh >= 5 ? 1.25 : 1); q.s = SIZE[q.sh] * R(.8, 1.15) * K; q.land = -1; q.fl = 0; }); }
  function update(dt) { if (!on) return; dt = Math.min(dt, 1 / 20); t += dt; if (t > 5) { on = false; m.visible = false; pop.visible = false; return; }
    if (pop.visible) { const k = t / .38; if (k >= 1) pop.visible = false; else { pop.scale.setScalar((.5 + 1.6 * (1 - Math.pow(1 - k, 3))) * K); pop.material.opacity = k < .45 ? 1 : 1 - (k - .45) / .55; } }
    const eU = Math.exp(-dt * 1.4), eD = Math.exp(-dt * 2.6), k6 = 1 - Math.exp(-dt * 6), k13 = 1 - Math.exp(-dt * 1.3); /* CONFETTI_HOIST: the same numbers for every piece this frame */
    for (let i = 0; i < N; i++) { const q = P[i]; let sc = 0;
      if (CONFETTI_LEAN && t < q.fz) continue; /* CONFETTI_LEAN: this piece's matrix is the one already in the buffer (see below) */
      if (t >= q.t0) { const lt = t - q.t0;
        if (q.land < 0) {
          q.v.y -= 9.8 * dt; const dh = CONFETTI_HOIST ? (q.v.y > 0 ? eU : eD) : Math.exp(-dt * (q.v.y > 0 ? 1.4 : 2.6)); q.v.x *= dh; q.v.z *= dh;
          if (q.v.y < 0) q.v.y += (-q.term - q.v.y) * (CONFETTI_HOIST ? k6 : 1 - Math.exp(-dt * 6)); // paper: reaches a slow terminal speed quickly
          const fall = clamp(-q.v.y / q.term, 0, 1), sw = Math.sin(lt * q.sf + q.sw), swv = Math.cos(lt * q.sf + q.sw) * q.sa * q.sf * fall;
          q.p.x += (q.v.x + (CONFETTI_HOIST ? q.cd : Math.cos(q.sd)) * swv) * dt; q.p.y += q.v.y * dt; q.p.z += (q.v.z + (CONFETTI_HOIST ? q.sn : Math.sin(q.sd)) * swv) * dt;
          q.tw += (q.tw1 - q.tw) * (CONFETTI_HOIST ? k13 : 1 - Math.exp(-dt * 1.3)); q.tum += q.tw * dt; q.yaw += q.ys * dt;
          if (!CONFETTI_HOIST || q.v.y < 0) { const gy = groundHW(q.p.x, q.p.z) + .012 + (i % 9) * .0018; /* CONFETTI_HOIST: only a falling piece can land, so a rising one doesn't look up the ground */
          if (q.p.y <= gy && q.v.y < 0) { q.p.y = gy; q.land = lt; q.fl = q.tum; } }
          E.set(q.tum, q.yaw, sw * .55 * fall);
        } else { // settle flat: ease the tumble to the nearest lying-flat angle
          const tgt = Math.round((q.fl + Math.PI / 2) / Math.PI) * Math.PI - Math.PI / 2, k = Math.min(1, (lt - q.land) / .14);
          E.set(q.fl + (tgt - q.fl) * k * (2 - k), q.yaw, 0);
          if (CONFETTI_LEAN && k >= 1 && lt >= .08) q.fz = 3.7 + (i / N) * .9; /* settled flat and full size: the same matrix every frame until its fade starts */
        }
        const fade = 3.7 + (i / N) * .9; sc = q.s * (t < fade ? Math.min(1, lt / .08) : Math.max(0, 1 - (t - fade) / .35));
      } else if (CONFETTI_LEAN) q.fz = q.t0; /* not out yet (or not flying this time: t0 99): scale 0 at a point that doesn't move until it starts */
      m.setMatrixAt(i, M4.compose(q.p, Q.setFromEuler(E), SC.set(sc, sc, sc)));
    }
    if (CONFETTI_COUNT) m.instanceMatrix.updateRange.count = m.count * 16; /* (three resets the range after each upload) */
    m.instanceMatrix.needsUpdate = true; }
  return { burst, update, get on() { return on; } };
})());
const FLAG_WIND = true; /* undo switch: false = the flag always flies the same way (along +x), rippling as before */
const FLAG_ONCE = true; /* perf548: a new hole's flag (both faces, 512x320 each) was painted and sent to the GPU, then painted and sent again as soon as its crest image reported decoded, even when the crest was already loaded and drawn the first time (every hole after the first: two needless paints and uploads as Play starts, with nothing covering it). Now the second paint happens only if the crest or the number's font wasn't ready for the first; the flag is the same. false = as v548 */
/* FLAG_PRE (perfaudit 11-30, Neil's v736 iPhone reload log: a 681 ms swing-view gap in a new hole's first seconds, 'gl tex 2 1.3MB'): every hole swap repainted the flag's two 512x320
   faces (flag.setHole) and sent both to the GPU, mipmaps and all, on the new hole's first frame (Safari reads a canvas back to upload it). Now each hole built in the background, or
   waited for, paints its own pair of faces during its build (with that hole's number, course crest and colours: the build runs with the hole's own variables), sends them up in the
   build's GPU step (upload(), which AHEAD_GPU holds), and the swap only points the flag's two materials at them: no paint and no upload in the new hole's first frame. The very same
   paintFlag on canvases of the same size: the same bytes (compared). A pair painted before the crest or the number's font had loaded isn't kept, and a hole without a pair (the boot's
   first hole, built straight through) is painted at its swap as before (FLAG_ONCE). A hole's pair is freed with the hole. false = as v737 */
const FLAG_PRE = true;
__SP.flag = () => ((() => {
  const g = new THREE.Group(); g.position.copy(W(PIN.u, PIN.v, groundHeight(PIN.u, PIN.v)));
  const PH = 4.4; // a proper flagstick (scaled with the oversized ball and cup)
  const pt = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffd23f'; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, PH, 8), toon(0xffffff, { map: pt })); pole.position.y = PH / 2; g.add(pole);
  const ptW = PAL_PUBLIC || TUT_FLAG_PINK ? (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })() : null; /* PAL_PUBLIC: Palisade's white pin */ const ptPV = PV_CREST && (PV_PUBLIC || CID === 'pinevalley') ? /* (PV_PUBLIC: made whichever course the page opened on) */ (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 4, 64); x.fillStyle = PV_PIN_BAND; x.fillRect(0, 36, 4, 22); return new THREE.CanvasTexture(c); })() : null; /* PV_CREST (Neil 6 Dec 11:57, his photo ref/pin_style.jpg): a white stick, its lower part a burgundy band (canvas top = the pole's top) */ const ptCD = CD_ON && CD_PIN ? (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 4, 64); x.fillStyle = CD_SIGN; if (CD_PIN === 'half') x.fillRect(0, 32, 4, 32); else x.fillRect(0, 45, 4, 13); return new THREE.CanvasTexture(c); })() : null; /* CD_PIN (v1.78): Clover Links' stick, white with its navy lower half ('half') or one navy band a fifth of it high, 6 px (0.4 yd) off the ground ('band') */
  const po = new THREE.Mesh(pole.geometry, inkMat); po.position.y = PH / 2; po.scale.set(1.9, 1.005, 1.9); g.add(po);
  // flag: a square-ended sticker-yellow flag — ink border, a white sleeve on the pole, the course crest and the hole number (both sides read the right way round)
  const paintFlag = (c, back) => { const x = c.getContext('2d'), W = c.width, H = c.height, I = '#1d2a1a'; x.clearRect(0, 0, W, H); x.lineJoin = x.lineCap = 'round';
    const X = v => back ? W - v : v; // the back is shown through a flipped UV: put the sleeve on the other edge so it stays at the pole, and mirror the layout (not the lettering)
    x.save(); if (back) { x.translate(W, 0); x.scale(-1, 1); }
    const body = () => { x.beginPath(); x.moveTo(8, 10); x.quadraticCurveTo(W * .5, 4, W - 9, 11); x.quadraticCurveTo(W - 4, H * .5, W - 10, H - 10); x.quadraticCurveTo(W * .5, H - 4, 8, H - 9); x.closePath(); };
    const WF = !!(FLAG_ART && FLAG_ART.white), PK = !WF && !!(FLAG_ART && FLAG_ART.pink), FC = PV_CREST && !WF && !PK && FLAG_ART && FLAG_ART.col || null, FS = WF ? '96,118,104' : PK ? '150,20,70' : FC ? [1, 3, 5].map(i => Math.round(parseInt(FC.slice(i, i + 2), 16) * .6)).join(',') : '205,140,0'; /* (PV_CREST: FC, the flag's own colour) */ /* TUT_FLAG_PINK: the tutorial's pink */ /* PAL_PUBLIC: Palisade's white flag, its folds a soft green-grey */ body(); x.fillStyle = WF ? '#fbfaf3' : PK ? '#ff4f9a' : FC || '#ffd23f'; x.fill(); x.save(); body(); x.clip();
    x.fillStyle = 'rgba(255,255,255,.4)'; x.fillRect(0, 22, W, 16); x.fillStyle = `rgba(${FS},${WF ? .16 : .28})`; x.fillRect(0, H - 52, W, 34); // a lit top edge and a shaded fold low down
    for (let k = 0; k < 3; k++) { const gx = W * (.42 + k * .19); const g = x.createLinearGradient(gx - 26, 0, gx + 26, 0); g.addColorStop(0, `rgba(${FS},0)`); g.addColorStop(.5, `rgba(${FS},${WF ? .12 : .16})`); g.addColorStop(1, `rgba(${FS},0)`); x.fillStyle = g; x.fillRect(gx - 26, 0, 52, H); } // cloth ripples
    x.restore(); body(); x.lineWidth = 14; x.strokeStyle = I; x.stroke(); x.restore();
    // the club crest on a white sticker oval (drawn once the image has loaded)
    { const A = FLAG_ART, im = A && A.img; if (!(A && A.plain) && im && im.complete && im.naturalWidth) { /* (CD_FLAG: a plain flag, no crest) */ const ar = im.naturalHeight / im.naturalWidth, lw = Math.min(A.w, (H - 70) / ar), lh = lw * ar, cx = X(236), cy = H * .5 + 2;
      if (A.oval) { x.beginPath(); x.ellipse(cx, cy, lw / 2 + 9, lh / 2 + 9, 0, 0, 7); x.fillStyle = '#fffaf0'; x.fill(); x.lineWidth = 7; x.strokeStyle = I; x.stroke(); }
      x.drawImage(im, cx - lw / 2, cy - lh / 2, lw, lh); } }
    // hole number
    if (FLAG_ART && FLAG_ART.plain) return; /* (CD_FLAG: a plain flag, no number) */
    const NUM = String(HOLE.n), two = NUM.length > 1; /* two digits (Augusta's 12 and 13): a touch smaller and further in */
    x.font = `${Math.round(H * (two ? .25 : .3))}px "Luckiest Guy", Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const nx = X(W * (two ? .85 : .885)), ny = H * .27; /* a touch in from the edge (Neil) */ /* small, tucked into the top corner */
    x.lineWidth = 10; x.strokeStyle = I; x.strokeText(NUM, nx, ny); if (!(PK && TUT_FLAG_NUM_WHITE)) { x.lineWidth = 5; x.strokeStyle = '#fffaf0'; x.strokeText(NUM, nx, ny); } x.fillStyle = WF ? '#006649' : PK ? (TUT_FLAG_NUM_WHITE ? '#ffffff' : '#1d2a1a') : FC ? '#fbfaf3' : CID === 'augusta' ? '#0b5a2a' : '#0a3255'; /* (PV_CREST: a cream number on the coloured flag) */ x.fillText(NUM, nx, ny); }; /* (PAL_PUBLIC: Palisade's green) */ // the club's navy
  const fc = document.createElement('canvas'), fcB = document.createElement('canvas'); fc.width = fcB.width = 512; fc.height = fcB.height = 320; paintFlag(fc); paintFlag(fcB, true);
  const ft = new THREE.CanvasTexture(fc); ft.anisotropy = 4; const ftB = new THREE.CanvasTexture(fcB); ftB.anisotropy = 4; ftB.wrapS = THREE.RepeatWrapping; ftB.repeat.x = -1; ftB.offset.x = 1; // back face: flipped so the number reads the right way from behind
  const fg = new THREE.PlaneGeometry(1.6, 1, 12, 3); fg.translate(.8, 0, 0);
  const fl = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: ft, side: THREE.FrontSide, transparent: true, alphaTest: .5 })); fl.position.y = PH - .55; g.add(fl);
  const flB = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: ftB, side: THREE.BackSide, transparent: true, alphaTest: .5 })); flB.position.y = PH - .55; g.add(flB);
  const fpc = back => () => { const k = document.createElement('canvas'); k.width = 512; k.height = 320; paintFlag(k, back); return k; }; memFree(ft, fpc(false)); memFree(ftB, fpc(true)); /* MEM_FREE */
  const repaint = () => { const a = MEM_FREE ? ft.image : fc, b = MEM_FREE ? ftB.image : fcB; if (!MEM_FREE || a.width) paintFlag(a); if (!MEM_FREE || b.width) paintFlag(b, true); ft.needsUpdate = true; ftB.needsUpdate = true; }; /* (MEM_FREE: a let-go face (0 x 0) isn't painted here: the setter paints it again, crest and number in) */
  if (document.fonts) document.fonts.ready.then(repaint); { const im = FLAG_ART.img; im.decode ? im.decode().then(repaint).catch(() => {}) : im.addEventListener('load', repaint); } // repaint once the number's font and the crest have loaded
  const fo = new THREE.Group(); // (border now painted into the flag)
  fg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(fg.attributes.position.count * 3).fill(1), 3)); fl.material.vertexColors = flB.material.vertexColors = true;
  const base = fg.attributes.position.array.slice(); let wk = 1; /* wk: how hard it ripples (FLAG_WIND: with the wind) */
  function aim(w) { if (COURSE_FLAGS) try { cflagAim(FLAG_WIND ? w : { mph: 8, ang: 0 }); } catch (e) {} /* COURSE_FLAGS: the big flags fly with the pin's */ /* FLAG_WIND: once per hole, the cloth points downwind (G.wind.ang is the way it blows to: world x cos, z -sin; the cloth runs along the group's +x), drooping a little in a light wind and rippling a little harder in a strong one. Both faces read the right way round, so any heading is fine */
    if (!FLAG_WIND) return; const k = clamp(w.mph / 16, 0, 1), s = .32 * (1 - k) * (1 - k), P = fg.attributes.position.array; g.rotation.y = w.ang; wk = .7 + .55 * k;
    for (let i = 0; i < P.length; i += 3) P[i + 1] = base[i + 1] - base[i] * s; fg.attributes.position.needsUpdate = true; } /* the droop: a shear down toward the fly end, so the sleeve stays on the pole */
  function wave(t) { // a travelling ripple; each fold is lit on one side and shaded on the other, so the crest and number ripple with the cloth
    const P = fg.attributes.position, C = fg.attributes.color, pa = P.array, ca = C.array;
    for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], ph = x * 3.6 - t * 4.6 + y * .5, amp = .085 * x * wk; pa[i * 3 + 2] = Math.sin(ph) * amp + Math.sin(ph * .5 + 1.3) * .028 * x; /* a calmer breeze */
      const k = 1 - .14 * Math.cos(ph) * Math.min(1, x * 1.4); ca[i * 3] = ca[i * 3 + 1] = ca[i * 3 + 2] = k; }
    P.needsUpdate = true; C.needsUpdate = true; }
  fo.userData.ink = true; scene.add(g);
  function pre() { /* FLAG_PRE: this hole's own pair of faces (called inside the hole's build, with its variables), or null if the crest or the font isn't in yet */
    const im = FLAG_ART && FLAG_ART.img; if (!(im && im.complete && im.naturalWidth > 0 && (!document.fonts || document.fonts.check('96px "Luckiest Guy"')))) return null;
    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = 512; a.height = b.height = 320; const ja = twPaint(a, g => paintFlag(twCv(g, 512, 320))), jb = twPaint(b, g => paintFlag(twCv(g, 512, 320), true)); /* TEX_WORKER2 (in a background build step: the worker paints them) */
    const t = new THREE.CanvasTexture(a); t.anisotropy = 4; const tB = new THREE.CanvasTexture(b); tB.anisotropy = 4; tB.wrapS = THREE.RepeatWrapping; tB.repeat.x = -1; tB.offset.x = 1; if (TEX_WORKER2) { MAPW.twOn(t, ja); MAPW.twOn(tB, jb); }
    if (MEM_FREE) { const fp = back => () => { const k = document.createElement('canvas'); k.width = 512; k.height = 320; paintFlag(k, back); return k; }; t.__tk = 'flag:' + CID + HOLE.n; tB.__tk = 'flagb:' + CID + HOLE.n; /* PIC_FILES */ memFree(t, fp(false), true); memFree(tB, fp(true), true); } /* MEM_FREE: the hole's own pair (painted again with its variables) */ return { ft: t, ftB: tB }; } /* (made as ft / ftB above) */
  function free(P) { if (!P) return; if (fl.material.map === P.ft || flB.material.map === P.ftB) { fl.material.map = ft; flB.material.map = ftB; repaint(); } P.ft.dispose(); P.ftB.dispose(); } /* FLAG_PRE: a dropped hole's pair (never the one on show: if it were, the shared faces are painted back first) */
  function setHole() { g.position.copy(W(PIN.u, PIN.v, groundHeight(PIN.u, PIN.v))); if (ptW) { const m = ptCD && CID === 'countydown' && FLAG_ART && FLAG_ART.pinW ? ptCD : /* (CD_PIN: Clover Links' navy-banded stick) */ FLAG_ART && (FLAG_ART.plain || FLAG_ART.pinW) ? ptW : /* (CD_FLAG: a plain white pin) */ PV_CREST && ptPV && FLAG_ART && FLAG_ART.col ? ptPV : FLAG_ART && (FLAG_ART.white || FLAG_ART.pink) ? ptW : pt; /* (PV_CREST: Coniferous's pin, white with its burgundy band) */ /* (TUT_FLAG_PINK: the tutorial's white pin) */ if (pole.material.map !== m) pole.material.map = m; } /* PAL_PUBLIC: the pin's colour follows the course */ if (FLAG_PRE) { const P = HS && HS.ud && HS.ud.flag; if (P) { fl.material.map = P.ft; flB.material.map = P.ftB; return; } if (fl.material.map !== ft) { fl.material.map = ft; flB.material.map = ftB; } } /* FLAG_PRE: the hole's own faces, already on the GPU (none: painted here, as before) */ const im = FLAG_ART.img, ready = FLAG_ONCE && im && im.complete && im.naturalWidth > 0 && (!document.fonts || document.fonts.check('96px "Luckiest Guy"')); repaint(); if (ready) return; /* FLAG_ONCE */ if (im.decode) im.decode().then(repaint).catch(() => {}); else im.addEventListener('load', repaint); } /* a new hole: to its pin, with its number (and its course's crest) */
  return { g, fl, fo, base, jiggle: 0, wave, setHole, aim, pre, free, paint: paintFlag };
})());
/* ---- ball, tee peg, target rings, puffs ---- */
const BALL_R = .075;
let _bic = false;
function ballInCup(on) { if (on === _bic) return; _bic = on; // below the rim: draw the ball only through the cup opening
  for (const m of [ball.material, ballInk.material]) { m.depthTest = !on; m.stencilWrite = on; m.stencilRef = 1; m.stencilFunc = on ? THREE.EqualStencilFunc : THREE.AlwaysStencilFunc; m.needsUpdate = true; }
  ball.renderOrder = on ? 6 : 0; ballInk.renderOrder = on ? 6 : 0; ballShadow.visible = !on; }
const BALL_SKIN = 'triple'; /* Neil 11-22 (option B): a triple-track ball, an ink line between two pink rails, all running ALONG the aim so it shows from behind on a full swing as well as from above on a putt (null = v523: a line across the ball and two pink dots) */
__SP.ballTex = () => (BALL_SKIN === 'triple' ? (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(29,42,26,.07)'; for (let row = 0; row < 22; row++) { const y = 6 + row * 11.6, w = Math.max(.15, Math.sin(Math.PI * y / 256)), n = Math.round(46 * w); for (let i = 0; i < n; i++) { const x = (i + (row % 2) * .5) * 512 / n; g.beginPath(); g.ellipse(x, y, 3.2 / w, 3.2, 0, 0, 7); g.fill(); } } /* dimples, squeezed toward the poles */
  g.fillStyle = '#ff4f9a'; g.fillRect(0, 88, 512, 13); g.fillRect(0, 155, 512, 13); g.fillStyle = '#1d2a1a'; g.fillRect(0, 117, 512, 22); /* the tracks run round the equator; the ball's pole points sideways, so they run down the aim line */
  const t = new THREE.CanvasTexture(c); t.anisotropy = 16; return t; })() : (() => /* (the ball is a few pixels across: full sharpening costs nothing here and keeps the tracks crisp) */ { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128);
  const Rb = rng(5); g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 420; i++) { g.beginPath(); g.arc(Rb() * 256, Rb() * 128, 1.6, 0, 7); g.fill(); }
  g.fillStyle = '#1d2a1a'; g.fillRect(0, 60, 256, 8); g.fillStyle = '#ff4f9a'; [[64, 34], [192, 94]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 16, 11, 0, 0, 7); g.fill(); });
  return new THREE.CanvasTexture(c); })());
__SP.ball = () => (new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 22, 14), toon(0xffffff, { map: ballTex })));
__SP.$4a125a95 = () => { scene.add(ball);
};
__SP.ballInk = () => (new THREE.Mesh(ball.geometry, inkMat));
__SP.$dcccd979 = () => { ballInk.scale.setScalar(1.3);
};
__SP.$54ec1fd0 = () => { ball.add(ballInk);
};
__SP.halo = () => ((() => { // soft sticker glow behind the ball while it flies
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 6, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.45, 'rgba(255,250,215,.55)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); sp.visible = false; sp.renderOrder = 6; scene.add(sp); return sp;
})());
__SP.ballShadow = () => (new THREE.Mesh(new THREE.CircleGeometry(.11, 16), new THREE.MeshBasicMaterial({ color: 0x0b2a0b, transparent: true, opacity: .35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }))); // never z-fights the sloped ground
__SP.$9de81c55 = () => { ballShadow.rotation.x = -Math.PI / 2;
};
__SP.$b6672618 = () => { scene.add(ballShadow);
};
__SP.peg = () => (new THREE.Mesh(new THREE.CylinderGeometry(.022, .012, .1, 6), toon(PINK)));
__SP.$f40c177b = () => { scene.add(peg);
};
__SP.rings = () => (new THREE.Group());
__SP.$ed0ac9a8 = () => { scene.add(rings);
};
__SP.treeMk = () => ((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.lineJoin = x.lineCap = 'round';
  x.beginPath(); for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10 - Math.PI / 2, r = k % 2 ? 40 : 56; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = '#ff4f45'; x.fill(); x.strokeStyle = INK; x.lineWidth = 8; x.stroke();
  for (const [w, col] of [[22, INK], [11, '#fffaf0']]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(-17, -17); x.lineTo(17, 17); x.moveTo(17, -17); x.lineTo(-17, 17); x.stroke(); }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); sp.renderOrder = 9; sp.visible = false; sp.userData.ink = false; scene.add(sp); return sp; })());
__SP.$5861f82b = () => { [[5.2, 6.2, INK], [5.5, 5.9, SUN], [3.1, 4.1, INK], [3.4, 3.8, SUN], [0, 1.9, INK], [0, 1.6, SUN]].forEach(([a, b, c], i) => {
  const m = new THREE.Mesh(new THREE.RingGeometry(a, b, 56), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: c === INK ? .75 : .95, depthWrite: false, depthTest: false })); // drawn as an overlay: never sinks into slopes
  m.rotation.x = -Math.PI / 2; m.position.y = .05 + i * .004; m.renderOrder = 1 + i * .1; rings.add(m); // under the tracer, so the line visibly lands in the middle
});
};
__SP.ghostRing = () => (new THREE.Group());
__SP.$3a0d72bb = () => { ghostRing.visible = false;
};
__SP.$f1bbbd6e = () => { scene.add(ghostRing);
}; /* the aim ring's ghost, shown faint (no labels) during a tower landing shot (CAM_SMART) */
__SP.$5e7a486c = () => { for (const m of rings.children) { const g = new THREE.Mesh(m.geometry, m.material.clone()); g.rotation.copy(m.rotation); g.position.copy(m.position); g.renderOrder = m.renderOrder; g.userData.op = m.material.opacity; ghostRing.add(g); }
};
const RING_ONE = true; /* dc616 (draw calls): the bullseye's six rings (and the tower shot's ghost of them) were six draws each, one per ring, in renderOrder 1 to 1.5. They are drawn with no depth test, so only their order decides the blend: they are now ONE draw of the same triangles in the same order (ring by ring). Each ring keeps its own mesh, hidden, as the place its colour, opacity and transform live (the fades and the ghost still set them there); the one mesh reads them every frame: each ring's vertices go through that ring's own model-view matrix (worked out exactly as three does it, the same float32 numbers), and its colour and opacity are that ring's own. Nothing else draws between renderOrder 1 and 1.5. false = as v616 */
function ringOne(grp) { /* RING_ONE: the group's ring meshes as one draw */
  const K = grp.children.slice(), n = K.length, pos = [], ki = [], idx = []; let b = 0;
  for (let i = 0; i < n; i++) { const g = K[i].geometry, p = g.attributes.position.array, ix = g.index.array; for (let j = 0; j < p.length; j += 3) { pos.push(p[j], p[j + 1], p[j + 2]); ki.push(i); } for (let j = 0; j < ix.length; j++) idx.push(ix[j] + b); b += p.length / 3; K[i].visible = false; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('rgK', new THREE.Float32BufferAttribute(ki, 1)); geo.setIndex(idx); geo.computeBoundingSphere();
  const mv = new Float32Array(n * 16), col = new Float32Array(n * 3), op = new Float32Array(n), M = new THREE.Matrix4(), m0 = K[0].material;
  const mat = new THREE.MeshBasicMaterial({ transparent: m0.transparent, depthWrite: m0.depthWrite, depthTest: m0.depthTest });
  mat.customProgramCacheKey = () => 'ringOne' + n; mat.onBeforeCompile = sh => { sh.uniforms.rgMV = { value: mv }; sh.uniforms.rgC = { value: col }; sh.uniforms.rgO = { value: op };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float rgK;\nuniform mat4 rgMV[ ${n} ];\nvarying float vRgK;`).replace('#include <project_vertex>', 'vec4 mvPosition = vec4( transformed, 1.0 );\nmvPosition = rgMV[ int( rgK + 0.5 ) ] * mvPosition;\ngl_Position = projectionMatrix * mvPosition;\nvRgK = rgK;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 rgC[ ${n} ];\nuniform float rgO[ ${n} ];\nvarying float vRgK;`).replace('vec4 diffuseColor = vec4( diffuse, opacity );', `int rgI = int( floor( vRgK + 0.5 ) ); vec4 diffuseColor = vec4( 0.0 ); for ( int i = 0; i < ${n}; i ++ ) { if ( i == rgI ) diffuseColor = vec4( rgC[ i ], rgO[ i ] ); }`); };
  const one = new THREE.Mesh(geo, mat); one.rotation.copy(K[0].rotation); one.position.copy(K[0].position); one.renderOrder = K[0].renderOrder; one.userData.op = 1; one.userData.ringOne = true; /* (its frustum test: the outer ring's own sphere, which holds the inner ones) */
  one.onBeforeRender = (r, s, cam) => { for (let i = 0; i < n; i++) { const m = K[i], c = m.material.color; M.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); mv.set(M.elements, i * 16); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; op[i] = m.material.opacity; } };
  grp.add(one); return one; }
__SP.$bf218375 = () => { if (RING_ONE) { ringOne(rings); ringOne(ghostRing); }
};
const MOCK_TOON_SHARE = false;
/* (Neil 5 Dec: skipped, no gain) */ /* perf827 mock 2 (changes pixels, a few): TOON_SHARE on (see its note). false = v830 */ __SP.TOON_SHARE = () => (MOCK_TOON_SHARE); /* OFF (dc616 pixel proof): sharing the material changes three's opaque draw order (it sorts by program, then material, then distance), so where two of these surfaces land on the very same depth value (far off, overhead) the other one wins: 2 isolated pixels (max delta 37) in Augusta 12's aim view, 1 pixel in 3 of 61 sampled Hunt 1 frames. Not a visible change, but not identical either: left off for Neil's call. true = on. dc616 (material switches): a hole's tree kinds (broadleaf crowns, firs, pine crowns, pine pads, coloured trunks) each had their own white toon material, identical in every setting (the colour is per tree), and the branches and plain trunks their own identical brown one. three re-sends a material's whole uniform list (lights included) every time the material changes between draws, even to an identical one; they now share one material per colour (and per with/without per-tree colours, so each keeps one shader), so those draws run back to back with one upload. Same shaders, same numbers, same pixels. false = as v616 */
const PARTS_ONE = true; /* dc616 (draw calls): small static pieces a hole builds as separate meshes of one look (the two tee markers and their two ink hulls; the Hunt's practice-green poles and flags) were a draw each. The pieces stay in the hole as they were, so three still culls and sorts each one exactly as before; then, between its sort and its draws (the SPRITE_ONE hook), pieces of one set that sit next to each other in its sorted list are drawn as ONE draw: the same triangles, in that order, each piece through its own model-view and normal matrices (three's own float32 numbers) in its own colour and opacity. Only meshes whose materials agree in everything but colour/opacity are joined. false = as v616 */
function partsOne(K) { return bsRun(partsOneG(K)); } /* (all at once) */
function* partsOneG(K) { /* (BUILD_TSLICE: with pauses) PARTS_ONE: makes the set K (one parent, one material type and look) joinable; returns the set, or null (left as they were) */
  if (!PARTS_ONE || K.length < 2) return null; const m0 = K[0].material, T = m0.type, par = K[0].parent, n = K.length;
  if (!par || (T !== 'MeshBasicMaterial' && T !== 'MeshToonMaterial')) return null;
  const same = ['map', 'gradientMap', 'alphaMap', 'lightMap', 'aoMap', 'envMap', 'emissiveMap', 'specularMap', 'normalMap', 'bumpMap', 'side', 'transparent', 'depthTest', 'depthWrite', 'depthFunc', 'fog', 'alphaTest', 'blending', 'vertexColors', 'polygonOffset', 'wireframe', 'flatShading', 'toneMapped', 'stencilWrite', 'colorWrite', 'premultipliedAlpha', 'dithering', 'visible'];
  for (const o of K) { const m = o.material, g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.parent !== par || o.renderOrder !== K[0].renderOrder || Array.isArray(m) || m.type !== T || m.onBeforeCompile !== m0.onBeforeCompile || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) return null;
    for (const k of same) if (m[k] !== m0[k]) return null; if (m.emissive && !m.emissive.equals(m0.emissive)) return null; if (Object.keys(g.morphAttributes || {}).length || !g.attributes.position || (T === 'MeshToonMaterial' && !g.attributes.normal) || (m0.map && !g.attributes.uv) || (SWING_DRAWS && SWING_DRAWS.merge && m0.vertexColors && !(g.attributes.color && K[0].geometry.attributes.color && g.attributes.color.itemSize === K[0].geometry.attributes.color.itemSize))) return null; } /* (SWING_DRAWS.merge: vertex colours carried, so every piece needs them) */
  const A = ['position', T === 'MeshToonMaterial' ? 'normal' : null, m0.map ? 'uv' : null, SWING_DRAWS && SWING_DRAWS.merge && m0.vertexColors ? 'color' : null].filter(Boolean), D = {}, ki = [], PI = []; for (const a of A) D[a] = []; let b = 0;
  for (let i = 0; i < n; i++) { if (BUILD_TSLICE && i && bsDue()) yield; const g = K[i].geometry, cnt = g.attributes.position.count, ix = []; for (const a of A) { const at = g.attributes[a]; for (let j = 0; j < cnt; j++) for (let c = 0; c < at.itemSize; c++) D[a].push(at.array[j * at.itemSize + c]); } for (let j = 0; j < cnt; j++) ki.push(i);
    if (g.index) { const gi = g.index.array; const r = g.drawRange, s0 = r.start, e0 = Math.min(gi.length, r.start + r.count); for (let j = s0; j < e0; j++) ix.push(gi[j] + b); } else for (let j = 0; j < cnt; j++) ix.push(j + b); PI.push(ix); b += cnt; } /* (each piece's own triangles, in its own order) */
  const AT = {}; for (const a of A) AT[a] = new THREE.Float32BufferAttribute(D[a], K[0].geometry.attributes[a].itemSize); AT.p1K = new THREE.Float32BufferAttribute(ki, 1); const NI = PI.reduce((x, y) => x + y.length, 0);
  const FL = '#if __VERSION__ >= 300\n#define P1FLAT flat\n#else\n#define P1FLAT\n#endif\n', pv = THREE.ShaderChunk.project_vertex.split('modelViewMatrix').join('p1MV[ p1I ]'), dn = THREE.ShaderChunk.defaultnormal_vertex.split('normalMatrix').join('p1NM[ p1I ]'), M = new THREE.Matrix4(), N3 = new THREE.Matrix3();
  const S = { K, n, pool: [], f: -1, u: 0 };
  for (let q = 0; q < (n >> 1); q++) { /* (a set of n can make at most n/2 runs) */
    const geo = new THREE.BufferGeometry(); for (const a in AT) geo.setAttribute(a, AT[a]); geo.setIndex(new THREE.BufferAttribute(b > 65535 ? new Uint32Array(NI) : new Uint16Array(NI), 1)); geo.index.setUsage(THREE.DynamicDrawUsage); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    const MV = new Float32Array(n * 16), NM = new Float32Array(n * 9), C = new Float32Array(n * 4), mat = m0.clone(); mat.visible = false; /* (never listed by three itself: only drawn in place of a run) */
    mat.customProgramCacheKey = () => 'partsOne' + n; mat.onBeforeCompile = sh => { sh.uniforms.p1MV = { value: MV }; sh.uniforms.p1NM = { value: NM }; sh.uniforms.p1C = { value: C };
      sh.vertexShader = FL + sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float p1K;\nuniform mat4 p1MV[ ${n} ];\nuniform mat3 p1NM[ ${n} ];\nuniform vec4 p1C[ ${n} ];\nP1FLAT varying vec4 vP1C;`).replace('void main() {', 'void main() {\n\tint p1I = int( p1K + 0.5 );\n\tvP1C = p1C[ p1I ];').replace('#include <project_vertex>', pv).replace('#include <defaultnormal_vertex>', dn);
      sh.fragmentShader = FL + sh.fragmentShader.replace('#include <common>', '#include <common>\nP1FLAT varying vec4 vP1C;').replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vP1C;'); };
    const one = new THREE.Mesh(geo, mat); one.frustumCulled = false; one.userData.ink = false; one.userData.p1pool = true; one.run = []; one.key = '';
    one.onBeforeRender = (r, sc, cam) => { for (let i = 0; i < n; i++) { const o = K[i], c = o.material.color; M.multiplyMatrices(cam.matrixWorldInverse, o.matrixWorld); MV.set(M.elements, i * 16); N3.getNormalMatrix(M); NM.set(N3.elements, i * 9); C[i * 4] = c.r; C[i * 4 + 1] = c.g; C[i * 4 + 2] = c.b; C[i * 4 + 3] = o.material.opacity; }
      const key = one.run.join(); if (key !== one.key) { one.key = key; const X = geo.index.array; let w = 0; for (const k of one.run) { X.set(PI[k], w); w += PI[k].length; } geo.index.needsUpdate = true; geo.setDrawRange(0, w); } }; /* (the run's pieces, in three's order) */
    S.pool.push(one); par.add(one); }
  K.forEach((o, i) => { o.userData.p1 = S; o.userData.p1i = i; }); return S; }
function partsRuns(L, sc, fr) { /* PARTS_ONE: in three's sorted list L, each run of 2+ pieces of one set (next to each other) becomes one draw */
  for (let i = 0; i < L.length - 1; i++) { const it = L[i], S = it.object.userData.p1; if (!S || it.group || it.material !== it.object.material) continue;
    let j = i + 1; while (j < L.length) { const t = L[j]; if (t.object.userData.p1 !== S || t.group || t.material !== t.object.material) break; j++; }
    if (j - i < 2) continue; if (S.f !== fr) { S.f = fr; S.u = 0; } if (S.u >= S.pool.length) continue; const p = S.pool[S.u++]; if (!p.visible || !p.parent || !spbLive(p, sc)) continue;
    p.run.length = 0; for (let k = i; k < j; k++) p.run.push(L[k].object.userData.p1i); it.object = p; it.geometry = p.geometry; it.material = p.material; L.splice(i + 1, j - i - 1); } }
function spbLive(o, sc) { for (; o; o = o.parent) { if (!o.visible) return false; if (o === sc) return true; } return false; } /* (three uploads a pooled mesh's buffers only when it walks past it: in a render that has it hidden, e.g. a warm-up of part of a hole, the run draws as before) */
__SP.ballMark = () => ((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.lineCap = 'round'; /* a sticker ring around the ball for the miss cameras (CAM_BALL_MARK): white band, ink edges, four ink ticks */
  x.strokeStyle = INK; x.lineWidth = 15; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.stroke(); x.strokeStyle = '#fffaf0'; x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.stroke();
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(Math.cos(a) * 49, Math.sin(a) * 49); x.lineTo(Math.cos(a) * 60, Math.sin(a) * 60); x.stroke(); x.strokeStyle = '#ffd23f'; x.lineWidth = 4; x.beginPath(); x.moveTo(Math.cos(a) * 49, Math.sin(a) * 49); x.lineTo(Math.cos(a) * 59, Math.sin(a) * 59); x.stroke(); }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); sp.renderOrder = 9; sp.visible = false; sp.userData.ink = false; scene.add(sp); return sp; })());
const SPRITE_ONE = true; /* dc616 (draw calls): the course's cloud stickers (12 far, 16 low over the hole) and the 70 landing/strike puffs were one draw each (9 low + 3 far clouds at a Hunt tee; 3-5 puffs a frame in flight), each with its own material, so each also re-sent its material's whole uniform list. three still sorts every sprite exactly as before; then, between its sort and its draws, any run of sprites of one batch that sit next to each other in its sorted order is drawn as ONE draw of the same quads in the same order, each quad with that sprite's own numbers (the same float32 model-view position, scale, centre, rotation, colour and opacity three would send; flat, not blended, colour/opacity on WebGL2). A sprite whose material differs from its batch's (another texture, fog, depth or blend setting) just draws on its own. false = as v616 */
__SP.SPB = () => ((() => { /* SPRITE_ONE: sprite batches, keyed by texture + material settings; each batch has a few pooled meshes (one per run drawn this frame) */
  const N = 16, POOL = 4, B = new WeakMap(), _m = new THREE.Matrix4(), same = ['fog', 'transparent', 'depthWrite', 'depthTest', 'alphaTest', 'blending', 'sizeAttenuation', 'side', 'premultipliedAlpha', 'toneMapped', 'colorWrite', 'polygonOffset', 'stencilWrite'];
  const ok = (m, b) => { if (!m || !m.isSpriteMaterial || m.map !== b.map || m.alphaMap || m.visible === false) return false; for (let i = 0; i < same.length; i++) if (m[same[i]] !== b.s[i]) return false; return true; }; /* (b.s: the batch's settings, as its pooled materials have them) */
  const quads = () => { const pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), k = new Float32Array(N * 4), ix = []; const P = [-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], U = [0, 0, 1, 0, 1, 1, 0, 1];
    for (let q = 0; q < N; q++) { pos.set(P, q * 12); uv.set(U, q * 8); k.fill(q, q * 4, q * 4 + 4); const o = q * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } /* three's own sprite quad (same corners, uv and two triangles), N times */
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('sbK', new THREE.BufferAttribute(k, 1)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); return g; };
  const FL = '#if __VERSION__ >= 300\n#define SBFLAT flat\n#else\n#define SBFLAT\n#endif\n';
  function pooled(b) { const mat = new THREE.SpriteMaterial({ map: b.map }); same.forEach((k, i) => { mat[k] = b.s[i]; }); mat.visible = false; /* (never listed by three itself: only drawn in place of a run) */
    const U = { sbP: { value: new Float32Array(N * 4) }, sbX: { value: new Float32Array(N * 3) }, sbY: { value: new Float32Array(N * 3) }, sbR: { value: new Float32Array(N * 3) }, sbC: { value: new Float32Array(N * 4) } };
    mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
      sh.vertexShader = FL + sh.vertexShader.replace('uniform float rotation;', `uniform float rotation;\nattribute float sbK;\nuniform vec4 sbP[ ${N} ];\nuniform vec3 sbX[ ${N} ];\nuniform vec3 sbY[ ${N} ];\nuniform vec3 sbR[ ${N} ];\nuniform vec4 sbC[ ${N} ];\nSBFLAT varying vec4 vSbC;`)
        .replace('vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );', 'int sbI = int( sbK + 0.5 );\n\tvSbC = sbC[ sbI ];\n\tvec4 mvPosition = sbP[ sbI ];')
        .replace('scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );', 'scale.x = length( sbX[ sbI ] );').replace('scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );', 'scale.y = length( sbY[ sbI ] );')
        .replace('( center - vec2( 0.5 ) )', '( sbR[ sbI ].xy - vec2( 0.5 ) )').split('cos( rotation )').join('cos( sbR[ sbI ].z )').split('sin( rotation )').join('sin( sbR[ sbI ].z )');
      sh.fragmentShader = FL + sh.fragmentShader.replace('uniform float opacity;', 'uniform float opacity;\nSBFLAT varying vec4 vSbC;').replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vSbC;'); };
    const mesh = new THREE.Mesh(b.geo, mat); mesh.frustumCulled = false; mesh.userData.ink = false; mesh.userData.spbPool = true; mesh.run = []; mesh.U = U; /* (in the scene only so three uploads its quads; its material is never listed) */
    mesh.onBeforeRender = (r, s, cam) => { const R = mesh.run, P = U.sbP.value, X = U.sbX.value, Y = U.sbY.value, Q = U.sbR.value, C = U.sbC.value;
      for (let i = 0; i < R.length; i++) { const sp = R[i], w = sp.matrixWorld.elements, mt = sp.material, c = mt.color; _m.multiplyMatrices(cam.matrixWorldInverse, sp.matrixWorld); const e = _m.elements; /* (as three: modelViewMatrix = camera inverse x world) */
        P[i * 4] = e[12]; P[i * 4 + 1] = e[13]; P[i * 4 + 2] = e[14]; P[i * 4 + 3] = e[15]; X[i * 3] = w[0]; X[i * 3 + 1] = w[1]; X[i * 3 + 2] = w[2]; Y[i * 3] = w[4]; Y[i * 3 + 1] = w[5]; Y[i * 3 + 2] = w[6];
        Q[i * 3] = sp.center.x; Q[i * 3 + 1] = sp.center.y; Q[i * 3 + 2] = mt.rotation; C[i * 4] = c.r; C[i * 4 + 1] = c.g; C[i * 4 + 2] = c.b; C[i * 4 + 3] = mt.opacity; }
      b.geo.setDrawRange(0, R.length * 6); };
    return mesh; }
  function add(sp, put) { if (!SPRITE_ONE) return; const m = sp.material; if (!m || !m.isSpriteMaterial || !m.map || m.alphaMap) return; const L = B.get(m.map) || []; B.set(m.map, L); /* (batches live with their texture: a hole's go with it) */
    let b = L.find(x => ok(m, x)); if (!b) { b = { map: m.map, s: same.map(k => m[k]), geo: quads(), pool: [] }; for (let i = 0; i < POOL; i++) { const p = pooled(b); b.pool.push(p); put(p); } L.push(b); } sp.userData.spb = b; }
  const live = spbLive;
  function batch(sc) { const L = renderer.renderLists.get(sc, 0).transparent; let used = null;
    for (let i = 0; i < L.length - 1; i++) { const it = L[i], b = it.object.userData.spb; if (!b || it.group || !ok(it.material, b) || it.material !== it.object.material) continue;
      let j = i + 1; while (j < L.length && j - i < N) { const t = L[j]; if (t.object.userData.spb !== b || t.group || t.material !== t.object.material || !ok(t.material, b)) break; j++; }
      if (j - i < 2) continue; used = used || new Map(); const u = used.get(b) || 0; if (u >= POOL) continue; used.set(b, u + 1); const p = b.pool[u]; if (!live(p, sc)) continue; /* (three uploads a pooled mesh's quads only when it walks past it: drawn in a render that has it hidden, e.g. a warm-up of part of a hole, the run draws as before) */
      p.run.length = 0; for (let k = i; k < j; k++) p.run.push(L[k].object); it.object = p; it.geometry = p.geometry; it.material = p.material; L.splice(i + 1, j - i - 1); } }
  let fr = 0; if (SPRITE_ONE || PARTS_ONE) { const hk = () => { const sm = renderer.shadowMap, f = sm.render; if (sm.__sp1) return; sm.__sp1 = 1; sm.render = function (lights, sc, cam) { if (sc === scene) try { fr++; if (SPRITE_ONE) batch(sc); if (PARTS_ONE) { const R = renderer.renderLists.get(sc, 0); partsRuns(R.opaque, sc, fr); partsRuns(R.transparent, sc, fr); } } catch (e) { console.error(e); } return f.apply(this, arguments); }; }; hk(); if (GL_RESTORE) GLR.on.push(hk); } /* (GL_RESTORE: hooked again on the shadowMap three makes on a restore) */ /* (three calls this right after its sort, before any draw: SPRITE_ONE and PARTS_ONE) */
  return { add, N };
})());
__SP.puffTex = () => ((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = INK; g.beginPath(); g.arc(32, 32, 29, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 23, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })());
const puffs = [];
__SP.$9ebd02ce = () => { for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); if (SPRITE_ONE) SPB.add(s, o => scene.add(o)); /* SPRITE_ONE */ puffs.push({ s, life: 0, max: 1, size: 1, col: 0xffffff }); }
};
let puffIdx = 0;
function puff(pos, size, life, color = 0xffffff, vel, op = 1) { const p = puffs[puffIdx++ % puffs.length]; p.s.visible = true; p.s.position.copy(pos); p.life = 0; p.max = life; p.size = size; p.op = op; p.s.material.color.set(color); p.vel = vel || null; }
/* ---- tracer tube (dash-textured, ink hull) ---- */
const TR = { segs: 64, rad: 8 };
// tube shading baked into the texture (v runs round the tube; v≈.25 faces up): a toon highlight band on top, a shade band underneath, so the arc reads round
function shadeTube(g, w, h) { for (let y = 0; y < h; y++) { const v = 1 - (y + .5) / h, sh = Math.sin(v * Math.PI * 2); if (sh > .6) { g.fillStyle = 'rgba(255,255,235,.45)'; g.fillRect(0, y, w, 1); } else if (sh < -.35) { g.fillStyle = 'rgba(150,70,0,.32)'; g.fillRect(0, y, w, 1); } } }
__SP.dashTex = () => ((() => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d'); g.fillStyle = SUN; g.fillRect(0, 0, 64, 32); g.fillStyle = '#ffb000'; g.fillRect(36, 0, 28, 32); shadeTube(g, 64, 32); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t; })());
function tubeGeo() {
  const n = (TR.segs + 1) * (TR.rad + 1); const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  const idx = []; for (let s = 0; s < TR.segs; s++) for (let k = 0; k < TR.rad; k++) { const a = s * (TR.rad + 1) + k, b = a + TR.rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setIndex(idx); return geo;
}
let trInk = .38;
__SP.solidTex = () => ((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 32; const g = c.getContext('2d'); g.fillStyle = SUN; g.fillRect(0, 0, 4, 32); shadeTube(g, 4, 32); return new THREE.CanvasTexture(c); })());
__SP.tracer = () => (new THREE.Mesh(tubeGeo(), new THREE.MeshBasicMaterial({ map: dashTex, transparent: true, opacity: .96 })));
__SP.tracerInk = () => (new THREE.Mesh(tubeGeo(), new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true, opacity: .9 })));
__SP.$0c877482 = () => { tracer.frustumCulled = tracerInk.frustumCulled = false;
};
__SP.$88bf6b17 = () => { tracerInk.userData.ink = true;
};
__SP.$faa20260 = () => { tracer.renderOrder = 5;
};
__SP.$2cb0df0f = () => { tracerInk.renderOrder = 4;
};
__SP.$b22eca5a = () => { scene.add(tracer, tracerInk);
};
__SP.trShadow = () => ((() => { const n = (TR.segs + 1) * 2, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const idx = []; for (let s = 0; s < TR.segs; s++) { const a = s * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.ink = true; scene.add(m); return m; })());
__SP.shPts = () => (Array.from({ length: TR.segs + 1 }, () => new THREE.Vector3()));
function buildShadow(widthFn) {
  const P = trShadow.geometry.attributes.position.array;
  for (let s = 0; s <= TR.segs; s++) { const a = shPts[Math.max(0, s - 1)], b = shPts[Math.min(TR.segs, s + 1)]; let dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const w = widthFn(s), q = shPts[s], i = s * 6; P[i] = q.x - dz * w; P[i + 1] = q.y; P[i + 2] = q.z + dx * w; P[i + 3] = q.x + dz * w; P[i + 4] = q.y; P[i + 5] = q.z - dx * w; }
  trShadow.geometry.attributes.position.needsUpdate = true;
  if (SWING_DRAWS && SWING_DRAWS.trCull) { trShadow.geometry.computeBoundingSphere(); trShadow.frustumCulled = true; } /* SWING_DRAWS.trCull */
}
__SP._t = () => (new THREE.Vector3());
__SP._n1 = () => (new THREE.Vector3());
__SP._n2 = () => (new THREE.Vector3());
__SP._up = () => (new THREE.Vector3(0, 1, 0));
/* TUBE_FAST (gp611): the aim line's tube (and its ink copy) is rebuilt every frame the camera moves. Both meshes share the same frame at each sample, and the ring's
   cosines and sines are the same every time: they are now worked out once (the same expressions, so the same numbers) and both meshes are written in one pass. false = as v611 */
const TUBE_FAST = true;
let TUBE_CS = null;
function buildTubeF(pts, radiusFn, dashes) { /* TUBE_FAST */
  const A = tracer.geometry.attributes, B = tracerInk.geometry.attributes, PA = A.position.array, UA = A.uv.array, PB = B.position.array, UB = B.uv.array, NR = TR.rad;
  if (!TUBE_CS || TUBE_CS.n !== NR) { const c = new Float64Array(NR + 1), sn = new Float64Array(NR + 1); for (let k = 0; k <= NR; k++) { const an = k / TR.rad * Math.PI * 2; c[k] = Math.cos(an); sn[k] = Math.sin(an); } TUBE_CS = { n: NR, c, sn }; }
  const CC = TUBE_CS.c, SS = TUBE_CS.sn; let pi = 0, ui = 0;
  for (let s = 0; s <= TR.segs; s++) {
    const a = pts[Math.max(0, s - 1)], b = pts[Math.min(TR.segs, s + 1)]; _t.subVectors(b, a).normalize();
    _n1.crossVectors(_t, _up); if (_n1.lengthSq() < 1e-6) _n1.set(1, 0, 0); _n1.normalize(); _n2.crossVectors(_n1, _t).normalize();
    const r0 = radiusFn(trT[s], s), r1 = r0 + Math.max(.035, r0 * trInk), p = pts[s], u = trT[s] * dashes;
    for (let k = 0; k <= NR; k++) { const ca = CC[k], sa = SS[k], c0 = ca * r0, s0 = sa * r0, c1 = ca * r1, s1 = sa * r1;
      PA[pi] = p.x + _n1.x * c0 + _n2.x * s0; PB[pi++] = p.x + _n1.x * c1 + _n2.x * s1; PA[pi] = p.y + _n1.y * c0 + _n2.y * s0; PB[pi++] = p.y + _n1.y * c1 + _n2.y * s1; PA[pi] = p.z + _n1.z * c0 + _n2.z * s0; PB[pi++] = p.z + _n1.z * c1 + _n2.z * s1;
      UA[ui] = UB[ui] = u; ui++; UA[ui] = UB[ui] = k / TR.rad; ui++; }
  }
  A.position.needsUpdate = true; A.uv.needsUpdate = true; B.position.needsUpdate = true; B.uv.needsUpdate = true;
  if (SWING_DRAWS && SWING_DRAWS.trCull) trSphere(); /* SWING_DRAWS.trCull */
}
function trSphere() { tracer.geometry.computeBoundingSphere(); tracerInk.geometry.computeBoundingSphere(); tracer.frustumCulled = tracerInk.frustumCulled = true; } /* SWING_DRAWS.trCull: the rebuilt tube's bounds (all its vertices), so three culls it off screen */
function buildTube(pts, radiusFn, dashes) {
  if (TUBE_FAST && tracer.geometry.attributes.position.array.length === tracerInk.geometry.attributes.position.array.length && tracer.geometry.attributes.uv.array.length === tracerInk.geometry.attributes.uv.array.length) return buildTubeF(pts, radiusFn, dashes); /* TUBE_FAST */
  for (const [mesh, extra] of [[tracer, 0], [tracerInk, 1]]) {
    const P = mesh.geometry.attributes.position.array, UV = mesh.geometry.attributes.uv.array; let pi = 0, ui = 0;
    for (let s = 0; s <= TR.segs; s++) {
      const a = pts[Math.max(0, s - 1)], b = pts[Math.min(TR.segs, s + 1)]; _t.subVectors(b, a).normalize();
      _n1.crossVectors(_t, _up); if (_n1.lengthSq() < 1e-6) _n1.set(1, 0, 0); _n1.normalize(); _n2.crossVectors(_n1, _t).normalize();
      let r = radiusFn(trT[s], s); if (extra) r = r + Math.max(.035, r * trInk);
      for (let k = 0; k <= TR.rad; k++) { const an = k / TR.rad * Math.PI * 2, c = Math.cos(an) * r, si = Math.sin(an) * r; P[pi++] = pts[s].x + _n1.x * c + _n2.x * si; P[pi++] = pts[s].y + _n1.y * c + _n2.y * si; P[pi++] = pts[s].z + _n1.z * c + _n2.z * si; UV[ui++] = trT[s] * dashes; UV[ui++] = k / TR.rad; }
    }
    mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.uv.needsUpdate = true;
  }
  if (SWING_DRAWS && SWING_DRAWS.trCull) trSphere(); /* SWING_DRAWS.trCull */
}
/* ================= GAME STATE ================= */
const G_SHAPE = true; /* G_SHAPE (perf, 13 Dec): G is made with every property the game ever gives it (the late ones undefined), so its hidden class never changes and the optimised code reading it isn't thrown away mid-round (see gShape). Same values read. false = as v0.03 */
const G_DBL = ['aimT', 'D', 'curve', 'spinX', 'height', 'dotX', 'dotY', 'Feff', 'moodT', 'shake', 'puttMax']; /* G_SHAPE */
function gShape(o) { if (!G_SHAPE) return o; /* G_SHAPE: one literal (one shape, all fields in the object); the values made below, the rest undefined (= missing, as read) */
  const s = { mode: o.mode, puttMax: o.puttMax, view: o.view, aimT: o.aimT, aimGoal: o.aimGoal, ball: o.ball, dir: o.dir, D: o.D, club: o.club, curve: o.curve, spinX: o.spinX, height: o.height, dotX: o.dotX, dotY: o.dotY, who: o.who, lefty: o.lefty, wind: o.wind, stroke: o.stroke, lie: o.lie, Feff: o.Feff, prev: o.prev, shot: o.shot, knob: o.knob, aimUsed: o.aimUsed, mood: o.mood, moodT: o.moodT, camTween: o.camTween, shake: o.shake, firstSwing: o.firstSwing, aimed: o.aimed, coachAim: o.coachAim, _dotDrawn: undefined, pfT: undefined, cfTry: undefined, treeGrace: undefined, h2wB: undefined, teePlan: undefined, h2w: undefined, caddieShort: undefined, caddieLong: undefined, caddieTree: undefined, caddieFl: undefined, sgRob: undefined, fullRun: undefined, upReach: undefined, pfMiss: undefined, cfLoss: undefined, fitT: undefined, drun: undefined, modeManual: undefined, autoPunch: undefined, ofT: undefined, shortWarn: undefined, flopTry: undefined, ta: undefined, taOK: undefined, ttT: undefined, chT: undefined, _wa: undefined, _vigO: undefined, bowPerC: undefined, ffR: undefined, ffFlyR: undefined, _rdG: undefined, _ffShown: undefined, ff: undefined, lastSwing: undefined, lieRoll: undefined, ffTipTO: undefined, _rdF: undefined, gimmeAdd: undefined, log: undefined, parPend: undefined, resTO: undefined, preview: undefined, _pv: undefined, camEndT: undefined, cfUp: undefined, cfLong: undefined, upReachT: undefined, pHold: undefined, drop: undefined, camHold: undefined, wHold: undefined, fatS: undefined, layClr: undefined, skipT: undefined, tmT: undefined };
  for (const k of G_DBL) { const v = s[k]; if (typeof v !== 'number') continue; s[k] = .5; s[k] = v; } /* the number fields that take fractions are made fraction fields now (the same value put back): the first fraction in play changed G's hidden class too, and threw the same code away (G.Feff, G.aimT ...) */
  for (const k in o) if (!(k in s)) s[k] = o[k]; return s; } /* (a property added to the literal below later and not listed here still comes across) */
__SP.G = () => gShape({ mode: 'full', puttMax: 10,
  view: 'swing', aimT: 0, aimGoal: 0, ball: { u: 0, v: 0 }, dir: { u: 0, v: 1 }, D: 165, club: 6, curve: 0, spinX: 0, height: 0, dotX: 0, dotY: 0,
  who: store.get('who', 'neil'), lefty: true /* set from the player below */, wind: { mph: 12, ang: 0 }, stroke: 1, lie: 'tee', Feff: 165, prev: null, shot: null,
  knob: store.get('knob2', 1) /* default: Slingshot */, aimUsed: store.get('aimUsed', false), mood: null, moodT: 0, camTween: null, shake: 0, firstSwing: !store.get('swung', false), aimed: store.get('aimed', false), coachAim: false
});
/* ---- the crew: who's playing, their handedness, and how each one talks ({club} {D} {name} are filled in) ---- */
const GAME_NAME = 'Tee Party';
/* MAE_LIVE (Neil 29-30 Nov): Mae (Henry's little sister, 6) joins the crew. Her art, lines and stats ship with the game; false keeps her off the roster while her likeness is still being worked on (every golfer list is built from CHARS). */
const MAE_LIVE = true; /* Neil 30 Nov 00:45: "Put Mae in the game" */
/* JT_LIVE (Neil 6 Dec 11:55, "Let's add a new character JT"): JT joins the crew: his stats line in CHARS, his lines in VOICE / ROUND_LINES and his art (crew_integrate.py). Every golfer list (home picker, intro board, MP tiles, scorecards) is built from CHARS, so false keeps him off the roster exactly as v857 (a saved pick of JT falls back to Neil). */
const JT_LIVE = true;
/* MCC_LIVE (Neil 16 Dec, "Add a new player McCarthy"): McCarthy joins the crew: his stats line in CHARS, his lines in VOICE / ROUND_LINES and his art (crew_integrate.py). Every golfer list is built from CHARS, so false keeps him off the roster exactly as v1.25 (a saved pick of McCarthy falls back to Neil). */
const MCC_LIVE = true;
__SP.CHARS = () => ({ // attributes: 0 average · 1 good · 2 great; shape = the shot they hit by default
  neil:   { name: 'Neil',   lefty: true,  pow: 1, acc: 1, sg: 2, putt: 0, shape: 'draw' },
  hunter: { name: 'Hunter', lefty: false, pow: 0, acc: 2, sg: 1, putt: 1, shape: 'straight' },
  sean:   { name: 'Sean',   lefty: false, pow: 2, acc: 0, sg: 1, putt: 1, shape: 'fade' },
  sherbo: { name: 'Sherbo', lefty: true,  pow: 1, acc: 2, sg: 0, putt: 1, shape: 'fade' },
  darren: { name: 'Darren', lefty: false, pow: 2, acc: 1, sg: 1, putt: 0, shape: 'straight' } /* (Neil 4 Dec: accuracy great -> good, so nobody has two greats) */,
  henry:  { name: 'Henry',  lefty: true,  pow: 0, acc: 2, sg: 1, putt: 1, shape: 'straight' }, /* Henry: Hunter's game, from the other side */
  nyz:    { name: 'Nyz',    lefty: false, pow: 1, acc: 0, sg: 1, putt: 2, shape: 'draw' },
  marsh:  { name: 'Marsh',  lefty: false, pow: 1, acc: 1, sg: 2, putt: 0, shape: 'draw' }, /* Marsh: Neil's game from the right side - draws it, great short game */ /* Nyz: a draw, and a putter that's as good as it gets */
  piggy:  { name: 'Ryan',   lefty: false, pow: 1, acc: 2, sg: 0, putt: 1, shape: 'straight' }, /* RYAN (v1.35, Neil 17 Dec): he replaces Piggy and keeps the id 'piggy' (saved picks, tour saves, MP and the course records stay his). Right hand, hits it straight; power good, accuracy great, short game average, putting good */
  ...(MAE_LIVE ? { mae: { name: 'Mae', lefty: false, pow: 0, acc: 1, sg: 1, putt: 2, shape: 'straight' } } : {}), /* MAE (Neil 29 Nov): Henry's little sister, 6. Right-handed, straight, great putter, average power, good on the rest */
  ...(JT_LIVE ? { jt: { name: 'JT', lefty: false, pow: 2, acc: 1, sg: 1, putt: 0, shape: 'fade' } } : {}),
  ...(MCC_LIVE ? { mccarthy: { name: 'McCarthy', lefty: false, pow: 1, acc: 0, sg: 1, putt: 2, shape: 'fade' } } : {}) }); /* McCarthy (Neil 16 Dec): right hand, fades it; power good, accuracy average, short game good, putting great */ /* JT (Neil 6 Dec 11:55): power great, accuracy good, short game good, putting average. Right hand fade */
const ME = () => CHARS[G.who] || CHARS.neil;
const POW_LV = [236 / 246, 1, 256 / 246]; /* (15:55: 236 / 246 / 256, with CARRY_K) */ /* POW_LV (Neil 30 Nov 15:53, "make it 260/250/238, move the other clubs linearly"): a full driver carries 238 / 250 / 260 for Average / Good / Great power (was 235 / 250 / 265); every club scales by the same factor (x0.952 / x1 / x1.04, was x0.94 / x1 / x1.06), power swings 5% on top as before. null = as v723 */
__SP.ATTR = () => ({ // what each level does
  pow:  POW_LV || [.94, 1, DRIVE_250 ? 1.06 : 1.055], /* DRIVE_250: great 1.06 (driver 265) */ /* POW_LV */  // full-swing distance (club carries scale with it)
  acc:  [.88, 1, 1.12],   // full-swing tempo window
  aim:  [.85, 1, 1.15],   // full-swing "dead straight" path window; misses scale the other way
  sg:   [.88, 1, 1.14],   // pitch / flop / bunker tempo window
  putt: [.85, 1, 1.12],   // putting tempo window
  cup:  [.75, 1, 1.2] }); // how generous the cup is on near-misses
const att = (k, src = k) => ATTR[k][ME()[src]];
// shot shape: a draw player's natural ball curves (draw) by default and can curve it MORE than a straight hitter, but can only hold a small fade (and vice versa)
const SHAPE = { straight: { lo: -1, hi: 1, def: 0 }, draw: { lo: -.35, hi: 1.3, def: .35 }, fade: { lo: -1.3, hi: .35, def: -.35 } }; // in "draw units" (+ = draw)
const drawSign = () => G.lefty ? 1 : -1; // a draw curves left for a righty (curve < 0), right for a lefty
function curveLimits() { const S = SHAPE[ME().shape] || SHAPE.straight, a = S.lo * drawSign(), b = S.hi * drawSign(); return [Math.min(a, b), Math.max(a, b), S.def * drawSign()]; }
const curveDefault = () => curveLimits()[2];
__SP.SND = () => ((() => {
  const K = (x, a, b) => Math.min(b, Math.max(a, x));
  const N = { strike: 0, land: 0, ev: 0, bird: 0, nature: 0, gust: 0, fire: 0 }; /* counts (test hook) */
  const BIRDS = ['chick', 'trill', 'card', 'robin', 'sparrow', 'thrush', 'towhee']; /* (the mourning dove is out: Neil didn't like it) */
  let fireH = null, flockL = 75000, lastB = null, lastN = '', gustT = -1e9;
  let ac = null, bus = null, amb = null, ambW = -1, on = SOUND && store.get('sound', true) !== false, last = 0, birdTO = 0, flock = null, flockT = 0;
  let sd = ((Date.now() * 2654435761) ^ 0x5bd1e995) >>> 0 || 1;
  const R = () => { sd ^= sd << 13; sd >>>= 0; sd ^= sd >>> 17; sd ^= sd << 5; sd >>>= 0; return sd / 4294967296; }; /* its own random numbers: never touches Math.random (MP replays run launch() seeded) */
  const rr = (a, b) => a + (b - a) * R();
  const NZ = new WeakMap();
  function noise(c) { /* 2 s of white noise per context, made once; each burst starts at a random point in it */
    let b = NZ.get(c); if (b) return b;
    const n = c.sampleRate * 2 | 0; b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0);
    if (SND_NOISE_EARLY && NZP.done && sd === NZP.sd0 && NZP.at[n] != null) { d.set(NZP.vals.subarray(0, n)); sd = NZP.at[n]; } /* SND_NOISE_EARLY: the very same samples, drawn ahead; the generator left where this loop would leave it */
    else for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
    NZP.vals = null; NZ.set(c, b); return b;
  }
  const SND_NOISE_EARLY = true; /* pf591 (Neil, tablet: low frame rate pulling back on the club): the sound wakes on the first touch in a round, usually the first pull on the dial, and making its 2 s of noise there (~96,000 random numbers) cost 14-74 ms inside that touch at 4x CPU. The same numbers, from the same generator in the same order, are now drawn ahead in small idle-time pieces (2 s at 44.1 and 48 kHz) and copied in at the first touch; the generator is then set where drawing them there would have left it, so every later sound is the same too. Anything else (another sample rate, the generator used meanwhile) draws them there as before. false = as v591 */
  const NZP = { sd0: 0, s: 0, i: 0, vals: null, at: {}, done: false };
  function noisePrep() { /* SND_NOISE_EARLY: 16,000 a slice, the exact R() steps */
    if (ac || NZP.done || !SOUND || !on) return; if (!NZP.vals || NZP.sd0 !== sd) { NZP.vals = new Float32Array(96000); NZP.i = 0; NZP.s = sd; NZP.sd0 = sd; NZP.at = {}; }
    let s = NZP.s; const v = NZP.vals, end = Math.min(96000, NZP.i + 16000);
    for (let i = NZP.i; i < end; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; v[i] = s / 4294967296 * 2 - 1; if (i === 88199) NZP.at[88200] = s; }
    NZP.s = s; NZP.i = end; if (end === 96000) { NZP.at[96000] = s; NZP.done = true; } else nzIdle(); }
  const nzIdle = () => { if (window.requestIdleCallback) requestIdleCallback(noisePrep, { timeout: 1500 }); else setTimeout(noisePrep, 60); };
  if (SND_NOISE_EARLY) setTimeout(nzIdle, 3000); /* (after the boot's own work) */
  /* SND_POOL (audio_fix2): fresh, unused nodes made ahead for the live context (never reused: each is taken once) */
  const PO = { c: null, g: [], s: [], b: [], o: [], w: [], p: [] }; let poT = 0;
  function pMk(c, k) { return k === 'g' ? c.createGain() : k === 's' ? c.createBufferSource() : k === 'b' ? c.createBiquadFilter() : k === 'o' ? c.createOscillator() : k === 'w' ? c.createWaveShaper() : c.createStereoPanner(); }
  function pTake(c, k) { if (PO.c === c && PO[k].length) { pFill(); return PO[k].pop(); } if (c === ac) pFill(); return pMk(c, k); }
  function pStock(c, lim) { if (PO.c !== c) { PO.c = c; for (const k in SND_POOL.n) PO[k] = []; } let n = lim; while (n > 0) { let kk = null, lo = 1; for (const k in SND_POOL.n) { if (k === 'p' && !c.createStereoPanner) continue; const f = PO[k].length / SND_POOL.n[k]; if (f < lo) { lo = f; kk = k; } } if (!kk) return 1; PO[kk].push(pMk(c, kk)); n--; } return 0; } /* (the emptiest kind first; 1 back = all full) */
  function pFill() { if (SND_POOL && !poT && ac) poT = setTimeout(pStep, SND_POOL.gap); }
  function pStep() { poT = 0; if (!SND_POOL || !ac || !on || document.hidden) return; let busy = false; try { busy = G.view === 'flight' || SW.phase === 'back' || SW.phase === 'down'; } catch (e) {} /* (not while the club moves or the ball flies: then later) */
    if (busy) { poT = setTimeout(pStep, 400); return; } try { if (pStock(ac, SND_POOL.step) <= 0) poT = setTimeout(pStep, SND_POOL.gap); } catch (e) {} }
  function env(p, t, a, at, dec) { a = Math.max(a, 2e-4); p.setValueAtTime(0, t); p.linearRampToValueAtTime(a, t + at); p.exponentialRampToValueAtTime(1e-4, t + at + dec); }
  /* a sine (or other) partial: f -> f1 over its life, attack at, decay dec (to -80 dB) */
  const TS = { f: 1, d: 1 }; /* PIN_CAM_SND: slow motion: pitch x f, times x d (1 = as recorded) */
  function tone(c, o, t, f, f1, a, at, dec, type) {
    if (TS.f !== 1) { f *= TS.f; if (f1) f1 *= TS.f; at *= TS.d; dec *= TS.d; }
    const s = SND_POOL ? pTake(c, 'o') : c.createOscillator(), g = SND_POOL ? pTake(c, 'g') : c.createGain(); s.type = type || 'sine';
    s.frequency.setValueAtTime(f, t); if (f1 && f1 !== f) s.frequency.exponentialRampToValueAtTime(f1, t + at + dec);
    env(g.gain, t, a, at, dec); s.connect(g); g.connect(o); s.start(t); s.stop(t + at + dec + .02);
  }
  /* a filtered noise burst: filter type ft at f -> f1, resonance q */
  function nz(c, o, t, ft, f, f1, q, a, at, dec) {
    const s = SND_POOL ? pTake(c, 's') : c.createBufferSource(), bq = SND_POOL ? pTake(c, 'b') : c.createBiquadFilter(), g = SND_POOL ? pTake(c, 'g') : c.createGain(); s.buffer = noise(c);
    if (TS.f !== 1) { f *= TS.f; if (f1) f1 *= TS.f; at *= TS.d; dec *= TS.d; s.playbackRate.value = TS.f; } /* (the noise itself slowed: grainier, darker) */
    bq.type = ft; bq.frequency.setValueAtTime(f, t); if (f1 && f1 !== f) bq.frequency.exponentialRampToValueAtTime(f1, t + at + dec); bq.Q.value = q;
    env(g.gain, t, a, at, dec); s.connect(bq); bq.connect(g); g.connect(o); s.start(t, R() * 1.5); s.stop(t + at + dec + .02);
  }
  /* one sound's own little bus: level, a gentle low-pass with distance, a touch of pan */
  function vox(c, o, gain, lp, pan) {
    const g = SND_POOL ? pTake(c, 'g') : c.createGain(); g.gain.value = gain; let tail = g;
    if (lp && lp < 15000) { const f = SND_POOL ? pTake(c, 'b') : c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .4; tail.connect(f); tail = f; }
    if (pan && c.createStereoPanner) { const p = SND_POOL ? pTake(c, 'p') : c.createStereoPanner(); p.pan.value = K(pan, -1, 1); tail.connect(p); tail = p; }
    tail.connect(o); return g;
  }
  const PLS = new WeakMap(); /* BIRD_POOL: per context, its chains { g: the envelope's gain -> x: the level (vox's gain) -> p: the panner -> o, free: the context time it's silent from } */
  function plFill(c, o, n) { if (!BIRD_POOL || !c.createStereoPanner || PLS.has(c)) return; const L = []; for (let i = 0; i < n; i++) { const g = c.createGain(), x = c.createGain(), p = c.createStereoPanner(); g.connect(x); x.connect(p); p.connect(o); L.push({ g, x, p, o, free: 0 }); } PLS.set(c, L); }
  function plGet(c, o, gain, pan) { /* a silent chain set up as vox(c, o, gain, 0, pan) would make it, or null (make it fresh) */
    const L = BIRD_POOL && pan ? PLS.get(c) : null; if (!L) return null; const now = c.currentTime;
    for (const q of L) if (q.o === o && q.free <= now) { const A = q.g.gain; A.cancelScheduledValues(0); A.value = 1; q.x.gain.value = gain; q.p.pan.value = K(pan, -1, 1); q.free = Infinity; return q; } return null; } /* (the envelope's gain back at a new gain's 1 before its first event: a noise source's first, part sample lands just before it) */

  const WS = new WeakMap();
  function shape(c, o) { /* a soft clipper (tanh) after the strike's own bus: the peaks squash, the body comes up: the dense, compressed "thwack" */
    let cv = WS.get(c); if (!cv) { cv = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const v = i / 1023.5 - 1; cv[i] = Math.tanh(2.2 * v) / Math.tanh(2.2); } WS.set(c, cv); }
    const w = SND_POOL ? pTake(c, 'w') : c.createWaveShaper(); w.curve = cv; w.oversample = '2x'; const g = SND_POOL ? pTake(c, 'g') : c.createGain(); g.gain.value = .78; w.connect(g); g.connect(o); return w;
  }
  /* ---------- SND_PERFECT: the flame-trail shot. A soft "fwoomp" and sparkle on the strike, then a fiery sizzle and crackle following the ball through the air ---------- */
  function ignite(c, o, t) {
    const x = vox(c, o, 1, 0, 0); nz(c, x, t + .01, 'lowpass', 300, 1400, .8, .14, .06, .35);
    for (let i = 0; i < 4; i++) tone(c, x, t + rr(.015, .13), rr(5000, 7500), 0, rr(.018, .03), .002, .06);
  }
  function fire(c, o, t, dur) { /* one noise source, three colours (hiss, crackle, a low roar) under one envelope, all scheduled now for the planned flight; returns a handle so landing can cut it */
    const L = Math.max(.4, dur), x = vox(c, o, .7, 0, 0), E = c.createGain(), src = loopNoise(c, t, t + L + .35);
    const b = c.createBiquadFilter(), hs = c.createGain(); b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(4200, t); b.frequency.exponentialRampToValueAtTime(2400, t + L); hs.gain.value = .04;
    const h = c.createBiquadFilter(), cr = c.createGain(), cl = c.createGain(); h.type = 'highpass'; h.frequency.value = 3500; cl.gain.value = .12;
    const n = Math.max(2, L * 70 | 0), cv = new Float32Array(n); for (let i = 0; i < n; i++) cv[i] = R() < .12 ? rr(.25, .7) : rr(0, .04); cr.gain.setValueCurveAtTime(cv, t, L);
    const lo = c.createBiquadFilter(), lg = c.createGain(); lo.type = 'lowpass'; lo.frequency.value = 420; lg.gain.value = .06;
    src.connect(b); b.connect(hs); hs.connect(E); src.connect(h); h.connect(cr); cr.connect(cl); cl.connect(E); src.connect(lo); lo.connect(lg); lg.connect(E);
    const far = c.createBiquadFilter(); far.type = 'lowpass'; far.Q.value = .4; far.frequency.setValueAtTime(14000, t); far.frequency.exponentialRampToValueAtTime(2600, t + L); E.connect(far); far.connect(x); /* the top rolls off as it flies away */
    const A = E.gain; A.setValueAtTime(0, t); A.linearRampToValueAtTime(1, t + .1); A.exponentialRampToValueAtTime(.17, t + Math.max(.2, L * .55)); A.exponentialRampToValueAtTime(.02, t + L); A.linearRampToValueAtTime(0, t + L + .25); /* Neil 16 Nov ("quieter as it's going"): full right after the strike, a steady exponential fade to ~17% by the apex and near silence by landing (where it's cut anyway) */
    return { A, end: t + L + .25 };
  }
  function quench(h, at) { /* landing: the sizzle stops (a quick fade, no click) */
    if (!h || at >= h.end) return; try { h.A.cancelScheduledValues(at); h.A.setValueAtTime(h.A.value, at); h.A.linearRampToValueAtTime(0, at + .12); } catch (e) {} h.end = at;
  }

  let dvO = null; /* DRIVER_V: render's override (listening only) */
  const DRV = { a: { g: .58, pf: .844, mf: 1.33 }, b: { g: .536, pf: .927, mf: 1.38 }, c: { g: 1.04, pf: .845, mf: 1.0 } }; /* DRIVER_V: each candidate's level (post-clipper) and its perfect / mishit trims, matched to v875's driver */
  const WOOD_C = [{ f: 1, ring: 1, rd: 1, air: 1, g: 1, turf: 0 }, { f: .95, ring: .85, rd: .9, air: .72, g: .98, turf: 0 }, { f: .93, ring: .8, rd: .85, air: .62, g: .94, turf: 0 }, { f: .99, ring: .5, rd: .6, air: .4, g: 1.1, turf: .6 }]; /* WOOD_C (DRIVER_V 'c'): driver, 3 wood, 5 wood, hybrid: pitch (f), ring level and length, air, level, and (the hybrid) an iron's turf: fairway woods a touch lower with less air, the hybrid between a fairway wood and an iron */
  function driver(c, o, t, s, V) { /* DRIVER_V: the driver's strike. q: contact (1 flush), pf: a PERFECT strike */
    const W = WOOD_C[K(s.club ?? 0, 0, 3)];
    const D = DRV[V], q = K(s.q ?? 1, 0, 1), dull = 1 - q, P = K(s.p ?? 1, 0, 1.15), a = (.48 + .52 * Math.min(1, P)) * (P > 1 ? 1.05 : 1), pf = s.tq === 'perfect' && q > .9, mis = K((.8 - q) / .4, 0, 1); /* mis: 0 at q .8, 1 at q .4 and under (toe / heel) */
    const x = shape(c, vox(c, o, D.g * W.g * (pf ? D.pf : 1) * (1 + (D.mf - 1) * mis), mis > 0 ? 9000 - 6200 * mis : 0, 0)); /* the top rolls off as the contact goes */
    const mode = (f, g, dec, nq) => { tone(c, x, t, f, f * .994, g, .0003, dec); if (nq) nz(c, x, t, 'bandpass', f, 0, nq, g * 6, .0003, dec * .85); }; /* a body mode: a sine and (nq) the same pitch as ringing noise, for the hollow, metallic grain */
    const md = 1 - .55 * mis, fl = 1 - .12 * mis; /* off-centre: the body's ring dies ~2x faster and sits lower */
    if (V === 'a') { /* titanium ping */
      nz(c, x, t, 'highpass', 2500, 0, .7, .6 * a * (pf ? .7 : 1), .0002, .004); /* the crack */
      nz(c, x, t, 'bandpass', 3200, 2400, 1.2, .55 * a * (pf ? .8 : 1), .0003, .012);
      const f0 = 1780 * fl * rr(.985, 1.015), R4 = pf ? [1, 2.003, 3.01, 4.02] : [1, 1.93, 2.62, 3.4], G4 = [.36, .24, .13, .08], T4 = [.2, .15, .11, .08];
      for (let i = 0; i < 4; i++) mode(f0 * R4[i], G4[i] * a * (.5 + .5 * q), T4[i] * md * (pf ? 1.35 : 1), i < 2 ? 22 : 0);
      tone(c, x, t, 900 * fl, 600, .14 * a, .0004, .02); /* the pop of the ball on the face */
      tone(c, x, t, 170, 90, (.2 + (pf ? .06 : 0)) * a, .0008, .035); /* a light thump */
      if (pf) nz(c, x, t, 'bandpass', 1100, 900, 2, .16 * a, .001, .05); /* perfect: a warm body under the ring */
      if (q > .5) nz(c, x, t + .015, 'bandpass', 6000, 3000, 1.5, .05 * a * q, .015, .25); /* the air after it */
    } else if (V === 'b') { /* hollow tonk */
      nz(c, x, t, 'highpass', 2200, 0, .7, .5 * a * (pf ? .7 : 1), .0002, .0045);
      nz(c, x, t, 'bandpass', 2800, 2000, 1.1, .5 * a * (pf ? .8 : 1), .0003, .014);
      const f0 = 1290 * fl * rr(.985, 1.015), R4 = [1, 2.95, 4.9, 6.8], G4 = [.48, .26, .13, .06], T4 = [.16, .12, .09, .06];
      for (let i = 0; i < 4; i++) mode(f0 * R4[i], G4[i] * a * (.5 + .5 * q), T4[i] * md * (pf ? 1.3 : 1), 18);
      if (pf) mode(f0 * 2.002, .18 * a, .14, 0); /* perfect: the even overtone fills it out, sweeter */
      tone(c, x, t, 780 * fl, 520, .16 * a, .0004, .025);
      tone(c, x, t, 190, 100, (.22 + (pf ? .07 : 0)) * a, .0008, .04);
      nz(c, x, t, 'lowpass', 900, 400, .5, .12 * a, .0006, .03);
      if (q > .5) nz(c, x, t + .015, 'bandpass', 5200, 2600, 1.4, .05 * a * q, .015, .25);
    } else { /* 'c' tour crack */
      nz(c, x, t, 'bandpass', 2600 * W.f, 2000 * W.f, 1.2, 1.4 * a * (pf ? .8 : 1), .0003, .022); /* the broad crack, with body (WOOD_C: f) */
      nz(c, x, t, 'highpass', 3500 * W.f, 0, .7, .35 * a * (pf ? .7 : 1), .0002, .003);
      const f0 = 3350 * W.f * fl * rr(.985, 1.015), R3 = pf ? [1, 1.5, 2.0] : [1, 1.47, 2.21], G3 = [.22, .12, .07], T3 = [.09, .07, .05];
      for (let i = 0; i < 3; i++) mode(f0 * R3[i], G3[i] * W.ring * a * (.5 + .5 * q), T3[i] * W.rd * md * (pf ? 1.5 : 1), 0);
      if (W.turf && TURFY[s.lie] && s.lie !== 'tee') { nz(c, x, t + .011, 'lowpass', 440, 170, .6, .22 * W.turf * a, .003, .1); nz(c, x, t + .013, 'bandpass', 1800, 1200, .8, .08 * W.turf * a, .008, .13); } /* WOOD_C: the hybrid takes a little turf, like an iron */
      tone(c, x, t, 240, 130, (.16 + (pf ? .05 : 0)) * a, .0006, .03); /* the punch (high enough for a phone) */
      nz(c, x, t, 'bandpass', 800, 600, 1, .3 * a, .0004, .02);
      if (pf) nz(c, x, t, 'bandpass', 520, 400, 1.4, .18 * a, .001, .045); /* perfect: a fuller low-mid */
      if (q > .5) nz(c, x, t + .01, 'bandpass', 5000 * W.f, 2500 * W.f, 1.3, .06 * W.air * a * q, .01, .3); /* WOOD_C: air */
    }
    if (mis > 0) { /* toe / heel: a thin sharp click (past the roll-off), a hollow clunk and a short buzz of the head */
      nz(c, shape(c, vox(c, o, D.g * W.g * (1 + (D.mf - 1) * mis), 0, 0)), t, 'highpass', 4200, 0, .7, .22 * a * mis, .0002, .003);
      tone(c, x, t, 330, 240, .2 * a * mis, .0005, .03);
      tone(c, x, t, 1420 * fl, 0, .07 * a * mis, .0005, .08); tone(c, x, t, 1462 * fl, 0, .07 * a * mis, .0005, .08);
    }
    if (s.lie && s.lie !== 'tee' && s.lie !== 'sand') nz(c, x, t + .004, 'bandpass', 1500, 1000, .6, .07 * a, .006, .09); /* off the deck: swept off the turf (as v875) */
  }
  let ivO = null, pvO = null; /* IRON_V / PUTT_V: render's overrides (listening only) */
  const IRV = { /* IRON_V: each candidate's full-swing voice; g / pf: level and perfect trim (post-clipper); cg, bg, sg: chip, blade, bunker levels; hot: drive into the clipper */
    a: { cf: 3300, cq: 1.5, ca: .9, cd: .014, e: .6, p0: 1250, pa: .14, bf: 2000, bq: 3, ba: .3, bd: .03, uf: 250, ua: .16, ma: .2, hot: 1, tick: 0, g: .96, pf: 1.06, cg: 2.38, bg: 1.16, sg: 1.02 },
    b: { cf: 2900, cq: 1.0, ca: 1.1, cd: .018, e: .45, p0: 1500, pa: .2, bf: 1600, bq: 1.6, ba: .35, bd: .025, uf: 230, ua: .2, ma: .25, hot: 1.8, tick: 0, g: .59, pf: 1.03, cg: 2.38, bg: 1.16, sg: 1.02 },
    c: { cf: 2700, cq: 1.2, ca: 1.2, cd: .016, e: .35, p0: 1100, pa: .1, bf: 2200, bq: 2, ba: .15, bd: .02, uf: 240, ua: .16, ma: .3, hot: 1, tick: 1, g: .89, pf: 1.06, cg: 2.38, bg: 1.16, sg: 1.02 } };
  function iron(c, o, t, s, V) { /* IRON_V: irons and wedges (full, bunker, chips/pitches/flops, blade, chunk) */
    const D = IRV[V], m = s.mode || 'full', q = K(s.q ?? 1, 0, 1), dull = 1 - q, P = K(s.p ?? 1, 0, 1.15), cl = s.club ?? 6, k = K((cl - 4) / 8, 0, 1), pf = s.tq === 'perfect' && q > .9;
    const grass = s.lie === 'rough' || s.lie === 'deep' ? (s.lie === 'deep' ? 1 : .6) : s.lie === 'pine' ? .4 : s.lie === 'fescue' ? 1.3 : 0, turf = TURFY[s.lie] && cl >= 3 && s.lie !== 'tee';
    if (m === 'sand' || (s.lie === 'sand' && m !== 'full' && m !== 'power')) { /* the bunker: a crisp clip through the sand, its thump (with a body a phone plays) and the spray */
      const a = .55 + .45 * Math.min(1, P), x = vox(c, o, D.sg * a, 0, 0);
      nz(c, x, t, 'bandpass', 2300, 1700, .9, .3, .0004, .014);
      nz(c, x, t, 'lowpass', 520, 200, .5, .4, .004, .12); nz(c, x, t, 'bandpass', 700, 450, 1, .22, .004, .08);
      nz(c, x, t, 'bandpass', 1700, 900, .55, .42, .016, .32); nz(c, x, t + .02, 'highpass', 3600, 2600, .4, .08, .05, .4);
      return;
    }
    if (m === 'chip' || m === 'pitch' || m === 'flop') {
      const a = (m === 'chip' ? .5 : .62) * (.4 + .6 * Math.min(1, P));
      if (s.flub === 'blade') { /* caught thin: a thin, harsh click and clank, no turf */
        const x = shape(c, vox(c, o, D.bg, 0, 0)); nz(c, x, t, 'highpass', 3200, 0, .5, .5 * a, .0003, .008); nz(c, x, t, 'bandpass', 3300, 2900, 2.2, .7 * a, .0004, .04); nz(c, x, t, 'bandpass', 1650, 0, 3, .3 * a, .0004, .03); tone(c, x, t, 2950, 0, .1 * a, .0004, .06); tone(c, x, t, 4650, 0, .05 * a, .0004, .045);
        return;
      }
      const x = vox(c, o, D.cg, 0, 0), mu = s.flub === 'chunk' ? .3 : 1 - grass * .35;
      nz(c, x, t, 'highpass', 4000, 0, .6, .22 * a * mu, .0002, .003);
      nz(c, x, t, 'bandpass', (D.cf + 500) * (1 - .08 * dull), 0, 1.4, .55 * a * mu * (.55 + .45 * q), .0003, .012); /* the click */
      tone(c, x, t, 1150, 800, .11 * a * mu, .0004, .02); nz(c, x, t, 'bandpass', 760, 560, 1.1, .16 * a, .0004, .018); /* the pop, and a body a phone plays */
      tone(c, x, t, 270, 160, .06 * a, .001, .03);
      if (s.flub === 'chunk') { nz(c, x, t + .004, 'lowpass', 420, 150, .6, .7 * a, .003, .16); nz(c, x, t + .01, 'bandpass', 1500, 900, .7, .22 * a, .012, .2); }
      else if (turf || grass) { nz(c, x, t + .006, 'bandpass', 1500, 1100, .7, .11 * a, .006, .07); if (grass) nz(c, x, t + .002, 'bandpass', 2700, 1800, .6, .12 * a * grass, .012, .14); }
      return;
    }
    const a = (.48 + .52 * Math.min(1, P)) * (P > 1 ? 1.05 : 1), mu = 1 - grass * .4, br = 1 + .1 * (1 - k) - .06 * k, th = .8 + .4 * k, h = D.hot * a; /* br: long irons brighter; th: wedges heavier */
    const x = shape(c, vox(c, o, D.g * (pf ? D.pf : 1) * (1 + .25 * Math.min(1, grass)), grass ? 5600 - 1600 * Math.min(1, grass) : q < .7 ? 2500 + 9000 * q : 0, 0)); /* rough: the grass muffles it; off-centre: duller */
    nz(c, x, t, 'highpass', 3200 * br, 0, .6, D.e * h * mu * (.4 + .6 * q) * (pf ? .65 : 1), .0002, .0025); /* the edge */
    nz(c, x, t, 'bandpass', D.cf * br * (1 - .1 * dull), D.cf * br * .8, D.cq, D.ca * h * mu * (.5 + .5 * q) * (pf ? .85 : 1), .0003, D.cd); /* the crack */
    tone(c, x, t, D.p0 * br, D.p0 * br * .6, D.pa * h * mu, .0004, .02); /* the pop */
    nz(c, x, t, 'bandpass', D.bf * br, 0, D.bq, D.ba * h * th, .0004, D.bd * (pf ? 1.3 : 1)); /* the dense body (no ring) */
    if (D.tick) { tone(c, x, t, 3900 * br, 0, .05 * q * h * mu, .0004, .012); tone(c, x, t, (pf ? 5850 : 5600) * br, 0, .03 * q * h * mu, .0004, .01); }
    tone(c, x, t, D.uf * (1 - .08 * k), D.uf * .55, D.ua * h * th * (1 + .5 * dull), .0006, .028); /* the punch */
    nz(c, x, t, 'bandpass', 820, 600, .9, D.ma * h * th, .0004, .02); /* a body a phone plays */
    if (pf) nz(c, x, t, 'bandpass', 600, 480, 1.3, .16 * h, .001, .045); /* perfect: a warm low-mid, fuller */
    if (s.lie === 'sand') nz(c, x, t + .006, 'bandpass', 1700, 1100, .55, .14 * a, .012, .2); /* picked clean from a fairway bunker */
    else if (turf) { /* then the turf: a thump (and its mid for a phone) and a tearing "chk"; wedges take more */
      nz(c, x, t + .011, 'lowpass', 480, 170, .6, (.24 + .2 * k) * h * (1 + .6 * dull), .003, .1); nz(c, x, t + .012, 'bandpass', 620, 420, 1, (.1 + .08 * k) * h, .003, .05);
      nz(c, x, t + .013, 'bandpass', 1900, 1250, .8, (.08 + .07 * k) * h, .008, .13);
    }
    if (grass) nz(c, x, t + .002, 'bandpass', 2700, 1700, .6, .14 * grass * a, .012, .18); /* rough: grass whipping round the hosel */
  }
  const PUT = { a: { g: 1.08 }, b: { g: 1.1 }, c: { g: 1.16 } }; /* PUTT_V: each candidate's level */
  function puttV(c, o, t, s, V) { /* PUTT_V: the putter. pa: pace, gently: a tap softer and duller, a lag firmer and a touch brighter */
    const pa = K((s.v ?? 2.5) / 5, .15, 1), lo = s.tq === 'off' ? .94 : 1, x = vox(c, o, PUT[V].g * (.3 + .7 * pa), 2400 + 5000 * pa, 0);
    if (V === 'a') { /* insert: a mellow knock, soft noise, no top */
      tone(c, x, t, 1120 * lo * rr(.98, 1.02), 0, .17, .0006, .045); nz(c, x, t, 'bandpass', 1600 * lo, 0, 1.2, .6, .0004, .014); tone(c, x, t, 2240 * lo, 0, .03, .0004, .02); tone(c, x, t, 330, 230, .08, .001, .035);
    } else if (V === 'b') { /* milled: a touch crisper */
      tone(c, x, t, 1180 * lo * rr(.98, 1.02), 0, .18, .0005, .04); nz(c, x, t, 'bandpass', 2000 * lo, 0, 1.5, .5, .0003, .01); nz(c, x, t, 'highpass', 3000, 0, .6, .08, .0002, .002); tone(c, x, t, 2480 * lo, 0, .04, .0004, .018); tone(c, x, t, 300, 210, .07, .001, .03);
    } else { /* broadcast tock (the C family) */
      nz(c, x, t, 'bandpass', 1700 * lo, 1300 * lo, 1.1, .6, .0003, .012); tone(c, x, t, 1050 * lo * rr(.98, 1.02), 0, .16, .0005, .035); nz(c, x, t, 'bandpass', 650, 520, 1, .2, .0004, .02); tone(c, x, t, 2200 * lo, 0, .025, .0004, .012); tone(c, x, t, 320, 220, .06, .001, .03);
    }
  }
  /* ---------- the strike ----------
     s = { club (index into CLUBS), mode, lie, p (meter, 1 = full), q (0..1 strike quality: 1 = flush), tq ('perfect' | 'good' | 'off'), flub ('blade' | 'chunk' | null), wood, v (putt pace) } */
  const TURFY = { fairway: 1, tee: 1, fringe: 1, rough: 1, deep: 1, fescue: 1 };
  function strike(c, o, t, s) {
    const m = s.mode || 'full', q = K(s.q ?? 1, 0, 1), dull = 1 - q, P = K(s.p ?? 1, 0, 1.15);
    { const IV = ivO || IRON_V, PV = pvO || PUTT_V; /* IRON_V / PUTT_V */
      if (m === 'putt') { if (PV && PUT[PV]) { puttV(c, o, t, s, PV); return; } }
      else if (IV && IRV[IV] && (m === 'sand' || m === 'chip' || m === 'pitch' || m === 'flop' || (s.lie === 'sand' && m !== 'full' && m !== 'power') || !(s.wood || (s.club ?? 6) <= 3))) { iron(c, o, t, s, IV); return; } }
    if (m === 'putt') { /* a soft, muted "tock": a short mid knock, barely any ring; louder with pace */
      const a = K((s.v ?? 2.5) / 5, .4, 1) * (s.tq === 'off' ? .85 : 1), lo = s.tq === 'off' ? .94 : 1, x = vox(c, o, (.7 + .3 * a) * (SND_BAL && SND_BAL.putt || 1), 0, 0); /* SND_BAL */
      nz(c, x, t, 'bandpass', 1500 * lo, 0, 1.1, .5 * a, .0004, .016);
      tone(c, x, t, 1040 * lo * rr(.98, 1.02), 0, .18 * a, .0006, .045);
      tone(c, x, t, 2230 * lo, 0, (s.tq === 'off' ? .025 : .05) * a, .0004, .02);
      tone(c, x, t, 330, 210, .12 * a, .001, .04);
      return;
    }
    if (m === 'sand' || (s.lie === 'sand' && m !== 'full' && m !== 'power')) { /* explosion: a muffled clip, the thump of the sand and a sandy "pfff" spraying out */
      const a = .55 + .45 * Math.min(1, P), x = vox(c, o, 1.25 * a * (SND_BAL && SND_BAL.sand || 1), 0, 0); /* SND_BAL */
      nz(c, x, t, 'lowpass', 1500, 900, .6, .32, .0006, .03);
      tone(c, x, t, 150, 80, .2, .002, .08);
      nz(c, x, t, 'lowpass', 520, 200, .5, .45, .004, .14);
      nz(c, x, t, 'bandpass', 1500, 850, .55, .42, .016, .34);
      nz(c, x, t + .02, 'highpass', 3600, 2600, .4, .1, .05, .42);
      return;
    }
    const short = m === 'chip' || m === 'pitch' || m === 'flop';
    const turf = TURFY[s.lie] && (s.club ?? 6) >= 3 && s.lie !== 'tee', grass = s.lie === 'rough' || s.lie === 'deep' ? (s.lie === 'deep' ? 1 : .6) : s.lie === 'pine' ? .4 : s.lie === 'fescue' ? 1.3 : 0;
    if (short) { /* chips, pitches and flops: a softer, shorter click, a brush of turf */
      const a = (m === 'chip' ? .5 : .62) * (.4 + .6 * Math.min(1, P)), x = vox(c, o, 1.8, 0, 0);
      if (s.flub === 'blade') { /* caught thin: a harsh metallic clank, no turf */
        nz(c, x, t, 'highpass', 3000, 0, .5, .5 * a, .0003, .01); nz(c, x, t, 'bandpass', 3300, 2900, 2.2, .7 * a, .0004, .05); tone(c, x, t, 2950, 0, .1 * a, .0004, .07); tone(c, x, t, 4650, 0, .05 * a, .0004, .05);
        return;
      }
      const mu = s.flub === 'chunk' ? .3 : 1 - grass * .35;
      nz(c, x, t, 'highpass', 4200, 0, .5, .32 * a * mu, .0003, .006);
      nz(c, x, t, 'bandpass', 3600 * (1 - .1 * dull), 0, 1.3, .55 * a * mu * (.55 + .45 * q), .0004, .016);
      tone(c, x, t, 270, 150, .13 * a, .001, .035);
      if (s.flub === 'chunk') { nz(c, x, t + .004, 'lowpass', 420, 150, .6, .7 * a, .003, .16); nz(c, x, t + .01, 'bandpass', 1500, 900, .7, .22 * a, .012, .2); }
      else if (turf || grass) { nz(c, x, t + .006, 'bandpass', 1500, 1100, .7, .11 * a, .006, .07); if (grass) nz(c, x, t + .002, 'bandpass', 2700, 1800, .6, .12 * a * grass, .012, .14); }
      return;
    }
    const cl = s.club ?? 6, a = (.48 + .52 * Math.min(1, P)) * (P > 1 ? 1.05 : 1);
    if (DRIVER_V !== null || dvO) { const V = dvO || DRIVER_V; if ((cl === 0 || (V === 'c' && (s.wood || cl <= 3))) && DRV[V]) { driver(c, o, t, s, V); return; } /* (WOOD_C: with 'c', the woods and hybrid too) */ } /* DRIVER_V: the driver's candidates */
    if (s.wood || cl <= 3) { /* driver, woods, hybrid: a crisp, hollow "tink-thwack": sharp click, a 3-6 kHz metallic ring dying in ~80 ms, a low body thump */
      const k = cl / 3, f0 = (3150 + 750 * k) * (1 - .08 * dull) * rr(.985, 1.015), ring = (.2 - .055 * k) * (.15 + .85 * q) * a, rd = (.12 - .045 * k) * (.45 + .55 * q);
      const x = shape(c, vox(c, o, .85, q < .7 ? 2500 + 9000 * q : 0, 0)); /* off the toe or heel: lower, shorter ring and a duller top. shape: a soft clipper, the "compressed" thwack */
      nz(c, x, t, 'highpass', 1800, 0, .7, .95 * a * (.45 + .55 * q), .0002, .0045); /* the crisp edge: a 2-3 ms snap */
      nz(c, x, t, 'bandpass', 2600, 1700, 1.2, .6 * a * (.6 + .4 * q), .0003, .03);
      tone(c, x, t, 1050, 520, .24 * a * (.6 + .4 * q), .0005, .028); nz(c, x, t, 'bandpass', 1250, 0, 1.6, .5 * a, .0004, .035); /* the thwack: the ball squashing on the face, a short falling mid "pop" */
      const PR = [[1, 1, 1], [1.47, .6, .72], [2.09, .38, .5], [2.76, .2, .34]];
      for (const [r, g, d] of PR) tone(c, x, t, f0 * r, f0 * r * .992, ring * g, .0004, rd * d);
      tone(c, x, t, 150, 60, (.34 + .2 * dull) * a, .0008, .065);
      nz(c, x, t, 'lowpass', 700, 280, .5, (.26 + .2 * dull) * a, .0008, .045);
      if (q > .5) nz(c, x, t + .01, 'bandpass', 5200, 2600, 2, .05 * a * q, .02, .22); /* the ball tearing away */
      if (s.lie && s.lie !== 'tee' && s.lie !== 'sand') nz(c, x, t + .004, 'bandpass', 1500, 1000, .6, (.07 + .1 * grass) * a, .006, .09); /* swept off the turf */
      if (grass) nz(c, x, t + .002, 'bandpass', 2600, 1700, .6, .12 * grass * a, .012, .16);
      return;
    }
    /* irons and wedges: a tighter, crisper "click-chunk": a bright compressed click, very little ring, then the turf (ball first, then ground) */
    const k = K((cl - 4) / 8, 0, 1), mu = 1 - grass * .4, x = shape(c, vox(c, o, .82 - .18 * k, q < .7 ? 2500 + 9000 * q : 0, 0));
    nz(c, x, t, 'highpass', 2800, 0, .6, .85 * a * mu * (.4 + .6 * q), .0002, .004); /* the crisp edge */
    nz(c, x, t, 'bandpass', (3300 + 700 * k) * (1 - .12 * dull), 0, 1.5, .62 * a * mu * (.5 + .5 * q), .0003, .02);
    tone(c, x, t, 1300, 700, .17 * a * mu * (.5 + .5 * q), .0004, .022); nz(c, x, t, 'bandpass', 1700, 0, 1.6, .4 * a * mu, .0003, .028); /* the compressed thwack */
    tone(c, x, t, 2600 * (1 + .12 * k), 0, .07 * q * a * mu, .0004, .032);
    tone(c, x, t, 4150 * (1 + .1 * k), 0, .04 * q * a * mu, .0004, .02);
    tone(c, x, t, 220, 105, .25 * a * (1 + .6 * dull), .0008, .045);
    if (s.lie === 'sand') nz(c, x, t + .006, 'bandpass', 1700, 1100, .55, .14 * a, .012, .2); /* picked clean from a fairway bunker: a little sand hiss */
    else if (turf) { /* the divot: a low turf thump just after the click and a short tearing "chk" */
      const tf = (.26 + .14 * k) * a * (1 + .7 * dull);
      nz(c, x, t + .011, 'lowpass', 400, 160, .6, tf, .003, .11);
      nz(c, x, t + .013, 'bandpass', 1800, 1200, .8, (.08 + .06 * k) * a, .008, .15);
    }
    if (grass) nz(c, x, t + .002, 'bandpass', 2700, 1700, .6, .14 * grass * a, .012, .18); /* rough: grass whipping round the hosel */
  }

  /* ---------- the ball hitting the ground (or a tree, water, the path): L = surface, s = 0..1 how hard ---------- */
  function land(c, o, t, L, s) {
    s = K(s, .04, 1);
    if (L === 'water') { /* a splash: a slap, the body of the splash, a bubble and a few droplets falling back */
      if (SND_BAL && SND_BAL.water) s *= SND_BAL.water; /* SND_BAL */
      nz(c, o, t, 'bandpass', 1100, 700, .9, .55 * s, .001, .09);
      nz(c, o, t, 'lowpass', 4000, 650, .5, .5 * s, .004, .6);
      tone(c, o, t, 140, 70, .2 * s, .002, .1);
      tone(c, o, t + .035, 320, 680, .1 * s, .005, .12);
      for (let i = 0; i < 7; i++) { const f = rr(1300, 3200); tone(c, o, t + rr(.09, .55), f, f * 1.35, rr(.02, .05) * s, .002, .03); }
      return;
    }
    if (L === 'trees') { /* a woody "tock" off a branch, then the leaves rustling */
      nz(c, o, t, 'highpass', 3000, 0, .5, .2 * s, .0003, .006);
      nz(c, o, t, 'bandpass', 950, 0, 5, 1.1 * s, .0006, .075);
      tone(c, o, t, 650, 560, .2 * s, .0006, .07);
      tone(c, o, t, 1430, 0, .07 * s, .0006, .035);
      nz(c, o, t + .02, 'highpass', 2600, 0, .5, .05 * s, .04, .45);
      for (let i = 0; i < 10; i++) nz(c, o, t + .01 + rr(0, .38) * (i + 1) / 10, 'bandpass', rr(3200, 6500), 0, 1.2, rr(.04, .1) * s, .004, rr(.03, .07));
      return;
    }
    if (L === 'scrub') { /* Hunt 9's ravine / bluff scrub: crashing into bushes, no splash */
      nz(c, o, t, 'lowpass', 600, 250, .6, .25 * s, .002, .08);
      nz(c, o, t + .01, 'highpass', 2200, 0, .5, .07 * s, .03, .5);
      for (let i = 0; i < 12; i++) nz(c, o, t + rr(0, .45) * (i + 1) / 12, 'bandpass', rr(2500, 6000), 0, 1.1, rr(.05, .12) * s, .004, rr(.03, .08));
      return;
    }
    if (L === 'path') { /* cart path: a hard click-clack (noise-excited resonances) */
      nz(c, o, t, 'highpass', 2600, 0, .5, .45 * s, .0003, .008);
      nz(c, o, t, 'bandpass', 2150, 0, 14, 2 * s, .0004, .05);
      nz(c, o, t, 'bandpass', 3450, 0, 12, 1.2 * s, .0004, .04);
      tone(c, o, t, 830, 0, .1 * s, .0004, .03);
      tone(c, o, t, 160, 110, .2 * s, .001, .035);
      return;
    }
    if (L === 'sand') { /* a soft "pff" */
      nz(c, o, t, 'bandpass', 1150, 700, .6, .36 * s, .006, .17);
      nz(c, o, t, 'lowpass', 400, 200, .5, .3 * s, .002, .09);
      nz(c, o, t + .006, 'highpass', 3500, 0, .4, .06 * s, .012, .2);
      return;
    }
    if (L === 'green') { /* firm "thup": a tighter low knock with a little skin click */
      tone(c, o, t, 180, 98, .4 * s, .0008, .06);
      nz(c, o, t, 'lowpass', 1400, 450, .7, .42 * s, .0005, .045);
      nz(c, o, t, 'bandpass', 2300, 0, 1.5, .12 * s, .0003, .012);
      if (LAND_PHONE) nz(c, o, t, 'bandpass', LAND_PHONE.f * 1.15, LAND_PHONE.f * .8, .8, LAND_PHONE.g * s, .0006, .04); /* LAND_PHONE: a phone-speaker knock */
      return;
    }
    if (L === 'fringe') { tone(c, o, t, 155, 85, .36 * s, .001, .065); nz(c, o, t, 'lowpass', 950, 300, .6, .42 * s, .001, .065); nz(c, o, t + .006, 'bandpass', 2800, 0, .7, .04 * s, .01, .08); if (LAND_PHONE) nz(c, o, t, 'bandpass', LAND_PHONE.f, LAND_PHONE.f * .75, .8, LAND_PHONE.g * .9 * s, .0008, .05); /* LAND_PHONE */ return; }
    if (L === 'pine') { /* pine straw: crunchy needles over a soft thump */
      nz(c, o, t, 'lowpass', 420, 180, .5, .4 * s, .002, .08);
      for (let i = 0; i < 7; i++) nz(c, o, t + rr(0, .08), 'bandpass', rr(2800, 5200), 0, 1.6, rr(.15, .3) * s, .002, .025);
      return;
    }
    if (FESCUE && L === 'fescue') { /* fescue: a muffled, swishy landing: a soft low thump and a long brush of tall grass */
      nz(c, o, t, 'lowpass', 260, 120, .7, .2 * s, .003, .12); tone(c, o, t, 88, 50, .09 * s, .001, .08);
      nz(c, o, t + .008, 'bandpass', 2100, 1300, .5, .1 * s, .035, .34); nz(c, o, t + .02, 'highpass', 3800, 2600, .5, .03 * s, .05, .3);
      return;
    }
    const rough = L === 'rough' || L === 'ob' ? 1 : L === 'deep' ? 2 : 0; /* fairway / tee: a soft thud; rough softer and grassier; deep rough softer still */
    nz(c, o, t, 'lowpass', [540, 400, 300][rough], [170, 150, 130][rough], .8, [.55, .44, .3][rough] * s, .002, [.1, .11, .12][rough]);
    tone(c, o, t, [122, 108, 96][rough], [62, 60, 55][rough], [.34, .24, .15][rough] * s, .001, .085);
    if (!rough) nz(c, o, t, 'bandpass', 1600, 0, 1, .06 * s, .0004, .016);
    else nz(c, o, t + .004, 'bandpass', [0, 3000, 2600][rough], 1900, .6, [0, .07, .08][rough] * s, .012, [0, .14, .2][rough]);
    if (LAND_PHONE) nz(c, o, t, 'bandpass', LAND_PHONE.f * [1, .9, .8][rough], LAND_PHONE.f * [.75, .7, .65][rough], .8, LAND_PHONE.g * [1, .8, .6][rough] * s, .001, [.05, .055, .06][rough]); /* LAND_PHONE: fairway / rough / deep: a phone-speaker knock, softer in the rough */
  }
  /* ---------- PIN_CAM_SND: the pin cam's slow-motion landing ---------- */
  function slowed(p, fn) { TS.f = p; TS.d = Math.pow(p, -.85); try { fn(); } finally { TS.f = TS.d = 1; } }
  function slowLand(c, o, t, L, s, p) {
    const A = PIN_CAM_SND; slowed(p, () => land(c, o, t, L, s));
    if (L === 'water' || L === 'trees' || L === 'scrub') return;
    tone(c, o, t, 64, 32, A.sub * s, .004, 1.05); /* the weight: a sub drop under the knock */
    nz(c, o, t, 'lowpass', 340, 70, .7, A.air * s, .01, .75); /* the air it pushes out */
    nz(c, o, t, 'bandpass', 760, 380, 1.2, A.mid * s, .003, .24); /* a mid-range body, so a phone speaker (nothing much under 200 Hz) still hears a big knock */
    const echo = () => { for (const [dt, g, lp] of A.echo) { const y = vox(c, o, g, lp, 0); slowed(p, () => land(c, y, t + dt, L, s)); } }; /* room: softer, darker repeats */
    if (c === ac) setTimeout(() => { try { if (on && ac === c) echo(); } catch (e) {} }, 0); else echo(); /* (built a task later, like the flame: the touch-down frame only pays for the knock; the first repeat is 130 ms off) */
  }
  function swell(c, o, t, len) { /* a rising breath of air that ends on the touch-down */
    const A = PIN_CAM_SND; nz(c, o, t, 'bandpass', 240, 1700, .8, A.swell, len, .05); nz(c, o, t + len * .3, 'highpass', 2400, 5200, .5, A.swell * .35, len * .7, .04);
  }
  const pcP = S => PIN_CAM_SND && S && S.pc && S.pc.on && !S.pc.skip && S.pc.r < .98 ? Math.max(PIN_CAM2 ? PIN_CAM2.sndFloor : 0, Math.pow(S.pc.r, PIN_CAM_SND.k)) : 0; /* (PIN_CAM2: no lower than sndFloor) */ /* the slow-motion pitch now, or 0 */
  /* ---------- the cup: a hollow plastic knock as it drops, then a quick rattle settling ---------- */
  function cup(c, o, t, s) {
    const hit = (tt, g) => { nz(c, o, tt, 'bandpass', 1500 * rr(.93, 1.07), 0, 3, .55 * g, .0004, .045); tone(c, o, tt, 820 * rr(.97, 1.03), 0, .16 * g, .0005, .055); tone(c, o, tt, 1710, 0, .05 * g, .0005, .03); tone(c, o, tt, 235, 165, .2 * g, .001, .05); };
    s = K(s ?? 1, .4, 1); hit(t, s); nz(c, o, t, 'lowpass', 600, 0, .5, .22 * s, .001, .035);
    let tt = t, dt = .075, g = s * .62; for (let i = 0; i < 5; i++) { tt += dt * rr(.92, 1.08); hit(tt, g); dt *= .72; g *= .58; }
    tone(c, o, tt + .03, 200, 170, .05 * s, .002, .06);
  }
  function lip(c, o, t, s) { if (SND_BAL && SND_BAL.lip) s *= SND_BAL.lip; /* SND_BAL */ nz(c, o, t, 'bandpass', 1750, 0, 4, .4 * s, .0004, .03); tone(c, o, t, 900, 0, .07 * s, .0005, .035); tone(c, o, t, 240, 0, .06 * s, .001, .03); }

  /* ---------- birds: one oscillator + one gain per call (two with a vibrato), every note drawn on the same two automation lanes ---------- */
  function bird(c, o, t, kind, pan, vol) {
    if (BIRD_BAL && BIRD_BAL[kind]) vol *= BIRD_BAL[kind]; /* BIRD_BAL: the birds evened out */
    const P = kind !== 'thrush' ? plGet(c, o, vol, pan) : null; /* BIRD_POOL (the thrush's echo hangs off its gain: made fresh) */
    const x = P ? P.x : vox(c, o, vol, 0, pan), s = c.createOscillator(), g = P ? P.g : c.createGain(), F = s.frequency, A = g.gain; s.type = 'sine'; s.connect(g); if (!P) g.connect(x);
    A.setValueAtTime(0, t); F.setValueAtTime(3000, t); let te = t;
    const note = (t0, f0, f1, dur, a, at, rel, lin) => { F.setValueAtTime(f0, t0); if (lin) F.linearRampToValueAtTime(f1, t0 + dur); else F.exponentialRampToValueAtTime(f1, t0 + dur); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + at); A.setValueAtTime(a, t0 + dur - rel); A.linearRampToValueAtTime(0, t0 + dur); te = Math.max(te, t0 + dur); };
    if (kind === 'chick') { /* chickadee "fee-bee": two pure whistles, the second a step lower (sometimes "fee-bee-ee") */
      const f = rr(3900, 4150); note(t, f, f * .985, rr(.26, .32), .9, .04, .07, 1); const t2 = te + rr(.05, .08); note(t2, f * .885, f * .875, rr(.22, .28), .75, .03, .07, 1);
      if (R() < .35) note(te + .02, f * .885, f * .87, .12, .45, .02, .05, 1);
    } else if (kind === 'trill') { /* a sparrow/junco-ish trill: a quick run of falling chips */
      const n = 9 + (R() * 8 | 0), dt = rr(.055, .07), f = rr(5200, 6200); for (let i = 0; i < n; i++) note(t + i * dt, f * (1 - i * .004), f * .72, .028, .55 * (i < 2 ? .6 + .2 * i : 1) * (1 - i / n * .3), .004, .012);
    } else if (kind === 'card') { /* cardinal: a run of slurred whistles, falling "cheer cheer cheer" or rising "birdy birdy" */
      const n = 3 + (R() * 3 | 0), up = R() < .4, dur = up ? rr(.11, .14) : rr(.14, .18), gap = rr(.07, .11); for (let i = 0; i < n; i++) { const t0 = t + i * (dur + gap); if (up) note(t0, 1900, 3900, dur, .7, .02, .03); else note(t0, 4300, 1900, dur, .75, .012, .04); }
    } else if (kind === 'sparrow') { /* song sparrow: three clear opening notes, a buzzy trill, then a jumble */
      const f = rr(2500, 3000); let t0 = t; for (let i = 0; i < 3; i++) { note(t0, f, f * .98, .07, .7, .008, .02); t0 += .07 + rr(.09, .13); }
      const ft = rr(4200, 5000), nt = 7 + (R() * 5 | 0); for (let i = 0; i < nt; i++) { note(t0, ft, ft * .8, .022, .55, .003, .008); t0 += .03; }
      t0 += .06; const nj = 3 + (R() * 3 | 0); for (let i = 0; i < nj; i++) { const a = rr(2000, 4000), d = rr(.05, .09); note(t0, a, a * rr(.8, 1.2), d, rr(.4, .7), .006, .02); t0 += d + rr(.02, .05); }
    } else if (kind === 'thrush') { /* wood thrush "ee-oh-lay": a soft "bup bup", three flute notes in a new order each time, a faint trill; with a forest echo */
      let t0 = t; if (R() < .6) for (let i = 0; i < 2; i++) { note(t0, 1500, 1400, .05, .3, .005, .02); t0 += .1; }
      const fs = [rr(1800, 2200), rr(2400, 2800), rr(3000, 3500)].sort(() => R() - .5); for (const f of fs) { const d = rr(.14, .19); note(t0, f, f * rr(1.01, 1.06), d, .8, .02, .05); t0 += d + rr(.03, .06); }
      const nt = 6 + (R() * 4 | 0); for (let i = 0; i < nt; i++) { const f = i % 2 ? rr(4400, 4800) : rr(5000, 5500); note(t0, f, f * .9, .018, .4, .003, .006); t0 += .024; }
      const dl = c.createDelay(.5), dg = c.createGain(); dl.delayTime.value = rr(.11, .16); dg.gain.value = .28; g.connect(dl); dl.connect(dg); dg.connect(x);
    } else if (kind === 'towhee') { /* eastern towhee "drink-your-tea": a high note, a low note, then a quick trill (sometimes just "drink-tea") */
      note(t, 2900, 2750, .11, .8, .008, .03); let t0 = t + .17; if (R() < .7) { note(t0, 1950, 1900, .09, .65, .008, .03); t0 += .15; }
      const f = rr(3500, 4200), n = 10 + (R() * 5 | 0), dt = rr(.045, .055); for (let i = 0; i < n; i++) note(t0 + i * dt, f, f * .85, .03, .6 * (1 - i / n * .35), .004, .01);
    } else { /* robin-ish warble: a few short rising/falling phrases with a fast flutter (FM) */
      const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = rr(32, 46); vg.gain.value = rr(60, 110); v.connect(vg); vg.connect(F);
      const n = 3 + (R() * 4 | 0); let t0 = t; for (let i = 0; i < n; i++) { const f = rr(2200, 3300), d = rr(.1, .16); note(t0, f, f * rr(.85, 1.18), d, rr(.5, .9), .015, .03); t0 += d + rr(.05, .13); }
      v.start(t); v.stop(te + .05);
    }
    s.start(t); s.stop(te + .05); if (P) P.free = te + .25; /* BIRD_POOL: silent (and its oscillator stopped) well before then */
    return te - t;
  }

  /* ---------- CD_GULLS: Clover Links' seaside calls, made here like the other birds (no recordings): a herring gull's "kyow" / laugh and a distant curlew's "cour-lee" ---------- */
  function gullCall(c, o, t, pan, vol, lp) { /* a buzzy, nasal sawtooth through two formants, its pitch flung up and falling away; one oscillator, one envelope, every note on the same lanes. Returns its length (s) */
    const x = vox(c, o, vol, lp, pan), s = c.createOscillator(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g2 = c.createGain(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain();
    s.type = 'sawtooth'; f1.type = f2.type = 'bandpass'; f1.frequency.value = rr(1500, 1800); f1.Q.value = 2.2; f2.frequency.value = rr(2900, 3400); f2.Q.value = 3.5; g2.gain.value = .55;
    s.connect(f1); f1.connect(g); s.connect(f2); f2.connect(g2); g2.connect(g); g.connect(x); v.frequency.value = rr(55, 80); vg.gain.value = rr(18, 34); v.connect(vg); vg.connect(s.frequency); /* (a little rasp) */
    const F = s.frequency, A = g.gain; A.setValueAtTime(0, t); F.setValueAtTime(700, t); let te = t;
    const note = (t0, fa, fb, fc, d, a) => { F.setValueAtTime(fa, t0); F.exponentialRampToValueAtTime(fb, t0 + d * .22); F.exponentialRampToValueAtTime(fc, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + Math.min(.03, d * .2)); A.setValueAtTime(a, t0 + d * .55); A.linearRampToValueAtTime(0, t0 + d); te = Math.max(te, t0 + d); };
    const f = rr(560, 680), r = R();
    if (r < .45) { /* the long call: a drawn-out "kyaaow", then a run of shorter ones, falling and fading */ let t0 = t; note(t0, f * 1.05, f * 1.9, f * 1.15, rr(.42, .55), 1); t0 = te + rr(.08, .14); const n = 2 + (R() * 4 | 0);
      for (let i = 0; i < n; i++) { const d = rr(.16, .22), k = 1 - i * .1; note(t0, f * 1.1 * k, f * 1.75 * k, f * 1.2 * k, d, .75 * (1 - i / (n + 1) * .6)); t0 = te + rr(.07, .12); } }
    else if (r < .8) { /* one or two plaintive "kyow"s */ note(t, f, f * 1.8, f * 1.1, rr(.3, .4), .9); if (R() < .6) note(te + rr(.25, .5), f * .97, f * 1.75, f * 1.05, rr(.28, .36), .7); }
    else { /* a quick "ha-ha-ha" */ let t0 = t; const n = 3 + (R() * 3 | 0); for (let i = 0; i < n; i++) { note(t0, f * 1.3, f * 1.6, f * 1.25, .1, .7 * (1 - i * .1)); t0 = te + rr(.05, .08); } }
    s.start(t); s.stop(te + .05); v.start(t); v.stop(te + .05); return te - t;
  }
  function curlewCall(c, o, t, pan, vol, lp) { /* the curlew: a clear, rising whistle "cour-lee", two or three times, or now and then its bubbling song (rising notes that run into a trill); far off: dull and with an echo off the water. Returns its length (s) */
    const x = vox(c, o, vol, lp, pan), s = c.createOscillator(), h = c.createOscillator(), hg = c.createGain(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(), dl = c.createDelay(.6), dg = c.createGain();
    s.type = h.type = 'sine'; hg.gain.value = .12; h.connect(hg); s.connect(g); hg.connect(g); g.connect(x); v.frequency.value = rr(5, 7); vg.gain.value = rr(12, 22); v.connect(vg); vg.connect(s.frequency); /* (a slow waver) */
    dl.delayTime.value = rr(.22, .32); dg.gain.value = .22; g.connect(dl); dl.connect(dg); dg.connect(x); /* the echo */
    const F = s.frequency, H = h.frequency, A = g.gain; A.setValueAtTime(0, t); F.setValueAtTime(1800, t); H.setValueAtTime(3600, t); let te = t;
    const note = (t0, fa, fb, d, a, at) => { for (const [P, k] of [[F, 1], [H, 2]]) { P.setValueAtTime(fa * k, t0); P.exponentialRampToValueAtTime(fb * k, t0 + d); } A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + d * (at || .3)); A.setValueAtTime(a, t0 + d * .7); A.linearRampToValueAtTime(0, t0 + d); te = Math.max(te, t0 + d); };
    const b = rr(1750, 1950);
    if (R() < .7) { const n = 2 + (R() < .5 ? 1 : 0); let t0 = t; for (let i = 0; i < n; i++) { note(t0, b, b * 1.12, rr(.26, .32), .7, .35); note(te + rr(.06, .1), b * 1.1, b * rr(1.42, 1.52), rr(.4, .5), 1, .25); t0 = te + rr(.45, .7); } }
    else { let t0 = t, d = .3; for (let i = 0; i < 6; i++) { note(t0, b * (1 + i * .05), b * (1.18 + i * .06), d, .55 + i * .07, .3); t0 = te + .07; d *= .86; } for (let i = 0; i < 12; i++) { const f = b * rr(1.5, 1.58); note(t0, f, f * .97, .045, .8 * (1 - i / 16), .3); t0 += .055; } }
    for (const z of [s, h, v]) { z.start(t); z.stop(te + .05); } return te - t;
  }
  const _gv = typeof THREE === 'object' ? new THREE.Vector3() : null;
  function seaCall() { /* CD_GULLS: a gull (from where one is flying, if one is about) or, less often, a far-off curlew, in place of the woodland birds on Clover Links. Same bus and gate as the birds */
    const Q = CD_GULLS.snd, t = ac.currentTime + .05, o = amb || bus;
    if (R() < Q.curlewP) { curlewCall(ac, o, t, rr(-.75, .75), Q.curlew, Q.curlewLp); N.curlew = (N.curlew || 0) + 1; return; }
    let pan = rr(-.6, .6), k = 1, lp = Q.gullLp; try { const L = CRITTERS.gulls; if (L && L.length && _gv) { const p = L[R() * L.length | 0], w = where(_gv.set(p.x, p.y, p.z)); pan = w.pan * 1.3; k = .55 + .45 * w.g; lp = Math.min(lp, w.lp); } } catch (e) {}
    const d = gullCall(ac, o, t, pan, Q.gull * k, lp); N.gull = (N.gull || 0) + 1;
    if (R() < Q.answer) gullCall(ac, o, t + d + rr(.4, 1.4), -pan * .7, Q.gull * k * rr(.55, .8), lp); /* now and then another answers */
  }

  /* ---------- nature: rare layers under the birds (each a few nodes; the crackle and the taps are drawn on one gain's automation) ---------- */
  function loopNoise(c, t, end) { const s = c.createBufferSource(); s.buffer = noise(c); s.loop = true; s.start(t, R() * 1.5); s.stop(end + .05); return s; }
  function windSoft(c, o, t, pan, p) { /* WIND_SOFT: a gust through the pines: low-passed noise (two in a row, the cutoff opening with the gust), a faint air on top only at the peak, one smooth envelope; level and brightness from the mph */
    const W = WIND_SOFT, mph = p && p.mph != null ? p.mph : 8, w = K((mph - 2) / 14, 0, 1), dur = p && p.dur || rr(1.5, 3.5), up = 1.6 + .6 * R(), dn = 2.6 + .8 * R(), L = up + dur + dn;
    const lvl = W.lvl * (.5 + .5 * w), P = plGet(c, o, lvl, pan), x = P ? P.x : vox(c, o, lvl, 0, pan), src = loopNoise(c, t, t + L); /* BIRD_POOL: x and E */
    const E = P ? P.g : c.createGain(), l1 = c.createBiquadFilter(), l2 = c.createBiquadFilter(), ab = c.createBiquadFilter(), ag = c.createGain();
    const n = Math.max(8, L * 30 | 0), ev = new Float32Array(n), fq = new Float32Array(n), ai = new Float32Array(n), p1 = rr(1.6, 2.6), p2 = rr(.7, 1.1), q1 = R() * 6.283, q2 = R() * 6.283, f0 = 240 + 80 * w, f1 = 560 + 520 * w, am = W.air * (.4 + .6 * w);
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * L, e = u < up ? .5 - .5 * Math.cos(Math.PI * u / up) : u < up + dur ? 1 : .5 + .5 * Math.cos(Math.PI * Math.min(1, (u - up - dur) / dn)), m = e * (1 + .16 * Math.sin(6.283 * u / p1 + q1) + .08 * Math.sin(6.283 * u / p2 + q2)); ev[i] = m; fq[i] = f0 + (f1 - f0) * Math.min(1, m); ai[i] = am * m * m; }
    ev[0] = ev[n - 1] = ai[0] = ai[n - 1] = 0;
    l1.type = l2.type = 'lowpass'; l1.Q.value = 1.1; l2.Q.value = .5; l1.frequency.setValueCurveAtTime(fq, t, L); l2.frequency.setValueCurveAtTime(fq, t, L);
    ab.type = 'bandpass'; ab.frequency.value = rr(2400, 3200); ab.Q.value = .8; ag.gain.setValueCurveAtTime(ai, t, L);
    src.connect(l1); l1.connect(l2); l2.connect(E); src.connect(ab); ab.connect(ag); ag.connect(E); if (!P) E.connect(x);
    E.gain.setValueCurveAtTime(ev, t, L); if (P) P.free = t + L + .3;
    return L;
  }
  function honkAt(c, o, t, v, lp, pan) { /* a goose's "ha-ronk" (TUT_SCENE / GEESE_ROAM): a buzzy tone through a nasal band; HONK_NASAL: and a second, higher one */
    const x = vox(c, o, v, lp, pan);
    const s = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); s.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 3.5; s.connect(f); f.connect(g); g.connect(x);
    if (HONK_NASAL) { const f2 = c.createBiquadFilter(), g2 = c.createGain(); f2.type = 'bandpass'; f2.frequency.value = HONK_NASAL.f; f2.Q.value = 5; g2.gain.value = HONK_NASAL.g; s.connect(f2); f2.connect(g2); g2.connect(g); }
    const F = s.frequency, A = g.gain, f0 = rr(330, 390); A.setValueAtTime(0, t);
    const note = (t0, a, b, d, v) => { F.setValueAtTime(a, t0); F.exponentialRampToValueAtTime(b, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(v, t0 + .025); A.setValueAtTime(v, t0 + d - .05); A.linearRampToValueAtTime(0, t0 + d); };
    note(t, f0 * .85, f0, .09, .5); note(t + .1, f0 * 1.05, f0 * .9, .2, .8); s.start(t); s.stop(t + .34);
  }
  function extra(c, o, t, s, force) { /* SND_TEE / SND_ZIP (proposals): built a task after the strike; times never in the past */
    const m = s.mode || 'full', full = m === 'full' || m === 'power', q = K(s.q ?? 1, 0, 1), a = .48 + .52 * Math.min(1, K(s.p ?? 1, 0, 1.15)), T = d => Math.max(t + d, c.currentTime + .004);
    if ((SND_TEE || force === true || force === 'tee') && full && s.lie === 'tee' && (s.wood || (s.club ?? 6) <= 3)) { /* the tee peg: a tiny wooden tick, then it tumbles in the grass a few feet away */
      const x = vox(c, o, 2.5, 0, rr(-.2, .2)); nz(c, x, T(.008), 'bandpass', 2300, 0, 6, .3, .0004, .02); tone(c, x, T(.008), 1750, 1600, .035, .0005, .025);
      const tl = T(rr(.38, .55)); nz(c, x, tl, 'bandpass', 2900, 0, 4, .09, .0004, .012); nz(c, x, tl + rr(.09, .14), 'bandpass', 3200, 0, 4, .04, .0004, .01);
    }
    if ((SND_ZIP || force === true || force === 'zip') && full && q > .45 && s.lie !== 'sand') { /* the ball leaving: an airy zip falling away over ~0.7 s */
      const x = vox(c, o, 1.4, 0, 0); nz(c, x, T(.012), 'bandpass', 4200, 1500, 2, .055 * a * q, .04, .7); nz(c, x, T(.012), 'bandpass', 950, 520, 1, .03 * a * q, .05, .45);
    }
  }
  function roll(c, o, t, S) { /* SND_ROLL (proposal): the putt rolling, a soft low rumble that follows the ball's speed (the roll plays back x2.7), until it stops or drops */
    const P = S.gnd.pts, sp = S.putt ? 2.7 : 1.25; let te = P[P.length - 1].t; for (const e of S.gnd.events) if (e.type === 'holed' || e.type === 'water') { te = Math.min(te, e.t); break; }
    const L = te / sp; if (L < .15 || P.length < 2) return; const n = Math.max(4, L * 40 | 0), g = new Float32Array(n), f = new Float32Array(n); let j = 1;
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * te; while (j < P.length - 1 && P[j].t < u) j++; const a = P[j - 1], b = P[j], v = Math.hypot(b.x - a.x, b.z - a.z) / Math.max(1e-4, b.t - a.t), k = K(v / 4, 0, 1); g[i] = Math.pow(k, .7) * Math.min(1, i / 3); f[i] = 260 + 700 * k; }
    g[n - 1] = 0;
    const x = vox(c, o, .042, 0, 0), src = loopNoise(c, t, t + L), b = c.createBiquadFilter(), A = c.createGain(); b.type = 'lowpass'; b.Q.value = 1.4; b.frequency.setValueCurveAtTime(f, t, L); A.gain.setValueCurveAtTime(g, t, L); src.connect(b); b.connect(A); A.connect(x);
  }
  function rollS(r) { /* (render only) a putt that starts at v0 yd/s and slows at dec yd/s/s, as rollPutt would hand it over */
    const pts = [], T = r.v0 / r.dec; for (let u = 0; u <= T + 1e-9; u += 1 / 120) pts.push({ t: u, x: r.v0 * u - .5 * r.dec * u * u, y: 0, z: 0 }); return { putt: true, gnd: { pts, events: r.holed ? [{ t: T * .97, type: 'holed' }] : [] } };
  }
  function nature(c, o, t, kind, pan, p) { /* returns its length (s) */
    if (kind === 'wind' && WIND_SOFT) return windSoft(c, o, t, pan, p); /* WIND_SOFT */
    if (kind === 'wind') { /* a gust through the pines: a slow low whoosh with a needle hiss on top, swelling and easing; p = { dur (the game gust's hold), mph } */
      const dur = p && p.dur || rr(1.5, 4), L = 1.2 + dur + 2.4, lvl = K(.03 + (p && p.mph || 10) * .0018, .03, .055), P = plGet(c, o, lvl, pan), x = P ? P.x : vox(c, o, lvl, 0, pan), src = loopNoise(c, t, t + L); /* BIRD_POOL: x and E */
      const b1 = c.createBiquadFilter(), m1 = c.createGain(), b2 = c.createBiquadFilter(), m2 = c.createGain(), E = P ? P.g : c.createGain();
      b1.type = 'bandpass'; b1.Q.value = .6; b1.frequency.setValueAtTime(260, t); b1.frequency.linearRampToValueAtTime(rr(500, 800), t + 1.2 + dur * .5); b1.frequency.linearRampToValueAtTime(280, t + L); m1.gain.value = 1;
      b2.type = 'bandpass'; b2.Q.value = .9; b2.frequency.setValueAtTime(rr(2200, 3000), t); m2.gain.value = .22;
      src.connect(b1); b1.connect(m1); m1.connect(E); src.connect(b2); b2.connect(m2); m2.connect(E); if (!P) E.connect(x);
      const A = E.gain; A.setValueAtTime(0, t); A.linearRampToValueAtTime(.8, t + 1.2); for (let k = t + 1.6; k < t + 1.2 + dur; k += .4) A.linearRampToValueAtTime(rr(.6, 1), k); A.linearRampToValueAtTime(0, t + L); if (P) P.free = t + L + .3;
      return L;
    }
    if (kind === 'leaves') { /* a breath of air through leaves: a crackly rustle that swells and fades */
      const d = rr(1.6, 3), n = d * 80 | 0, cv = new Float32Array(n), lv = rr(.05, .08) * (LEAVES_SOFT ? LEAVES_SOFT.g : 1), P = plGet(c, o, lv, pan), x = P ? P.x : vox(c, o, lv, 0, pan), src = loopNoise(c, t, t + d), b = c.createBiquadFilter(), A = P ? P.g : c.createGain(); /* BIRD_POOL: x and A */
      for (let i = 0; i < n; i++) cv[i] = Math.pow(Math.abs(Math.sin(Math.PI * i / (n - 1))), 1.5) * (R() < .35 ? rr(.4, 1) : rr(0, .15));
      b.type = 'bandpass'; b.frequency.value = LEAVES_SOFT ? rr(LEAVES_SOFT.f0, LEAVES_SOFT.f1) : rr(3500, 5000); b.Q.value = LEAVES_SOFT ? LEAVES_SOFT.q : .5; A.gain.setValueCurveAtTime(cv, t, d); /* LEAVES_SOFT */ src.connect(b); b.connect(A); if (!P) A.connect(x); else P.free = t + d + .3;
      return d;
    }
    if (kind === 'woodpecker') { /* distant: a fast drum roll, or a few slow foraging taps */
      const drum = p && p.drum != null ? p.drum : R() < .6, n = drum ? 12 + (R() * 9 | 0) : 4 + (R() * 5 | 0), taps = []; let ti = t;
      for (let i = 0; i < n; i++) { taps.push([ti, drum ? 1 - .5 * i / n : rr(.6, 1)]); ti += drum ? 1 / rr(16, 20) * (1 - .15 * i / n) : rr(.22, .45); }
      const x = vox(c, o, rr(.15, .21), 2600, pan), src = loopNoise(c, t, ti + .1), b = c.createBiquadFilter(), A = c.createGain(); b.type = 'bandpass'; b.frequency.value = rr(950, 1400); b.Q.value = 6; src.connect(b); b.connect(A); A.connect(x);
      const G0 = A.gain; G0.setValueAtTime(0, t); for (const [tt, a] of taps) { G0.setValueAtTime(a, tt); G0.exponentialRampToValueAtTime(5e-4, tt + .025); }
      return ti - t;
    }
    if (kind === 'crow') { /* a far-off crow: two to four raspy caws, falling a little */
      const x = vox(c, o, rr(.02, .03), 2200, pan), s = c.createOscillator(), fm = c.createOscillator(), fg = c.createGain(), b = c.createBiquadFilter(), A = c.createGain();
      s.type = 'sawtooth'; fm.frequency.value = rr(70, 95); fg.gain.value = rr(50, 80); fm.connect(fg); fg.connect(s.frequency); b.type = 'bandpass'; b.frequency.value = 1300; b.Q.value = .9; s.connect(b); b.connect(A); A.connect(x);
      const f = rr(560, 680), n = 2 + (R() * 3 | 0); let tc = t; A.gain.setValueAtTime(0, t);
      for (let i = 0; i < n; i++) { const d = rr(.26, .36); s.frequency.setValueAtTime(f * rr(.97, 1.03), tc); s.frequency.exponentialRampToValueAtTime(f * .8, tc + d); A.gain.setValueAtTime(0, tc); A.gain.linearRampToValueAtTime(1, tc + .03); A.gain.setValueAtTime(.8, tc + d - .08); A.gain.linearRampToValueAtTime(0, tc + d); tc += d + rr(.18, .3); }
      s.start(t); fm.start(t); s.stop(tc); fm.stop(tc); return tc - t;
    }
    /* insects: a faint cicada buzz swelling and fading, or a cricket's chirps */
    if (kind === 'cicada' || (kind !== 'cricket' && R() < .5)) {
      const L = rr(7, 11), lv = rr(.025, .04), P = plGet(c, o, lv, pan), x = P ? P.x : vox(c, o, lv, 0, pan), src = loopNoise(c, t, t + L), b = c.createBiquadFilter(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), E = P ? P.g : c.createGain(); /* BIRD_POOL: x and E */
      b.type = 'bandpass'; b.frequency.value = rr(4500, 6000); b.Q.value = 5; am.gain.value = .5; lfo.frequency.value = rr(90, 160); lg.gain.value = .5; lfo.connect(lg); lg.connect(am.gain);
      src.connect(b); b.connect(am); am.connect(E); if (!P) E.connect(x); else P.free = t + L + .3; const A = E.gain; A.setValueAtTime(0, t); A.linearRampToValueAtTime(1, t + L * .35); A.setValueAtTime(1, t + L * .6); A.linearRampToValueAtTime(0, t + L);
      lfo.start(t); lfo.stop(t + L + .05); return L;
    }
    const L = rr(5, 8), lv = rr(.012, .018), P = plGet(c, o, lv, pan), x = P ? P.x : vox(c, o, lv, 0, pan), s = c.createOscillator(), A = P ? P.g : c.createGain(), per = rr(.5, .7); s.frequency.value = rr(4200, 4800); s.connect(A); if (!P) A.connect(x); else P.free = t + L + .4; A.gain.setValueAtTime(0, t); /* BIRD_POOL: x and A */
    for (let tc = t; tc < t + L; tc += per) { const sw = Math.sin(Math.PI * (tc - t) / L); for (let k = 0; k < 3; k++) { const tp = tc + k * .03; A.gain.setValueAtTime(0, tp); A.gain.linearRampToValueAtTime(sw, tp + .004); A.gain.setValueAtTime(sw, tp + .014); A.gain.linearRampToValueAtTime(0, tp + .018); } }
    s.start(t); s.stop(t + L + .1); return L;
  }

  /* ---------- SND_SQUIRREL: a squirrel close by (an exception to the strike / landing / birds rule, like the honk). One oscillator and one noise source on one envelope, every chip drawn on its automation (like the birds) ---------- */
  const SQV = { a: .091, b: .167, c: .18, d: .153 }; /* SND_SQUIRREL: each candidate's level */
  function squirrel(c, o, t, kind, pan, g) { /* returns its length (s) */
    if (kind === 'b') return scamper(c, o, t, pan, g, 1);
    if (kind === 'd') { const L = scamper(c, o, t, pan, g * .85, .55); return L + chatter(c, o, t + L - .05, -pan * .3 + pan * .7, g, 3, 7); }
    if (kind === 'c') return kuk(c, o, t, pan, g);
    return chatter(c, o, t, pan, g, 5 + (R() * 3 | 0), 12 + (R() * 5 | 0));
  }
  function chatter(c, o, t, pan, g, n, nt) { /* 'a': n harsh "chk"s quickening, then a "chrrr" of nt fast chips fading: a sawtooth through a nasal band plus a noise band, one envelope */
    const x = vox(c, o, SQV.a * g, 6500, pan), s = c.createOscillator(), b = c.createBiquadFilter(), b2 = c.createBiquadFilter(), E = c.createGain(), nzs = loopNoise(c, t, t + 2.5), nb = c.createBiquadFilter(), ng = c.createGain();
    s.type = 'sawtooth'; b.type = 'bandpass'; b.frequency.value = 2400; b.Q.value = 2.2; b2.type = 'bandpass'; b2.frequency.value = 3600; b2.Q.value = 3; nb.type = 'bandpass'; nb.frequency.value = 3100; nb.Q.value = 1.4; ng.gain.value = .55;
    s.connect(b); s.connect(b2); b.connect(E); b2.connect(E); nzs.connect(nb); nb.connect(ng); ng.connect(E); E.connect(x);
    const F = s.frequency, A = E.gain; A.setValueAtTime(0, t); let tt = t, dt = rr(.1, .12);
    const chip = (t0, f0, f1, d, a) => { F.setValueAtTime(f0, t0); F.exponentialRampToValueAtTime(f1, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + .003); A.setValueAtTime(a * .7, t0 + d * .5); A.linearRampToValueAtTime(0, t0 + d); };
    for (let i = 0; i < n; i++) { const f = rr(1250, 1450); chip(tt, f, f * .72, rr(.035, .045), (.7 + .3 * R()) * (i ? 1 : .8)); tt += dt; dt *= .9; }
    tt += .03; for (let i = 0; i < nt; i++) { const f = rr(1150, 1300); chip(tt, f, f * .85, .016, .75 * (1 - i / nt * .7)); tt += .028; }
    s.start(t); s.stop(tt + .05); return tt - t;
  }
  function scamper(c, o, t, pan, g, len) { /* 'b': a dry leaf-litter rustle (crackle on one gain's curve) and claw patter on bark (taps in fours: the gallop), running off: duller and further to one side as it goes */
    const L = (.7 + .3 * R()) * len + .25, x = vox(c, o, SQV.b * g, 0, 0), p = c.createStereoPanner ? c.createStereoPanner() : null, lp = c.createBiquadFilter(), src = loopNoise(c, t, t + L + .1);
    lp.type = 'lowpass'; lp.Q.value = .5; lp.frequency.setValueAtTime(7500, t); lp.frequency.exponentialRampToValueAtTime(2600, t + L); if (p) { p.pan.setValueAtTime(K(pan, -1, 1), t); p.pan.linearRampToValueAtTime(K(pan + (pan >= 0 ? .35 : -.35), -1, 1), t + L); lp.connect(p); p.connect(x); } else lp.connect(x);
    const rb = c.createBiquadFilter(), ra = c.createGain(), n = Math.max(8, L * 90 | 0), cv = new Float32Array(n); rb.type = 'bandpass'; rb.frequency.value = rr(3000, 3800); rb.Q.value = .8;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); cv[i] = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), .8) * (1 - .55 * u) * (R() < .4 ? rr(.35, 1) : rr(0, .12)); } ra.gain.setValueCurveAtTime(cv, t, L);
    src.connect(rb); rb.connect(ra); ra.connect(lp);
    const cb = c.createBiquadFilter(), ca = c.createGain(); cb.type = 'bandpass'; cb.frequency.value = rr(1900, 2400); cb.Q.value = 4; src.connect(cb); cb.connect(ca); ca.connect(lp); const G0 = ca.gain; G0.setValueAtTime(0, t);
    let tt = t + .02; while (tt < t + L - .1) { for (let k = 0; k < 4; k++) { const a = rr(.9, 1.6) * (1 - .5 * (tt - t) / L); G0.setValueAtTime(a, tt); G0.exponentialRampToValueAtTime(5e-3, tt + .012); tt += rr(.022, .034); } tt += rr(.07, .1); }
    return L;
  }
  function kuk(c, o, t, pan, g) { /* 'c': one or two soft "kuk"s and now and then a short "quaa": a buzzy tone through two nasal bands */
    const x = vox(c, o, SQV.c * g, 5000, pan), s = c.createOscillator(), b = c.createBiquadFilter(), b2 = c.createBiquadFilter(), g2 = c.createGain(), E = c.createGain(), v = c.createOscillator(), vg = c.createGain();
    s.type = 'sawtooth'; b.type = 'bandpass'; b.frequency.value = 1500; b.Q.value = 3; b2.type = 'bandpass'; b2.frequency.value = 2700; b2.Q.value = 4; g2.gain.value = .6; v.frequency.value = rr(24, 32); vg.gain.value = 14; v.connect(vg); vg.connect(s.frequency);
    s.connect(b); s.connect(b2); b2.connect(g2); b.connect(E); g2.connect(E); E.connect(x);
    const F = s.frequency, A = E.gain; A.setValueAtTime(0, t); let tt = t;
    const note = (t0, f0, f1, d, a, at) => { F.setValueAtTime(f0, t0); F.linearRampToValueAtTime(f1, t0 + d); A.setValueAtTime(0, t0); A.linearRampToValueAtTime(a, t0 + at); A.setValueAtTime(a, t0 + d * .6); A.linearRampToValueAtTime(0, t0 + d); };
    const nk = 1 + (R() < .6 ? 1 : 0); for (let i = 0; i < nk; i++) { const f = rr(560, 640); note(tt, f, f * .82, .07, .9, .006); tt += rr(.16, .22); }
    if (R() < .6) { const f = rr(470, 530); note(tt + .08, f, f * 1.12, .12, .7, .03); note(tt + .2, f * 1.12, f * .86, .18, .7, .01); tt += .4; }
    s.start(t); v.start(t); s.stop(tt + .05); v.stop(tt + .05); return tt - t;
  }
  let sqHK = '', sqDone = false; const sqSeen = new Set();
  function sqNear(q) { /* SND_SQUIRREL: { d, pan } when q is near (camera or ball) and on screen, else null */
    try { if (!q || q.u > 1e8) return null; const cp = camera.position, d = Math.min(Math.hypot(cp.x - q.u, cp.z + q.v), Math.hypot(G.ball.u - q.u, G.ball.v - q.v)); if (d > SQ_RULES.near) return null;
      _sv.set(q.u, groundHeight(q.u, q.v) + .3, -q.v).project(camera); if (_sv.z >= 1 || Math.abs(_sv.x) > 1.15 || Math.abs(_sv.y) > 1.15) return null; return { d, pan: K(_sv.x * .6, -.7, .7) }; } catch (e) { return null; } }
  function sqCalm() { try { return on && ac && armed && ac.state === 'running' && !document.hidden && playing() && (G.view === 'swing' || G.view === 'aim') && SW.phase !== 'back' && SW.phase !== 'down' && document.getElementById('result').hidden; } catch (e) { return false; } }
  function sqTry(q) { /* one roll per squirrel per hole, at most one sound a hole */
    const hk = (typeof CID !== 'undefined' ? CID : '') + ':' + (typeof HOLE !== 'undefined' && HOLE ? HOLE.n : ''); if (hk !== sqHK) { sqHK = hk; sqDone = false; sqSeen.clear(); }
    if (sqDone || sqSeen.has(q) || !sqCalm()) return false; const w = sqNear(q); if (!w) return false; sqSeen.add(q); if (R() >= SQ_RULES.chance) return false;
    sqDone = true; N.sq = (N.sq || 0) + 1; ambGate(); squirrel(ac, amb || bus, ac.currentTime + .05, SND_SQUIRREL, w.pan, K(1.15 - w.d / 40, .6, 1)); return true; }
  const SQ_CALL = k => k === 'a' || k === 'c'; /* the calls ride the bird timer; the scamper ('b', 'd') rides a squirrel's run */
  /* ---------- MUSIC (v933): menu music; songs stream through one <audio> element, loops are decoded and loop gapless ---------- */
  let tkLast = 0, musGolf = false; /* sound_v1_tick; v937: the music went out for a round */
  let musG = null, musCur = null, musEl = null, musElN = null, musOwn = null, musIV = 0; const musBuf = {}, musLd = {}, musPos = {}; let musWarmK = null; /* MUS_BED_WARM: the loop decoded ahead for the booth the tour screen leads to */ const musTour = () => { try { const r = document.getElementById('season'); return document.documentElement.classList.contains('seaOpen') || !!(r && !r.hidden); } catch (e) { return false; } }; /* (the tour on screen, its slide-in too: seaOpen waits for the slide) */
  const musUrl = n => { const m = window.__MUS; return m && m[n] && !/%%/.test(m[n]) ? m[n] : null; };
  function musOut() { if (!musG) { musG = ac.createGain(); musG.gain.value = MUSIC.v; musG.connect(ac.destination); } return musG; }
  function musPick() { if (!MUSIC || !on || !ac || !armed || document.hidden) return null; try { if (document.documentElement.classList.contains('seaOpen')) return window.__seaMus || null; if (MENU.on) return 'home'; } catch (e) {} return null; }
  let musDl = 0; /* v998: the next track's silent wait (s), read when it starts */
  function musRamp(g, to, sec, del = 0) { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); if (del > 0) g.gain.setValueAtTime(g.gain.value, t + del); g.gain.linearRampToValueAtTime(to, t + del + sec); } /* (v998: del, a hold first) */
  function musDrop(m, now, sec) { if (!m || m.dead) return; m.dead = true; clearTimeout(m.to); const f = now ? .05 : sec || MUSIC.fade; try { musRamp(m.g, 0, f); } catch (e) {}
    setTimeout(() => { try { if (m.src) { m.src.onended = null; m.src.stop(); } if (m.el && musOwn === m) { musPos[m.n] = m.el.currentTime; m.el.pause(); musOwn = null; } m.g.disconnect(); } catch (e) {} }, f * 1000 + 60); }
  function musHalt() { /* MUS_FIX: the song's element paused (its place kept) and the loop stopped now, not on musDrop's timer (iOS holds a hidden page's timers) */
    if (!MUS_FIX) return; try { const o = musOwn; if (o && musEl) { if (!musEl.paused) musPos[o.n] = musEl.currentTime; musEl.pause(); musOwn = null; } const m = musCur; if (m && m.src) { m.src.onended = null; m.src.stop(); m.src = null; } } catch (e) {} }
  function musPlay(m) { try { const p = m.el.play(); if (p && p.catch) p.catch(() => { m.blocked = true; }); } catch (e) { m.blocked = true; } }
  function musSong(n, T, fin) { let url = musUrl(n); if (!url) return null; url = musFrom(n, url); /* MUS_EARLY */
    if (!musEl) { try { musEl = new Audio(); musEl.preload = 'auto'; musEl.setAttribute('playsinline', ''); musElN = ac.createMediaElementSource(musEl); } catch (e) { musEl = null; return null; } }
    let g0 = null; if (musOwn) { const o = musOwn; musOwn = null; if (MUS_FIX) try { if (!musEl.paused && musEl.currentTime > 0) { musPos[o.n] = musEl.currentTime; if (o.n === n) g0 = Math.min(T.v, o.g.gain.value); } } catch (e) {} musDrop(o, true); } /* (one element: a song still fading out stops at once; MUS_FIX: it keeps its place, and the same song picked again carries on from where it is, at the level it had faded to) */
    const g = ac.createGain(); g.gain.value = T.v; g.connect(musOut()); try { musElN.disconnect(); } catch (e) {} musElN.connect(g);
    const m = { n, g, el: musEl }; musOwn = m; const at = musPos[n] || 0, back = at > 2; /* v934 (Neil 13 Dec): back from a round, the song fades in where it left off; the first time it starts from its start */
    if (g0 != null) { g.gain.value = g0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5); } else if (fin || back) { g.gain.value = 0; musRamp(g, T.v, fin || MUSIC.fadeBack || 1.5, musDl); } /* (v998: musDl) */ /* (v937: fin = back from a round) */ const seek = () => { try { musEl.currentTime = back && (!musEl.duration || at < musEl.duration - 4) ? at : 0; } catch (e) {} };
    if (musEl.getAttribute('src') !== url) { musEl.src = url; if (back) musEl.addEventListener('loadedmetadata', seek, { once: true }); } else if (g0 == null) seek();
    musEl.onended = () => { if (m.dead || musOwn !== m) return; musPos[n] = 0; m.to = setTimeout(() => { if (m.dead || musOwn !== m) return; try { musEl.currentTime = 0; } catch (e) {} musPlay(m); }, T.gap * 1000); };
    musPlay(m); return m; }
  function musGet(n) { if (MUS_SKIP_OFF && window.__musOff && window.__musOff[n]) return Promise.resolve(null); /* MUS_SKIP_OFF */ if (musBuf[n]) return Promise.resolve(musBuf[n]); if (musLd[n]) return musLd[n]; const url = musUrl(n); if (!url) return Promise.resolve(null);
    return (musLd[n] = (async () => { try { const a = await (await fetch(url)).arrayBuffer(); let dc = ac; try { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (O && MUSIC.rate) dc = new O(2, 1, MUSIC.rate); } catch (e) {}
      const b = await new Promise((ok, no) => { const r = dc.decodeAudioData(a, ok, no); if (r && r.then) r.then(ok, no); }); if (!MUS_FIX || musKeep(n)) musBuf[n] = b; return b; } catch (e) { return null; } finally { delete musLd[n]; } })()); }
  const musSea = () => { try { return document.documentElement.classList.contains('seaOpen'); } catch (e) { return false; } };
  function musWarm(n) { /* MUS_BED_WARM: decode loop n ahead (null: let the ahead copy go, unless it's playing) */ if (!MUS_BED_WARM || !MUSIC) return; if (n && !(MUSIC.T[n] && MUSIC.T[n].k === 'loop' && on && ac && armed && !document.hidden && musTour())) n = null; if (n === musWarmK) return;
    const was = musWarmK; musWarmK = n; if (was && musBuf[was] && !(musCur && !musCur.dead && musCur.n === was)) delete musBuf[was]; if (n) musGet(n); }
  function musKeep(n) { if (MUS_BED_WARM && n === musWarmK && musTour()) return true; /* MUS_BED_WARM: kept for its booth */ if (MUSIC.S[n]) return musSea(); const w = musPick(); return !!(w && MUSIC.T[w] && MUSIC.T[w].k === 'loop'); } /* MUS_FIX: a decode that lands after its screen has gone isn't kept (the tour's ~15 MB stayed all round) */
  function musLoop(n, T, fin) { const dl = musDl; const g = ac.createGain(); g.gain.value = 0; g.connect(musOut()); const m = { n, g };
    musGet(n).then(b => { if (!b || m.dead || !ac) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
      const off = b.duration - (T.pre + T.L + 1) > .012 ? 1024 / 48000 : 0; /* (a decoder that keeps the AAC priming: the loop points move with it; the file's 0.5 s / 1 s margins keep the seam right either way) */
      s.loopStart = T.pre + off; s.loopEnd = T.pre + T.L + off; s.connect(g); s.start(ac.currentTime + .02, s.loopStart); m.src = s; musRamp(g, T.v, fin || .8, dl); }); /* (v998: dl) */
    return m; }
  function musTick() { if (!MUSIC || !ac) return; const want = musPick(), cur = musCur && !musCur.dead ? musCur.n : null; if (MUS_BED_WARM && musWarmK && (want === musWarmK || !musTour())) musWarmK = null; /* MUS_BED_WARM: its booth has opened (it plays now, freed when it closes), or the tour has closed */
    if (want === cur) { if (musCur && musCur.blocked) { musCur.blocked = false; musPlay(musCur); } return; } /* (blocked: tried again on the next tap, inside its gesture) */
    if (want && ac.state !== 'running') ac.resume().catch(() => {}); /* (the birds' idle sleep may have put the context to sleep) */
    const golf = !want && on && armed && !document.hidden, xf = MUSIC.xfade && cur && want ? MUSIC.xfade : null; musDrop(musCur, false, golf ? MUSIC.fadeGolf : xf ? xf.out : 0); /* (v998 xf: menu track to menu track, the long fade out) */ if (golf) musGolf = true; /* v937: into a round, the long fade out */
    musCur = null; if (!want || MUSIC.T[want].k === 'song') for (const k in musBuf) if ((MUSIC.T[k] || (MUS_FIX && !musSea())) && !(MUS_BED_WARM && k === musWarmK && musTour())) delete musBuf[k]; /* (MUS_FIX: the stings too, once Season has closed) */ /* (the tour's loops stay decoded while the tour is open, and go when it closes) */
    const T = want && MUSIC.T[want]; if (!T) return; const fin = musGolf ? MUSIC.fadeIn : xf ? xf.in : 0; musDl = !musGolf && xf ? xf.gap : 0; /* (v998: the new one waits, then fades in) */ musGolf = false; musCur = T.k === 'song' ? musSong(want, T, fin) : musLoop(want, T, fin); /* (v937: back from a round, the long fade in) */
    if (document.documentElement.classList.contains('seaOpen')) for (const k in MUSIC.S) musGet(k); } /* (v948: with the tour open) */ /* (the stings are small: fetched with the tour's music so they play on time) */
  function musSting(n) { if (!MUSIC || !MUSIC.S[n] || !on || !ac || !armed || document.hidden) return; musGet(n).then(b => { if (!b || !on || document.hidden) return;
    const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = MUSIC.v * MUSIC.S[n]; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + .02);
    if (musG) { musRamp(musG, MUSIC.v * MUSIC.duck, .15); const t = ac.currentTime + b.duration - .6; musG.gain.setValueAtTime(MUSIC.v * MUSIC.duck, Math.max(t, ac.currentTime + .2)); musG.gain.linearRampToValueAtTime(MUSIC.v, Math.max(t, ac.currentTime + .2) + 1.2); }
    s.onended = () => { try { g.disconnect(); } catch (e) {} }; }); }
  const musGot = new Set(); let musRun = false; /* MUS_NEED: fetched (or tried) on this visit; a run under way */
  const musSeaOn = () => { try { return localStorage.getItem('tp_season_on') !== '0' && (localStorage.getItem('tp_sea_seen') === '1' || !!localStorage.getItem('tp_season')); } catch (e) { return false; } };
  const musList = () => (on ? ['home', ...(musSeaOn() ? ['bed', 'board', 'moneyleader', 'seasonover', 'payday', ...(typeof CD_PUBLIC !== 'undefined' && CD_PUBLIC ? ['coastal'] : []), 'peach'] : [])] : []).filter(k => !musGot.has(k) && musUrl(k) && !(MUS_SKIP_OFF && window.__musOff && window.__musOff[k]));
  const musHolesLeft = () => { try { return navigator.onLine !== false && Object.keys(window.__later || {}).some(k => COURSE_DEF[k] && !COURSE_DEF[k].dev && ltrOf(k) && !LTR.d[k] && !ltrKept(k)); } catch (e) { return false; } };
  let musE = null; /* MUS_EARLY: { c: its AbortController, u: its address in memory once it's all here } */
  function musEarly() { if (!MUS_EARLY || !MUSIC || !on || musE || musGot.has('home')) return; const url = musUrl('home'); if (!url || typeof AbortController !== 'function') return;
    const E = musE = { c: new AbortController(), u: '' }, sw = !!(navigator.serviceWorker && navigator.serviceWorker.controller); if (sw) musGot.add('home');
    fetch(url, { priority: 'low', signal: E.c.signal }).then(r => r.ok ? r.blob() : null).then(b => { if (b && b.size && !E.off) E.u = URL.createObjectURL(b.type === 'audio/mp4' ? b : new Blob([b], { type: 'audio/mp4' })); else musGot.delete('home'); E.c = null; }).catch(() => { E.c = null; musGot.delete('home'); }); }
  function musFrom(n, url) { /* the song's address: in memory if the early download is done; if it's still coming, stop it and stream */ if (n !== 'home' || !musE || (musEl && musEl.getAttribute('src') === url)) return url; if (musE.u) return musE.u; if (musE.c) { musE.off = true; try { musE.c.abort(); } catch (e) {} } return url; }
  function musAhead() { /* MUS_NEED: one at a time, low priority; the service worker keeps each */
    if (!MUSIC || !MUSIC_PRE || musRun) return; musRun = true; let w = 0; const next = () => { const k = musList()[0]; if (!k) { musRun = false; return; } if (!musTour() && musHolesLeft() && w++ < 40) { setTimeout(next, 1500); return; } musGot.add(k); fetch(musUrl(k), { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => {}).then(() => setTimeout(next, 400)); }; next(); }
  if (MUSIC && MUSIC_PRE) (function musPre(n) { setTimeout(() => { let busy = true; try { const bt = document.getElementById('boot'); busy = (BOOT.on && !(bt && bt.classList.contains('home'))) || (typeof HOLESYS !== 'undefined' && HOLESYS.busy); /* (the home screen counts as loaded: BOOT.on stays up under it) */ } catch (e) {} if (busy && n < 60) return musPre(n + 1); /* v934 MUSIC_PRE: after start-up, in an idle moment */
    const go = () => { if (MUS_NEED) { musAhead(); return; } let sea = true; try { sea = localStorage.getItem('tp_season_on') !== '0'; } catch (e) {} /* (v0.81 SEA_ALL) */ const L = ['home'].concat(sea ? ['bed', 'peach', ...(typeof CD_PUBLIC !== 'undefined' && CD_PUBLIC ? ['coastal'] : []) /* SIX */, 'payday', 'board', 'moneyleader', 'seasonover'] : []).filter(k => !(MUS_SKIP_OFF && window.__musOff && window.__musOff[k])); /* (MUS_SKIP_OFF) */ let i = 0;
      const next = () => { if (i >= L.length) return; const u = musUrl(L[i++]); if (!u) return next(); fetch(u, { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => {}).then(() => setTimeout(next, 400)); }; next(); }; /* (one at a time; the service worker keeps each) */
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 5000 }); else go(); }, n ? 3000 : MUSIC_PRE.wait); })(0);
  /* ---------- live context ---------- */
  let armed = false; /* AUDIO_PREWARM: the first tap has armed it (the gesture's unlock and the timers) */
  function sndWarm(c0) { /* SND_WARM: the strike / putt / landing graphs built once, silently (into a gain connected to nothing), in an idle moment */
    setTimeout(() => { const f = () => { try { if (ac !== c0) return; const sink = c0.createGain(), t = c0.currentTime + .5;
      strike(c0, sink, t, { club: 0, mode: 'full', lie: 'tee', p: 1, q: 1, tq: 'perfect', flub: null, wood: true }); strike(c0, sink, t, { club: 6, mode: 'full', lie: 'fairway', p: 1, q: .8, tq: 'good', flub: null, wood: false }); strike(c0, sink, t, { mode: 'putt', p: .5, v: 2.5, tq: 'good' });
      land(c0, sink, t, 'fairway', .7); land(c0, sink, t, 'green', .5); } catch (e) {} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 3000 }); else f(); }, SND_WARM.delay); }
  function sndMk() { /* AUDIO_PREWARM: make the context, bus and noise (no gesture needed: a context made outside one starts suspended) */
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
        try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {} /* iOS 17+: mixes with the player's own music and follows the silent switch, like a game should */
        try { ac = new C({ latencyHint: 'interactive' }); } catch (e) { ac = new C(); }
        bus = ac.createGain(); bus.gain.value = .9; bus.connect(ac.destination); if (SND_SEA_QUIET) { amb = ac.createGain(); amb.gain.value = 0; ambW = 0; amb.connect(bus); } /* SND_SEA_QUIET: the ambience's own gain */ noise(ac); if (SND_WARM) sndWarm(ac); return true;
  }
  let tapAt = 0; const SND_TAP_AWAKE = 15000; /* v988: the context doesn't nap within this many ms of a tap (null = as v987) */
  function unlock() { /* every tap: make (once) and wake the context. iOS only lets audio start inside a gesture */
    tapAt = performance.now(); if (!SOUND || !on) return;
    try {
      if (!ac && !sndMk()) return;
      if (!armed) { armed = true; /* AUDIO_PREWARM: the gesture's part, once */
        const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(bus); b.start(0); /* the old iOS unlock: one silent sample from inside the gesture */
        if (BIRD_POOL) { const c0 = ac, b0 = amb || bus, idle = f => { if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 600 }); else setTimeout(f, 50); }, run = (f, k) => idle(() => { try { if (ac === c0) f(); } catch (e) {} if (k) k(); }); /* BIRD_POOL: out of the tap, one piece an idle moment (the first bird is 2.5 s off) */
          setTimeout(() => run(() => { if (BIRD_POOL.warm) c0.createOscillator(); }, () => run(() => { if (BIRD_POOL.warm) c0.createOscillator().type = 'sawtooth'; }, () => run(() => plFill(c0, b0, BIRD_POOL.n)))), 700); }
        if (MUSIC && !musIV) musIV = setInterval(musTick, 500); /* v933 MUSIC: which track the screen wants (a few comparisons, twice a second) */
        if (SND_BIRDS) birdTO = setTimeout(birdTick, 2500); if (SND_SEA_QUIET && amb) { ambGate(); setInterval(ambGate, 400); try { new MutationObserver(ambGate).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) {} } /* SND_SEA_QUIET: html.seaOpen at once; the menu, BOOT and #season within 400 ms */
        if (SND_NATURE) setTimeout(natTick, rr(12000, 22000));
      }
      if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {});
      if (MUSIC) try { musTick(); } catch (e) {} /* (inside the tap: the first song starts in its gesture; audio_fix1: its own try, so a music error never costs the sound its context) */
    } catch (e) { ac = null; }
  }
  function go(fn) { /* play now, waking an idle context first */
    if (!ac || !on || !armed) return; last = performance.now(); /* (AUDIO_PREWARM: nothing before the first tap) */
    try { if (ac.state === 'running') fn(ac, bus, ac.currentTime + .004); else if (!document.hidden) ac.resume().then(() => { try { fn(ac, bus, ac.currentTime + .004); } catch (e) {} }, () => {}); } catch (e) {}
  }
  const seaUp = () => { if (!SND_SEA_QUIET) return false; if (document.documentElement.classList.contains('seaOpen')) return true; const e = document.getElementById('season'); return !!e && !e.hidden; }; /* SND_SEA_QUIET: a tour screen is up */
  const playing = () => { try { return !MENU.on && !BOOT.on && !INTRO.on && !seaUp(); } catch (e) { return false; } };
  function ambGate() { if (!amb || !ac) return; let w = 0; try { w = on && playing() ? 1 : 0; } catch (e) {} if (w === ambW) return; ambW = w; try { const t = ac.currentTime, A = amb.gain; A.cancelScheduledValues(t); A.setValueAtTime(A.value, t); A.setTargetAtTime(w * (AMB_VOL || 1), t, w ? .03 : .08); /* AMB_VOL (v3.67): the ambience 25% quieter */ } catch (e) {} } /* SND_SEA_QUIET: open on a hole, shut (whatever's still sounding fades in ~0.3 s) under a tour screen or the menu */ /* on a hole (not the home screen, the MP lobby over it, or the intro) */
  function birdTick() { /* every few seconds; quiet when the home screen is up, the page is hidden or the ball is in the air */
    birdTO = 0; if (!ac || !SND_BIRDS) return; ambGate();
    const live = on && !document.hidden && playing(); if (live && SND_POOL) pFill(); /* SND_POOL: stock up in a round */
    if (live && ac.state === 'running' && G.view !== 'flight') {
      const now = performance.now(); if (!flock || now - flockT > flockL) { /* who's about: 3 or 4 birds in fixed trees round you (no two of a kind), a new set every minute or so */
        const ks = (SND_BIRDS_MORE ? BIRDS : BIRDS.slice(0, 4)).map(k => [k, R()]).sort((a, b) => a[1] - b[1]).map(a => a[0]), n = SND_BIRDS_MORE ? 3 + (R() < .5 ? 1 : 0) : 3;
        flock = ks.slice(0, n).map((k, i) => ({ k, pan: (i / (n - 1) * 2 - 1) * rr(.5, .75) + rr(-.12, .12), v: rr(.03, .055) })); flockT = now; flockL = rr(55000, 95000); }
      let b = flock[R() * flock.length | 0]; if (b === lastB) b = flock[(flock.indexOf(b) + 1 + (R() * (flock.length - 1) | 0)) % flock.length]; lastB = b; /* never the same bird twice running */
      if (CD_GULLS && CD_GULLS.snd && CD_ON && CID === 'countydown') { seaCall(); birdTO = setTimeout(birdTick, rr(CD_GULLS.snd.gap[0], CD_GULLS.snd.gap[1])); return; } /* CD_GULLS: Clover Links' gulls and curlews, in place of the woodland birds */
      if (SND_SQUIRREL && SQ_CALL(SND_SQUIRREL)) { let hit = false; try { for (const q of CRITTERS.sqs) if (sqTry(q)) { hit = true; break; } } catch (e) {} if (hit) { birdTO = setTimeout(birdTick, rr(3500, 9500)); return; } } /* SND_SQUIRREL: a call instead of this bird */
      const t = ac.currentTime + .05, d = bird(ac, amb || bus, t, b.k, b.pan, b.v); N.bird++;
      if (R() < .3) { const b2 = flock.find(f => f !== b && f.k === b.k) || b; bird(ac, amb || bus, t + d + rr(.6, 1.5), b.k, b2 === b ? -b.pan * .8 : b2.pan, b.v * rr(.6, .9)); } /* now and then another answers from across the way */
    } else if (!live && !(MUSIC && musCur && !musCur.dead) && ac.state === 'running' && performance.now() - last > 6000 && !(SND_TAP_AWAKE && performance.now() - tapAt < SND_TAP_AWAKE)) ac.suspend().catch(() => {}); /* (v988: not just after a tap) */ /* nothing to play: let the audio hardware sleep (v933: not while music plays) */
    birdTO = setTimeout(birdTick, live ? rr(3500, 9500) : 3000);
  }
  const NAT = () => { const L = [['leaves', SND_LEAVES, 3], ['woodpecker', SND_WOODPECKER, 2], ['insects', SND_INSECTS, 2], ['crow', SND_CROW, 1.5], ['wind', SND_WIND && performance.now() - gustT > 40000 && !(WIND_SOFT && G.wind && G.wind.mph < 3), 1]].filter(a => a[1]); return L.length > 1 ? L.filter(a => a[0] !== lastN) : L; };
  function natTick() { /* every 14-32 s one of the layers, at random (never the same one twice running); same quiet rules as the birds */
    if (!ac || !SND_NATURE) return;
    if (on && !document.hidden && playing() && ac.state === 'running' && G.view !== 'flight') { const L = NAT(); let w = L.reduce((a, b) => a + b[2], 0) * R(); const k = L.find(a => (w -= a[2]) < 0) || L[0];
      if (k) { lastN = k[0]; ambGate(); nature(ac, amb || bus, ac.currentTime + .05, k[0], rr(-.7, .7), WIND_SOFT && k[0] === 'wind' ? { mph: G.wind ? G.wind.mph : 8 } : null); N.nature++; /* WIND_SOFT: at the wind's own mph */ } }
    setTimeout(natTick, rr(14000, 32000));
  }
  document.addEventListener('visibilitychange', () => { if (!ac || !armed) return; try { if (document.hidden) { if (MUSIC) { musHalt(); musDrop(musCur, true); musCur = null; } ac.suspend().catch(() => {}); } else if (on && (playing() || (MUSIC && musPick()))) { ac.resume().catch(() => {}); if (MUSIC) musTick(); } } catch (e) {} }); /* (v933: the music stops when the app is hidden and starts again when it's back) */
  if (SOUND) for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, unlock, { capture: true, passive: true });

  /* ---------- game hooks ---------- */
  const _sv = typeof THREE === 'object' ? new THREE.Vector3() : null;
  function where(p) { /* the camera usually follows the ball, so a far landing is only mildly quieter and a little duller; a touch of pan from where it is on screen */
    try { const d = camera.position.distanceTo(p), att = K(1 / (1 + Math.max(0, d - 22) / 85), .42, 1); _sv.copy(p).project(camera); return { g: att, lp: 3000 + 15000 * att * att, pan: _sv.z < 1 ? K(_sv.x * .45, -.45, .45) : 0 }; } catch (e) { return { g: 1, lp: 0, pan: 0 }; }
  }
  const onPath = (u, v) => { try { return cartGap(u, v) < -.15; } catch (e) { return false; } };
  const rav = (u, v) => { try { return ravAt(u, v); } catch (e) { return false; } };
  const surf = (L, u, v) => L === 'water' ? (rav(u, v) ? 'scrub' : 'water') : L === 'sand' || L === 'green' ? L : onPath(u, v) ? 'path' : L;
  return {
    unlock, early() { try { musEarly(); } catch (e) {} }, /* MUS_EARLY */
    prewarm() { try { if (AUDIO_PREWARM && SOUND && on && !ac) sndMk(); } catch (e) { ac = null; } }, /* AUDIO_PREWARM */
    get pool() { return PO.c === ac ? Object.fromEntries(Object.keys(SND_POOL ? SND_POOL.n : {}).map(k => [k, PO[k].length])) : null; }, /* SND_POOL (tests) */
    get on() { return on; }, get n() { return { ...N, state: ac ? ac.state : 'none' }; },
    set(v) { on = !!v && SOUND; store.set('sound', on); if (on && MUS_NEED) setTimeout(musAhead, 3000); if (on) unlock(); else if (ac) { try { musHalt(); musDrop(musCur, true); musCur = null; ac.suspend().catch(() => {}); } catch (e) {} } },
    get musMem() { let b = 0; for (const k in musBuf) b += musBuf[k].length * musBuf[k].numberOfChannels * 4; return +(b / 1048576).toFixed(1); }, /* MUS_FIX: decoded music, MB (tests) */
    mus() { try { musTick(); } catch (e) {} }, sting(n) { try { musSting(n); } catch (e) {} }, warm(n) { try { musWarm(n); } catch (e) {} }, /* (MUS_BED_WARM) */ tour() { if (!MUS_NEED) return; try { if (localStorage.getItem('tp_sea_seen') !== '1') localStorage.setItem('tp_sea_seen', '1'); } catch (e) {} musAhead(); }, /* MUS_NEED: the tour's open: its music from now on */ get musNow() { return musCur && !musCur.dead ? musCur.n + (musCur.blocked ? ':blocked' : '') + (musCur.src || (musCur.el && !musCur.el.paused) ? '' : ':waiting') + (musCur.el ? '@' + Math.round(musCur.el.currentTime) : '') : null; }, /* v933 MUSIC: a screen changed; a sting; what's playing (for tests) */
    gust(dur, mph) { /* SND_WIND: the game's wind gusts (WIND.update), most of them heard through the pines */
      if (!SND_NATURE || !SND_WIND || !ac || !on || document.hidden || !playing() || ac.state !== 'running' || (WIND_SOFT && G.view === 'flight') || R() > (WIND_SOFT ? K(.25 + (mph || 0) / 24, .3, .75) : .75)) return; gustT = performance.now(); N.gust++; ambGate(); const pan = rr(-.5, .5); /* WIND_SOFT: 30-75% of gusts by mph, none while the ball is in the air */ if (WIND_SOFT && WIND_SOFT.idle) { const f = () => { try { if (on && ac && ac.state === 'running' && !document.hidden && (!SND_SEA_QUIET || playing())) nature(ac, amb || bus, ac.currentTime + .05, 'wind', pan, { dur, mph }); } catch (e) {} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 400 }); else setTimeout(f, 0); } /* WIND_SOFT.idle: out of the frame */ else nature(ac, amb || bus, ac.currentTime + .05, 'wind', pan, { dur, mph });
    },
    strike(s) { if (!SND_STRIKE) return; quench(fireH, ac ? ac.currentTime : 0); go((c, o, t) => { N.strike++; strike(c, o, t, s); if (SND_TEE || SND_ZIP) setTimeout(() => { try { if (on && ac) extra(c, o, t, s, false); } catch (e) {} }, 0); /* SND_TEE / SND_ZIP (proposals): a task later */
      if (SND_PERFECT && s.fire > 0) setTimeout(() => { try { if (!on || !ac) return; const t2 = Math.max(t, ac.currentTime + .004); ignite(c, o, t2); fireH = fire(c, o, t2, s.fire - (t2 - t)); N.fire++; } catch (e) {} }, 0); }); }, /* (built a task later, so the launch frame only pays for the strike) */ /* fire: the planned air time (s) of a PERFECT (flame-trail) shot */
    honk(pos, k) { /* TUT_SCENE (Neil 3 Dec 10:39: "would a quiet honk as they take off - yes"): a goose's "ha-ronk", quiet and a little muffled with distance: a buzzy tone through a nasal band */
      if (!SND_NATURE || !ac || !on || document.hidden || (SND_SEA_QUIET && !playing())) return; const w = where(pos); go((c, o, t) => { N.honk = (N.honk || 0) + 1; ambGate(); honkAt(c, amb || o, t, .3 * w.g * (k || 1), Math.min(w.lp || 4200, 4200), w.pan); }); }, /* (honkAt: the honk itself, also used by render) */
    land(S, pos) { /* the air -> ground moment */
      if (fireH) { quench(fireH, ac ? ac.currentTime : 0); fireH = null; }
      if (!SND_LAND || !ac || !on) return; const A = S.air, w = where(pos);
      let vy = 18; if (A && A.length > 1) { const a = A[A.length - 2], b = A[A.length - 1]; vy = Math.abs(b.y - a.y) / Math.max(1e-3, b.t - a.t) * .9144; }
      const L = S.lieLand, s = K(.35 + vy / 30, .35, 1);
      const sp = pcP(S); go((c, o, t) => { N.land++; const x = vox(c, o, w.g, w.lp, w.pan); if (sp) { slowLand(c, x, t, L === 'trees' ? 'trees' : surf(L, S.land.u, S.land.v), s, sp); return; } /* PIN_CAM_SND */ land(c, x, t, L === 'trees' ? 'trees' : surf(L, S.land.u, S.land.v), s);
        if (L === 'trees' && S.gnd && S.gnd.lie !== 'water') land(c, x, t + .56, surf(S.gnd.lie, S.end.u, S.end.v), .4); }); /* knocked down: it drops to the ground (into water, the water event splashes) */
    },
    roll(S) { if (!SND_ROLL || !SND_LAND || !ac || !on || !S || !S.gnd || !S.gnd.pts) return; setTimeout(() => go((c, o, t) => { try { roll(c, o, t, S); } catch (e) {} }), 0); }, /* SND_ROLL (proposal): the putt's roll, scheduled once, a task after the stroke */
    tptv() { if (!SND_TPTV || !ac || !on || document.hidden) return; go((c, o, t) => { N.tptv = (N.tptv || 0) + 1; const x = vox(c, o, SND_TPTV.v || .5, 3200, 0); [[1318.5, 0, .4], [987.8, .12, .6]].forEach(([f, d0, len]) => { const a = t + d0; [[1, .14], [2, .042]].forEach(([m, pk]) => { const s = c.createOscillator(), g = c.createGain(); s.type = 'sine'; s.frequency.value = f * m; s.connect(g); g.connect(x); g.gain.setValueAtTime(1e-4, a); g.gain.exponentialRampToValueAtTime(pk, a + .006); g.gain.exponentialRampToValueAtTime(1e-4, a + len); s.start(a); s.stop(a + len + .05); }); }); }); }, /* sound_v1_tptv B (v1.12, Neil 16 Dec: 'Sting B for the update'): a soft two-note chime, E6 then B5 */
    tick() { if (!SND_TICK || !ac || !on || !armed || document.hidden || ac.state !== 'running') return; const now = performance.now(); if (now - tkLast < SND_TICK.gap) return; tkLast = now; /* sound_v1_tick: the golfer picker's clicker */
      try { const c = ac, t = c.currentTime + .004, j = 1 + (R() - .5) * .06, v = SND_TICK.v, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), g2 = c.createGain();
        s.buffer = noise(c); f.type = 'bandpass'; f.frequency.value = 3200 * j; f.Q.value = 2.5; s.connect(f); f.connect(g); g.connect(bus); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(.35 * v, t + .0015); g.gain.exponentialRampToValueAtTime(1e-4, t + .0195); s.start(t, R() * 1.5); s.stop(t + .05);
        o.type = 'triangle'; o.frequency.value = 1850 * j; o.connect(g2); g2.connect(bus); g2.gain.setValueAtTime(1e-4, t); g2.gain.exponentialRampToValueAtTime(.12 * v, t + .0015); g2.gain.exponentialRampToValueAtTime(1e-4, t + .0265); o.start(t); o.stop(t + .06);
        s.onended = () => { try { g.disconnect(); g2.disconnect(); } catch (e) {} }; N.tick = (N.tick || 0) + 1; } catch (e) {} },
    sqRun(q) { if (SND_SQUIRREL && !SQ_CALL(SND_SQUIRREL) && ac) sqTry(q); }, /* SND_SQUIRREL: a squirrel starts a run (the scamper) */
    pcPre(pos, len) { if (!SND_LAND || !PIN_CAM_SND || !ac || !on) return; const w = where(pos); go((c, o, t) => swell(c, vox(c, o, Math.max(.8, w.g), 0, w.pan), t, Math.max(.15, len - .004))); }, /* PIN_CAM_SND: the breath in */
    ev(S, i, ty, pos) { /* ground events as the roll plays back */
      if (!SND_LAND || !ac || !on) return; N.ev++;
      if (ty === 'bounce' && i > 0) { const E = S.gnd.events, P = S.gnd.pts, t0 = E[i - 1].t, t1 = E[i].t; let hi = -1e9, y1 = 0; for (let j = 0; j < P.length; j++) { const p = P[j]; if (p.t < t0) continue; if (p.t > t1) break; if (p.y > hi) hi = p.y; y1 = p.y; }
        const h = Math.max(0, hi - y1) * .9144, v = Math.sqrt(19.6 * h), s = K(v / 14, .05, .8); if (s < .07) return; const w = where(pos), L = surf(E[i].lie, pos.x, -pos.z);
        const sp = pcP(S); go((c, o, t) => { const x = vox(c, o, w.g, w.lp, w.pan); if (sp) slowed(sp, () => land(c, x, t, L, s)); else land(c, x, t, L, s); }); } /* PIN_CAM_SND: back up to pitch with the roll */
      else if (ty === 'holed') { const w = where(pos), sp = pcP(S); go((c, o, t) => { const x = vox(c, o, Math.max(.7, w.g), w.lp, w.pan); if (sp) slowed(sp, () => cup(c, x, t, 1)); else cup(c, x, t, 1); }); }
      else if (ty === 'lip' || ty === 'hop') { const w = where(pos); go((c, o, t) => lip(c, vox(c, o, w.g, w.lp, w.pan), t, ty === 'lip' ? 1 : .6)); }
      else if (ty === 'water' && S.lieLand !== 'water') { const w = where(pos), L = rav(pos.x, -pos.z) ? 'scrub' : 'water'; go((c, o, t) => land(c, vox(c, o, w.g, w.lp, w.pan), t, L, .6)); }
    },
    render(spec) { /* offline render for listening: __SND.render({ k: 'strike', s: {...} }) -> { sr, L, R } */
      const sr = 44100, dur = spec.dur || 1.6, c = new OfflineAudioContext(2, sr * dur | 0, sr), o = c.createGain(); o.gain.value = .9; o.connect(c.destination); const t = .03;
      if (spec.seed) sd = spec.seed >>> 0 || 1; const pk = PO.c; if (spec.pool && SND_POOL) { PO.c = null; pStock(c, 1e9); } /* SND_POOL (tests): a seed, and the stock */
      dvO = spec.dv || null; ivO = spec.iv || null; pvO = spec.pv || null; /* DRIVER_V / IRON_V / PUTT_V: listening ('off': as v875) */
      if (spec.k === 'strike') { strike(c, o, t, spec.s); if (spec.s.fire) { ignite(c, o, t); fire(c, o, t, spec.s.fire); } if (spec.extra) extra(c, o, t, spec.s, spec.extra); if (spec.roll) roll(c, o, t + .004, rollS(spec.roll)); }
      else if (spec.k === 'land') { const x = vox(c, o, spec.g ?? 1, spec.lp || 0, 0); (spec.seq || [[0, spec.L, spec.s ?? 1]]).forEach(([dt, L, s]) => land(c, x, t + dt, L, s)); }
      else if (spec.k === 'cup') cup(c, o, t, 1);
      else if (spec.k === 'pcland') { const pre = spec.pre ?? .5, x = vox(c, o, 1, 0, 0); if (PIN_CAM_SND && spec.p) { swell(c, x, t, pre); slowLand(c, x, t + pre, spec.L || 'green', spec.s ?? .8, spec.p); } else land(c, x, t + pre, spec.L || 'green', spec.s ?? .8); (spec.b || []).forEach(([dt, s2, p2]) => { if (p2 && p2 < 1) slowed(p2, () => land(c, x, t + pre + dt, spec.L || 'green', s2)); else land(c, x, t + pre + dt, spec.L || 'green', s2); }); } /* PIN_CAM_SND: listening */
      else if (spec.k === 'lip') lip(c, o, t, 1);
      else if (spec.k === 'squirrel') squirrel(c, o, t, spec.kind, spec.pan || 0, spec.g ?? 1);
      else if (spec.k === 'honk') for (const [dt, k] of spec.seq) honkAt(c, o, t + dt, .3 * k, 4200, 0);
      else if (spec.k === 'gull') gullCall(c, o, t, spec.pan || 0, spec.v ?? .05, spec.lp || 0); /* CD_GULLS (listening) */
      else if (spec.k === 'curlew') curlewCall(c, o, t, spec.pan || 0, spec.v ?? .035, spec.lp || 0);
      else if (spec.k === 'bird') bird(c, o, t, spec.kind, spec.pan || 0, spec.v || .05);
      else if (spec.k === 'mix') { let fh = null; for (const [dt, sp] of spec.seq) { if (sp.k === 'strike') { strike(c, o, t + dt, sp.s); if (sp.s.fire) { ignite(c, o, t + dt); fh = fire(c, o, t + dt, sp.s.fire); } } else if (sp.k === 'quench') quench(fh, t + dt); else if (sp.k === 'land') land(c, vox(c, o, sp.g ?? 1, sp.lp || 0, sp.pan || 0), t + dt, sp.L, sp.s); else if (sp.k === 'cup') cup(c, o, t + dt, 1); else if (sp.k === 'bird') bird(c, o, t + dt, sp.kind, sp.pan || 0, sp.v || .045); else if (sp.k === 'nature') nature(c, o, t + dt, sp.kind, sp.pan || 0, sp.p || null); else if (sp.k === 'squirrel') squirrel(c, o, t + dt, sp.kind, sp.pan || 0, sp.g ?? 1); } }
      else if (spec.k === 'nature') nature(c, o, t, spec.kind, spec.pan || 0, spec.p || null);
      else if (spec.k === 'birds') { let tt = t; for (const [dt, kind, pan, v] of spec.seq) bird(c, o, tt += dt, kind, pan, v); }
      dvO = ivO = pvO = null; if (spec.pool && SND_POOL) { PO.c = null; if (pk) pStock(pk, 0); } /* (the live stock starts again) */
      return c.startRendering().then(b => ({ sr, L: Array.from(b.getChannelData(0)), R: Array.from(b.getChannelData(1)) }));
    }
  };
})());
/* the speaker buttons: home screen top-right (left of full screen) and the in-game Home dialog's corner */
const LIE_PAINT = true;
/* false = as v445 */ __SP.$5abb289b = () => { try { if (LIE_PAINT) document.documentElement.classList.add('liePaint'); } catch (e) {}
};
const LIE_CLIP = false;
/* v447: off (Neil 18:47 "do we need 444 clipping?"): LIE_PAINT fixed the corner without it */ /* false = as v443 */ __SP.$e84fba8f = () => { try { if (LIE_CLIP) document.documentElement.classList.add('lieClip'); } catch (e) {}
};
const TAG_BOLD = true;
/* the lie card's "Hole 1 · Par 4 · Shot 1" line in bold. false = as v442 */ __SP.$bfb84dcb = () => { try { if (TAG_BOLD) document.documentElement.classList.add('tagBold'); } catch (e) {}
};
const SG_TEMPO = { carry: .5, side: .65 }; /* v467 (Neil 22:44, "a touch more forgiving"): .6 -> .5 and .75 -> .65 */ /* Neil (11-18 18:16-18:20): "still leaving chips short a lot, from good lies... up hill ones" / "reduce bad tempo affect on chips and bunker shots a bit". A mistimed tempo always costs carry (up to 15.5%), so on a chip it only ever comes up short. Around the green (chip, flop, sand, and pitches of 50 yd or less) that carry loss is x0.6 and the tempo's push/pull x0.75. Flubs (blade/chunk) unchanged. null = as v444 */
const QUIT_SND = false; /* Neil (11-18 12:46): "We don't need the sound button toggle on the quit modal": the speaker button in the in-game Quit dialog's corner is gone; sound stays togglable from the home screen's speaker button (top right). true = as v439 */
__SP.$ee2762a2 = () => { if (SOUND && SND_TOGGLE) (() => {
  const ICON = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.3h3.6L11.6 5.4v13.2l-4.5-3.9H3.5z" fill="#fff" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>${on ? '<path d="M15 9.2a4 4 0 010 5.6M17.9 6.5a7.8 7.8 0 010 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' : '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`;
  const btns = []; const sync = () => btns.forEach(b => { b.innerHTML = ICON(SND.on); b.setAttribute('aria-label', SND.on ? 'Sound on (tap to mute)' : 'Sound off (tap to turn on)'); b.setAttribute('aria-pressed', String(SND.on)); b.classList.toggle('off', !SND.on); });
  const flip = () => { SND.set(!SND.on); sync(); };
  const fs = document.getElementById('fsBtn');
  if (fs) { const b = document.createElement('button'); b.type = 'button'; b.className = 'appBtn ic'; b.id = 'sndBtn'; fs.parentNode.insertBefore(b, fs); btns.push(b); b.addEventListener('click', e => { e.stopPropagation(); flip(); }); }
  const qc = document.querySelector('#quitUI .qcard');
  if (qc && QUIT_SND) { const b = document.createElement('button'); b.type = 'button'; b.className = 'qsnd'; qc.appendChild(b); btns.push(b); let pu = 0;
    b.addEventListener('pointerup', e => { e.stopPropagation(); pu = performance.now(); flip(); }); /* the dialog closes on any button's release: keep this one to itself */
    b.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); if (performance.now() - pu > 600) flip(); }); } /* (a keyboard press only clicks) */
  sync();
})();
};
let AC = null, NB = null;
const SFX_OLD = false; /* the old cartoon pops / ticks / whooshes / thwack / plop / splash (silent since 14 Nov). Neil 16 Nov: only strike, landing and birds, so they stay off; SND above plays the real ones */
function audioInit() { if (SOUND) SND.unlock(); if (AC || !SFX_OLD) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; } }
function sfx(type) {
  if (!AC) return; try {
    const t = AC.currentTime, out = AC.destination;
    const env = (g, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
    const osc = (type, f0, f1, a, d) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, a, d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); };
    const noise = (ft, f0, f1, q, a, d) => { const s = AC.createBufferSource(); s.buffer = NB; const f = AC.createBiquadFilter(); f.type = ft; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); f.Q.value = q; const g = AC.createGain(); env(g, a, d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d + .02); };
    if (type === 'tick') osc('square', 1400, 1100, .05, .04);
    if (type === 'pop') osc('sine', 520, 880, .08, .09);
    if (type === 'whoosh') noise('bandpass', 350, 2600, 1.2, .12, .28);
    if (type === 'thwack') { noise('bandpass', 2400, 900, 1.5, .55, .12); osc('sine', 190, 70, .45, .16); }
    if (type === 'plop') osc('sine', 320, 110, .2, .14);
    if (type === 'splash') noise('lowpass', 1600, 300, .7, .45, .7);
  } catch (e) {}
}
const NEIL_VISOR = true; /* Neil (11-16 19:40): in game Neil wears a white golf visor (band + bill, no crown, hair puffing over it). The home screen and MP faces keep his no-hat art, like the crew's hats. false = no visor, exactly as before */
const NEIL_VISOR_SVG = '<defs><linearGradient id="avVb" x1="28" x2="72" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c9ced8"/><stop offset=".14" stop-color="#e9ebef"/><stop offset=".38" stop-color="#ffffff"/><stop offset=".64" stop-color="#f6f5f1"/><stop offset=".88" stop-color="#dfe2e7"/><stop offset="1" stop-color="#c3c9d3"/></linearGradient><linearGradient id="avVr" x1="23" x2="77" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cdd2db"/><stop offset=".13" stop-color="#eef0f2"/><stop offset=".4" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f5f1"/><stop offset=".9" stop-color="#e2e5ea"/><stop offset="1" stop-color="#c6ccd6"/></linearGradient><linearGradient id="avVs" x1="0" y1="38" x2="0" y2="46.6" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="#5a2a22" stop-opacity=".38"/><stop offset="1" stop-color="#5a2a22" stop-opacity="0"/></linearGradient></defs><path d="M32.6 24.0 C29.6 24.2 26.4 26.4 26.2 30.6 C27.0 30.2 27.8 30.4 28.4 31.0 L30.0 30.0Z M67.4 24.0 C70.4 24.2 73.6 26.4 73.8 30.6 C73.0 30.2 72.2 30.4 71.6 31.0 L70.0 30.0Z M28.8 40.4 C27.0 41.4 25.8 43.2 25.4 45.8 C26.4 45.0 27.6 44.8 28.8 45.2 C28.4 46.0 28.4 47.0 28.8 47.8 C29.6 46.4 30.6 45.4 31.6 45.0 L31.4 40.6Z M71.2 40.4 C73.0 41.4 74.2 43.2 74.6 45.8 C73.6 45.0 72.4 44.8 71.2 45.2 C71.6 46.0 71.6 47.0 71.2 47.8 C70.4 46.4 69.4 45.4 68.4 45.0 L68.6 40.6Z" fill="#86684b"/><path d="M30.4 27.2 Q29.0 28.2 28.6 29.6 M69.6 27.2 Q71.0 28.2 71.4 29.6 M36.0 25.8 Q34.4 26.4 33.6 27.6 M44.2 23.6 Q42.6 24.0 41.6 25.0 M56.6 23.4 Q55.0 23.8 54.0 24.8 M64.6 25.4 Q63.0 25.8 62.2 26.8" fill="none" stroke="#4e3a29" stroke-width=".8" stroke-linecap="round" opacity=".75"/><path d="M32.2 24.0 C29.6 24.2 26.4 26.4 26.2 30.6 C27.0 30.2 27.8 30.4 28.4 31.0 M67.8 24.0 C70.4 24.2 73.6 26.4 73.8 30.6 C73.0 30.2 72.2 30.4 71.6 31.0" fill="none" stroke="#1d2a1a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.4 42.0 Q27.2 43.2 26.8 44.4 M71.6 42.0 Q72.8 43.2 73.2 44.4" fill="none" stroke="#4e3a29" stroke-width=".7" stroke-linecap="round" opacity=".7"/><path d="M28.8 40.4 C27.0 41.4 25.8 43.2 25.4 45.8 C26.4 45.0 27.6 44.8 28.8 45.2 C28.4 46.0 28.4 47.0 28.8 47.8 M71.2 40.4 C73.0 41.4 74.2 43.2 74.6 45.8 C73.6 45.0 72.4 44.8 71.2 45.2 C71.6 46.0 71.6 47.0 71.2 47.8" fill="none" stroke="#1d2a1a" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.6 42.4 Q50 36.6 71.4 42.4 L70.8 46.6 Q50 42.6 29.2 46.6Z" fill="url(#avVs)"/><path d="M29.0 29.6 Q50 21.4 71.0 29.6 C72.0 31.6 72.4 34.8 72.2 39.6 Q50 34.6 27.8 39.6 C27.6 34.8 28.0 31.6 29.0 29.6Z" fill="url(#avVb)"/><path d="M30.2 31.4 Q50 24.0 69.8 31.4" fill="none" stroke="#b9c0cc" stroke-width="1.6" stroke-linecap="round" opacity=".5"/><path d="M23.0 42.8 C24.4 40.4 27.0 39.2 30.4 38.6 Q50 34.0 69.6 38.6 C73.0 39.2 75.6 40.4 77.0 42.8 Q76.8 44.2 74.8 44.0 Q50 37.0 25.2 44.0 Q23.2 44.2 23.0 42.8Z" fill="url(#avVr)"/><path d="M23.2 41.8 Q50 37.0 76.8 41.8 L77.0 42.8 Q76.8 44.2 74.8 44.0 Q50 37.0 25.2 44.0 Q23.2 44.2 23.0 42.8Z" fill="#b4bbc7"/><path d="M24.4 42.6 Q50 38.6 75.6 42.6" fill="none" stroke="#9aa2b0" stroke-width=".9" stroke-linecap="round" opacity=".55"/><path d="M31.4 39.6 Q50 35.4 68.6 39.6" fill="none" stroke="#d3d8e0" stroke-width="1.2" stroke-linecap="round"/><path d="M25.6 40.4 Q50 35.2 74.4 40.4" fill="none" stroke="#c4c9d2" stroke-width=".45" stroke-dasharray="1.1 .8" stroke-linecap="round"/><path d="M23.2 41.8 Q50 37.0 76.8 41.8" fill="none" stroke="#7f8696" stroke-width=".9" stroke-linecap="round" opacity=".7"/><path d="M24.2 41.1 Q50 36.3 75.8 41.1" fill="none" stroke="#ffffff" stroke-width=".7" stroke-linecap="round" opacity=".9"/><path d="M30.4 38.6 Q50 34.0 69.6 38.6" fill="none" stroke="#1d2a1a" stroke-width="1.3" stroke-linecap="round" opacity=".85"/><path d="M27.8 39.6 C27.6 34.8 28.0 31.6 29.0 29.6 Q50 19.0 71.0 29.6 C72.0 31.6 72.4 34.8 72.2 39.6 M30.4 38.6 C27.0 39.2 24.4 40.4 23.0 42.8 Q23.2 44.2 25.2 44.0 Q50 37.0 74.8 44.0 Q76.8 44.2 77.0 42.8 C75.6 40.4 73.0 39.2 69.6 38.6" fill="none" stroke="#1d2a1a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'; /* static parts only, no filters/masks: it rides on the head layer, drawn over the brows and under the mouth */
const NEIL_VISOR_LOGO = true; /* Neil (11-17 19:14): his script-m logo (his own image, traced; stroke ~30% thicker) on the front of the visor band. false = the plain white visor, exactly as before */
const NEIL_VISOR_LOGO_SVG = '<path d="M53.74 27.86 L53.52 27.63 L53.19 27.45 L52.89 27.37 L52.52 27.37 L51.85 27.56 L51.00 28.04 L50.52 27.52 L50.33 27.41 L49.96 27.30 L49.33 27.34 L49.00 27.45 L48.37 27.82 L47.67 28.49 L47.11 29.19 L46.74 29.74 L46.04 30.97 L45.67 30.67 L45.30 30.45 L45.04 30.49 L44.89 30.67 L44.93 30.93 L45.41 31.26 L45.74 31.56 L45.22 32.78 L45.00 33.67 L44.96 34.30 L45.00 34.34 L45.00 34.56 L45.19 34.97 L45.52 35.23 L45.74 35.30 L46.11 35.30 L46.67 35.04 L47.07 34.56 L47.22 34.26 L47.33 33.89 L47.37 33.08 L47.19 32.41 L47.04 32.11 L46.70 31.63 L46.52 31.45 L47.30 30.04 L48.15 28.89 L48.56 28.49 L48.89 28.23 L49.30 28.00 L49.56 27.93 L50.04 27.97 L50.41 28.30 L50.48 28.45 L49.56 29.41 L48.96 30.26 L48.67 30.86 L48.52 31.30 L48.48 31.67 L48.44 31.71 L48.48 32.11 L48.63 32.49 L48.85 32.74 L49.04 32.86 L49.26 32.93 L49.70 32.93 L50.26 32.71 L50.78 32.26 L51.04 31.89 L51.30 31.34 L51.48 30.49 L51.48 29.63 L51.44 29.60 L51.41 29.11 L51.26 28.67 L51.52 28.45 L52.15 28.11 L52.52 28.00 L52.96 28.04 L53.26 28.26 L53.37 28.49 L53.41 29.00 L53.37 29.04 L53.33 29.45 L52.93 30.63 L51.85 32.97 L51.70 33.49 L51.70 34.19 L51.78 34.45 L51.96 34.78 L52.15 34.97 L52.56 35.15 L52.93 35.19 L52.96 35.15 L53.33 35.11 L53.81 34.89 L54.07 34.71 L54.63 34.15 L55.04 33.60 L55.11 33.45 L55.11 33.26 L54.96 33.08 L54.85 33.04 L54.63 33.08 L54.11 33.78 L53.67 34.23 L53.15 34.52 L52.96 34.56 L52.63 34.52 L52.37 34.26 L52.30 33.97 L52.30 33.74 L52.41 33.26 L53.56 30.74 L53.81 30.04 L53.96 29.49 L54.00 28.93 L54.04 28.89 L54.00 28.45 L53.93 28.19ZM46.22 32.08 L46.48 32.41 L46.74 33.08 L46.74 33.71 L46.63 34.04 L46.41 34.41 L46.15 34.63 L45.81 34.67 L45.63 34.49 L45.59 33.89 L45.63 33.86 L45.67 33.49 L45.89 32.78ZM50.70 29.11 L50.78 29.19 L50.81 29.56 L50.85 29.60 L50.85 30.49 L50.67 31.23 L50.41 31.71 L50.11 32.04 L49.67 32.30 L49.33 32.30 L49.19 32.19 L49.07 31.93 L49.07 31.67 L49.22 31.15 L49.52 30.56 L49.81 30.11 L50.26 29.56Z" fill="#1b1d1f" fill-rule="evenodd" stroke="#1b1d1f" stroke-width=".2" stroke-linejoin="round"/>';
const CHAT_OVER = true; /* Neil (11-17 20:12): "If the user is typing or saying something, always have that over rule what the canned saying is": in multiplayer, while a chat bubble or typing dots sit on the big golfer (the hitter, or you typing on your turn), the golfer's own canned line is taken down and no new one starts (the mood still shows on the face). false = as v423 */
let CHAT_BUSY = null; /* CHAT_OVER: set by multiplayer: () => is someone's chat on the big golfer right now */
/* ================= AVATAR: blinks, looks, talks, reacts ================= */
const BUBFIT = { c: new Map(), ep: 0, p: false, iw: 0, dirty: false, late: false, off: false, on: false, L: null, Le: -1, Lx: null, two: false, fin: false, base: 18, rm: new Map(), ck: '', S: { fit: 0, hit: 0, meas: 0, lay: 0, ms: 0, max: 0, sw: 0, shr: 0, alt: 0, wide: 0, over: 0, ref: 0, last: '', arith: 0, held: 0, moved: 0 }, cx: new Map(), wd: new Map(), We: -1, id: 0, bi: -1, bw: 0, bh: 0, bm: false, /* BUBBLE_FIT (v2.82): the HUD bubble's width, type size and (a putt's read) wording for a line. pick(el, text, opts) -> { t: the words to show, w: the box's width ('' = its own), fs: the type size ('' = its own), wide, n: lines } or null (a swing is on: fitted later); apply(el, r) writes it; watch() fits a shown line again when its room changed; kick() asks for that. Everything is measured in a hidden shallow copy of the bubble (same id and classes, so the same rules), never in the bubble itself, so its pop-in and what SAY_DODGE reads are as before */
  init() { if (this.on) return; this.on = true; this.iw = innerWidth; const k = () => { this.iw = innerWidth; this.kick(true); }; /* (iw: the window's width, read here and not when a line is set: reading it makes the browser lay the page out) */ addEventListener('resize', k, { passive: true }); addEventListener('orientationchange', () => { k(); setTimeout(k, 300); }, { passive: true }); /* (the UI scale follows a turn 200 ms later) */ try { if (document.fonts) { document.fonts.addEventListener('loadingdone', k); document.fonts.ready.then(k); } } catch (e) {} }, /* (a font that arrives late changes every width: start over) */
  kick(all) { if (all) { this.ep++; this.c.clear(); this.rm.clear(); this.cx.clear(); } this.dirty = true; },
  busy() { try { const p = SW.phase; return p !== 'idle' && !(p === 'release' && SW.rel > .3); } catch (e) { return false; } }, /* a swing is on (the pull, the flick, the strike and the third of a second after it): nothing is measured */
  pick(el, t, o) { const S = this.S, P = app.classList.contains('putting'), read = P && !!(o && o.pre), keep = !!(o && o.keep), k = t + '\u0001' + this.iw + (P ? read ? 'r' : 'p' : 'f') + (keep ? 'k' : '') + '|' + el.style.maxWidth + '|' + this.ep; this.p = P; this.dirty = this.late = false; S.fit++;
    let r = this.c.get(k); if (r) { S.hit++; return r; } if (LAY_LEAN && BUBBLE_STILL && G.view === 'flight' && !this.busy()) { r = this.est(el, t, P, read, keep); if (r) { S.arith++; return r; } } /* LAY_LEAN: in flight too, from the words learned on the tee */ if (this.busy()) { if (BUBBLE_STILL) { r = this.est(el, t, P, read, keep); if (r) { S.arith++; return r; } } /* BUBBLE_STILL: fitted from known words' widths, no layout */ S.sw++; this.late = true; return null; }
    const t0 = performance.now(); try { r = this.work(el, t, P, read, keep); } catch (e) { r = { t, w: '', fs: '', wide: false, n: 0 }; } const d = performance.now() - t0; S.meas++; S.ms += d; if (d > S.max) S.max = d;
    if (r.fs) S.shr++; if (r.t !== t) S.alt++; if (r.wide) S.wide++; if (r.n > 2) { S.over++; S.last = r.t; } if (this.c.size > 400) this.c.clear(); this.c.set(k, r); return r; },
  lig(M, R, px) { if (this.Lx) return this.Lx.map(g => [g[0], g[1] * px / this.base]); if (this.Le !== this.ep) { this.L = new Map(); this.Le = this.ep; } let L = this.L.get(px); if (L) return L; L = []; const w = () => { R.selectNodeContents(M); return R.getBoundingClientRect().width; }; /* the two-span typing (no CSS highlights: WebKit) shapes a line in two pieces, so a ligature the typing is passing through is two plain letters for a moment and its line that much wider (Patrick Hand at 18 px: ll 1.8 px, ff 3.5): each pair's px at this type size, found once per size and font state (M: the hidden copy, at that size) */
    for (const p of ['ff', 'fi', 'fl', 'll', 'tt', 'ft', 'th', 'ti', 'st', 'ct']) { M.textContent = p; const a = w(); M.textContent = ''; for (const ch of p) { const e = document.createElement('span'); e.textContent = ch; M.appendChild(e); } const d = w() - a; if (d > .05) L.push([p, d]); } this.L.set(px, L); return L; },
  work(el, t, P, read, keep) { const M = el.cloneNode(false), s = M.style, R = document.createRange(), F = BUBBLE_FIT; M.hidden = false; M.removeAttribute('aria-live'); M.classList.remove('short', 'bwide', 'bstill'); s.whiteSpace = s.textIndent = s.textAlign = ''; /* (BUBBLE_STILL: not the last line's pins) */ s.visibility = 'hidden'; s.animation = 'none'; s.scale = 'none'; s.width = ''; s.fontSize = ''; el.parentNode.insertBefore(M, el.nextSibling); /* (after the bubble: '#say' still finds the real one) */
    let r; try { const base = this.base = Math.round(parseFloat(getComputedStyle(M).fontSize)) || 18, min = Math.min(base, F.min || base); this.two = !BUBT.ok(); this.ck = this.ep + '|' + this.iw + (P ? 'p' : 'f') + el.style.maxWidth + '|'; if (this.rm.size > 40) this.rm.clear(); const go = (x, wide) => { let a = this.lay(M, R, x, 0, wide); for (let f = base - 1; a.n > 2 && f >= min; f--) { if (a.q && !a.q(f / base)) continue; const b = this.lay(M, R, x, f, wide); if (b.n <= 2) a = b; } return a; }; /* go: at its own size, else a step smaller at a time (a size the words' widths say can't fit isn't laid out) */
      r = go(t, false);
      if (r.n > 2 && read && !keep && BUBBLE_COPY) { const A = bubAlts(t); for (let i = 0; i < A.length && r.n > 2; i++) { const b = this.lay(M, R, A[i], 0, false); r = b.n <= 2 || i < A.length - 1 ? (b.n <= 2 ? b : r) : go(A[i], false); } } /* the putt's read: the first shorter wording that fits (the last one a step smaller if it must) */
      else if (r.n > 2 && P && !read) { const b = go(t, true); if (b.n <= 2) r = b; } /* any other line on the green: the bubble's normal width */
      if (r.n > 2 && !r.w) { this.fin = true; try { r = this.lay(M, R, r.t, parseInt(r.fs) || 0, r.wide); } finally { this.fin = false; } } /* nothing fits two lines: at least the hug */
    } finally { M.remove(); } delete r.q; return r; },
  lay(M, R, t, fs, wide) { const s = M.style, o = { t, w: '', fs: fs ? fs + 'px' : '', wide: !!wide, n: 1 }; this.S.lay++; s.width = ''; s.fontSize = o.fs; if (!!M._w !== o.wide) { M._w = o.wide; M.classList.toggle('bwide', o.wide); } /* one wording at one size: its lines (n), and for two or more the box's width (w) */
    const two = this.two; let G = two ? this.lig(M, R, fs || this.base) : null, max = null; if (G && !G.length) G = null; const cs = getComputedStyle(M), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), bb = cs.boxSizing === 'border-box', edge = pad + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth), box = bb ? edge : 0; o.eg = edge; const inner = () => { const w = parseFloat(cs.width) || 0; return bb ? w - edge : w; }; /* inner: the room for words in the box as it is now (layout px, not rounded) */
    if (two || BUBBLE_STILL) { const key = this.ck + (o.wide ? 'w' : ''); max = this.rm.get(key); if (max == null) { M.textContent = 'W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W W'; max = inner(); this.rm.set(key, max); } if (BUBBLE_STILL) this.cx.set(key, { max, edge, bb }); } /* (two-span typing: the most room the box can give, to know a single line that is about to spill) */
    M.textContent = t; const nd = M.firstChild; if (!nd) return o; const cw = inner(), k = (cw > 0 && M.getBoundingClientRect().width / (cw + edge)) || 1, room = (max != null ? max : cw) - (two ? .3 : 0); /* k: screen px per layout px (1: the copy is not scaled); room: for words when the box is at its max (a wrapped line's box is). Two-span typing: a hair less, its two pieces round their widths apart */
    const rows = () => { R.selectNodeContents(M); const Q = R.getClientRects(), A = []; for (let i = 0; i < Q.length; i++) { const q = Q[i], a = A[A.length - 1]; if (!q.width) continue; if (a && q.top < a.t + q.height * .5) { if (q.left < a.l) a.l = q.left; if (q.right > a.r) a.r = q.right; } else A.push({ t: q.top, l: q.left, r: q.right, h: q.height, g: 0 }); } return A; }, A = rows(); if (!A.length) return o; /* the lines as they wrap by themselves */
    const gap = w => { let d = 0; for (const g of G) if (g[1] > d && w.indexOf(g[0]) >= 0) d = g[1]; return d; }, set = w => { o.cw = Math.ceil(w + .02) + (BUBBLE_FIT.pad || 0); s.width = (o.cw + box) + 'px'; return rows().length <= o.n; }, re = /\S+/g, X = [], h0 = A[0].h || 1; let m, ln = 0, whole = true, gAll = 0;
    while ((m = re.exec(t))) { R.setStart(nd, m.index); R.setEnd(nd, m.index + m[0].length); const q = R.getBoundingClientRect(), g = G ? gap(m[0]) : 0; if (q.height > h0 * 1.5) whole = false; /* (a word broken at its hyphen) */ while (ln < A.length - 1 && q.top > A[ln].t + h0 * .5) ln++; if (g > A[ln].g) A[ln].g = g; if (g > gAll) gAll = g; X.push({ l: q.left, r: q.right, ln, g, s: m[0] }); }
    if (BUBBLE_STILL && whole && X.length) { const C = this.words(fs || this.base); let sp = 0, ns = 0; for (let i = 0; i < X.length; i++) { C.m.set(X[i].s, (X[i].r - X[i].l) / k); if (i && X[i].ln === X[i - 1].ln) { sp += (X[i].l - X[i - 1].r) / k; ns++; } } if (ns) C.sp = sp / ns; } /* BUBBLE_STILL: the words' widths, for est() */
    o.n = A.length; let nat = 0, tight = false; for (const a of A) { const w = (a.r - a.l) / k + (whole ? a.g : gAll); if (w > room + .01) tight = true; if (w > nat) nat = w; } /* nat: the longest line (+ the room its ligatures need in the two-span typing); tight: it hasn't got that room */
    const one = o.n === 1; const pin1 = () => { if (!BUBBLE_STILL) return; o.tw = (A[0].r - A[0].l) / k; if (set(Math.min(nat, room))) { o.w = s.width; if (two && o.cw + edge < 78) o.ti = Math.max(0, Math.min((78 - edge - o.tw) / 2, 78 - edge - o.tw - gAll - .5)); } else s.width = ''; }; /* BUBBLE_STILL: one line's box is pinned too (its text + its ligatures' room); ti: a .short bubble's words held by an indent, not centred, so a split ligature can't shift them */ if (one && (!two || !tight || !whole || X.length < 2)) { pin1(); return o; } /* one line: the box already hugs it (unless it is about to spill to a second while it types: then it is set as two) */
    let sp = 0, ns = 0; for (let i = 1; i < X.length; i++) if (X[i].ln === X[i - 1].ln) { sp += (X[i].l - X[i - 1].r) / k; ns++; } if (ns) sp /= ns;
    const W = X.map(x => (x.r - x.l) / k), N = W.length, gb = new Array(N + 1).fill(0), tot = W.reduce((p, c) => p + c, 0) + sp * (N - 1); for (let i = N - 1; i >= 0; i--) gb[i] = Math.max(gb[i + 1], X[i].g);
    const split = sc => { let a = 0, ga = 0, b = tot, best = 0; for (let i = 0; i < N - 1; i++) { a += W[i] + (i ? sp : 0); b -= W[i] + sp; if (X[i].g > ga) ga = X[i].g; const mx = Math.max(a + ga, b + gb[i + 1]) * sc; if (mx <= room + .01 && (!best || mx < best)) best = mx; } return best; }; /* two lines at sc times this size: the split that leaves the longer one shortest (words' widths + the spaces between + their ligatures' room); 0: none fits */
    const ok = whole && ns > 0, b2 = ok && o.n <= 2 ? split(1) : 0; if (one) { if (!b2) { pin1(); return o; } o.n = 2; }
    if (o.n > 2) { if (ok) o.q = split; /* (lets work() skip the sizes that can't fit either) */ if (!this.fin) return o; }
    const best = o.n === 2 && b2 ? b2 : nat; if (set(Math.min(best, room)) || (best < nat && set(Math.min(nat, room)))) o.w = s.width; else s.width = ''; if (o.n === 2 && tight && !b2) o.n = 3; return o; }, /* (checked in the copy: the same lines at that width, else the plain hug, else as it was. Two lines with no room for a split ligature count as three: the typing would spill) */
  words(px) { if (this.We !== this.ep) { this.wd = new Map(); this.We = this.ep; } let C = this.wd.get(px); if (!C) this.wd.set(px, C = { m: new Map(), sp: 0 }); if (C.m.size > 4000) C.m.clear(); return C; }, /* BUBBLE_STILL: each word's width as the hidden copy laid it out (per type size and font state), and a space's */
  learn(el, who) { /* LAY_LEAN: the widths of every word in this golfer's lines, 25 a call, in one hidden copy laid out once (as lay() measures them); called on the tee while nothing moves */
    if (this.lw !== who + '|' + this.ep) { this.lw = who + '|' + this.ep; const W = new Set(), all = v => { if (typeof v === 'string') { for (const w of v.match(/\S+/g) || []) if (w.indexOf('{') < 0) W.add(w); } else if (v && typeof v === 'object') for (const x of Object.values(v)) all(x); }; all(VOICE.neil); all(VOICE[who]); try { all(HAZ_K.lines); } catch (e) {} this.lq = [...W]; }
    if (!this.lq || !this.lq.length) return; const first = !this.cx.has(this.ep + '|' + this.iw + (app.classList.contains('putting') ? 'p' : 'f') + el.style.maxWidth + '|') || !this.words(this.base).sp, L = first ? [] : this.lq.splice(0, 25), M = el.cloneNode(false), s = M.style, R = document.createRange(); M.hidden = false; M.removeAttribute('aria-live'); M.classList.remove('short', 'bwide', 'bstill'); s.whiteSpace = s.textIndent = s.textAlign = ''; s.visibility = 'hidden'; s.animation = 'none'; s.scale = 'none'; s.width = ''; s.fontSize = ''; el.parentNode.insertBefore(M, el.nextSibling);
    try { const base = this.base = Math.round(parseFloat(getComputedStyle(M).fontSize)) || 18; this.two = !BUBT.ok(); this.ck = this.ep + '|' + this.iw + (app.classList.contains('putting') ? 'p' : 'f') + el.style.maxWidth + '|'; const C = this.words(base); if (first) { this.lay(M, R, 'on the green', 0, false); if (!C.sp || !this.cx.has(this.ck)) this.lq = []; return; } /* (the first call: the box's own measures only) */
      M.textContent = L.join(' '); const nd = M.firstChild, k = M.getBoundingClientRect().width / (M.offsetWidth || 1) || 1; let i = 0, h0 = 0; for (const w of L) { R.setStart(nd, i); R.setEnd(nd, i + w.length); i += w.length + 1; const q = R.getBoundingClientRect(); if (!h0 || q.height < h0) h0 = q.height; if (q.width && q.height < h0 * 1.5) C.m.set(w, q.width / k); } } catch (e) { this.lq = []; console.error(e); } finally { M.remove(); } },
  est(el, t, P, read, keep) { const two = !BUBT.ok(), px = this.base, C = this.We === this.ep ? this.wd.get(px) : null, G = !two ? [] : this.L && this.Le === this.ep ? this.L.get(px) : null; if (!C || !C.sp || !G) return null; /* BUBBLE_STILL: a line's fit with no layout at all (a swing is on), from words measured before: the same answer lay() gives or null (a word not seen, or anything within 1 px of a limit: the line waits instead). Only the plain cases: one line, or two at the bubble's own type size */
    const I = this.cx.get(this.ep + '|' + this.iw + (P ? 'p' : 'f') + el.style.maxWidth + '|'), ws = t.match(/\S+/g); if (!I || !ws) return null; const W = [], Gp = [], N = ws.length, sp = C.sp, room = I.max - (two ? .3 : 0); let tot = sp * (N - 1), gAll = 0;
    for (const w of ws) { const v = C.m.get(w); if (v == null) return null; let d = 0; for (const g of G) if (g[1] > d && w.indexOf(g[0]) >= 0) d = g[1]; W.push(v); Gp.push(d); tot += v; if (d > gAll) gAll = d; }
    const o = { t, w: '', fs: '', wide: false, n: 1, eg: I.edge }, pin = w => { o.cw = Math.ceil(w + .02) + (BUBBLE_FIT.pad || 0); o.w = (o.cw + (I.bb ? I.edge : 0)) + 'px'; };
    if (tot + gAll <= room - 1) { pin(tot + gAll); o.tw = tot; if (two && o.cw + I.edge < 78) o.ti = Math.max(0, Math.min((78 - I.edge - tot) / 2, 78 - I.edge - tot - gAll - .5)); return o; }
    if (tot <= room + 1 || /\S[-\/\u2014\u2026]\S/.test(t)) return null; /* (about one line's worth, or a word that can break inside: not sure) */
    let n = 1, cur = 0; for (let i = 0; i < N; i++) { const a = cur ? cur + sp + W[i] : W[i]; if (!cur || a <= room - 1) cur = a; else if (a <= room + 1) return null; else { n++; cur = W[i]; } } if (n !== 2) return null;
    let a = 0, ga = 0, b = tot, best = 0; const gb = new Array(N + 1).fill(0); for (let i = N - 1; i >= 0; i--) gb[i] = Math.max(gb[i + 1], Gp[i]); for (let i = 0; i < N - 1; i++) { a += W[i] + (i ? sp : 0); b -= W[i] + sp; if (Gp[i] > ga) ga = Gp[i]; const mx = Math.max(a + ga, b + gb[i + 1]); if (mx <= room - 1 && (!best || mx < best)) best = mx; }
    if (!best) return null; o.n = 2; pin(best); return o; },
  apply(el, r) { const s = el.style, pin = BUBBLE_STILL && !!(r && r.w && r.cw), w = !r ? '' : pin ? r.cw + 'px' : r.w, f = r ? r.fs : '', wd = !!(r && r.wide); if (s.width !== w) s.width = w; if (s.fontSize !== f) s.fontSize = f; if (el.classList.contains('bwide') !== wd) el.classList.toggle('bwide', wd);
    if (BUBBLE_STILL) { const ti = pin && r.ti != null ? r.ti + 'px' : '', nw = pin && r.n === 1 ? 'nowrap' : ''; if (el.classList.contains('bstill') !== pin) el.classList.toggle('bstill', pin); if (s.textIndent !== ti) { s.textIndent = ti; s.textAlign = ti ? 'left' : ''; } if (s.whiteSpace !== nw) s.whiteSpace = nw; } }, /* BUBBLE_STILL: bstill = the box is this width whatever the page's state (content-box, no max-width: index.html); one line never wraps */
  watch(el, st) { if (!this.off && (this.dirty || this.late || (!BUBBLE_STILL && app.classList.contains('putting') !== this.p)) && !this.busy()) { this.S.ref++; this.apply(el, this.pick(el, st.text, { pre: st.pre, keep: true })); if (BUBBLE_STILL && BUB_FIT) { el.classList.remove('short'); el.classList.toggle('short', el.offsetWidth < 78); } } /* (BUBBLE_STILL: not for the green's rule coming or going: the line keeps its box; after a re-fit the one-word test again) */
    if (BUBBLE_STILL && PROF && st.shown < st.text.length) { const w = el.offsetWidth, h = el.offsetHeight; if (this.bi !== this.id) { this.bi = this.id; this.bm = false; } else if ((w !== this.bw || h !== this.bh) && !this.bm) { this.bm = true; this.S.moved++; } this.bw = w; this.bh = h; } }, /* (?prof only: the box read every frame of the typing; a change is counted once a line) */ /* a line is up and its room changed (or it was set during a swing): the same words, fitted again */
  like(c, t) { if (BUBBLE_FIT) this.apply(c, this.pick(c, t, { keep: true })); }, /* another copy of the bubble (the tutorial's look-ahead) gets the fit the bubble would */
  why() { const S = this.S; return `speech bubble (BUBBLE_FIT${BUBBLE_COPY ? ' + BUBBLE_COPY' : ''}): ${S.fit} lines fitted: ${S.hit} from memory, ${S.meas} measured (${S.lay} layouts of a hidden copy, ${S.ms.toFixed(1)} ms in all, slowest ${S.max.toFixed(1)} ms), ${S.sw} put off for a swing, ${S.ref} fitted again · type a step smaller ${S.shr}, shorter wording ${S.alt}, normal width on the green ${S.wide} · ${BUBBLE_STILL ? `still (BUBBLE_STILL): fitted from known words ${S.arith}, held till a swing was over ${S.held}, box changed while typing ${S.moved} · ` : ''}over 2 lines: ${S.over}${S.over ? ' (last: "' + S.last + '")' : ''}`; } };
const SAY_LEAN = true; /* sd626 (Neil's tablet ?prof logs: the greet line's timeout 13-29 ms): each new line set a --sayH custom property (the bubble's height) on #app, which nothing reads any more (no CSS or script uses it), and setting it restyles everything under #app, which the bubble's own measuring (BUB_FIT, SAY_DODGE) and the animation restart then had to wait for. Not set now; nothing drawn changes. false = as v626 */
const AVK = { f: { x: .15, y: 1 }, w: { x: 0, y: -1 }, a: { x: 0, y: 0 }, b: { focus: 'focus', watch: 'up', oops: 'up', sad: 'sad', happy: 'happy', proud: 'happy', nervous: 'sad' }, m: { focus: 'tight', watch: 'o', oops: 'shock', sad: 'frown', happy: 'grin', proud: 'grin', nervous: 'wobble' } }; /* GC_SCRATCH.av: the face's fixed look targets (only ever read: st.lookT is replaced, never written into), the aim view's one (rewritten each frame before it is read) and its two lookup tables */
const FACE_YOU_BG = '#8fd3ff', FACE_BGS = { neil: '#cfd4da', hunter: '#f7adba', sean: '#ffe9a3', sherbo: '#8dc5c8', darren: '#ffd0a1', henry: '#a2b7ee', nyz: '#dbf0a6', marsh: '#ffcbe5', piggy: '#baf0df', mae: '#c1aded', jt: '#e6dbff', mccarthy: '#a1cfaa' }; /* v4.07 (was the tour's own, v3.85): each golfer's flat background in lists of faces: the tour, course records, multiplayer. Your own golfer: always the normal blue (v3.86). A golfer without one keeps the sky and hill; null = everyone does */
function softFace(svg, w, me) { /* a face's art with its flat background, the hill out */ const c = FACE_BGS && FACE_BGS[w] && (me ? FACE_YOU_BG : FACE_BGS[w]); return c ? svg.replace(/(<rect width="100" height="100" fill=")#8fd3ff/, '$1' + c).replace(/<path d="M0 78 Q30 66 52 74 T100 70 V100 H0Z"[^>]*?(\/>|><\/path>)/, '') : svg; }
__SP.AV = () => ((() => {
  let head = $('#avHead'), body = $('#avBody'), eyeL = $('#avEyeL'), eyeR = $('#avEyeR'), brows = $('#avBrows'), mouth = $('#avMouth'), sweat = $('#avSweat'); const bubble = $('#say');
  bubble.textContent = ''; const sayA = document.createElement('span'), sayB = document.createElement('span'); sayB.style.opacity = '0'; bubble.append(sayA, sayB); if (BUBBLE_FIT) BUBFIT.init(); /* BUBBLE_FIT */
  /* v1.41 MOUTH_FB: each gradient fill also names a solid colour, which WebKit paints when it drops the gradient (it painted nothing: skin showed in the open mouth) */
  let MOUTH = {
    rest: ['M40.2 66.4 Q50 69.4 59.8 66.4 Q57.6 73.6 50 73.8 Q42.4 73.6 40.2 66.4Z', 'url(#avTe) #fffaf0'],
    closed: ['M42.2 68.2 Q50 71.4 57.8 68.0', 'none'],
    small: ['M45 68.4 Q50 74 55 68.4 Q50 69.6 45 68.4Z', 'url(#avMo) #4a1b1b'],
    wide: ['M41.6 67.6 Q50 80 58.4 67.6 Q50 69.8 41.6 67.6Z', 'url(#avMo) #4a1b1b'],
    o: ['M46.8 70.6 a3.2 3.8 0 1 0 6.4 0 a3.2 3.8 0 1 0 -6.4 0Z', 'url(#avMo) #4a1b1b'],
    ee: ['M42 67.8 Q50 74.4 58 67.8 Q50 69.4 42 67.8Z', 'url(#avMo) #4a1b1b'],
    grin: ['M38.6 65.8 Q50 69.2 61.4 65.4 Q59.2 77 50 77.4 Q40.8 77 38.6 65.8Z', 'url(#avGr) #4a1b1b'],
    frown: ['M43.2 72.2 Q50 67.4 56.8 72.2', 'none'],
    shock: ['M45.6 71.6 a4.4 5.4 0 1 0 8.8 0 a4.4 5.4 0 1 0 -8.8 0Z', 'url(#avMo) #4a1b1b'],
    tight: ['M43.4 69.6 Q47 68.6 50 69.4 T56.6 69', 'none'],
    wobble: ['M42 69.8 q2 -2 4 0 t4 0 t4 0 t4 0', 'none']
  };
  let BROWS = {
    neutral: 'M35.6 47.8 Q40.6 46.0 46.6 46.9 M53.4 46.9 Q59.4 46.0 64.4 47.8',
    focus: 'M35.8 46.2 Q41.0 46.2 46.6 48.4 M53.4 48.4 Q59.0 46.2 64.2 46.2',
    up: 'M35.6 44.4 Q40.6 42.2 46.6 43.4 M53.4 43.4 Q59.4 42.2 64.4 44.4',
    sad: 'M35.8 48.2 Q41.0 47.8 46.6 45.0 M53.4 45.0 Q59.0 47.8 64.2 48.2',
    happy: 'M35.6 46.6 Q40.6 44.4 46.6 45.6 M53.4 45.6 Q59.4 44.4 64.4 46.6'
  };
  const st = { mood: 'neutral', moodT: 0, look: { x: 0, y: 0 }, lookT: { x: 0, y: 0 }, glanceT: 0, nextSacc: 1.5, nextBlink: 2.5, blinkT: -1, dbl: false,
    text: '', shown: 0, typeAcc: 0, hideT: 0, viseme: 'rest', visT: 0, focus: false, nod: 0, shake: 0, hop: 0, queue: [] };
  let lastM = '', lastB = '', lastH = '', headL = head.ownerSVGElement, idleM = 'rest', idleT = 3;
  /* AV_PAINT: one svg for every golfer's gradients, the first thing in <body> (never display:none, never moved or rebuilt); one copy per distinct gradient */
  const PAINT = AV_PAINT ? (() => { const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), d = document.createElementNS(NS, 'defs'); s.id = 'avPaint'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false'); s.setAttribute('width', '0'); s.setAttribute('height', '0'); s.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none'; s.appendChild(d); document.body.insertBefore(s, document.body.firstChild); return { d, by: new Map(), n: 0 }; })() : null;
  const PS_RE = /<(linearGradient|radialGradient)\b[^>]*\bid="(av[A-Za-z0-9]*)"[^>]*>[\s\S]*?<\/\1>/g;
  function paintOut(html) { const ren = {}; /* AV_PAINT: an art's gradients move to #avPaint (the same markup, parsed as the art is); its url()s point there */
    const out = html.replace(/<defs>([\s\S]*?)<\/defs>/g, (all, inner) => { const rest = inner.replace(PS_RE, (g, tag, id) => { const key = g.replace(` id="${id}"`, ''); let nid = PAINT.by.get(key);
      if (!nid) { nid = 'tpP' + (++PAINT.n) + id.slice(2); PAINT.by.set(key, nid); const t = document.createElement('div'); t.innerHTML = '<svg>' + g.replace(` id="${id}"`, ` id="${nid}"`) + '</svg>'; PAINT.d.appendChild(t.firstChild.firstChild); }
      ren[id] = nid; return ''; }); return rest.trim() ? `<defs>${rest}</defs>` : ''; });
    return { html: out.replace(/url\(#(av[A-Za-z0-9]*)\)/g, (m, id) => ren[id] ? `url(#${ren[id]})` : m), ren }; }
  function paint(who) { const a = ART[who]; if (!PAINT || !a || a.painted) return; const Ga = paintOut(a.html), M = a.home === a.html ? Ga : paintOut(a.home);
    for (const k in Ga.ren) if (k in M.ren && M.ren[k] !== Ga.ren[k]) return; /* (two arts of one golfer that disagree on a gradient keep their own, as v1.41: the one mouth table can't point at both) */
    const ren = { ...M.ren, ...Ga.ren }, T = {}; for (const k in a.MOUTH) { const m = a.MOUTH[k]; T[k] = [m[0], m[1].replace(/url\(#(av[A-Za-z0-9]*)\)/g, (x, id) => ren[id] ? `url(#${ren[id]})` : x)]; }
    a.html = Ga.html; a.home = M.html; a.MOUTH = T; a.painted = true; }
  function fixMouth(html, T) { /* AV_MOUTH_FIXED: the art's one mouth path -> a group of paths, one per fill the table uses (the art's own first), each fill fixed; only the one with the art's own fill has a shape */
    return html.replace(/<path id="avMouth"([^>]*?)\s*(?:\/>|><\/path>)/, (all, at) => { const d0 = (at.match(/ d="([^"]*)"/) || [])[1], f0 = (at.match(/ fill="([^"]*)"/) || [])[1]; if (d0 == null || f0 == null || !T) return all;
      const rest = at.replace(/ d="[^"]*"/, '').replace(/ fill="[^"]*"/, ''), fs = [f0]; for (const k in T) if (fs.indexOf(T[k][1]) < 0) fs.push(T[k][1]);
      if (MOUTH_SWAP) { const E = [{ d: d0, f: f0, k: [] }]; for (const k in T) { const [d, f] = T[k]; let e = E.find(x => x.d === d && x.f === f); if (!e) E.push(e = { d, f, k: [] }); e.k.push(k); } /* MOUTH_SWAP: one path per shape and fill (the art's own first, shown), shown by its visibility attribute */
        return '<g id="avMouth">' + E.map((e, i) => `<path data-ms=" ${e.k.join(' ')} " visibility="${i ? 'hidden' : 'inherit'}" d="${e.d}" fill="${e.f}"${rest}/>`).join('') + '</g>'; }
      return '<g id="avMouth">' + fs.map(f => `<path data-ms=" ${Object.keys(T).filter(k => T[k][1] === f).join(' ')} " d="${f === f0 ? d0 : ''}" fill="${f}"${rest}/>`).join('') + '</g>'; }); }
  function prep(who) { const a = ART[who]; if (!a || a.prepped) return; a.prepped = true; if (AV_PAINT) paint(who); /* AV_PAINT, AV_MOUTH_FIXED: every art (Neil's boot art too) goes through here once */
    if (AV_MOUTH_FIXED) { const h = a.html, hm = a.home; a.html = fixMouth(h, a.MOUTH); a.home = hm === h ? a.html : fixMouth(hm, a.MOUTH); } }
  function mouthSet(g, T, key) { const m = T && T[key]; if (!g || !m || g.tagName.toLowerCase() !== 'g') return false; const k = ' ' + key + ' ';
    if (MOUTH_SWAP && g.firstElementChild && g.firstElementChild.hasAttribute('visibility')) { for (const p of g.children) { const v = (p.getAttribute('data-ms') || '').indexOf(k) >= 0 ? 'inherit' : 'hidden'; if (p.getAttribute('visibility') !== v) p.setAttribute('visibility', v); } return true; } /* MOUTH_SWAP: the state's path shown (inherit: still hidden wherever the face is, as the HUD at home), the shown one hidden (two attributes; no d, no fill) */ /* AV_MOUTH_FIXED: a state = the shape on the path with its fill, an empty d on the rest */
    for (const p of g.children) { const v = (p.getAttribute('data-ms') || '').indexOf(k) >= 0 ? m[0] : ''; if (p.getAttribute('d') !== v) p.setAttribute('d', v); } return true; }
  function mouthCopy(a, b) { if (!a || !b || a.tagName.toLowerCase() !== 'g' || b.tagName.toLowerCase() !== 'g' || a.children.length !== b.children.length) return false; [...a.children].forEach((c, j) => { const t = b.children[j]; for (const n of ['d', 'visibility']) { const v = c.getAttribute(n); if (v != null && t.getAttribute(n) !== v) t.setAttribute(n, v); } }); return true; } /* (MOUTH_SWAP: the paths' visibility; AV_MOUTH_FIXED: their shapes) */
  // characters: each has its own art (two SVGs: background + head layer) and its own mouth/brow shapes; the animation code is shared
  const ART = { neil: { html: [...$('#player').querySelectorAll('svg')].map(v => v.outerHTML).join(''), MOUTH, BROWS } }; ART.neil.home = ART.neil.html;
  if (NEIL_VISOR) { /* NEIL_VISOR: game art = the visor version (sweat drop moved below the bill); home art stays as is */
    const h = ART.neil.html.replace('<path id="avMouth"', (NEIL_VISOR_LOGO ? NEIL_VISOR_SVG.replace('<path d="M23.0 42.8', NEIL_VISOR_LOGO_SVG + '<path d="M23.0 42.8') : NEIL_VISOR_SVG) + '<path id="avMouth"').replace('d="M68 34 q3 5 0 7 q-3 -2 0 -7z"', 'd="M67.6 44.2 q2.6 4.2 0 5.8 q-2.6 -1.6 0 -5.8z"');
    if (h !== ART.neil.html) { ART.neil.html = h; if (AV_PAINT || AV_MOUTH_FIXED) { prep('neil'); MOUTH = ART.neil.MOUTH; } /* AV_PAINT, AV_MOUTH_FIXED */ const pl = $('#player'); pl.querySelectorAll('svg').forEach(v => v.remove()); pl.insertAdjacentHTML('afterbegin', ART.neil.html); if (AV_REPAINT) setTimeout(() => { try { artKick(pl); } catch (e) {} }, 0);
      head = $('#avHead'); body = $('#avBody'); eyeL = $('#avEyeL'); eyeR = $('#avEyeR'); brows = $('#avBrows'); mouth = $('#avMouth'); sweat = $('#avSweat'); headL = head.ownerSVGElement; } }
  if ((AV_PAINT || AV_MOUTH_FIXED) && !ART.neil.prepped) { prep('neil'); MOUTH = ART.neil.MOUTH; const pl = $('#player'); pl.querySelectorAll('svg').forEach(v => v.remove()); pl.insertAdjacentHTML('afterbegin', ART.neil.html); if (AV_REPAINT) setTimeout(() => { try { artKick(pl); } catch (e) {} }, 0);
    head = $('#avHead'); body = $('#avBody'); eyeL = $('#avEyeL'); eyeR = $('#avEyeR'); brows = $('#avBrows'); mouth = $('#avMouth'); sweat = $('#avSweat'); headL = head.ownerSVGElement; } /* AV_PAINT, AV_MOUTH_FIXED, no visor: Neil's boot art prepared too */
  function artKick(pl) { if (!AV_REPAINT) return; pl.querySelectorAll('image').forEach(im => { const u = im.getAttribute('href') || im.getAttribute('xlink:href'); if (!u) return; const I = new Image(); I.src = u; (I.decode ? I.decode() : Promise.resolve()).catch(() => {}).then(() => { if (!im.isConnected) return; im.setAttribute('href', u); const v = im.ownerSVGElement; if (v) { v.style.opacity = '.999'; requestAnimationFrame(() => { v.style.opacity = ''; }); } }); }); } /* AV_REPAINT (Neil 11-22, iPhone: his face was see-through, sky blue, in the tutorial until he switched away and back): the face picture is decoded, then the head is nudged to repaint, so Safari never keeps a frame drawn before the picture was ready */
  function setChar(who) {
    const a = ART[who] || ART.neil, pl = $('#player'); pl.querySelectorAll('svg').forEach(v => v.remove()); pl.insertAdjacentHTML('afterbegin', a.html); artKick(pl);
    head = $('#avHead'); body = $('#avBody'); eyeL = $('#avEyeL'); eyeR = $('#avEyeR'); brows = $('#avBrows'); mouth = $('#avMouth'); sweat = $('#avSweat'); headL = head.ownerSVGElement;
    MOUTH = a.MOUTH; BROWS = a.BROWS; lastM = lastB = lastH = ''; pl.querySelector('.nametag').textContent = CHARS[who].name; pl.setAttribute('aria-label', `Player ${CHARS[who].name}. Tap to change player`);
  }
  function addArt(who, html, mouthT, browsT, homeHtml) { ART[who] = { html, home: homeHtml || html, MOUTH: mouthT || ART.neil.MOUTH, BROWS: browsT || ART.neil.BROWS }; if (AV_PAINT || AV_MOUTH_FIXED) prep(who); } // home = the no-hat look for the home screen
  const vowelMap = c => /[ae]/i.test(c) ? 'wide' : /[ou]/i.test(c) ? 'o' : /[iy]/i.test(c) ? 'ee' : /[mbp]/i.test(c) ? 'closed' : /[\s.,!?…'’-]/.test(c) ? 'closed' : 'small';
  function setTalking(on) { if (on !== app.classList.contains('talking')) app.classList.toggle('talking', on); }
  function say(text, opts = {}) {
    if (!text) { if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* LINES2: nothing worth saying: only the face */
    if (CHAT_OVER && CHAT_BUSY && CHAT_BUSY()) { if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* CHAT_OVER: a chat line or typing on the big golfer: no canned line */
    if (TUT_PLAY && TUT_ON && CID === 'tut' && !opts.hold && !opts.tut) { if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* TUT_PLAY (Neil 11-21): in the tutorial the golfer only says the tutorial's lines */
    st.park = null; if (GREEN_READ && opts.pre && G.mode === 'putt' && !opts.parked) { st.park = { text, opts: Object.assign({}, opts, { force: true, parked: true }), ball: G.ball, t: performance.now() }; if (camSettling()) return; st.park = null; opts = Object.assign({}, opts, { force: true }); } /* GREEN_READ: said once the view over the putt is still */
    if (st.hold && !opts.hold && !bubble.hidden) { if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* TUT_PLAY: no canned line over a tutorial line */
    if (st.text && st.shown < st.text.length && !opts.force) { if (st.queue.length < 1) st.queue.push([text, opts]); return; }
    const hid = LAY_LEAN && bubble.hidden && st.hidF; /* LAY_LEAN */ st.hold = !!opts.hold; /* TUT_PLAY: a tutorial line stays up until the step is done */ const bf = BUBBLE_FIT && !(BUBFIT.off = !!opts.tut) ? BUBFIT.pick(bubble, text, opts) : null; if (BUBBLE_STILL && !bf && !BUBFIT.off && BUBFIT.late) { BUBFIT.late = false; BUBFIT.S.held++; st.wait = [text, opts]; if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } /* BUBBLE_STILL: a swing is on and the words aren't all known: said, fitted, when it is over (update) */ st.wait = null; BUBFIT.id++; if (bf) text = bf.t; /* BUBBLE_FIT: this line's width, type size and (a putt's read) wording, from memory or measured in a hidden copy (not the tutorial host card's line: this bubble is under the card) */ st.cps = opts.cps || 0; st.text = text; st.pre = !!opts.pre; st.shown = 0; st.typeAcc = 0; st.hideT = 0; bubble.hidden = false; st.bt = BUBT.set(bubble, text); /* BUBBLE_FIXED: the whole line, unseen */ if (!st.bt) { if (bubble.firstChild !== sayA || bubble.lastChild !== sayB) { bubble.textContent = ''; bubble.append(sayA, sayB); } sayA.textContent = ''; sayB.textContent = text; } st.mirror = st.bt && opts.mirror || null; /* BUBBLE_FIXED: another element typing along (the tutorial host card) */ if (st.mirror) BUBT.show(st.mirror, 0); st.drawn = 0; if (BUBBLE_FIT) BUBFIT.apply(bubble, bf); /* BUBBLE_FIT */ if (BUB_FIT) { const bw = LAY_LEAN && BUBBLE_STILL && bf && bf.w && bf.cw && bf.eg != null ? Math.round(bf.cw + bf.eg) : -1; bubble.classList.remove('short'); bubble.classList.toggle('short', (bw >= 0 ? bw : bubble.offsetWidth) < 78); } /* (LAY_LEAN: a pinned box's width is known) */ /* BUB_FIT: a one-word line gets a wider, centred bubble so the tail isn't in its corner */ if (!SAY_LEAN) app.style.setProperty('--sayH', (bubble.offsetHeight + 12) + 'px'); /* SAY_LEAN */ setTalking(true);
    if (SAY_DODGE) { st.rect = null; if (!LAY_LEAN) sayRect(); if (holeUnder()) { hush(); if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5); return; } } /* SAY_DODGE: putting with the hole under where the bubble would be: no line (the mood still shows on the face) */
    if (!hid) { bubble.style.animation = 'none'; restyle(bubble); bubble.style.animation = ''; } /* (LAY_LEAN: it was hidden in the last picture: its pop-in starts by itself) */
    if (opts.mood) setMood(opts.mood, opts.moodFor || 2.5);
  }
  const camSettling = () => !!G.camTween || Math.abs((G.aimGoal || 0) - (G.aimT || 0)) > .02; /* GREEN_READ: the camera on its way */
  function parked() { const P = st.park; if (P.ball !== G.ball || G.mode !== 'putt' || G.view === 'flight') { st.park = null; return; } if (camSettling() && performance.now() - P.t < GREEN_READ.wait) return; st.park = null; say(P.text, P.opts); }
  function hushPre() { let h = !!st.park; st.park = null; if (st.wait && st.wait[1] && st.wait[1].pre) { h = true; st.wait = null; } /* BUBBLE_STILL */ const q = st.queue.filter(x => !(x[1] && x[1].pre)); if (q.length !== st.queue.length) { h = true; st.queue = q; } /* PRE_LINE_LIVE: take down a pre-shot line (on screen or queued) */
    if (st.text && st.pre) { h = true; bubble.hidden = true; st.text = ''; st.pre = false; setTalking(false); if (st.queue.length) { const [tx, o] = st.queue.shift(); say(tx, o); } } return h; }
  function setMood(m, dur = 2.5) { st.mood = m; st.moodT = dur; if (m === 'happy' || m === 'proud') st.nod = 1; if (m === 'sad' || m === 'oops') st.shake = 1; if (m === 'happy') st.hop = 1; }
  function glance(x, y, dur = 1.1) { st.lookT = { x, y }; st.glanceT = dur; }
  function focus(on) { st.focus = on; if (on) { bubble.hidden = true; st.text = ''; setTalking(false); } }
  const _sd = new THREE.Vector3();
  function sayRect() { const c = RECT.canvas; if (!c) return; const r = bubble.getBoundingClientRect(), m = 16; st.rect = { l: r.left - c.left - m, r: r.right - c.left + m, t: r.top - c.top - m, b: r.bottom - c.top + m }; }
  function holeUnder() { /* SAY_DODGE: putting, and the hole is under the bubble's box (read once per line, in say) */
    if (G.mode !== 'putt' || typeof PIN !== 'object' || !PIN) return false; if (!st.rect && LAY_LEAN) sayRect(); if (!st.rect) return false; /* (LAY_LEAN: its place read once a line, and only when putting) */ _sd.set(PIN.u, groundHeight(PIN.u, PIN.v), -PIN.v); const q = project(_sd), r = st.rect;
    return q.z < 1 && q.x > r.l && q.x < r.r && q.y > r.t && q.y < r.b; }
  function hush() { st.park = null; st.wait = null; st.hold = false; bubble.hidden = true; st.text = ''; st.pre = false; st.queue.length = 0; setTalking(false); } /* (lines queued behind it go too: they'd cover the hole just the same) */
  function dodge() { if (st.text && !bubble.hidden && holeUnder()) hush(); } /* the putting view settled with the hole under a line already up: the golfer stops talking */
  function update(dt, t) { st.hidF = bubble.hidden; /* LAY_LEAN: as in the picture on screen */
    // talking
    let talking = false;
    if (st.text) {
      if (st.shown < st.text.length) {
        talking = true; st.typeAcc += dt * (st.cps || 30); /* (TUT_HOST_CPS: a line may ask to type faster) */
        while (st.typeAcc >= 1 && st.shown < st.text.length) { st.typeAcc -= 1; st.shown++; }
        if (st.shown !== st.drawn) { st.drawn = st.shown; if (st.bt) { BUBT.show(bubble, st.shown); if (st.mirror) BUBT.show(st.mirror, st.shown); } /* BUBBLE_FIXED: no text change */ else { setTxt(sayA, st.text.slice(0, st.shown)); setTxt(sayB, st.text.slice(st.shown)); /* TEXT_DATA */ } } /* rewrite (and re-lay-out) the bubble only when a letter appears */
        st.visT -= dt; if (st.visT <= 0) { st.viseme = vowelMap(st.text[Math.max(0, st.shown - 1)] || ' '); st.visT = .06 + Math.random() * .05; }
      } else {
        if (!st.hold) st.hideT += dt; /* TUT_PLAY */
        if (st.hideT > 1.9 + st.text.length * .02) { if (st.queue.length) { const [tx, o] = st.queue.shift(); st.text = ''; say(tx, o); } else { bubble.hidden = true; st.text = ''; setTalking(false); } }
      }
    }
    if (LAY_LEAN && BUBBLE_FIT && BUBBLE_STILL && BUBFIT.on && G.view === 'swing' && SW.phase === 'idle' && !G.camTween && !MENU.on && !FLY.on && !INTRO.on && !CJ.g) BUBFIT.learn(bubble, G.who); /* LAY_LEAN */ if (st.park) parked(); /* GREEN_READ */ if (st.wait && !BUBFIT.busy()) { const w = st.wait; st.wait = null; if (!(w[1] && w[1].pre && (G.view === 'flight' || SW.phase === 'release'))) say(w[0], w[1]); } /* BUBBLE_STILL: the line that waited for a swing (a pre-shot line whose shot has gone is dropped) */ if (BUBBLE_FIT && st.text && !bubble.hidden) BUBFIT.watch(bubble, st); /* BUBBLE_FIT: two flags and a class looked at; a fit only when the line's room changed */
    if (SAY_DODGE) dodge();
    // mood timer
    if (st.moodT > 0) { st.moodT -= dt; if (st.moodT <= 0) st.mood = 'neutral'; }
    const flying = G.view === 'flight' && G.shot && G.shot.phase === 'air';
    // where to look
    if (st.glanceT > 0) st.glanceT -= dt;
    else if (st.focus) st.lookT = GC_SCRATCH && GC_SCRATCH.av ? AVK.f : { x: .15, y: 1 };
    else if (flying) st.lookT = GC_SCRATCH && GC_SCRATCH.av ? AVK.w : { x: 0, y: -1 };
    else if (G.view === 'aim') st.lookT = GC_SCRATCH && GC_SCRATCH.av ? (AVK.a.x = Math.sin(t * .8) * .6, AVK.a.y = -.6, AVK.a) : { x: Math.sin(t * .8) * .6, y: -.6 };
    else { st.nextSacc -= dt; if (st.nextSacc <= 0) { st.lookT = Math.random() < .35 ? { x: 0, y: 0 } : { x: (Math.random() * 2 - 1) * .9, y: (Math.random() * 2 - 1) * .6 }; st.nextSacc = 1.2 + Math.random() * 2.8; } }
    const k = 1 - Math.exp(-dt * 16); st.look.x += (st.lookT.x - st.look.x) * k; st.look.y += (st.lookT.y - st.look.y) * k;
    // blink
    st.nextBlink -= dt; if (st.nextBlink <= 0 && st.blinkT < 0) { st.blinkT = 0; st.dbl = Math.random() < .2; st.nextBlink = 2 + Math.random() * 3.5; }
    let lid = 1; if (st.blinkT >= 0) { st.blinkT += dt; const d = .16, b = st.blinkT; lid = b < d ? Math.abs(Math.cos(b / d * Math.PI)) : (st.dbl && b < d * 2.2 ? Math.abs(Math.cos((b - d * 1.2) / d * Math.PI)) : 1); if (b > (st.dbl ? d * 2.2 : d)) st.blinkT = -1; }
    let mood = flying && st.moodT <= 0 ? 'watch' : st.focus ? 'focus' : st.mood;
    if (mood === 'happy' || mood === 'proud') lid = Math.min(lid, .55);
    if (mood === 'focus') lid = Math.min(lid, .7);
    const ry = Math.max(.25, 2.9 * lid) * (mood === 'oops' || mood === 'watch' ? 1.25 : 1);
    const ex = st.look.x * 2.2, ey = st.look.y * 1.8;
    setA(eyeL, 'cx', (42 + ex).toFixed(1)); setA(eyeL, 'cy', (54 + ey).toFixed(1)); setA(eyeL, 'ry', ry.toFixed(1));
    setA(eyeR, 'cx', (58 + ex).toFixed(1)); setA(eyeR, 'cy', (54 + ey).toFixed(1)); setA(eyeR, 'ry', ry.toFixed(1));
    // brows + mouth
    const bKey = (GC_SCRATCH && GC_SCRATCH.av ? AVK.b : { focus: 'focus', watch: 'up', oops: 'up', sad: 'sad', happy: 'happy', proud: 'happy', nervous: 'sad' })[mood] || 'neutral';
    if (bKey !== lastB) { setA(brows, 'd', BROWS[bKey]); lastB = bKey; }
    if (!talking && (!mood || mood === 'neutral')) { idleT -= dt; if (idleT <= 0) { const P = ['rest', 'rest', 'rest', 'closed', 'closed', 'small']; idleM = P[Math.floor(Math.random() * P.length)]; idleT = idleM === 'rest' ? 5 + Math.random() * 5 : 2.5 + Math.random() * 2.5; } } else { idleM = 'rest'; idleT = 2.5; } // idle: not frozen on one face
    let mKey = talking ? st.viseme : ((GC_SCRATCH && GC_SCRATCH.av ? AVK.m : { focus: 'tight', watch: 'o', oops: 'shock', sad: 'frown', happy: 'grin', proud: 'grin', nervous: 'wobble' })[mood] || idleM);
    if (talking && (mood === 'happy' || mood === 'proud') && st.viseme === 'closed') mKey = 'rest';
    if (mKey !== lastM) { const m = MOUTH[mKey]; if (!(AV_MOUTH_FIXED && mouthSet(mouth, MOUTH, mKey))) { setA(mouth, 'd', m[0]); setA(mouth, 'fill', m[1]); } lastM = mKey; } /* AV_MOUTH_FIXED: only d changes */
    setA(sweat, 'opacity', mood === 'nervous' || (st.focus && SW.vis > 1) ? 1 : 0);
    // head motion
    st.nod = Math.max(0, st.nod - dt * .9); st.shake = Math.max(0, st.shake - dt * .9); st.hop = Math.max(0, st.hop - dt * 1.6);
    const idle = RM ? 0 : 1;
    let rot = idle * (Math.sin(t * .7) * 2.2 + st.look.x * 3) + (talking ? Math.sin(t * 11) * 1.6 : 0) + Math.sin(t * 22) * 9 * st.shake;
    let ty = idle * Math.sin(t * 1.3) * .5 + (talking ? Math.abs(Math.sin(t * 9)) * -1.1 : 0) + Math.sin(st.nod * Math.PI * 4) * 2.4 * st.nod + st.look.y * 1.2 - Math.sin(st.hop * Math.PI) * 5;
    if (st.focus) { rot = rot * .3 + SW.tilt * .25; ty += 2; }
    if (DIAL_CSS_ANIM && idle) { dcaHead(headL); const hs = `translate(${(st.look.x * 1.2).toFixed(1)}%,${(ty - Math.sin(t * 1.3) * .5).toFixed(1)}%) rotate(${(rot - Math.sin(t * .7) * 2.2).toFixed(1)}deg)`; if (hs !== lastH) { headL.style.transform = hs; lastH = hs; } } /* DIAL_CSS_ANIM: the idle sway runs on the layer (dcaHead); this is the rest: looking about, talking, nods, the swing's focus */
    else { const hs = `translate(${(st.look.x * 1.2).toFixed(1)}%,${ty.toFixed(1)}%) rotate(${rot.toFixed(1)}deg)`; if (hs !== lastH) { headL.style.transform = hs; lastH = hs; } } // composited: the head layer moves without repainting
    setA(body, 'transform', `translate(0 ${(-Math.sin(st.hop * Math.PI) * 2).toFixed(1)})`);
  }
  return { say, hushPre, hush, setMood, glance, focus, update, setChar, addArt, art: who => (ART[who] || ART.neil).html, homeArt: who => (ART[who] || ART.neil).home, has: who => !!ART[who], tables: who => ART[who] || ART.neil,
    paintDefs: html => { if (!PAINT) return ''; const ids = new Set(); String(html).replace(/url\(#(tpP[A-Za-z0-9]+)\)/g, (m, id) => ids.add(id)); const X = new XMLSerializer(); let s = ''; ids.forEach(id => { const e = PAINT.d.querySelector('#' + id); if (e) s += X.serializeToString(e); }); return s ? `<defs>${s}</defs>` : ''; }, mouthSet, mouthCopy }; /* AV_MOUTH_FIXED: mouthSet(el, table, state), mouthCopy(from, to) for the other copies' callers; AV_PAINT: the gradients an art uses, for an svg that is its own document (the tour's photo faces) */
})());
/* CREW_ART_BEGIN — generated by crew_integrate.py */
__SP.$bff26bfb = () => { __CREW(AV);
}; /* SPLIT: the golfers' art, from crew.<hash>.js */
/* CREW_ART_END */
const pick = a => a[Math.floor(Math.random() * a.length)];
function preShotLine() {
  caddieSync(); /* (its line reads the final pick) */
  if (AUTO_PUNCH && G.autoPunch && G.mode === 'punch') return line('autoPunch'); /* AUTO_PUNCH: the caddie says why it's a punch */
  if (CADDIE_SHORT_WARN && G.shortWarn) return line('shortWarn'); /* CADDIE_SHORT_WARN */
  if (TEE_FINISH && G.ta && G.ta.say && G.ta.ball === G.ball && G.ta.club === G.club && G.mode === 'full' && G.lie === 'tee' && !G.autoPunch) return line('preLayupG').replace(/\{Y\}/g, LINES2 ? sayYd(G.D) : G.ta.yd); /* TEE_FINISH: why it isn't the driver */
  { const P = HUNT_TEE_PLAN && G.teePlan; if (P && P.club === G.club && G.mode === 'full' && G.lie === 'tee' && !G.autoPunch) return line('preLayup', s => P.bunker || !/bunker/i.test(s)).replace(/\{Y\}/g, LINES2 ? sayYd(G.D) : P.yd); } /* HUNT_TEE_PLAN: why it isn't the driver */
  if (LINES2) return G.mode === 'putt' ? puttLine() : shotLine();
  const t = targetUV(), tl = lieAt(t.u, t.v), atGreen = tl === 'green' || tl === 'fringe' || Math.hypot(t.u - PIN.u, t.v - PIN.v) < 12, full = G.mode === 'full' || G.mode === 'power';
  const ok = s => (atGreen ? !/fairway/i.test(s) : !/green/i.test(s)) && (full || !/rip it|big swing|send it/i.test(s)); /* CADDIE_LINES: "middle of the green" only when you're going at it; "find the fairway" only when you aren't */
  return line(G.lie === 'sand' ? 'preSand' : G.lie === 'deep' ? 'preDeep' : FESCUE && G.lie === 'fescue' ? 'preFescue' : G.lie === 'rough' ? 'preRough' : G.lie === 'green' || G.lie === 'fringe' || G.mode === 'putt' ? 'preGreen' : 'pre', ok); /* on the fringe the caddie hands you the putter too */
}
/* ---- paper grain: multiplied over the 3D frame on the GPU ---- */
__SP.grain = () => ((() => {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), R = rng(77);
  const raw = new Float32Array(N * N); for (let i = 0; i < raw.length; i++) raw[i] = R();
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += raw[((y + dy + N) % N) * N + (x + dx + N) % N] * (dx || dy ? .09 : .28); n = n * .7 + raw[y * N + x] * .3;
    const a = .32 * .55 * clamp((n - .25) * 1.6, 0, 1), i = (y * N + x) * 4;
    img.data[i] = 255 * (1 - a * .65); img.data[i + 1] = 255 * (1 - a * .7); img.data[i + 2] = 255 * (1 - a * .82); img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, blending: THREE.MultiplyBlending, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true }));
  m.position.set(.5, .5, 0); sc.add(m);
  if (GRAIN_IN) { const wt = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); wt.needsUpdate = true; GRAIN_IN.u.value = tex; GRAIN_IN.wu.value = wt; } /* GRAIN_IN (v3.43) */
  return { sc, cam, tex, size(w, h) { tex.repeat.set(w / 180, h / 180); } };
})());
__SP.$ae51ba5d = () => { renderer.autoClear = false;
};
/* ART_STYLES removed (Neil, 16 Nov 2026): the 12 alternate looks (Lifelike, Pencil, Watercolour, Crayon, Chalk, Cut Paper, Riso, Comic, Woodblock, Blueprint, Pixel, Neon), their post shader, the style picker, voice lines and fonts. Last in git at 3e380d6 (v382) if they're ever wanted back. */
__SP.$e6e0ef0d = () => { setTimeout(measure, 400);
}; /* the HUD re-measured once after boot (it used to ride on the style set-up) */
/* ================= HOLESYS: holes built, prebuilt, swapped and disposed in place =================
   A hole is HD = { cid, i (its place in the round), key, v (its globals: holeVars), it (its build, a generator), n (steps run), ready }.
   The build runs a slice at a time under the hole's own globals (within): its data, the painted map, the ground, trees, bushes, scenery, cup,
   green-reading grid and mini-map; a prebuilt hole then uploads its textures one at a time, compiles its programs and makes its buffers, so the
   swap itself is quick. Background slices only run on calm frames (never the swing, the flight, the drone or a camera move); a hole that's
   wanted now runs in bigger slices under a small "Loading" pill. Swapping out a hole disposes its geometries, materials and textures. */
function holeVars() { return { CID, HOLES, HOLE_N, HOLE, COURSE_LOGO, COURSE_NAME, FLAG_ART, AUGD, FWL, FWR, FW_V0, FW_V1, FW, GREEN, FRINGE, BUNKERS, PIN, PINE, BUSHES, BUSH_GRID, TUFTED, TREES, MAP, GREENTEX, courseTex, CUPMESH, HS, AUGCAM, homePath }; }
function setHoleVars(o) { ({ CID, HOLES, HOLE_N, HOLE, COURSE_LOGO, COURSE_NAME, FLAG_ART, AUGD, FWL, FWR, FW_V0, FW_V1, FW, GREEN, FRINGE, BUNKERS, PIN, PINE, BUSHES, BUSH_GRID, TUFTED, TREES, MAP, GREENTEX, courseTex, CUPMESH, HS, AUGCAM, homePath } = o); }
/* FLY_SETTLE (perf2, Neil 19:46 'a small stutter just as the fly-over hands over to shot mode, skipped or not'): the next hole's background build only runs on calm frames, and the
   frame the fly-over's glide back to the tee ended was the first calm one, so its first heavy steps (data hole, course geometry, hole map, paint, terrain: tens of ms each on a phone)
   landed right on the hand-off, with the greet bubble popping (+650 ms) and the tips fading in (+250 ms). true: after a fly-over the build waits FLY_SETTLE_MS more before its first step.
   Nothing is built or drawn differently; it starts 1.2 s later. false = it starts on the first calm frame (v353). */
const FLY_HOLD = /[?&]noflyhold\b/.test(location.search) ? 0 : 4; /* v3.90 FLY_HOLD: the fly-over's clock stands still for a new hole's first frames (its first draw is slow on a slow phone). 0 = off (?noflyhold) */
const FLY_SETTLE = true, FLY_SETTLE_MS = 1200;
let FLY_CALM_AT = 0;
const MAP_STRIPS = 192; /* perf508: a prebuilt hole's painted map (one canvas of 2-7 million pixels: OslerBrook 1843x3910, Augusta 12 1920x3238) went to the GPU in one call, the biggest single slice of the background build (?prof 'upload map texture': 92 ms on OslerBrook 2, 55 on Augusta 12 on this desktop; several times that on a phone, in a calm moment on the tee). Now three makes the texture (filters, wrap, anisotropy) and its pixels go up this many rows per slice (read from the CPU canvas, the same bytes, flipped as three flips them), then its mip chain is made as three makes it. WebGL2 only (else as before). 0 = in one go, as v508 */
const MAP_TRANSFER = true; /* perf573 (pass 3): each band of the map was read into a fresh buffer (a 1920x3238 map is ~25 MB of them per hole) that lived on as garbage until the next full collection, and that external memory is what set off most of the big garbage collections while holes build (4x CPU: 2-4 collections of 16-19 ms per 6 maps). Once its rows are on the GPU (WebGL copies them during the call) the band's buffer is now emptied at once (ArrayBuffer transfer(0), where the browser has it), so its memory goes straight back and no collection is due. The same bytes go up (texture readback identical). false = as v574 */
const CANVAS_WRF = true; /* sd626 (Neil 11-28, from the Puffy session: on Android Chrome a 2D canvas without willReadFrequently is drawn on the GPU later, and reading it back with getImageData paints and copies it all at once, 140-170 ms there): MAP_STRIPS read any canvas texture over a million pixels back in bands of rows with getImageData, and one isn't a CPU canvas: Augusta 12's rubble bridge face (2048x512, a plain canvas). Strips now only take the canvases made with willReadFrequently for it (the painted maps, CPU_CV); anything else goes up as three uploads it (the GPU copies the canvas itself, no read-back). The same pixels go up. false = as v632 */
const stripsOK = t => { const c = t && t.image; return !!(c && c.getContext && (!CANVAS_WRF || CPU_CV.has(c)) && renderer.capabilities.isWebGL2 && c.width * c.height > 1e6 && c.width <= renderer.capabilities.maxTextureSize && c.height <= renderer.capabilities.maxTextureSize && t.format === THREE.RGBAFormat && t.type === THREE.UnsignedByteType && t.internalFormat === null && t.flipY && !t.premultiplyAlpha && t.unpackAlignment === 4 && t.generateMipmaps && t.minFilter === THREE.LinearMipmapLinearFilter && !t.isVideoTexture && !(t.mipmaps && t.mipmaps.length)); };
function* mapStrips(t) { /* MAP_STRIPS: one big canvas texture onto the GPU a band of rows at a time */
  const c = t.image, gl = renderer.getContext(), w = c.width, h = c.height, cx = c.getContext('2d'), onU = t.onUpdate, ph = document.createElement('canvas'); ph.width = ph.height = 1;
  yield; t.onUpdate = null; t.image = ph; try { renderer.initTexture(t); } catch (e) {} finally { t.image = c; t.onUpdate = onU; } /* three makes the GL texture and its sampling state (a 1-px stand-in marks it uploaded) */
  const P = renderer.properties.get(t), tex = P.__webglTexture; if (!tex) { t.needsUpdate = true; return; }
  const bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  try { bind(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const SR = BUILD_SLICE4 && S4_BG ? Math.max(32, Math.min(MAP_STRIPS, Math.floor(131072 / w))) : MAP_STRIPS; /* BUILD_SLICE4: bands of ~128k pixels (a wide map's 192 rows were one slice of up to ~50 ms at 4x CPU); the same rows, the same texture */
    for (let y = 0; y < h; y += SR) { yield; const n = Math.min(SR, h - y), d = cx.getImageData(0, y, w, n).data; bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y - n, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); upSent(w * n * 4); if (MAP_TRANSFER && d.buffer.transfer) try { d.buffer.transfer(0); } catch (e) {} } /* canvas row y is GL row h-1-y, as three's flipped upload */
    yield; bind(); gl.generateMipmap(gl.TEXTURE_2D); upSent(w * h * 4); P.__maxMipLevel = Math.log2(Math.max(w, h)); if (t.onUpdate) t.onUpdate(t); /* (TEX_FREE: the canvas goes, as after three's upload) */
  } catch (e) { console.error(e); t.needsUpdate = true; } } /* anything odd: three uploads it whole at its first use, as before */
const TEX_WORKER2 = { fonts: ['Luckiest Guy'] }; /* v1.60 (Neil 20 Dec, approved: 'paint the remaining heavy canvas textures in the worker'): the bridges' atlases, the pond fountain, the tee sign and the flag faces, painted in a background build step, are drawn by the map worker (TexRec / texRun) and come back as a GPU-ready ImageBitmap that upload() sends in bands (twStripG): no raster on the page. A texture whose clips / pictures / lettering the once-a-page probe found drawn differently in the worker is drawn here, whole (Chrome: the tee sign and flags). fonts: the families the worker loads from the page's font sheet. Texture readbacks identical. null = as v1.59 */
const twCv = (g, w, h) => ({ width: w, height: h, getContext: () => g }); /* TEX_WORKER2: a canvas-like for a painter that takes a canvas (paintFlag) */
function twPaint(c, paint) { const j = TW_STEP ? MAPW.tex(c, paint) : null; if (j === null) paint(c.getContext('2d')); return j || null; } /* TEX_WORKER2: paint(g) for the worker in a background build step (the job, for twOn), else on c itself (null) */
function* twPaintG(c, paintG) { const j = TW_STEP ? MAPW.texOpen(c) : null; if (j) { yield* paintG(j.rc); const r = MAPW.texEnd(j); if (r) return j; if (r === 0) return null; } yield* paintG(c.getContext('2d')); return null; } /* (a painter with pauses) */
function twBack(t, bad) { const c = t.__twC; t.__twC = null; if (!c || !t.__rp) return; const bm = t.image; t.image = c; if (bad) c.width = c.height = 0; try { bm.close(); } catch (e) {} } /* TEX_WORKER2: a let-go texture (MEM_FREE) gets its canvas back once on the GPU (memGone empties it; bad: emptied now, so it is painted again here); a kept one (the bridges, the fountain) keeps the worker's picture as its image (three's own re-send after a GL restore takes it as is) */
function* twStripG(t) { /* TEX_WORKER2: the worker's picture (flipped, not premultiplied: what WebGL makes of the canvas with three's settings) to the GPU a band of rows a build step, as TEX_STRIP sends a canvas; its mipmaps after the last band, then its onUpdate */
  const bm = t.image, gl = renderer.getContext(), w = bm.width, h = bm.height, onU = t.onUpdate, ph = document.createElement('canvas'); ph.width = ph.height = 1;
  yield; t.onUpdate = null; t.image = ph; try { renderer.initTexture(t); } catch (e) {} finally { t.image = bm; t.onUpdate = onU; } /* three makes the GL texture and its sampling state (a 1-px stand-in marks it sent) */
  const P = renderer.properties.get(t), tex = P.__webglTexture; if (!tex) { twBack(t, true); t.needsUpdate = true; return; }
  const mips = t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter;
  const bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  try { bind(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const SR = Math.max(8, Math.floor((TEX_STRIP ? TEX_STRIP.px : 1e9) / w));
    for (let y = 0; y < h; y += SR) { yield; const n = Math.min(SR, h - y); upSent(w * n * 4); bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, bm); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } } /* (already flipped: its row y is the texture's row y) */
    yield; if (mips) { bind(); gl.generateMipmap(gl.TEXTURE_2D); upSent(w * h * 4); P.__maxMipLevel = Math.log2(Math.max(w, h)); } else P.__maxMipLevel = 0; twBack(t); if (t.onUpdate) t.onUpdate(t);
  } catch (e) { console.error(e); twBack(t, true); t.needsUpdate = true; } } /* (anything odd: three sends it whole at its first use: the canvas painted again here, or the picture as is) */
function twProbePaint(g, im) { /* TEX_WORKER2's probe (256 x 256), in bands of 64 rows: shapes (paths, arcs, curves, a gradient, transforms), clips, the crest shrunk, the sign and flag lettering */
  g.clearRect(0, 0, 256, 256); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.arc(36, 32, 22, 0, 7); g.fillStyle = '#1f6b3a'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#1d2a1a'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(30, 24, 18, 7, -.5, 0, 7); g.fill();
  g.beginPath(); g.moveTo(80, 10); g.quadraticCurveTo(130, 4, 178, 12); g.bezierCurveTo(184, 30, 176, 44, 178, 54); g.quadraticCurveTo(130, 58, 82, 52); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 6; g.stroke();
  const lg = g.createLinearGradient(192, 0, 250, 0); lg.addColorStop(0, 'rgba(205,140,0,0)'); lg.addColorStop(.5, 'rgba(205,140,0,.3)'); lg.addColorStop(1, 'rgba(205,140,0,0)'); g.fillStyle = lg; g.fillRect(192, 6, 58, 50);
  g.save(); g.translate(256, 0); g.scale(-1, 1); g.fillStyle = 'rgba(60,48,32,.25)'; g.fillRect(8.5, 58.5, 30.3, 1.5); g.restore();
  g.save(); g.beginPath(); g.arc(44, 96, 28, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(34, 86, 26, 10, -.5, 0, 7); g.fill(); g.fillStyle = '#ff4f9a'; g.fillRect(40, 100, 40, 30); g.restore();
  g.save(); g.beginPath(); g.moveTo(100, 70); g.quadraticCurveTo(160, 64, 220, 72); g.lineTo(214, 122); g.closePath(); g.clip(); g.fillStyle = 'rgba(150,20,70,.28)'; g.fillRect(90.5, 80.5, 140, 30); g.restore();
  if (im) { g.drawImage(im, 10.3, 130.6, 117.4, 58); g.beginPath(); g.ellipse(190, 160, 50, 28, 0, 0, 7); g.fillStyle = '#fffaf0'; g.fill(); g.drawImage(im, 150.5, 134.2, 80, 52); }
  g.font = '34px "Luckiest Guy", sans-serif'; g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#1d2a1a'; g.strokeText('HOLE 18', 128, 232); g.fillStyle = '#fffaf0'; g.fillText('HOLE 18', 128, 232);
  g.font = '13px "Luckiest Guy", Impact, sans-serif'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeText('PRACTICE PAR 4 · 2350', 128, 247); g.fillStyle = '#0b5a2a'; g.fillText('PRACTICE PAR 4 · 2350', 128, 247); }
const TEX_STRIP = { px: 65536, min: 131072 }; /* v1.56 (Neil 20 Dec, approved: 'big texture uploads spread out'): a prebuilt hole's canvas textures of min pixels or more (not the painted maps: MAP_STRIPS) go to the GPU a band of about px pixels per build step: three makes the texture from a 1-px stand-in, its storage is made at full size, each band is sent from the canvas itself (texSubImage2D, UNPACK_SKIP_ROWS: no read-back, the same texels; checked once a page by texStripProbe), its mipmaps are made after the last band and only then its onUpdate (TEX_FREE / MEM_FREE) lets the canvas go. Peach National 12's bridge (2048x512) was one call of 50-77 ms at 4x CPU. Only in upload() (prebuilt holes, GL_RESTORE's re-upload of them) in a sliced build; never a texture drawn now. null = as v1.55 */
let TSP = null; /* TEX_STRIP: this browser's canvas bands land where a one-call upload puts them (null: not asked yet) */
function texStripProbe() { if (TSP !== null) return TSP; TSP = false; const gl = renderer.getContext(); let fb = null, tA = null, tB = null, rb = null;
  try { const c = document.createElement('canvas'); c.width = 2; c.height = 4; const x = c.getContext('2d'); ['#ff0000', '#00ff00', '#0000ff', '#ffffff'].forEach((f, i) => { x.fillStyle = f; x.fillRect(0, i, 1, 1); x.fillStyle = 'rgba(40,80,120,.5)'; x.fillRect(1, i, 1, 1); });
    rb = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING); fb = gl.createFramebuffer(); const px = [];
    for (const strip of [false, true]) { const t = gl.createTexture(); if (strip) tB = t; else tA = t; renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      if (!strip) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c);
      else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 2, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [y, n] of [[0, 1], [1, 2], [3, 1]]) { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, 2, n, gl.RGBA, gl.UNSIGNED_BYTE, c); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } } }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); const p = new Uint8Array(32); if (gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw 0; gl.readPixels(0, 0, 2, 4, gl.RGBA, gl.UNSIGNED_BYTE, p); px.push(p); }
    const [A, B] = px; TSP = A[0] === 255 && A[1] === 255 && A[24] === 255 && A[25] === 0 && A.every((v, i) => v === B[i]) && gl.getError() === gl.NO_ERROR; } /* (one call: GL row 0 is the canvas's bottom row, white; then the bands must match it byte for byte) */
  catch (e) { TSP = false; } finally { try { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, rb); if (fb) gl.deleteFramebuffer(fb); if (tA) gl.deleteTexture(tA); if (tB) gl.deleteTexture(tB); renderer.state.bindTexture(gl.TEXTURE_2D, null); } catch (e) {} }
  return TSP; }
const texStripOK = t => { if (!TEX_STRIP || !renderer.capabilities.isWebGL2) return false; const c = t && t.image; if (!c || !c.getContext || !(c instanceof HTMLCanvasElement || (typeof OffscreenCanvas !== 'undefined' && c instanceof OffscreenCanvas))) return false; const w = c.width, h = c.height, M = renderer.capabilities.maxTextureSize;
  return w * h >= TEX_STRIP.min && w <= M && h <= M && t.format === THREE.RGBAFormat && t.type === THREE.UnsignedByteType && t.internalFormat === null && t.flipY === true && t.unpackAlignment === 4 && !t.isVideoTexture && !t.isDataTexture && !t.isCompressedTexture && !t.isDepthTexture && !(t.mipmaps && t.mipmaps.length) && texStripProbe(); };
function* texStripG(t) { /* TEX_STRIP: one canvas texture onto the GPU a band of rows a step (as three would send it: its flip, premultiply, alignment; then its mipmaps) */
  const c = t.image, gl = renderer.getContext(), w = c.width, h = c.height, onU = t.onUpdate, ph = document.createElement('canvas'); ph.width = ph.height = 1;
  yield; t.onUpdate = null; t.image = ph; try { renderer.initTexture(t); } catch (e) {} finally { t.image = c; t.onUpdate = onU; } /* three makes the GL texture and its sampling state (a 1-px stand-in marks it uploaded) */
  const P = renderer.properties.get(t), tex = P.__webglTexture; if (!tex) { t.needsUpdate = true; return; }
  const mips = t.generateMipmaps && t.minFilter !== THREE.NearestFilter && t.minFilter !== THREE.LinearFilter; /* (three's textureNeedsGenerateMipmaps, WebGL2) */
  const bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, t.flipY); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, t.premultiplyAlpha); gl.pixelStorei(gl.UNPACK_ALIGNMENT, t.unpackAlignment); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  try { bind(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const SR = Math.max(8, Math.floor(TEX_STRIP.px / w));
    for (let y = 0; y < h; y += SR) { yield; if (c.width !== w || c.height !== h) throw new Error('TEX_STRIP: canvas changed'); const n = Math.min(SR, h - y); upSent(w * n * 4); bind(); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); try { gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, n, gl.RGBA, gl.UNSIGNED_BYTE, c); } finally { gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); } } /* (with the flip, the band of canvas rows from y lands at texture row y: texStripProbe) */
    yield; if (mips) { bind(); gl.generateMipmap(gl.TEXTURE_2D); upSent(w * h * 4); P.__maxMipLevel = Math.log2(Math.max(w, h)); } else P.__maxMipLevel = 0; if (t.onUpdate) t.onUpdate(t); /* (TEX_FREE / MEM_FREE: the canvas goes now, as after three's upload) */
  } catch (e) { console.error(e); t.needsUpdate = true; } } /* anything odd: three uploads it whole at its first use, as before */
const mapSrc = () => { const im = courseTex.image, D = im && im.__direct; if (!D) return im; const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').putImageData(new ImageData(D.buf, im.width, im.height), 0, 0); return c; }; /* MAP_DIRECT: the map as a drawable (only if the mini map's base didn't come with it: a canvas made from the pixels) */
function* mapStripsD(t) { /* MAP_DIRECT: MAP_STRIPS' upload with the rows read from the worker's pixel buffer (getImageData's bytes, as MAP_STRIPS reads them from a canvas) */
  if (t.image.__direct.astc) { const gr = t.image.__direct.astc.gr; if (yield* akUp(t)) return; if (gr) { const q = greenTexG0(false); let x; do x = q.next(); while (!x.done); t.image = x.value.tex.image; GRD.painted++; yield; t.needsUpdate = true; try { renderer.initTexture(t); } catch (e) {} return; } /* GREEN_MAPS: painted after all */ t.image = yield* mapPostG(BUILD_CHUNK2); if (!t.image.__direct) { yield; t.needsUpdate = true; try { renderer.initTexture(t); } catch (e) {} return; } } /* ASTC_KEEP (it wouldn't go up: painted after all) */
  const D = t.image.__direct, gl = renderer.getContext(), w = t.image.width, h = t.image.height, ph = document.createElement('canvas'); ph.width = ph.height = 1; const img = t.image;
  yield; t.image = ph; const onU = t.onUpdate; t.onUpdate = null; try { renderer.initTexture(t); } catch (e) {} finally { t.image = img; t.onUpdate = onU; } /* three makes the GL texture and its sampling state (a 1-px stand-in marks it uploaded) */
  const P = renderer.properties.get(t), tex = P.__webglTexture; const toCanvas = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(D.buf, w, h), 0, 0); t.image = c; t.needsUpdate = true; }; /* (anything odd: a canvas from the pixels, three uploads it at its first use) */
  if (!tex) { toCanvas(); return; }
  const bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  try { bind(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const SR = BUILD_SLICE4 && S4_BG ? Math.max(32, Math.min(MAP_STRIPS, Math.floor(131072 / w))) : MAP_STRIPS; /* (MAP_STRIPS' bands) */
    for (let y = 0; y < h; y += SR) { yield; const n = Math.min(SR, h - y), d = D.buf.subarray(y * w * 4, (y + n) * w * 4); bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, h - y - n, w, n, gl.RGBA, gl.UNSIGNED_BYTE, d); upSent(w * n * 4); } /* canvas row y is GL row h-1-y, as three's flipped upload */
    yield; bind(); gl.generateMipmap(gl.TEXTURE_2D); upSent(w * h * 4); P.__maxMipLevel = Math.log2(Math.max(w, h)); t.image.__direct = null; /* the pixels go: only the GPU has them now (as TEX_FREE) */
  } catch (e) { console.error(e); toCanvas(); } }
const MRD = { own: 0, P: new Map(), used: 0, late: 0, bad: 0, off: false, log: [], sv: { p: new Map(), n: 0, ok: 0, max: 0 }, at0: '' }; /* MAP_READY (MAP_KEEP_CHECK: sv, the saves: under way, begun, done, the slowest's ms; at0: what was here at the start, ?prof) */
if (PIC_FILES) { MAP_READY_LIST.tx = {}; for (const k in PIC_LIST) MAP_READY_LIST.tx[PIC_LIST[k][0]] = PIC_LIST[k][1]; } /* v4.12 */
if (GREEN_MAPS) Object.assign(MAP_READY_LIST, GREEN_MAP_LIST); /* GREEN_MAPS: kept, fetched and read as the maps are, under '<course>g' */
const mrHas = (cid, n) => !!(MAP_READY && !MRD.off && !(MR_LOOK && mrHow() === 3) && MAP_READY_LIST[cid] && MAP_READY_LIST[cid][n] && MAP_DIRECT && MAP_STRIPS && akExt());
const mrKept = () => { try { return JSON.parse(localStorage.getItem('tp_maps_k') || 'null') || {}; } catch (e) { return {}; } }, mrKeep = (k, h, s) => { try { const o = mrKept(); if (h) o[k] = { h, t: Date.now(), s: s || (o[k] && o[k].s) || 0 }; else delete o[k]; localStorage.setItem('tp_maps_k', JSON.stringify(o)); } catch (e) {} };
const MR_CACHE = 'maps-1'; /* MAP_READY.keep (not 'tp-...': sw.js clears those) */
async function mrFile(k, h, local, opts) { /* a map's file: the game's own copy, else (not local) the network's, kept for next time */
  const u = 'maps/' + k + '.' + h + '.tpm'; { const E = window.__mrE, e = E && E.m[u]; if (e) { delete E.m[u]; const b = await e.catch(() => null); if (b) { mrKeep(k, h, b.byteLength); MRD.own++; return b; } } } /* MR_EARLY: asked for in the page's head */ let c = null; try { c = await caches.open(MR_CACHE); } catch (e) {} const hit = c && await c.match(u).catch(() => null); if (hit) { const b = await hit.arrayBuffer(); mrKeep(k, h, b.byteLength); MRD.own++; return b; } if (local) return null;
  const q = await fetch(u, opts || {}); if (!q.ok) throw new Error('HTTP ' + q.status); const b = await q.arrayBuffer(); if (c) MRD.sv.p.set(k, mrStore(c, u, k, h, b.slice(0))); return b; }
async function mrStore(c, u, k, h, b) { const t0 = performance.now(), V = MRD.sv; V.n++; try { const z0 = b.byteLength; await c.put(u, new Response(b, { headers: { 'Content-Type': 'application/octet-stream' } })); if (!await c.match(u)) throw new Error('gone after saving'); /* MAP_KEEP_CHECK */ mrKeep(k, h, z0); V.ok++; V.max = Math.max(V.max, performance.now() - t0); const o = mrKept(), L = Object.entries(o).sort((x, y) => x[1].t - y[1].t); let z = 0; for (const e of L) z += e[1].s || 0; const drop = new Set(); for (const [n, e] of L) { if (z <= MAP_READY.mb * 1e6) break; if (n === k) continue; z -= e.s || 0; drop.add(n); }
    for (const r of await c.keys()) { const m = /\/maps\/([a-z]+-\d+)\.([0-9a-f]{10})\.tpm$/.exec(new URL(r.url).pathname); if (m && (drop.has(m[1]) || (m[1] === k && m[2] !== h))) await c.delete(r); } for (const n of drop) mrKeep(n, null); return true; } catch (e) { MRD.log.push(k + ' not kept: ' + (e && e.message)); return false; } }
async function mrAudit() { /* MAP_KEEP_CHECK, ?prof only: the files here at the start, against the game's own list (h: hours since each was saved or used) */
  const o = mrKept(), age = n => ((Date.now() - o[n].t) / 36e5).toFixed(1) + ' h'; try { const has = new Set(); for (const r of await (await caches.open(MR_CACHE)).keys()) { const m = /\/maps\/([a-z]+-\d+)\./.exec(new URL(r.url).pathname); if (m) has.add(m[1]); }
    const L = Object.keys(o), gone = L.filter(n => !has.has(n)); MRD.at0 = has.size + ' files here, ' + L.length + ' on the list' + (gone.length ? '; gone: ' + gone.map(n => n + ' (' + age(n) + ')').join(', ') : '') + (has.size ? '; here: ' + [...has].map(n => n + (o[n] ? ' (' + age(n) + ')' : ' (not on the list)')).join(', ') : ''); } catch (e) { MRD.at0 = 'not readable: ' + (e && e.message); } } /* (over mb: the ones not used for longest; this hole's older file too) */ /* MAP_READY.first: the files this phone has fetched */
const mrFirst = (cid, n) => { try { const f = NINE.first(cid), H = COURSE_DEF[cid].list || (COURSE_DEF[cid].list = COURSE_DEF[cid].holes()); return !!(H[f - 1] && H[f - 1].n === n); } catch (e) { return false; } }, mrOwn = (cid, n) => (mrKept()[cid + '-' + n] || {}).h === MAP_READY_LIST[cid][n]; /* the hole this course opens on; is its file here? */
function mrHome(c) { /* MR_HOME: on the home screen, all else in: the opening holes' files still to fetch, one at a time (c: the course in hand, first) */
  if (!MAP_READY || !MAP_READY.home || MRD.off || MRD.hm) return; const no = MRD.hx || (MRD.hx = new Set()), go = () => { MRD.hm = 0; if (!MENU.on) return; /* (a round: mrLater; back home: again) */ let calm = false; try { calm = !document.hidden && navigator.onLine !== false && !HOLESYS.busy && HOLESYS.idle; } catch (e) {} if (!calm) { MRD.hm = setTimeout(go, 2000); return; }
    for (const id of [c, ...Object.keys(MAP_READY_LIST)]) { const D = COURSE_DEF[GREEN_MAPS && GREEN_MAP_LIST[id] ? id.slice(0, -1) : id]; if (!D || D.dev || !D.holes) continue; const H = D.list || (D.list = D.holes()), h = H[NINE.first(GREEN_MAPS && GREEN_MAP_LIST[id] ? id.slice(0, -1) : id) - 1], n = h && h.n, k = id + '-' + n; if (!n || no.has(k) || !mrHas(id, n) || mrOwn(id, n)) continue;
      MRD.hm = -1; no.add(k); mrFile(k, MAP_READY_LIST[id][n], false, { priority: 'low' }).then(() => MRD.sv.p.get(k)).then(ok => { if (ok) MRD.log.push(k + ' kept for next time (home)'); }).catch(e => MRD.log.push(k + ' not kept: ' + (e && e.message))).finally(() => { MRD.hm = setTimeout(go, 400); }); return; } }; MRD.hm = setTimeout(go, 1500); }
function mrLater(cid) { /* in a round: the files of that course's opening holes (1, and 10 for a back nine) for the next visit, when nothing is being built */
  if (MRD.lt || !MAP_READY || MRD.off) return; let left = 60; const todo = () => { try { const H = COURSE_DEF[cid].list || (COURSE_DEF[cid].list = COURSE_DEF[cid].holes()); return [H[0], H[9]].filter(h => h && mrHas(cid, h.n) && !mrOwn(cid, h.n)).map(h => h.n)[0]; } catch (e) { return undefined; } }; if (todo() === undefined) return;
  const again = () => { MRD.lt = --left > 0 ? setTimeout(go, 5000) : 0; }, go = () => { MRD.lt = 0; const n = todo(); if (n === undefined) return; let calm = false; try { calm = !BOOT_HOLD && !MENU.on && !HOLESYS.busy && HOLESYS.idle && CID === cid && ![...MRD.P.values()].some(P => !P.t1); } catch (e) {} if (!calm) { again(); return; }
    const k = cid + '-' + n, h = MAP_READY_LIST[cid][n]; MRD.lt = -1; mrFile(k, h, false, { priority: 'low' }).then(() => MRD.sv.p.get(k)).then(ok => { if (!ok) { MRD.lt = 0; return; } /* MAP_KEEP_CHECK: really saved, or no more tries this round */ MRD.log.push(k + ' kept for next time'); again(); }).catch(e => { MRD.lt = 0; MRD.log.push(k + ' not kept: ' + (e && e.message)); }); };
  MRD.lt = setTimeout(go, 6000); }
function mrHead(b) { /* a map file's head, checked: [the blocks' length, the small picture's] */ const d = new DataView(b); if (b.byteLength < 24 || d.getUint32(0) !== 0x54504d31) throw new Error('not a map');
    const [w, h, lv, mw, mh, B] = [4, 6, 8, 10, 12, 14].map(i => d.getUint16(i, true)), pn = d.getUint32(16, true), mn = d.getUint32(20, true); let z = 0; for (let l = 0; l < lv; l++) z += Math.ceil(Math.max(1, w >> l) / B) * Math.ceil(Math.max(1, h >> l) / B) * 16; if (z !== pn || 24 + pn + mn !== b.byteLength || (B !== 4 && B !== 5 && B !== 6)) throw new Error('size'); return [pn, mn, w, h, lv, mw, mh, B]; }
function mrOpen(cid, n, b, bm) { /* the map, from its file and its small picture */ const [pn, mn, w, h, lv, mw, mh, B] = mrHead(b), c = document.createElement('canvas'); c.width = mw; c.height = mh; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0); bm.close();
    return { ready: true, c: cid, n, w, h, lv, B, px: new Uint8Array(b, 24, pn), mw, mh, mini: g.getImageData(0, 0, mw, mh).data }; }
function mrGet(cid, n, net) { /* (net, MR_RACE: an opening hole's file from the network too) */ /* the file asked for, once: { t0, t1 (0: on its way), v: the map, or null } */
  const k = cid + '-' + n, o = MRD.P.get(k); if (o) return o; const P = { t0: performance.now(), t1: 0, v: null, mb: 0, first: mrFirst(cid, n) }; MRD.P.set(k, P);
  { const h = MAP_READY_LIST[cid][n], E = window.__mrE, u = 'maps/' + k + '.' + h + '.tpm', e = E && E.r && E.r[u]; if (e) { delete E.r[u]; delete E.m[u]; try { P.v = mrOpen(cid, n, e.b, e.bm); P.mb = e.b.byteLength / 1e6; P.t1 = performance.now(); P.pr = Promise.resolve(); mrKeep(k, h, e.b.byteLength); MRD.own++; MRD.log.push(k + ' in memory from the page\'s head'); return P; } catch (x) { P.v = null; } } } /* FILES_EARLY: read and decoded already: taken at once */
  P.pr = (async () => { const b = await mrFile(k, MAP_READY_LIST[cid][n], P.first && !net); if (!b) { mrKeep(k, null); P.miss = true; throw new Error('no longer on this device'); } /* MAP_READY.first: its own copy or not at all */ const [pn, mn] = mrHead(b);
    const bm = await createImageBitmap(new Blob([new Uint8Array(b, 24 + pn, mn)], { type: 'image/webp' })); P.v = mrOpen(cid, n, b, bm); P.mb = b.byteLength / 1e6; })().catch(e => { if (!P.miss) MRD.bad++; if (e && (e.message === 'not a map' || e.message === 'size')) { /* MAP_MEND (v4.20): a damaged kept file goes, to be fetched again (it was painted on every visit from then on) */ mrKeep(k, null); try { caches.open(MR_CACHE).then(c => c.delete('maps/' + k + '.' + MAP_READY_LIST[cid][n] + '.tpm')).catch(() => {}); } catch (x) {} } MRD.log.push(k + ' ' + (e && e.message)); if (!P.miss) console.warn('MAP_READY: ' + k + ': ' + (e && e.message)); }).finally(() => { P.t1 = performance.now(); if (P.v) MRD.log.push(k + ' ' + Math.round(P.t1 - P.t0) + ' ms'); else setTimeout(() => MRD.P.delete(k), 30000); if (P.v && P.gone) { P.v = null; MRD.P.delete(k); } /* (painted meanwhile) */ }); return P; }
function mrBoot() { if (!MAP_READY || MRD.boot) return; MRD.boot = true; if (/[?&]prof\b/.test(location.search)) mrAudit(); const E = [], EG = []; /* MR_EARLY: these files, from the page's head next time (EG: GREENS_EARLY's) */ try { for (const id in MAP_READY_LIST) if (COURSE_DEF[id] && !COURSE_DEF[id].dev && COURSE_DEF[id].holes) { const f = NINE.first(id), H = COURSE_DEF[id].list || (COURSE_DEF[id].list = COURSE_DEF[id].holes()), n = H[f - 1] && H[f - 1].n; if (n && mrHas(id, n) && mrOwn(id, n)) { mrGet(id, n); E.push('maps/' + id + '-' + n + '.' + MAP_READY_LIST[id][n] + '.tpm'); if (GREENS_EARLY && grHas(id, n) && mrOwn(id + 'g', n)) { const u = 'maps/' + id + 'g-' + n + '.' + MAP_READY_LIST[id + 'g'][n] + '.tpm'; EG.push(u); if (window.__mrE && window.__mrE.r && window.__mrE.r[u]) mrGet(id + 'g', n); } } else if (MR_RACE && BOOT_HOLD && n && mrHas(id, n) && navigator.onLine !== false) MRR.L[id === CID ? 'unshift' : 'push'](id + '-' + n); } if (MRR.L.length) { MRR.q = MRR.L.slice(); MRR.t0 = performance.now(); mrRaceGo(); } /* MR_RACE */ if (STORE_RACE) localStorage.setItem('tp_maps_e', JSON.stringify({ all: MAP_READY_ALL, l: E, ...(EG.length ? { g: EG } : {}) })); if (window.__mrE) { window.__mrE.m = {}; if (window.__mrE.r) { for (const u in window.__mrE.r) try { window.__mrE.r[u].bm.close(); } catch (e) {} window.__mrE.r = {}; } } } catch (e) { console.warn('MAP_READY: ' + (e && e.message)); } } /* the first holes' maps asked for at once */
const MR_RACE = { par: 2, look: 300, paint: 2500, stall: 4000, max: 15000 }; /* MR_RACE (Neil 23 Dec): on a first visit the opening holes' files are downloaded under the loading screen from the front of the line, and painted from the back of it. par: files at once; look: ms before the first painting is begun; paint: a painting's ms till this device's own is known; stall: ms after which a file on its way is painted instead; max: ms after which anything still missing is. null = as v2.40 */
const MRR = { L: [], q: [], P: new Map(), t0: 0, out: 0, done: 0, ask: new Set(), tk: new Set(), gone: new Set(), dl: 0, pt: 0, pm: 0, ds: 0, dn: 0, tkT: new Map() }; /* (pm: a painting's ms in this loading; ds / dn: the files' ms; tkT: when each painting began) */ /* MR_RACE: the line (all / not asked for yet), what was asked for, files on their way / in, holes waiting, being painted, settled, and the counts (?prof) */
function mrRaceGo() { while (MR_RACE && MRR.out < MR_RACE.par && MRR.q.length) { const k = MRR.q.shift(), i = k.lastIndexOf('-'); MRR.out++; const P = mrGet(k.slice(0, i), +k.slice(i + 1), true); MRR.P.set(k, P); P.pr.then(() => { MRR.out--; MRR.done++; if (P.v) { MRR.ds += P.t1 - P.t0; MRR.dn++; } mrRaceGo(); }); } }
function* mrRace(cid, n) { /* the file's map, or null: this hole is painted */
  const k = cid + '-' + n, now = () => performance.now(), out = v => { MRR.ask.delete(k); const j = MRR.q.indexOf(k); if (j >= 0) MRR.q.splice(j, 1); MRR.gone.add(k); /* (asked again, its file having come out wrong: painted) */ const P = MRR.P.get(k); MRR.P.delete(k); if (!v) { MRR.pt++; MRR.tk.add(k); MRR.tkT.set(k, now()); if (P && !P.t1) P.gone = true; MRD.log.push(k + ' painted first'); } else MRR.dl++; return v; };
  MRR.ask.add(k); for (;;) { const P = MRR.P.get(k); if (P && P.t1) return out(P.v); const el = now() - MRR.t0; if (el > MR_RACE.max) return out(null);
    const left = MRR.L.filter(x => !MRR.gone.has(x) && !(MRR.P.get(x) && MRR.P.get(x).t1)), pm = MAPC_PM0 || MRR.pm || MR_RACE.paint, D = MRR.dn ? MRR.ds / MRR.dn : 0, avg = el / Math.max(1, MRR.done), back = [...MRR.ask].filter(x => left.includes(x)).sort((a, b) => MRR.L.indexOf(b) - MRR.L.indexOf(a))[0] === k; /* back: the last in line of those waiting */
    if (el > MR_RACE.look && back && MRR.tk.size < (mapwOn() ? MAP_LANES : 1) && (P ? now() - P.t0 > Math.min(MR_RACE.stall, pm) || (D > 0 && D - (now() - P.t0) > pm) /* (on its way: painted once it has taken a painting's time, or will) */ : avg * (left.indexOf(k) + 1) > pm)) return out(null);
    MAPW.st.out = true; let on = false; try { yield HATCH_WAIT; on = true; } finally { if (!on) { MRR.ask.delete(k); if (P) P.gone = true; } } } }
const mrPainted = (cid, n) => { const k = cid + '-' + n, t = MRR.tkT.get(k); if (t && MRR.tk.has(k)) { const d = performance.now() - t; MRR.pm = MRR.pm ? (MRR.pm + d) / 2 : d; } MRR.tkT.delete(k); MRR.tk.delete(k); }; /* (a painter free again) */
const MR_FIRST = !!MAP_READY && !/[?&]nomapfirst\b/.test(location.search); /* MR_FIRST (v2.95, ?maps only): the page's own opening hole: its map's read goes on while the hole is painted, and the first one in is used (ownMapStep). ?nomapfirst = as v2.94 */
function* mrMap() { /* this hole's ready-made map as the texture's picture (akPic); null: paint it */
  if (MR_RACE && BOOT_HOLD) { mrBoot(); const k = CID + '-' + HOLE.n; if (MRR.L.includes(k) && !MRR.gone.has(k) && mrHas(CID, HOLE.n)) { const r = yield* mrRace(CID, HOLE.n); if (!r || r.w !== Math.floor(MAP.W) || r.h !== Math.floor(MAP.H)) { MRD.P.delete(k); return null; } MRD.P.delete(k); return akPic(r); } } /* MR_RACE */
  const cid = CID, n = HOLE.n; if (!mrHas(cid, n)) return null; if (mrFirst(cid, n)) { if (!mrOwn(cid, n)) return null; } else mrLater(cid); /* MAP_READY.first */ const P = mrGet(cid, n), t0 = performance.now(), hurry = () => { try { return BOOT_HOLD || HOLESYS.busy; } catch (e) { return true; } }; const mrB = BOOT_HOLD && MAPC_PM0 ? Math.min(MAP_READY.boot, Math.max(500, MAPC_PM0 * 1.5)) : MAP_READY.boot; /* STORE_RACE: under the loading screen no longer than a painting takes */ while (!P.t1 && (hurry() ? performance.now() - P.t0 < mrB : performance.now() - t0 < MAP_READY.wait)) { MAPW.st.out = true; /* (MAP_ASIDE: the build goes on meanwhile) */ let on = false; try { yield HATCH_WAIT; on = true; } finally { if (!on) { P.gone = true; if (P.t1) MRD.P.delete(cid + '-' + n); } } } /* (dropped while waiting: not kept in memory) */
  if (!P.t1 && MR_FIRST && BOOT_HOLD && HS && HS.ud && HS.ud.mapLate && HS.ud.mapLate.own && !HS.ud.mapLate.mr) { HS.ud.mapLate.mr = P; MRD.log.push(cid + '-' + n + ' painting begun, its map still being read'); return null; } /* MR_FIRST */ if (!P.t1) { MRD.late++; P.gone = true; MRD.log.push(cid + '-' + n + ' painted instead'); return null; } const r = P.v; if (!r || r.w !== Math.floor(MAP.W) || r.h !== Math.floor(MAP.H)) return null; MRD.P.delete(cid + '-' + n); try { if (!MENU.on && !BOOT_HOLD && mrHas(cid, n + 1)) mrGet(cid, n + 1); if (GREEN_MAPS && !MENU.on && !BOOT_HOLD && grHas(cid, n + 1)) mrGet(cid + 'g', n + 1); } catch (e) {} /* (the one after, ahead) */ return akPic(r); }
const MR_SWAP = !!MAP_READY && !/[?&]nomapswap\b/.test(location.search); /* MR_SWAP (v2.92, Neil 25 Dec, ?maps only): a held hole that was painted (its map came too late) gets its map later, on a quiet home screen: mrSwapG, from HOLESYS's tick. ?nomapswap = as v2.91 */
const MSW = { it: null, v: null, p: null, n: 0 };
function grSize(F) { /* GREEN_MAPS: greenTexG0's size for a green with this fringe */ const fp = elPts(F, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const q = 1024 / Math.max(u1 - u0, v1 - v0); return [Math.ceil((u1 - u0) * q), Math.ceil((v1 - v0) * q)]; }
function grSwapFor(v) { /* GREEN_MAPS: mrSwapFor for the hole's green */
  try { const t = v && v.GREENTEX && v.GREENTEX.tex, n = v && v.HOLE && v.HOLE.n; if (!t || !n || !v.FRINGE || t.__mrNo || t.__glr || !grHas(v.CID, n) || !mrOwn(v.CID + 'g', n)) return false; const p = renderer.properties.get(t), im = t.image; if (!im || !(im.__direct === null || (!im.data && (im.width === 0 || im.height === 0)))) return false; return !!(p.__webglTexture && p.__webglTexture !== t.__astcTex && p.__version === t.version); } catch (e) { return false; } }
function mrSwapFor(v) { /* MR_SWAP: is this hole's ground a painting that's all on the chip, with its map on this device? */
  try { const t = v && v.courseTex, n = v && v.HOLE && v.HOLE.n; if (!t || !n || !v.MAP || t.__mrNo || t.__glr || !mrHas(v.CID, n) || !mrOwn(v.CID, n)) return false; const p = renderer.properties.get(t), im = t.image; if (!im || !(im.__direct === null || (!im.data && (im.width === 0 || im.height === 0)))) return false; return !!(p.__webglTexture && p.__webglTexture !== t.__astcTex && p.__version === t.version); } catch (e) { return false; } }
function* mrSwapG(v, dead, gr) { /* (gr, GREEN_MAPS: the hole's green) */ /* the map read, sent a piece a step beside the painting, then put in its place (as akUp's last step) */
  const t = gr ? v.GREENTEX.tex : v.courseTex, cid = gr ? v.CID + 'g' : v.CID, n = v.HOLE.n, k = cid + '-' + n, gl = renderer.getContext(), Pr = renderer.properties.get(t), old = Pr.__webglTexture; let ct = null, ok = false;
  try { t.__mrNo = true; /* (one try) */ const P = mrGet(cid, n); while (!P.t1) yield; const r = P.v; MRD.P.delete(k); const sz = gr ? grSize(v.FRINGE) : [Math.floor(v.MAP.W), Math.floor(v.MAP.H)]; if (!r || r.w !== sz[0] || r.h !== sz[1]) return; if (gr) r.gr = true; const w = r.w, h = r.h, Bk = r.B || 4, F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : Bk === 5 ? akExt().COMPRESSED_RGBA_ASTC_5x5_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR; yield;
    while (gl.getError()); ct = yield* (gr ? grPut : mrPut)(gl, r, F, w, h, Bk); yield; if (dead() || Pr.__webglTexture !== old || Pr.__version !== t.version) return;
    const S0 = astcSave(gl); try { const an = renderer.extensions.get('EXT_texture_filter_anisotropic'), K = [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old); const V = K.map(q => gl.getTexParameter(gl.TEXTURE_2D, q)), va = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 0; gl.bindTexture(gl.TEXTURE_2D, ct); K.forEach((q, i) => gl.texParameteri(gl.TEXTURE_2D, q, V[i])); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, va); } finally { astcBack(gl, S0); }
    const er = gl.getError(); if (er) throw new Error('GL ' + er); Pr.__webglTexture = ct; t.__astcTex = ct; Pr.__maxMipLevel = Math.log2(Math.max(w, h)); gl.deleteTexture(old); ok = true; if (gr) { GRD.late++; GRD.log.push(k + ' put in later'); } else { MRD.used++; MSW.n++; MRD.log.push(k + ' put in later'); }
  } catch (e) { if (gr) GRD.off = true; (gr ? GRD : MRD).log.push(k + ' not put in later: ' + (e && e.message)); } finally { if (ct && !ok) try { gl.deleteTexture(ct); } catch (e) {} } }
const SHF = { C: 'shapes-1', id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), k: 0, busy: false, off: false, n: 0, mb: 0, back: 0, ms: 0, log: [] }; /* SHAPES_OUT */
try { if (SHAPES_OUT) localStorage.setItem('tp_shf', '1'); else if (localStorage.getItem('tp_shf')) { localStorage.removeItem('tp_shf'); caches.delete(SHF.C).catch(() => {}); } } catch (e) {} /* (the link no longer used: its files go) */
const shUp = function () { this.__up = GLR.gen; }, shIs = o => !!o.geometry && !!(o.userData.groundBatch || o.userData.cdFine || o.userData.courseTile), shArr = g => { const A = Object.values(g.attributes); if (g.index) A.push(g.index); return A; };
function shMark(grp) { if (SHAPES_OUT) grp.traverse(o => { if (shIs(o)) for (const a of shArr(o.geometry)) if (a.onUpload) a.onUpload(shUp); }); } /* SHAPES_OUT: before a hole's first draw: its arrays say when the chip has them */
function shParts(grp) { /* SHAPES_OUT: the array buffers that can go: every view of them known, on the chip (or never drawn: the batched tiles) */
  const B = new Map(), seen = new Set(); grp.traverse(o => { if (!shIs(o)) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); for (const a of shArr(g)) { if (seen.has(a)) continue; seen.add(a); const x = a.array; if (!x || !x.length) continue; let e = B.get(x.buffer); if (!e) B.set(x.buffer, e = { ab: x.buffer, L: [], ok: true }); if (a.usage !== 35044 || (!o.userData.gbHide && a.__up !== GLR.gen)) e.ok = false; e.L.push({ a, C: x.constructor, o: x.byteOffset, n: x.length, v: a.version }); } });
  return [...B.values()].filter(e => e.ok && e.ab.byteLength >= 16384); }
async function shOut(grp, key, alive) { /* SHAPES_OUT: a held hole's copies to the phone's storage, read back, then let go */
  if (SHF.busy) return; SHF.busy = true; const t0 = performance.now(), gen = GLR.gen; try { const P = shParts(grp); if (!P.length) return; const id = SHF.id + '-' + (++SHF.k), u = 'shapes/' + key.replace(/[^a-z0-9]+/gi, '-'), bits = []; let z = 0; for (const e of P) { e.at = z; bits.push(e.ab); z += e.ab.byteLength; const pad = (8 - z % 8) % 8; if (pad) { bits.push(new Uint8Array(pad)); z += pad; } }
    const c = await caches.open(SHF.C); await c.put(u, new Response(new Blob(bits), { headers: { 'x-id': id } })); const q = await c.match(u); if (!q || q.headers.get('x-id') !== id || (await q.blob()).size !== z) throw new Error('not kept');
    if (!alive() || GLR.lost || GLR.gen !== gen || P.some(e => e.L.some(l => l.a.array.buffer !== e.ab || l.a.version !== l.v))) return;
    for (const e of P) { for (const l of e.L) l.a.array = new l.C(0); e.len = e.ab.byteLength; e.ab = null; } grp.__shf = { u, id, z, P, p: null, bad: false }; SHF.n++; SHF.mb += z / 1e6; SHF.log.push(key + ' ' + (z / 1e6).toFixed(1) + ' MB out, ' + Math.round(performance.now() - t0) + ' ms');
  } catch (e) { SHF.off = true; SHF.log.push(key + ' kept in memory: ' + (e && e.message)); } finally { SHF.busy = false; } }
function shBack(grp) { /* SHAPES_OUT: read back, once; the hole's arrays as they were */
  const S = grp.__shf; if (!S || S.p) return S && S.p; const t0 = performance.now(); return S.p = (async () => { const q = await (await caches.open(SHF.C)).match(S.u); if (!q || q.headers.get('x-id') !== S.id) throw new Error('gone'); const b = await q.arrayBuffer(); if (b.byteLength !== S.z) throw new Error('size'); if (grp.__shf !== S) return;
    for (const e of S.P) { const ab = b.slice(e.at, e.at + e.len); for (const l of e.L) l.a.array = new l.C(ab, l.o, l.n); } grp.__shf = null; grp.__shT = undefined; SHF.back++; SHF.mb -= S.z / 1e6; SHF.ms = Math.max(SHF.ms, performance.now() - t0); })().catch(e => { S.bad = true; SHF.off = true; SHF.log.push(S.u + ' not read back: ' + (e && e.message)); }); }
function* shWaitG(grp) { /* (a restore: false = it can't be read back) */ while (grp && grp.__shf) { if (grp.__shf.bad) return false; shBack(grp); yield HATCH_WAIT; } return true; }
const PCF = { slow: 0, atB: 0, pr: null, pt: 0, st: 0, slowAt: '', off: false, n: 0, mb: 0, not: 0, log: [], it: null, at: 0, gl: null, prog: null, smp: null, vao: null, ut: null, ul: null, max: 0 }; /* PIC_FILES */
function pcItems(v, all) { /* PIC_FILES: the pictures with a key that hole v holds (all: the ones every hole shares and the page's too): [key, texture] */
  const L = [], add = (k, t) => { if (k && t && t.isTexture) L.push([k, t]); }; try { for (const t of (v && v.HS && v.HS.ud && v.HS.ud.memf) || []) add(t.__tk, t); if (all) { for (const [k, e] of MEMS) if (e && e.t) add('card:' + k, e.t); for (const t of MEMF.g) add(t.__tk, t); } } catch (e) {} return L; }
function pcOn(t) { /* its picture is on the chip, settled: its numbers there, or null */ try { const p = renderer.properties.get(t); return p.__webglTexture && p.__version === t.version && !t.__tw && !t.__twUp && !t.__glr ? p : null; } catch (e) { return null; } }
function pcProg(gl) { /* PIC_FILES (v4.13): the check's small program made, linked and drawn with once on a 1 x 1 picture, nothing asked: under the loading screen (pcWarm), so its set-up is long done when the first picture is looked at */
  const S = astcSave(gl); let rt = null, tx = null, fb = null; PCF.pr = renderer.properties; PCF.pt = performance.now();
  try { const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = PCF.prog = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 v; void main() { vec2 q = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = q; gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }')); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; uniform highp sampler2D t; uniform float l; in vec2 v; out vec4 o; void main() { vec4 c = textureLod(t, v, l); o = vec4(c.rgb * c.a, c.a); }')); gl.linkProgram(p);
    PCF.vao = gl.createVertexArray(); const q = PCF.smp = gl.createSampler(); gl.samplerParameteri(q, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.samplerParameteri(q, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.samplerParameteri(q, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.samplerParameteri(q, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(k); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1); gl.viewport(0, 0, 1, 1); gl.useProgram(p); gl.bindVertexArray(PCF.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush();
  } finally { astcBack(gl, S); if (fb) gl.deleteFramebuffer(fb); if (rt) gl.deleteTexture(rt); if (tx) gl.deleteTexture(tx); } }
function pcWarm() { try { if (PIC_FILES && akExt() && PCF.pr !== renderer.properties) pcProg(renderer.getContext()); } catch (e) { PCF.off = true; } }
function* pcGrid(gl, ct, l) { /* PIC_FILES (v4.13): a texture's mip level l drawn 256 x 256, colours times alpha (its own sampling, so every device sees the same), averaged to 64 x 64 here: 64 * 64 * 4 numbers. Nothing waits for the chip: the link and the pixels are asked after between frames */
  if (PCF.gl !== renderer.properties) { if (PCF.pr !== renderer.properties) pcProg(gl); while (performance.now() - PCF.pt < 700) yield; const p = PCF.prog, X = gl.getExtension('KHR_parallel_shader_compile'); if (X) for (let i = 0; i < 300 && !gl.getProgramParameter(p, X.COMPLETION_STATUS_KHR); i++) yield; if (gl.isContextLost() || PCF.pr !== renderer.properties) throw new Error('gone'); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('look: ' + gl.getProgramInfoLog(p)); PCF.ut = gl.getUniformLocation(p, 't'); PCF.ul = gl.getUniformLocation(p, 'l'); PCF.gl = PCF.pr; yield; }
  if (!gl.isTexture(ct)) throw new Error('gone'); const N = 256, S = astcSave(gl); let rt = null, fb = null, sm = null, on = false, pb = null, fe = null;
  try { try { for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(k); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.viewport(0, 0, N, N); gl.useProgram(PCF.prog); gl.bindVertexArray(PCF.vao); gl.uniform1i(PCF.ut, 0); gl.uniform1f(PCF.ul, l); gl.bindTexture(gl.TEXTURE_2D, ct); sm = gl.getParameter(gl.SAMPLER_BINDING); gl.bindSampler(0, PCF.smp); on = true; gl.drawArrays(gl.TRIANGLES, 0, 3);
      pb = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); gl.bufferData(gl.PIXEL_PACK_BUFFER, N * N * 4, gl.STREAM_READ); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); fe = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } finally { if (on) { gl.activeTexture(gl.TEXTURE0); gl.bindSampler(0, sm); } astcBack(gl, S); }
    let ok = false; for (let i = 0, t0 = performance.now(); i < 20 || performance.now() - t0 < 4000; i++) { yield; if (gl.isContextLost()) throw new Error('lost'); if (gl.getSyncParameter(fe, gl.SYNC_STATUS) === gl.SIGNALED) { ok = true; break; } } if (!ok) throw new Error('no answer'); yield;
    const px = new Uint8Array(N * N * 4), o = new Uint8Array(16384); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pb); try { gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, px); } finally { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); } yield;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) for (let c = 0; c < 4; c++) { let a = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) a += px[((y * 4 + j) * N + x * 4 + i) * 4 + c]; o[(y * 64 + x) * 4 + c] = (a + 8) >> 4; } return o;
  } finally { if (!gl.isContextLost()) { if (fe) gl.deleteSync(fe); if (pb) gl.deleteBuffer(pb); if (fb) gl.deleteFramebuffer(fb); if (rt) gl.deleteTexture(rt); } } }
function pcOff(a, m, file) { /* PIC_FILES: how many of the 4096 points of one small picture are not the other's (file: the one in the file, its top half the colours, its bottom half the alpha) */
  let n = 0; for (let i = 0; i < 4096; i++) { const q = i * 4, z = file ? (4096 + i) * 4 : q + 3; if (Math.abs(a[q] - m[q]) > 48 || Math.abs(a[q + 1] - m[q + 1]) > 48 || Math.abs(a[q + 2] - m[q + 2]) > 48 || Math.abs(a[q + 3] - m[z]) > 48) n++; } return n; }
function* pcSwapG(k, t, dead) { /* PIC_FILES: one picture's file read, checked against the one on the chip, sent beside it, looked at, put in its place */
  const gl = renderer.getContext(), Pr = pcOn(t), old = Pr && Pr.__webglTexture, n = PIC_LIST[k][0]; t.__pcG = GLR.gen + ':' + t.version; if (!old) return; let ct = null, ok = false; try { const P = mrGet('tx', n); while (!P.t1) yield; const r = P.v; MRD.P.delete('tx-' + n); if (!r || r.mw !== 64 || r.mh !== 128) { PCF.log.push(k + ' no file'); return; } yield;
    if (dead() || pcOn(t) !== Pr || Pr.__webglTexture !== old) return; const a0 = yield* pcGrid(gl, old, 0), d = pcOff(a0, r.mini, true); if (dead() || pcOn(t) !== Pr || Pr.__webglTexture !== old) return; PCF.max = Math.max(PCF.max, d); if (d > 12) { PCF.not++; PCF.log.push(k + ' NOT the picture in its file (' + d + ' points): left painted'); return; } yield;
    while (gl.getError()); ct = yield* mrSend(gl, r, akExt().COMPRESSED_RGBA_ASTC_5x5_KHR, r.w, r.h, 5, 2); yield; /* (each size against the painted one's, seen the same way on this device) */ const a2 = yield* pcGrid(gl, old, 2), b0 = yield* pcGrid(gl, ct, 0), b2 = yield* pcGrid(gl, ct, 2), e = Math.max(pcOff(b0, a0), pcOff(b2, a2)); if (e > 12) throw new Error('came out wrong (' + e + ' points)'); if (dead() || pcOn(t) !== Pr || Pr.__webglTexture !== old) return;
    const S0 = astcSave(gl); try { const an = renderer.extensions.get('EXT_texture_filter_anisotropic'), K = [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old); const V = K.map(q => gl.getTexParameter(gl.TEXTURE_2D, q)), va = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 0; gl.bindTexture(gl.TEXTURE_2D, ct); K.forEach((q, i) => gl.texParameteri(gl.TEXTURE_2D, q, V[i])); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, va); } finally { astcBack(gl, S0); }
    const er = gl.getError(); if (er) throw new Error('GL ' + er); Pr.__webglTexture = ct; t.__astcTex = ct; Pr.__maxMipLevel = Math.log2(Math.max(r.w, r.h)); gl.deleteTexture(old); ok = true; PCF.n++; PCF.mb += (r.w * r.h * 16 / 3 - r.px.length) / 1e6;
  } catch (e) { if (gl.isContextLost() || GLR.lost) return; if (e && e.message === 'gone') return; PCF.off = true; PCF.log.push(k + ' not put in: ' + (e && e.message)); } finally { if (ct && !ok) try { gl.deleteTexture(ct); } catch (e) {} } }
const AKP = { ext: undefined }; /* (akExt's note) */
const akExt = () => { if (AKP.ext === undefined) { AKP.ext = null; try { const gl = renderer.getContext(), e = renderer.capabilities.isWebGL2 && gl.getExtension('WEBGL_compressed_texture_astc'); if (e && (!e.getSupportedProfiles || e.getSupportedProfiles().includes('ldr'))) AKP.ext = e; } catch (e) {} } return AKP.ext; };
const GREENS_EARLY = GREEN_MAPS && /[?&]filesearly\b/.test(location.search); /* GREENS_EARLY (v4.20, the test link ?filesearly): an opening hole's green whose file was read from the page's head is used under the loading screen */
const grTrust = v => { try { const o = JSON.parse(localStorage.getItem('tp_greens_ok') || 'null'), n = o && o.ua === mrUA() ? o.n | 0 : 0; if (!GREENS_EARLY) return false; if (v === undefined) return n >= 3; localStorage.setItem('tp_greens_ok', JSON.stringify({ ua: mrUA(), n: v ? Math.min(9, n + 1) : 0 })); } catch (e) {} return false; }; /* (three greens looked at and found right on this device, this browser: no look, which waits for the chip, under the loading screen) */
const GRD = { early: 0, off: false, used: 0, late: 0, painted: 0, looked: 0, ms: 0, log: [] }, grHas = (cid, n) => GREEN_MAPS && !GRD.off && mrHas(cid + 'g', n); /* GREEN_MAPS */
function* grMap() { /* GREEN_MAPS: this hole's ready-made green as greenTexG's result; null: paint it (always under the loading screen, which waits for nothing: put in later) */
  const cid = CID, n = HOLE.n, g = cid + 'g', k = g + '-' + n; const er = GREENS_EARLY && BOOT_HOLD && !BUILD_SYNC && grHas(cid, n) && grTrust() && (P => P && P.t1 && P.v)(MRD.P.get(k)); if (er) GRD.early++; if (BUILD_SYNC || (BOOT_HOLD && !er) || !grHas(cid, n) || (mrFirst(cid, n) && !mrOwn(g, n))) { GRD.painted++; return null; }
  const P = mrGet(g, n), t0 = performance.now(), hurry = () => { try { return HOLESYS.busy; } catch (e) { return true; } };
  while (!P.t1 && performance.now() - t0 < (hurry() ? 400 : 1500)) { let on = false; try { yield HATCH_WAIT; on = true; } finally { if (!on) { P.gone = true; if (P.t1) MRD.P.delete(k); } } }
  GRD.ms = Math.max(GRD.ms, performance.now() - t0); const no = why => { GRD.painted++; GRD.log.push(k + ' painted: ' + why); return null; }; if (!P.t1) { P.gone = true; return no('its file was late'); }
  const r = P.v; MRD.P.delete(k); if (!r) return no('no file'); const fp = elPts(FRINGE, 128, 1.04); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [u, v] of fp) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } /* (the box and size: greenTexG0's) */
  const sz = grSize(FRINGE); if (r.w !== sz[0] || r.h !== sz[1]) return no('another size'); r.gr = true;
  const tex = new THREE.CanvasTexture(akPic(r)); tex.anisotropy = Math.min(4, maxAniso); return { tex, box: new THREE.Vector4(u0, -v1, u1 - u0, v1 - v0) }; }
function* grPut(gl, r, F, w, h, Bk) { /* GREEN_MAPS: sent the way the maps go here, the first three looked at; wrong: thrown (akUp), the maps' own record left alone */
  const ct = yield* mrSend(gl, r, F, w, h, Bk, Math.min(2, mrHow())); if (GRD.looked < 3 && !(BOOT_HOLD && grTrust())) { yield; GRD.looked++; const d = mrLook(gl, ct, r); GRD.log.push(r.c + '-' + r.n + ' looked at: off by ' + Math.round(d)); if (d > 40) { try { gl.deleteTexture(ct); } catch (e) {} grTrust(false); throw new Error('a green came out wrong (' + Math.round(d) + ')'); } grTrust(true); } return ct; }
const akPic = r => ({ width: r.w, height: r.h, __direct: { buf: null, mini: { buf: new Uint8ClampedArray(r.mini), w: r.mw, h: r.mh }, astc: r } }); /* the map texture's stand-in (as MAP_DIRECT's), holding the blocks */
const MR_LOOK = true; /* MR_LOOK (Neil 23 Dec): a map sent to the GPU is looked at, and sent another way if it came out wrong. false = as v2.37 */
const MRH = { how: null, n: 0, log: [], prog: null, gl: null, gpu: '' }; /* MR_LOOK: the way maps are sent here (0-2, 3: none works), maps checked with it, for ?prof */
const mrUA = () => { const m = /(Chrome|Version|Firefox)\/(\d+)/.exec(navigator.userAgent); return m ? m[1] + m[2] : navigator.userAgent.slice(-40); };
function mrHow() { if (MRH.how === null) { MRH.how = 0; try { const o = JSON.parse(localStorage.getItem('tp_maps_way') || 'null'); if (o && o.ua === mrUA() && o.how >= 0 && o.how <= 3) { MRH.f = o.f | 0; MRH.how = o.how; MRH.n = o.n | 0; if (o.how === 3 && (MRH.f < 3 || Date.now() - (o.t || 0) > 6048e5)) MRH.how = 0; } /* MAPS_AGAIN: given up on only after three visits, and tried again after a week */ } catch (e) {} } return MRH.how; }
function mrHowKeep() { try { if (MRH.how === 3) MRH.f = (MRH.f | 0) + 1; else if (MRH.n >= 3) MRH.f = 0; localStorage.setItem('tp_maps_way', JSON.stringify({ ua: mrUA(), how: MRH.how, n: MRH.n, f: MRH.f | 0, t: Date.now() })); localStorage.removeItem('tp_maps_how'); } catch (e) {} }
const MR_LVS = '#version 300 es\nout vec2 v; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }', MR_LFS = '#version 300 es\nprecision highp float; uniform sampler2D t; uniform float l; in vec2 v; out vec4 o; void main() { o = vec4(textureLod(t, v, l).rgb, 1.); }';
function mrLookProg(gl) { /* (v3.04: its own function, for mrLookWarm) */
  if (MRH.gl !== renderer.properties) { MRH.gl = renderer.properties; /* (v2.92: new after a graphics loss too: the context is the same object, but its programs are gone, and good maps read as wrong) */ const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = MRH.prog = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, MR_LVS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, MR_LFS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { MRH.prog = null; throw new Error('look: ' + gl.getProgramInfoLog(p)); } MRH.ut = gl.getUniformLocation(p, 't'); MRH.ul = gl.getUniformLocation(p, 'l'); MRH.vao = gl.createVertexArray(); } }
function mrLookWarm() { /* v3.04: under the loading screen, while maps are still looked at on this device (the first three): the checker made and run once on a 1 x 1 picture, so the first real look on the home screen doesn't pay for it */
  try { if (!MAP_READY || !MR_LOOK || MRH.warm !== undefined || !akExt() || mrHow() >= 3 || MRH.n >= 3) return; MRH.warm = -1; const gl = renderer.getContext(), t0 = performance.now(), S = astcSave(gl); let tx = null; try { gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 1, 1); } finally { astcBack(gl, S); }
    try { mrLook(gl, tx, { lv: 1, mw: 1, mh: 1, mini: new Uint8Array(4) }); } finally { gl.deleteTexture(tx); } MRH.warm = performance.now() - t0; } catch (e) { MRH.warm = -2; } }
function mrLook(gl, ct, r) { /* the largest difference of any band of any of the three sharpest levels from the small picture (0-255), the worst of the three colours' averages */
  mrLookProg(gl);
  if (!MRH.prog) return 0; const N = 32, S = astcSave(gl), px = new Uint8Array(N * N * 4); let rt = null, fb = null, worst = 0;
  try { for (const k of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(k); gl.colorMask(true, true, true, true); gl.activeTexture(gl.TEXTURE0); rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, N, N); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.viewport(0, 0, N, N); gl.useProgram(MRH.prog); gl.bindVertexArray(MRH.vao); gl.uniform1i(MRH.ut, 0); gl.bindTexture(gl.TEXTURE_2D, ct); const sm = gl.getParameter(gl.SAMPLER_BINDING); if (sm) gl.bindSampler(0, null);
    for (let l = 0; l < Math.min(3, r.lv); l++) { gl.uniform1f(MRH.ul, l); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.readPixels(0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let b = 0; b < 8; b++) { const d = [0, 0, 0]; for (let j = b * 4; j < b * 4 + 4; j++) for (let i = 0; i < N; i++) { const q = (j * N + i) * 4, mx = Math.min(r.mw - 1, Math.floor((i + .5) / N * r.mw)), my = Math.min(r.mh - 1, Math.floor((1 - (j + .5) / N) * r.mh)), m = (my * r.mw + mx) * 4; for (let c = 0; c < 3; c++) d[c] += px[q + c] - r.mini[m + c]; } for (let c = 0; c < 3; c++) worst = Math.max(worst, Math.abs(d[c]) / (4 * N)); } } /* (GL's row 0 is the picture's bottom) */
    if (sm) gl.bindSampler(0, sm); } finally { astcBack(gl, S); if (fb) gl.deleteFramebuffer(fb); if (rt) gl.deleteTexture(rt); } return worst; }
function* mrSend(gl, r, F, w, h, Bk, how) { /* MR_LOOK: the map's levels into a new texture, one of three ways */
  const whole = how > 0, ct = gl.createTexture(); let o = 0, S0; const at = f => { S0 = astcSave(gl); try { gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.bindTexture(gl.TEXTURE_2D, ct); f(); } finally { astcBack(gl, S0); } };
  if (how < 2) at(() => gl.texStorage2D(gl.TEXTURE_2D, r.lv, F, w, h)); else at(() => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_BASE_LEVEL, 0); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, r.lv - 1); });
  for (let l = 0; l < r.lv; l++) { const lw = Math.max(1, w >> l), lh = Math.max(1, h >> l), bw = Math.ceil(lw / Bk), bh = Math.ceil(lh / Bk), SR = whole ? bh : Math.max(4, Math.floor(524288 / (bw * 16))); for (let y = 0; y < bh; y += SR) { if (l < 4 || y) yield; if (gl.isContextLost()) throw new Error('lost'); const n = Math.min(SR, bh - y), b = bw * n * 16, px = r.px.subarray(o, o + b); at(() => how === 2 ? gl.compressedTexImage2D(gl.TEXTURE_2D, l, F, lw, lh, 0, px) : gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, y * Bk, lw, Math.min(n * Bk, lh - y * Bk), F, px)); o += b; upSent(b); } }
  if (o !== r.px.length) throw new Error('size'); return ct; }
function* mrPut(gl, r, F, w, h, Bk) { /* MR_LOOK: sent the way that works here, looked at while that's new */
  for (let how = mrHow(); how < 3; how++) { let ct = null, bad = ''; try { ct = yield* mrSend(gl, r, F, w, h, Bk, how); const er = gl.getError(); if (er || MRH.how !== how || MRH.n < 3) { /* MAPS_AGAIN: (an error may be something else's: the look decides) */ yield; const t0 = performance.now(), d = mrLook(gl, ct, r); if (d > 40) bad = 'off by ' + Math.round(d); MRH.log.push(r.c + '-' + r.n + ' way ' + how + (bad ? ' came out wrong (' + bad + ')' : ' looks right (' + Math.round(d) + (er ? ', GL ' + er + ' from elsewhere' : '') + ')') + ', ' + Math.round(performance.now() - t0) + ' ms'); if (!bad) { if (MRH.how !== how) { MRH.how = how; MRH.n = 0; } MRH.n++; mrHowKeep(); } } } catch (e) { if (gl.isContextLost()) throw e; bad = String(e && e.message); MRH.log.push(r.c + '-' + r.n + ' way ' + how + ': ' + bad); }
    if (!bad) return ct; try { if (ct) gl.deleteTexture(ct); } catch (e) {} while (gl.getError()); if (MRH.how === how) MRH.n = 0; }
  MRH.how = 3; MRH.n = 0; mrHowKeep(); throw new Error('comes out wrong on this device'); }
function* akUp(t) { /* the kept blocks into texture t; true: done */
  const im = t.image, D = im.__direct, r = D.astc, w = im.width, h = im.height, gl = renderer.getContext(), Bk = r.B || 4, F = Bk === 6 ? akExt().COMPRESSED_RGBA_ASTC_6x6_KHR : Bk === 5 ? akExt().COMPRESSED_RGBA_ASTC_5x5_KHR : akExt().COMPRESSED_RGBA_ASTC_4x4_KHR, ph = document.createElement('canvas'); ph.width = ph.height = 1; /* (Bk: MAP_READY's blocks) */
  yield; t.image = ph; const onU = t.onUpdate; t.onUpdate = null; try { renderer.initTexture(t); } catch (e) {} finally { t.image = im; t.onUpdate = onU; } /* (three makes the texture and its sampling, as mapStripsD) */
  const Pr = renderer.properties.get(t), old = Pr.__webglTexture; let ct = null; try { if (!old) throw new Error('no texture'); while (gl.getError()); let S0; const LK = MR_LOOK && r.ready; if (LK) ct = yield* (r.gr ? grPut : mrPut)(gl, r, F, w, h, Bk); /* MR_LOOK */ else { ct = gl.createTexture(); S0 = astcSave(gl); try { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ct); gl.texStorage2D(gl.TEXTURE_2D, r.lv, F, w, h); } finally { astcBack(gl, S0); } } let o = LK ? r.px.length : 0;
    if (!LK) for (let l = 0; l < r.lv; l++) { const lw = Math.max(1, w >> l), lh = Math.max(1, h >> l), bw = Math.ceil(lw / Bk), bh = Math.ceil(lh / Bk), SR = Math.max(4, Math.floor(524288 / (bw * 16))); for (let y = 0; y < bh; y += SR) { if (l < 4 || y) yield; if (gl.isContextLost()) throw new Error('lost'); const n = Math.min(SR, bh - y), b = bw * n * 16; S0 = astcSave(gl); try { gl.activeTexture(gl.TEXTURE0); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.bindTexture(gl.TEXTURE_2D, ct); gl.compressedTexSubImage2D(gl.TEXTURE_2D, l, 0, y * Bk, lw, Math.min(n * Bk, lh - y * Bk), F, r.px.subarray(o, o + b)); } finally { astcBack(gl, S0); } o += b; upSent(b); } }
    if (o !== r.px.length) throw new Error('size'); S0 = astcSave(gl); try { const an = renderer.extensions.get('EXT_texture_filter_anisotropic'), K = [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER]; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, old); const V = K.map(k => gl.getTexParameter(gl.TEXTURE_2D, k)), va = an ? gl.getTexParameter(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT) : 0; gl.bindTexture(gl.TEXTURE_2D, ct); K.forEach((k, i) => gl.texParameteri(gl.TEXTURE_2D, k, V[i])); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, va); } finally { astcBack(gl, S0); }
    const er = gl.getError(); if (er) throw new Error('GL ' + er); Pr.__webglTexture = ct; t.__astcTex = ct; gl.deleteTexture(old); Pr.__maxMipLevel = Math.log2(Math.max(w, h)); im.__direct = null; if (r.gr) GRD.used++; else MRD.used++; return true; }
  catch (e) { if (r.gr) { GRD.off = true; GRD.log.push(r.c + '-' + r.n + ' not sent: ' + (e && e.message)); } else { MRD.bad++; MRD.off = true; } console.warn('MAP_READY: ' + (e && e.message)); try { if (ct) gl.deleteTexture(ct); } catch (x) {} return false; } }
function astcSave(gl) { /* (the ready-made maps' sends and checks) every piece of GL state it touches, put back by astcBack, so three's own notes stay true */
  const S = { p: gl.getParameter(gl.CURRENT_PROGRAM), v: gl.getParameter(gl.VIEWPORT), d: gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING), r: gl.getParameter(gl.READ_FRAMEBUFFER_BINDING), a: gl.getParameter(gl.ACTIVE_TEXTURE), va: gl.getParameter(gl.VERTEX_ARRAY_BINDING), m: gl.getParameter(gl.COLOR_WRITEMASK), e: [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE].filter(k => gl.isEnabled(k)), t: [], px: [gl.UNPACK_FLIP_Y_WEBGL, gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, gl.UNPACK_ALIGNMENT].map(k => [k, gl.getParameter(k)]) };
  for (let i = 0; i < 2; i++) { gl.activeTexture(gl.TEXTURE0 + i); S.t.push(gl.getParameter(gl.TEXTURE_BINDING_2D)); } return S; }
function astcBack(gl, S) { gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER, null); gl.useProgram(S.p); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, S.d); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.r); gl.viewport(S.v[0], S.v[1], S.v[2], S.v[3]); gl.bindVertexArray(S.va); gl.colorMask(S.m[0], S.m[1], S.m[2], S.m[3]); for (const k of S.e) gl.enable(k); for (let i = 0; i < 2; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, S.t[i]); } gl.activeTexture(S.a); for (const [k, v] of S.px) gl.pixelStorei(k, v); }
const PROG_PIN = true; /* perf508: three frees a shader as soon as no material uses it, so a hole that drops the last user of one (13 dropping the bridge reflection, OslerBrook 5 its reeds) made the next hole that needs it set it up again mid-round (census: Augusta 15, OslerBrook 6). Every shader the game has set up is now held for the session (a few dozen small GPU programs), so each is set up at most once. Nothing drawn differs. false = as v508 */
function pinProgs() { for (const p of renderer.info.programs) if (!p.pin508) { p.pin508 = 1; p.usedTimes++; } } /* PROG_PIN: one extra use each: never back to 0, never destroyed */
const ASYNC_COMPILE = { wait: 4000, only: true }; /* async compile (port agent, 14 Dec; Neil: stay on r128, bring r187's compileAsync over): three r128 sets up each shader program in one go and at once asks it for its uniforms, which waits on the main thread until the GPU process has linked it, so programs are linked one after another while the page waits. With KHR_parallel_shader_compile (Chrome / Android Chrome) every link is sent first (three's own compile, stopped just before its first question), "done yet?" is asked on later frames (never waits), and the old step (compile + 1-px warm-up draw) runs once all are done: its questions then answer at once. Prebuilt holes' trip to the GPU, SHADER_WARM's three. wait: at most this many ms, then on as before. only: a prebuilt hole's compile step walks only the new hole's objects (r128's compile walks every material in the scene and rebuilds each one's program key), with or without the extension. No extension (Safari links inside linkProgram anyway, WebKit bug 251514): nothing changes. The same programs from the same keys: nothing drawn differs. false = as v0.12 */
const GPU_WAIT = { boot: 20000 }; /* GPU_WAIT (Neil's tablet, 24 Dec: an 8 s stop): the longest a build waits for its shaders under the loading screen, asking between frames; after that, or in play after ASYNC_COMPILE.wait, the page stops for them as before. null = 4 s there too, as v2.52 */
const GPU_PACE = (() => { try { return /Chrome\/|Chromium\//.test(navigator.userAgent) ? { mb: 8, slice: 60, wait: 5000, early: true, fence: true } : null; } catch (e) { return null; } })(); /* GPU_PACE (Neil's v2.52 tablet log, 24 Dec: the page stopped 8.0 s in one 'upload compile' slice; one renderer.compile call per hole there, so no parallel-compile extension: a whole hole's shaders linked while the page waited, behind five holes' textures). Chrome / Android Chrome only. fence: without the extension the links are sent without a question and a fence after them says when the chip is through them (asked between frames; in play too). Before a hole's set-up asks the chip anything, the page waits between frames till the chip has done all it was sent. Under the loading screen: at most mb MB out, a fence, mb MB more, then the build waits for the fence (wait: at most that long); the pump works in slices of `slice` ms while a build waits on the chip; early: a hole's shaders are sent as soon as its scenery exists. The same programs and bytes. null (Safari, ?nopace) = as v2.54 */
const GPQ = { b: 0, tot: 0, s: null, t: 0, wt: 0, n: 0, ms: 0, max: 0, w: 0, wMs: 0, late: 0, dr: 0, drMs: 0, drMax: 0, drLate: 0, fk: 0, ek: 0, ekMs: 0 }; /* GPU_PACE: bytes out since the fence, the fence, when it was sent, when a build last waited on the chip; counts for ?prof */
function gpqFence() { /* GPU_PACE: a fence behind everything sent to the chip so far (null: none here) */ try { const gl = renderer.getContext(); if (!gl.fenceSync || gl.isContextLost() || (GL_RESTORE && GLR.lost)) return null; const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!s) return null; gl.flush(); return { s, g: GL_RESTORE ? GLR.gen : 0 }; } catch (e) { return null; } }
function gpqPast(f) { /* GPU_PACE: true once the chip has done everything sent before fence f (or it can't be told: none, a lost context); never waits */ try { if (!f) return true; const gl = renderer.getContext(); if (gl.isContextLost() || (GL_RESTORE && f.g !== GLR.gen)) return true; if (gl.getSyncParameter(f.s, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(f.s); return true; } catch (e) { return true; } }
function gpqRoom() { /* GPU_PACE: may more be sent? (a fence out and mb MB sent behind it: no) */ const cap = GPU_PACE.mb * 1048576; if (GPQ.s) { if (!gpqPast(GPQ.s)) return GPQ.b < cap; const d = performance.now() - GPQ.t; GPQ.s = null; GPQ.n++; GPQ.ms += d; if (d > GPQ.max) GPQ.max = d; } if (GPQ.b >= cap) { GPQ.s = gpqFence(); GPQ.t = performance.now(); GPQ.b = 0; } return true; }
function* gpqPaceG(it) { /* GPU_PACE: a build's steps passed through; under the loading screen, after a step that leaves the chip a window behind, the build waits (HATCH_WAIT) till the fence is through */
  let fin = false; try { for (;;) { const r = it.next(); if (r.done) { fin = true; return r.value; } yield r.value; if (r.value === HATCH_WAIT || BUILD_SYNC || !BOOT_HOLD) continue; let t0 = 0; while (!gpqRoom()) { const t = performance.now(); if (!t0) { t0 = t; GPQ.w++; } else if (t - t0 > GPU_PACE.wait) { GPQ.late++; GPQ.s = null; GPQ.b = 0; break; } GPQ.wt = t; yield HATCH_WAIT; if (BUILD_SYNC || !BOOT_HOLD) break; } if (t0) GPQ.wMs += performance.now() - t0; } } finally { if (!fin) try { it.return(); } catch (e) {} } }
function* gpqDrainG() { /* GPU_PACE: waits, asking between frames, till the chip has done all it was sent: what is asked next is answered at once (at most GPU_WAIT.boot under the loading screen, ASYNC_COMPILE.wait in play) */
  if (!GPU_PACE || BUILD_SYNC) return; let f = gpqFence(); if (!f) return; const t0 = performance.now(), cap = GPU_WAIT && BOOT_HOLD ? GPU_WAIT.boot : ASYNC_COMPILE.wait; let n0 = GPQ.tot, k = 0;
  for (;;) { GPQ.wt = performance.now(); yield HATCH_WAIT; if (BUILD_SYNC || performance.now() - t0 > cap) { GPQ.drLate++; try { renderer.getContext().deleteSync(f.s); } catch (e) {} break; } if (!gpqPast(f)) continue; if (GPQ.tot === n0 || ++k > 4) break; n0 = GPQ.tot; f = gpqFence(); if (!f) break; /* (other builds sent more behind the fence meanwhile: once more, a few times at most) */ } const d = performance.now() - t0; GPQ.dr++; GPQ.drMs += d; if (d > GPQ.drMax) GPQ.drMax = d; }
function gpqThen(fn) { /* GPU_PACE: fn once the chip is through all it was sent (asked every 16 ms, at most GPU_PACE.wait); at once where there's no pacing */ if (!GPU_PACE) return fn(); const f = gpqFence(); if (!f) return fn(); const t0 = performance.now(), k = () => { if (gpqPast(f) || performance.now() - t0 > GPU_PACE.wait) fn(); else setTimeout(k, 16); }; setTimeout(k, 0); }
const ACS = { kl: [], /* (?prof: each batch: [asked at, programs, ms, given up on]) */ ext: undefined, kicks: 0, progs: 0, waits: 0, waitMs: 0, maxWait: 0, late: 0, kickMs: 0, maxKick: 0 }; /* ASYNC_COMPILE: the extension (null: none) and counts (?prof) */
const AC_KEEP = ['environment', 'fog', 'envMap', 'uniforms', 'outputEncoding', 'instancing', 'numClippingPlanes', 'numIntersection', 'vertexAlphas', 'needsLights', 'lightsStateVersion']; /* ASYNC_COMPILE: what three's getProgram writes about a material before its first question (put back for a material already in use) */
const AC_STOP = { asyncCompile: true }, ACP = new WeakSet(); /* ASYNC_COMPILE: the marker that ends a material's set-up after its link is sent; the GL programs sent and not yet seen done */
function acExt() { if (ACS.ext === undefined) { ACS.ext = null; if (ASYNC_COMPILE) try { ACS.ext = renderer.getContext().getExtension('KHR_parallel_shader_compile') || null; } catch (e) {} } return ACS.ext; } /* ASYNC_COMPILE: asked once, only with the switch on */
function acKick(root, sc) { /* ASYNC_COMPILE: sends the compile + link of every program root's objects need in scene sc (default: the game's), as renderer.compile would, without waiting on any; returns three's programs still linking ([]: none; .objs: the objects whose set-up was stopped), null: no extension */
  const ext = acExt(); if ((!ext && !(GPU_PACE && GPU_PACE.fence && renderer.getContext().fenceSync)) || !root || (GL_RESTORE && GLR.lost)) return null; /* (GL_RESTORE: nothing sent to a lost context) */ /* (GPU_PACE fence: without the extension the links are sent all the same, and a fence behind them is waited for) */ sc = sc || scene; const gl = renderer.getContext(), P = renderer.properties, t0 = performance.now(), made = new Set(), hit = new Set(), stop = [], own = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? [o[k]] : null;
  const cp = gl.createProgram, gp = gl.getProgramParameter, oCP = own(gl, 'createProgram'), oGP = own(gl, 'getProgramParameter'), oTR = own(sc, 'traverse'), dbg = renderer.debug.checkShaderErrors; let fresh = false;
  gl.createProgram = function () { const p = cp.call(this); made.add(p); ACP.add(p); return p; };
  gl.getProgramParameter = function (p, k) { if (fresh && k === 35718 && (GPU_PACE || ACP.has(p))) { if (ACP.has(p)) hit.add(p); throw AC_STOP; } /* (GPU_PACE: a kick asks the chip nothing at all: a program linked long ago and not asked yet would still wait behind all that was sent; its objects are finished with the rest, after the wait) */ return gp.call(this, p, k); }; /* (ACTIVE_UNIFORMS, three's first question to a new program: it would wait for the link) */
  const one = (cb, o, m) => { const mp = P.get(m), sv = mp.currentProgram ? AC_KEEP.map(k => mp[k]) : null; fresh = true; try { cb(o); } catch (e) { if (e !== AC_STOP) throw e; if (sv) AC_KEEP.forEach((k, i) => { mp[k] = sv[i]; }); stop.push(o); } finally { fresh = false; } }; /* (its set-up stops there; a material already drawn keeps its current program and state, as if never asked) */
  sc.traverse = function (cb) { for (const r of [].concat(root)) THREE.Object3D.prototype.traverse.call(r, o => { const m = o.material; if (!m) return; if (Array.isArray(m)) { for (const x of m) { const s = Object.create(o); s.material = x; one(cb, s, x); } } else one(cb, o, m); }); }; /* (renderer.compile walks sc for its materials: only root's here; its lights still from all of sc) */
  renderer.debug.checkShaderErrors = false; ACS.dbg = dbg;
  try { renderer.compile(sc, camera); } catch (e) { console.error(e); }
  finally { if (oCP) gl.createProgram = oCP[0]; else delete gl.createProgram; if (oGP) gl.getProgramParameter = oGP[0]; else delete gl.getProgramParameter; if (oTR) sc.traverse = oTR[0]; else delete sc.traverse; renderer.debug.checkShaderErrors = dbg; }
  const L = made.size || hit.size ? renderer.info.programs.filter(p => made.has(p.program) || hit.has(p.program)) : []; /* (sent now, or by an earlier call and still linking) */ L.objs = stop; if (GL_RESTORE) L.gen = GLR.gen; if (GPU_PACE && L.length) GPQ.tot++; /* (a wait before questions sees that more was sent) */ if (!ext && L.length) { L.fs = gpqFence(); GPQ.fk++; } /* (GPU_PACE fence) */ const d = performance.now() - t0; ACS.kicks++; ACS.progs += L.length; ACS.kickMs += d; if (d > ACS.maxKick) ACS.maxKick = d; return L; }
function acCompile(root) { /* ASYNC_COMPILE.only: renderer.compile over root's objects only (in the game's scene: its lights and fog, so the same program keys); the rest of the scene, set up long ago, isn't walked again. root: an object (walked), or the list a kick stopped (each as is; none: nothing to do) */
  if (Array.isArray(root) && !root.length) return; const sc = scene, o = Object.prototype.hasOwnProperty.call(sc, 'traverse') ? [sc.traverse] : null; sc.traverse = function (cb) { if (Array.isArray(root)) for (const x of root) cb(x); else THREE.Object3D.prototype.traverse.call(root, cb); };
  try { renderer.compile(sc, camera); } finally { if (o) sc.traverse = o[0]; else delete sc.traverse; } }
function acDone(L) { /* ASYNC_COMPILE: true once every program in L is linked (or was let go); asks only COMPLETION_STATUS_KHR */
  if (GL_RESTORE && L.gen !== undefined && L.gen !== GLR.gen) { L.length = 0; return true; } /* GL_RESTORE: programs of a context since lost: let go */ const gl = renderer.getContext(), ext = ACS.ext; if (!ext) { if (!gpqPast(L.fs)) return false; L.fs = null; for (const p of L) { const g = p.program; if (g) { ACP.delete(g); if (ACS.dbg || renderer.debug.checkShaderErrors) acCheck(gl, g); } } L.length = 0; return true; } /* GPU_PACE fence: the chip is through everything sent before the fence, these links too */ for (let i = L.length - 1; i >= 0; i--) { const p = L[i], g = p.program; if (g && !gl.getProgramParameter(g, ext.COMPLETION_STATUS_KHR)) continue; L.splice(i, 1); if (g) { ACP.delete(g); if (ACS.dbg || renderer.debug.checkShaderErrors) acCheck(gl, g); } } return !L.length; }
function acCheck(gl, g) { /* ASYNC_COMPILE with ?shaders: three's own link check, now that the link is done */ const log = gl.getProgramInfoLog(g).trim(); if (gl.getProgramParameter(g, gl.LINK_STATUS) === false) console.error('THREE.WebGLProgram: shader error: ', gl.getError(), 'gl.VALIDATE_STATUS', gl.getProgramParameter(g, gl.VALIDATE_STATUS), 'gl.getProgramInfoLog', log); else if (log !== '') console.warn('THREE.WebGLProgram: gl.getProgramInfoLog()', log); }
function acNote(t0) { const d = performance.now() - t0; ACS.waits++; ACS.waitMs += d; if (d > ACS.maxWait) ACS.maxWait = d; }
function* acWaitG(L) { /* ASYNC_COMPILE: a build step's wait: one "done yet?" a frame (the job idles in between); a build run straight through doesn't wait */
  if (!L || !L.length) return; const t0 = performance.now(); const n0 = L.length; let lt = 0; while (!acDone(L)) { if (BUILD_SYNC || performance.now() - t0 > (GPU_WAIT && BOOT_HOLD ? GPU_WAIT.boot : ASYNC_COMPILE.wait)) { ACS.late++; lt = L.length; break; } if (GPU_PACE) GPQ.wt = performance.now(); yield HATCH_WAIT; } acNote(t0); if (ACS.kl.length < 40) ACS.kl.push([Math.round(t0), n0, Math.round(performance.now() - t0), lt]); }
function acWait(L) { /* ASYNC_COMPILE: the same as a promise (one "done yet?" a frame) */
  return new Promise(res => { if (!L || !L.length) return res(); const t0 = performance.now(), f = () => { let d = true; try { d = acDone(L) || performance.now() - t0 > ASYNC_COMPILE.wait; } catch (e) {} if (d) { if (L.length) ACS.late++; acNote(t0); res(); } else setTimeout(f, 16); }; setTimeout(f, 16); }); }
