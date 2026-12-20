#!/usr/bin/env python3
"""v1.61: Course 6 (countydown) second pass (Neil 20 Dec, 'Looking good. Fix all your suggestions'), holes 1-4, Course 6 only:
CD_GORSE (gorse as banks of big rounded masses with yellow bloom: islands of kind 7, a few large lumps each, fewer instances than the old shrub clumps),
the marram bigger and denser (CD_FESC: its fescue tufts taller; the data's leaning mops through the rough-to-dune band and along the tees' and bunkers' edges),
CD_TEE flush tees (the lidar's platform banks eased in the data; a feathered mown edge, worn turf and divots in the paint),
CD_SKY a real golden-hour gradient (a course may give the sky its own stop positions), and CD_DEM the Mournes from Copernicus GLO-30
(one low-poly mesh, distances pulled in to fit the far plane with angular heights kept, aerial haze baked into its colours; the painted card keeps the town, hotel, clubhouse and the summit's cloud cap).
Data: tools/countydown/build_cd.py writes src/js/countydown.js. Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); CO = P('src', 'js', 'gm-course.js'); SC = P('src', 'js', 'gm-scenery.js')
assert 'CD_MTN' in open(P('src', 'js', 'countydown.js'), encoding='utf-8').read(), 'rebuild src/js/countydown.js (tools/countydown/build_cd.py)'

edit(IDX, "const CD_BACK = true;", "const CD_GORSE = true; /* v1.61 (Neil 20 Dec, his photos 08 and 10: 'how long and crazy the gorse ... is'): an island of kind 7 is a gorse mass: a few big rounded dark-olive lumps (person-high and more) on the dune face, now and then flecked with yellow bloom; Course 6's data has them in banks along its OSM gorse and heath. Same meshes and draws as the shrub clumps. false = not drawn */\n"
     "const CD_FESC = [1.3, 1.95]; /* v1.61: Course 6's marram (its fescue tufts) this much wider and taller: knee- to waist-high, wind-combed. null = the usual fescue tuft */\n"
     "const CD_DEM = true; /* v1.61: the Mournes from Copernicus GLO-30 (CD_MTN in countydown.js): one low-poly mesh (~4k tris, 1 draw), each summit at its true bearing and angular height, the range pulled in to 1550-2450 yd (inside the far plane), lit low from the east and hazed bluer and paler with distance in its vertex colours. false = the painted range (CD_BACK) */\n"
     "const CD_DEM_VX = 1.7; /* v1.61 (review: the range sat too low and small against the photos, taken on longer lenses): the Mournes' heights x this (bearings and the skyline's shape kept) */\n"
     "const CD_WARM1 = true; /* v1.61 (the 1.29M-triangle frame measured on hole 1): Course 6's hidden warm-up draws (the hole drawn once into a 1-px scissor before it's shown) draw one instance of each instanced group: the same programs, VAOs and uploads, without ~1M triangles of vertex work. false = every instance, as v1.58 */\n"
     "const CD_BACK = true;")
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.61'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# CD_SKY: stop positions of a course's own; Course 6's golden-hour gradient
edit(CO, "const draw = st => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, st[0]); gr.addColorStop(.5, st[1]); gr.addColorStop(.85, st[2]); gr.addColorStop(1, st[3]);",
         "const draw = st => { const gr = g.createLinearGradient(0, 0, 0, 256); if (Array.isArray(st[0])) for (const [p, c] of st) gr.addColorStop(p, c); /* (CD_SKY: [position, colour] stops) */ else { gr.addColorStop(0, st[0]); gr.addColorStop(.5, st[1]); gr.addColorStop(.85, st[2]); gr.addColorStop(1, st[3]); }")
edit(CO, "sky: ['#7b82b4', '#c3a2b6', '#f2c48f', '#fde3ac'], fog: 0xf1dcb4,",
         "sky: [[0, '#7c80a6'], [.1, '#a092a8'], [.2, '#cfaa9e'], [.3, '#ecc49a'], [.42, '#f9d6a2'], [.56, '#fde3b3'], [.75, '#fdebc8'], [1, '#fdf0da']], fog: 0xf1dcb4,")
# CD_FESC: taller, wider marram tufts on Course 6
edit(CO, "const L = []; for (let i = 0; i < all.length; i++) { if (FESC_SLICE && i % 250 === 249) yield; L.push(mk(all[i])); }",
         "const CDF = CD_ON && CD_FESC && AUGD.course === 'countydown' ? CD_FESC : null; /* (CD_FESC) */ const L = []; for (let i = 0; i < all.length; i++) { if (FESC_SLICE && i % 250 === 249) yield; const o = mk(all[i]); if (CDF) { const sk = .8 + .45 * ((Math.imul(i + 1, 2654435761) >>> 0) / 4294967296); o.m.scale(new THREE.Vector3(CDF[0], CDF[1] * sk, CDF[0])); o.r *= CDF[1] * sk; } L.push(o); }")
# CD_TEE: a feathered mown edge, worn turf, divots
edit(CO, "path(tee); g.fillStyle = CDT ? '#8cc456' : '#98d85a'; g.fill();",
         "if (CDT) { g.save(); g.lineJoin = 'round'; for (const [w, a] of [[3.4, .1], [2.2, .14], [1.2, .2]]) { path(tee); g.lineWidth = w * ppy; g.strokeStyle = `rgba(146,178,92,${a})`; g.stroke(); } g.restore(); } /* (CD_TEE: the mown edge feathered out into the rough) */ path(tee); g.fillStyle = CDT ? '#9ac464' : '#98d85a'; g.fill();")
edit(CO, "g.fillStyle = CDT ? (k % 2 ? '#86bd52' : '#93ca5c') : k % 2 ? '#8ccd50' : '#a3e063';", "g.fillStyle = CDT ? (k % 2 ? '#95bf60' : '#a0ca69') : k % 2 ? '#8ccd50' : '#a3e063';")
edit(CO, "if (!CDT) sketch(tee, 2.4, .8); else { path(tee); g.lineWidth = .7 * ppy; g.strokeStyle = 'rgba(74,92,46,.35)'; g.stroke(); } }",
         "if (!CDT) sketch(tee, 2.4, .8); else { const Rt = rng(Math.round(tv0 * 17 + tee[0][0] * 5) + 311), tu0 = Math.min(...tee.map(p => p[0])), tu1 = Math.max(...tee.map(p => p[0])); g.save(); path(tee); g.clip(); for (let i = 0; i < (tu1 - tu0) * (tv1 - tv0) * .5; i++) { const u = tu0 + Rt() * (tu1 - tu0), v = tv0 + Rt() * (tv1 - tv0), r = Rt(); g.beginPath(); g.ellipse(X(u), Y(v), (.18 + Rt() * .22) * ppy, (.08 + Rt() * .08) * ppy, Rt() * .6 - .3, 0, 7); g.fillStyle = r < .55 ? 'rgba(150,128,84,.5)' : r < .8 ? 'rgba(196,184,128,.45)' : 'rgba(118,150,72,.35)'; g.fill(); } g.restore(); cdTeeBoards(g, tee, X, Y, ppy); } } /* (CD_TEE: worn links turf, divots and sanded scars, no inked box; boards on the open sides) */")
# CD_GORSE: kind 7, a gorse mass
edit(SC, "for (const [u, v, a, b, rot, k0, h] of I.isl) { if (BUILD_TSLICE && bsDue()) yield; if (k0 === 5) continue;",
         r"""for (const [u, v, a, b, rot, k0, h] of I.isl) { if (BUILD_TSLICE && bsDue()) yield; if (k0 === 5) continue; if (k0 === 7) { if (!CD_GORSE) continue; const GO = ['#2e3d1c', '#34441f', '#29371a', '#3a4a22', '#30411f', '#3f4d25'], n = 3; for (let i = 0; i < n; i++) { const f = i ? .55 + R() * .25 : 1, t = R() * 6.283, dd = i ? .35 + R() * .35 : 0, cu = u + Math.cos(t) * dd * a, cv = v + Math.sin(t) * dd * b, ra = a * f * (.62 + R() * .12), rb = b * f * (.62 + R() * .12), hh = h * (i ? .62 + R() * .2 : 1), yy = lowAt(cu, cv, Math.min(ra, 2) * .5) - .1, lp = W(cu, cv, yy + hh * .42); e.set((R() - .5) * .12, rot + R() * .8, (R() - .5) * .12); const lq = new THREE.Quaternion().setFromEuler(e), sc = new THREE.Vector3(ra, hh * .62, rb), rr = Math.max(ra, rb, hh) + .3; lumps.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc), c: C(GO[Math.floor(R() * GO.length)]), r: rr }); links.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc.clone().addScalar(.14)), r: rr }); }
      if (R() < .6) { const nb = 2 + Math.floor(R() * 2), y0 = lowAt(u, v, 1) - .1; for (let i = 0; i < nb; i++) { const t = R() * 6.283, f = Math.sqrt(R()) * .7, cu = u + Math.cos(t) * f * a * .62, cv = v + Math.sin(t) * f * b * .62, r = .32 + R() * .28, lp = W(cu, cv, y0 + h * .42 + h * .62 * .82 * Math.sqrt(Math.max(0, 1 - f * f))); lumps.push({ p: lp, m: new THREE.Matrix4().compose(lp, new THREE.Quaternion(), new THREE.Vector3(r * 1.3, r * .7, r * 1.3)), c: C(BROOM[Math.floor(R() * 3)]), r: r + .3 }); } }
      continue; } /* CD_GORSE: a gorse mass: a big rounded lump and two or three more round it, dark olive, inked; often a few yellow bloom flecks on top (the shrub clumps' own instanced lumps) */""")
# CD_DEM: the Mournes mesh; the card keeps the town, buildings and cloud cap
edit(CO, "if (CD_BACK && AUGD.LAB && AUGD.LAB.mourne) cdMourne(); }",
         "if (CD_DEM && AUGD.LAB && AUGD.LAB.mourne && typeof CD_MTN !== 'undefined') cdMtnDem(); if (CD_BACK && AUGD.LAB && AUGD.LAB.mourne) cdMourne(); } /* (CD_DEM) */")
edit(SC, "function cdMourne() {", r"""function cdMtnDem() { /* CD_DEM: the Mournes from Copernicus GLO-30 (CD_MTN: course-local east / north in 10 m, height in m), into HS with the hole. Each vertex keeps its bearing and its angular height from the hole's middle; its distance is pulled in (3.8-15.8 km -> 1550-2450 yd) so the far plane never cuts it; colours baked: pale fields at the foot, a dark conifer band, purple-brown heather higher, grey-violet tops, lit low from the east-north-east, then hazed paler and bluer with true distance. One mesh, one draw, no fog, no ink */
  const d = AUGD, M = d.LAB.mourne, Q = CD_MTN, b = (M.brg || 0) * Math.PI / 180, fe = Math.sin(b), fn = Math.cos(b), te = M.tee ? M.tee[0] : 0, tn = M.tee ? M.tee[1] : 0, cv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) / 2 : 150, y0 = d.lake ? d.lake.y : (d.hFar ?? 0) - 3, sea = M.sea ?? 1, nV = Q.v.length / 3, LF = Math.max(0, (d.hFar ?? y0) - 1.5 - y0); /* (LF: the bay's sheet rises to the land's level at its horizon: the range stands on it, not under it) */
  const pos = new Float32Array(nV * 3), col = new Float32Array(nV * 3), FL = new THREE.Color('#7e8a4e'), FO = new THREE.Color('#1f3a1c'), MO = new THREE.Color('#5a4535'), TO = new THREE.Color('#665562'), HZ = new THREE.Color('#9d97b5'), c = new THREE.Color(), D0 = [];
  for (let i = 0; i < nV; i++) { const de = Q.v[i * 3] * 10 - te, dn = Q.v[i * 3 + 1] * 10 - tn, hm = Q.v[i * 3 + 2], u = (de * fn - dn * fe) / .9144, v = (de * fe + dn * fn) / .9144 - cv, D = Math.hypot(u, v) || 1, Rr = clamp(1550 + (D - 4150) * .075, 1550, 2450), k = Rr / D;
    pos[i * 3] = u * k; pos[i * 3 + 1] = y0 + LF + (hm - sea) / .9144 * k * CD_DEM_VX; pos[i * 3 + 2] = -(v * k + cv); D0.push(D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(Q.t); g.computeVertexNormals(); const N = g.getAttribute('normal'), sa = (60 - (M.brg || 0)) * Math.PI / 180, sd = new THREE.Vector3(Math.sin(sa), .42, -Math.cos(sa)).normalize(), nv = new THREE.Vector3();
  for (let i = 0; i < nV; i++) { const hm = Q.v[i * 3 + 2]; c.copy(FL).lerp(FO, clamp((hm - 40) / 90, 0, 1)); if (hm > 200) c.lerp(MO, clamp((hm - 200) / 180, 0, 1)); if (hm > 520) c.lerp(TO, clamp((hm - 520) / 260, 0, 1)); /* pale fields at the foot, the dark conifer band, purple-brown heather, grey-violet tops (Neil's hole 7-9 frames) */ nv.fromBufferAttribute(N, i); c.multiplyScalar(clamp(.6 + .7 * nv.dot(sd), .42, 1.25)); c.lerp(HZ, clamp((D0[i] - 9000) / 14000, 0, .45)); /* (haze on the far ridges only) */ col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.deleteAttribute('normal'); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData.ink = false; m.name = 'cdMtnDem'; HS.add(m); }
function cdMourne() {""")
edit(SC, "const d = AUGD, M = d.LAB.mourne, R = M.r || 2100,", "const d = AUGD, M = d.LAB.mourne, DEM = CD_DEM && typeof CD_MTN !== 'undefined', R = DEM ? 1450 : M.r || 2100, LFc = DEM && d.lake ? Math.max(0, (d.hFar ?? d.lake.y) - 1.5 - d.lake.y) * .3 : 0,")
edit(SC, "    fillR(ridge(1, .02), '#a7a3bf'); /* the far range: lavender-blue haze */", "    if (!DEM) { fillR(ridge(1, .02), '#a7a3bf'); /* the far range: lavender-blue haze */")
edit(SC, "    x.strokeStyle = 'rgba(52,62,74,.55)'; x.lineWidth = 1.6; x.beginPath(); near.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.stroke(); /* a soft inked skyline */",
         "    x.strokeStyle = 'rgba(52,62,74,.55)'; x.lineWidth = 1.6; x.beginPath(); near.forEach(([X, Y], i) => i ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.stroke(); } /* a soft inked skyline */ /* (CD_DEM: the range is the Copernicus mesh; this card keeps the shore, the town, the buildings and the cloud cap) */")
edit(SC, "const W = 2048, H = 320, MS = MEM_SHARE && MEMS.get('cdMtn');", "const W = 2048, H = 320, MS = MEM_SHARE && MEMS.get(DEM ? 'cdMtnT' : 'cdMtn');")
edit(SC, "if (MEM_SHARE) { SHARED.add(tex); MEMS.set('cdMtn', { t: tex }); }", "if (MEM_SHARE) { SHARED.add(tex); MEMS.set(DEM ? 'cdMtnT' : 'cdMtn', { t: tex }); }")
edit(HO, "lc.textContent = CID === 'countydown' ? 'Contains public sector information licensed under the Open Government Licence v3.0' :",
         "lc.textContent = CID === 'countydown' ? 'Contains public sector information licensed under the Open Government Licence v3.0' + (CD_DEM ? '; contains modified Copernicus DEM data' : '') :")
# CD_HEATH: vivid heather patches painted through the marram (Neil's hole 5-9 frames: magenta / crimson flecks on the dune faces); paint only, no instances
edit(CO, "\n  // pine straw beds: a warm mat of needles under the pines", "\n  if (CD_ON && AUGD && AUGD.course === 'countydown' && AUGD.LAB && AUGD.LAB.heath) cdHeathPaint(g, X, Y, ppy); /* CD_HEATH */\n  // pine straw beds: a warm mat of needles under the pines")
edit(SC, "function cdMtnDem() {", r"""function cdHeathPaint(g, X, Y, ppy) { /* CD_HEATH: each LAB.heath patch [u, v, r] a cluster of magenta-crimson dabs over the marram, thickest in the middle, with a few dark stems; its own seeded draws */
  const R = rng(6060), C = ['rgba(176,46,96,.7)', 'rgba(198,64,118,.62)', 'rgba(150,36,80,.7)', 'rgba(212,90,140,.55)', 'rgba(128,40,72,.6)', 'rgba(186,70,98,.6)'];
  for (const [u, v, r] of AUGD.LAB.heath) { { g.beginPath(); for (let k = 0; k <= 12; k++) { const t = k / 12 * 6.283, rr = r * (.62 + .3 * Math.sin(t * 3 + u) * .5 + .2 * R()); k ? g.lineTo(X(u + Math.cos(t) * rr), Y(v + Math.sin(t) * rr)) : g.moveTo(X(u + Math.cos(t) * rr), Y(v + Math.sin(t) * rr)); } g.closePath(); g.fillStyle = 'rgba(150,40,78,.42)'; g.fill(); } const n = Math.round(10 + r * r * 6); for (let i = 0; i < n; i++) { const t = R() * 6.283, f = Math.pow(R(), .7) * r, x = X(u + Math.cos(t) * f), y = Y(v + Math.sin(t) * f), s = (.25 + R() * .45) * ppy; g.beginPath(); g.ellipse(x, y, s * 1.3, s * .8, R() * 3, 0, 7); g.fillStyle = C[(R() * C.length) | 0]; g.fill(); } } }
function cdMtnDem() {""")

# CD_GREEN_K (Neil 20 Dec 14:51: 'Soften a bit to coniferous style slopes'): each Course 6 green's relief scale, in place of its data's soften_k (SOFT_SLOPES' gk .85 still on top)
FL = P('src', 'js', 'gm-flags.js')
edit(FL, "const RIV_GREEN_K = {", "const CD_GREEN_K = { 1: .8, 2: .52, 4: .79 }; /* v1.61 (Neil 20 Dec 14:51, 'Soften a bit to coniferous style slopes'): Course 6's greens toward Coniferous's (each green's median ~2.7%, the steepest tenth ~5.9%; none below ~2.3%): its relief scaled about its mean height, shapes and breaks kept, in place of the data's soften_k (hole 3, already 2.5%, keeps its own). null = the data's */\nconst RIV_GREEN_K = {")
edit(HO, "greenK: (PV_GREEN_K && course === 'pinevalley' && PV_GREEN_K[n])", "greenK: (CD_ON && CD_GREEN_K && course === 'countydown' && CD_GREEN_K[n]) || (PV_GREEN_K && course === 'pinevalley' && PV_GREEN_K[n])")

# CD_WARM1: Course 6's warm-up draws (the hole drawn once, hidden, into a 1-px scissor before it's shown) draw one instance of each instanced group: the same shaders, VAOs and buffer uploads, without ~1M triangles of vertex work (v1.58's 1.1-1.29M triangle 'frame' on hole 1 was this draw: every instance of every group, culling off)
LO = P('src', 'js', 'gm-loop.js')
edit(CO, "if (CD_ON && AUGD.course === 'countydown') { if (CD_OUTER)", "if (CD_ON && AUGD.course === 'countydown') { if (CD_WARM1 && HS && HS.group) HS.group.userData.cdW1 = true; /* (CD_WARM1) */ if (CD_OUTER)")
edit(LO, "grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); const r = o.isMesh || o.isLine || o.isPoints || o.isSprite; o.visible = !r || on.has(o); o.frustumCulled = false; });\n      try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n      finally { for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; }",
         "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null; grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); const r = o.isMesh || o.isLine || o.isPoints || o.isSprite; o.visible = !r || on.has(o); o.frustumCulled = false; if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } }); /* (CD_WARM1) */\n      try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n      finally { if (W1) for (const [o, c] of W1) o.count = c; for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; }")
edit(LO, "grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });\n    try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n    finally { for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; } scene.remove(grp);",
         "const W1 = CD_WARM1 && grp.userData.cdW1 ? [] : null; grp.traverse(o => { saved.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } }); /* (CD_WARM1) */\n    try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } catch (e) {}\n    finally { if (W1) for (const [o, c] of W1) o.count = c; for (const [o, v, f] of saved) { o.visible = v; o.frustumCulled = f; } scene.remove(grp);")

# v1.61 review: the clouds' undersides grey-mauve; the tees' open sides edged in timber boards
edit(CO, "cloud: ['#ffe4c8', 'rgba(140,116,170,.55)', 'rgba(255,196,140,.55)']", "cloud: ['#fde6cb', 'rgba(124,108,134,.5)', 'rgba(255,204,150,.55)']")
edit(SC, "function cdHeathPaint(g, X, Y, ppy) {", r"""function cdTeeBoards(g, P, X, Y, ppy) { /* CD_TEE: a raised tee's open sides (the ground just outside more than .35 yd below its edge, from the lidar) edged in timber boards: a brown strip just outside the edge, a sunlit top line, plank seams; the tee's own sides that run into the slope stay grass */
  const n = P.length; let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; } const o = A > 0 ? 1 : -1; g.save(); g.lineCap = 'butt';
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue; const tu = (b[0] - a[0]) / L, tv = (b[1] - a[1]) / L, nu = o * tv, nv = -o * tu;
    for (let d = 0; d + .5 <= L + .01; d += .5) { const u = a[0] + tu * (d + .25), v = a[1] + tv * (d + .25); if (groundHeight(u - nu * .5, v - nv * .5) - groundHeight(u + nu * 1.4, v + nv * 1.4) < .35) continue;
      const seg = (off, w, col) => { g.beginPath(); g.moveTo(X(u - tu * .26 + nu * off), Y(v - tv * .26 + nv * off)); g.lineTo(X(u + tu * .26 + nu * off), Y(v + tv * .26 + nv * off)); g.lineWidth = w * ppy; g.strokeStyle = col; g.stroke(); };
      seg(.26, .46, '#6a4729'); seg(.08, .1, 'rgba(196,160,112,.9)'); seg(.44, .08, 'rgba(52,34,20,.8)'); if (Math.round(d * 2) % 2 === 0) { g.beginPath(); g.moveTo(X(u - tu * .25 + nu * .04), Y(v - tv * .25 + nv * .04)); g.lineTo(X(u - tu * .25 + nu * .48), Y(v - tv * .25 + nv * .48)); g.lineWidth = .06 * ppy; g.strokeStyle = 'rgba(40,26,14,.8)'; g.stroke(); } } }
  g.restore(); }
function cdHeathPaint(g, X, Y, ppy) {""")

edit(SC, "pos.push(X, y0 - 2, Z, X, y0 - 2 + top, Z);", "pos.push(X, y0 - 2 + LFc, Z, X, y0 - 2 + LFc + top, Z); /* (CD_DEM: on the sheet's rise) */")
print('v1.61 countydown2: applied')
