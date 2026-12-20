"""v1.55 build slices (perf agent; Neil approved the fix: "some frames during play run 300-400 ms on a throttled machine while the next hole builds").
One flag, BUILD_TSLICE (gm-course), null = as v1.52.

What was slow (measured, 4x CPU, headless Chromium, background builds of Hunt 2 / 9, Peach National 2, OslerBrook 2, Palisade 2, Coniferous 2):
single build steps of 30-160 ms between two pauses. The pauses were placed by counts (every 9 rays, every 500 tufts, every 130 clumps ...), and a count
that is cheap on one hole is long on another: the green's collar table (72 rays of up to 450 lie look-ups, made inside whichever step first asked a
ground height), the tufts / pine straw / lab islands' placement (a ground height and a lie per piece, one list.map), the tee sign, the coast and
scenery's tail (stakes, tee markers, their joined draws, the sign, the flags in one step), the ground tiles' vertex runs, the occlusion grid's slices.

What changed (BUILD_TSLICE): those loops also pause when this build step has run BUILD_TSLICE.ms (STEP_T0, as MAP_FB_SLICE does), so a step ends a
few ms after that, whatever the hole. Only where the pauses fall changes: the same work in the same order with the same random numbers (the
geometry, textures, occlusion grid and collar tables hashed per hole against v1.52: identical). The green's collar table is made in its own steps just
before the painted map (it was made, whole, inside the first step that asked a ground height). The occlusion grid and horizon (the hole on screen's,
built a slice a still frame) pause on their own 2 ms clock (BUILD_TSLICE.occ). A build that is waited for runs as before (S4_BG).
Run from the repo root: python3 tools/patches/v1_55_build_slice.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))
def edit_in(p, m0, m1, a, b):  # edit() inside the text from m0 to m1 (a function whose lines repeat elsewhere)
    f = R / p; s = f.read_text(); i = s.index(m0); j = s.index(m1, i); t = s[i:j]
    if b in t: return
    assert t.count(a) == 1, (p, a[:100], t.count(a)); f.write_text(s[:i] + t.replace(a, b) + s[j:])

CO, SC, LO, H = 'src/js/gm-course.js', 'src/js/gm-scenery.js', 'src/js/gm-loop.js', 'src/index.html'
Y = "if (BUILD_TSLICE && bsDue()) yield; "  # a pause, only once this step has run its time

# ---------- the switch and its clock (gm-course, by STEP_T0 / S4_BG) ----------
a = "let S4_BG = true;"
edit(CO, a, "const BUILD_TSLICE = { ms: 4, occ: 2 }; /* v1.55 (Neil 19 Dec, approved): the background hole build's long loops also pause once the current build step has run ms (the occlusion grid and horizon: occ ms of their own frame slice), so no step runs much past it on any hole or device; only where the pauses fall changes (the same work, order and random numbers: geometry, textures, occlusion grid and collar tables hashed identical per hole). null = as v1.52 */\n"
     "const bsDue = () => BUILD_TSLICE !== null && S4_BG && performance.now() - STEP_T0 > BUILD_TSLICE.ms; /* BUILD_TSLICE: this build step is over its time (a sliced build only: S4_BG) */\n"
     "const occDue = () => BUILD_TSLICE !== null && performance.now() - OCC.t0 > BUILD_TSLICE.occ; /* BUILD_TSLICE: this frame's occlusion slice is over its time */\n"
     "const bsRun = g => { let r; while (!(r = g.next()).done); return r.value; }; /* BUILD_TSLICE: a generator run straight through (the all-at-once forms) */\n" + a)

# ---------- the green's collar table: its own steps, before the painted map ----------
edit(CO, "if (k % 9 === 8) yield; }", "if (k % 9 === 8 || (BUILD_TSLICE && bsDue())) yield; }")
a = "    yield* courseSteps(); yield;"
edit(LO, a, "    if (BUILD_TSLICE && S4_BG && COLLAR.on && GREEN) { yield* collarTabG(); yield; } /* BUILD_TSLICE: the green's collar table in its own steps (it was made whole in the first step that asked a ground height: the map's or the terrain's) */\n" + a)

# ---------- the ground tiles ----------
a = "if (vRun) { const KV = SLICE_MORE ? 2048 : 4096; /* (SLICE_MORE: 2048 vertices a slice) */ for (let k0 = 0; k0 < pa.count; k0 += KV) { const k1 = Math.min(pa.count, k0 + KV); vRun(k0, k1); if (BUILD_CHUNK2 && k1 === k0 + KV) yield; } }"
edit(CO, a, "if (vRun) { const KV = BUILD_TSLICE ? 256 : SLICE_MORE ? 2048 : 4096; /* (SLICE_MORE: 2048 vertices a slice) (BUILD_TSLICE: runs of 256, a pause when the step's time is up) */ for (let k0 = 0; k0 < pa.count; k0 += KV) { const k1 = Math.min(pa.count, k0 + KV); vRun(k0, k1); if (BUILD_CHUNK2 && k1 === k0 + KV && (!BUILD_TSLICE || bsDue())) yield; } }")
a = "for (const half of GROUND_LOD ? [0, 1] : [0]) { /* GROUND_LOD: the tile, then its half-resolution twin */"
edit(CO, a, a + " " + Y + "/* (BUILD_TSLICE) */")
a = "if (GROUND_SKIRT && GROUND_LOD) { const ed"
edit(CO, a, Y + a)
a = "if (GROUND_MORPH) { /* GROUND_MORPH"
edit(CO, a, Y + a)
a = "if (BUILD_CHUNK2 && k % (SLICE_MORE ? 2048 : 4096) === (SLICE_MORE ? 2047 : 4095)) yield; }"
edit(CO, a, "if (BUILD_CHUNK2 && (k % (SLICE_MORE ? 2048 : 4096) === (SLICE_MORE ? 2047 : 4095) || (BUILD_TSLICE && (k & 255) === 255 && bsDue()))) yield; }")

# ---------- the occlusion grid and horizon (the hole on screen, a slice a still frame) ----------
a = "const t0 = performance.now(); /* about 2 ms of it a frame */"
edit(CO, a, a + " OCC.t0 = t0; /* (BUILD_TSLICE: the grid's and horizon's own clock) */")
edit(CO, "if (i % 2000 === 1999) yield;", "if (i % 2000 === 1999 || (BUILD_TSLICE && (i & 255) === 255 && occDue())) yield;")
edit(CO, "if (f % 4500 === 4497) yield; } }", "if (f % 4500 === 4497 || (BUILD_TSLICE && f % 384 === 381 && occDue())) yield; } }")
edit(CO, "if (++nq % 1000 === 0) yield;", "if (++nq % 1000 === 0 || (BUILD_TSLICE && (nq & 127) === 0 && occDue())) yield;")
edit(CO, "if (cj % 4 === 3) yield; }", "if (cj % 4 === 3 || (BUILD_TSLICE && occDue())) yield; }")
edit(CO, "if (b % 128 === 127) yield;", "if (b % 128 === 127 || (BUILD_TSLICE && (b & 15) === 15 && occDue())) yield;")

# ---------- Coniferous's scrub islands (one step: 50-160 ms at 4x) ----------
a = "function buildLabIslands(I) { /* LAB_PV_ISLANDS:"
edit(SC, a, "function buildLabIslands(I) { const it = buildLabIslandsG(I); while (!it.next().done); } /* (all at once) */\nfunction* buildLabIslandsG(I) { /* (BUILD_TSLICE: with pauses) LAB_PV_ISLANDS:")
edit(SC, "for (const [u, v, a, b, rot, k, h] of I.isl) if (k === 5) { const g0", "for (const [u, v, a, b, rot, k, h] of I.isl) if (k === 5) { " + Y + "const g0")
edit(SC, "for (const [u, v, a, b, rot, k0, h] of I.isl) { if (k0 === 5) continue;", "for (const [u, v, a, b, rot, k0, h] of I.isl) { " + Y + "if (k0 === 5) continue;")
edit(SC, "for (const [u, v, r, h] of I.under || []) { const p = W(", "for (const [u, v, r, h] of I.under || []) { " + Y + "const p = W(")
edit(SC, "for (const [u, v, r, yaw] of I.stones || []) { const p = W(", "for (const [u, v, r, yaw] of I.stones || []) { " + Y + "const p = W(")
for a in ["  if (unders.length) { const lo = TCI", "  const loM = TCI && TCI.moundFar", "  if (lumps.length) { const lo = TCI", "  if (stones.length) { ", "  if (stumps.length) ", "  if (pines.length) { ", "  if (PV_LIPS && AUGD && AUGD.LAB && AUGD.LAB.bunkerLip && AUGD.LAB.bunkerLip.mops && AUGD.BUNK) {"]:
    edit(SC, a, "  " + Y + a[2:])
edit(SC, "for (const P of AUGD.BUNK) { const n = P.length; if (n < 3) continue; let A = 0;", "for (const P of AUGD.BUNK) { " + Y + "const n = P.length; if (n < 3) continue; let A = 0;")
edit(SC, "/* PV_LIPS: every bunker's rim, made here from its outline (d.LAB.bunkerLip.mops: the gaps, sizes, rows and spacing): a dense ragged collar of mops on the turf edge leaning over the sand, a second row on the edge, now and then one down the face; its own seeded draws */ if (tufts.length) ",
     "/* PV_LIPS: every bunker's rim, made here from its outline (d.LAB.bunkerLip.mops: the gaps, sizes, rows and spacing): a dense ragged collar of mops on the turf edge leaning over the sand, a second row on the edge, now and then one down the face; its own seeded draws */ " + Y + "if (tufts.length) ")
a = "if (LAB_PV_ISLANDS && AUGD && AUGD.LAB && AUGD.LAB.islands) { buildLabIslands(AUGD.LAB.islands); yield; }"
edit(LO, a, "if (LAB_PV_ISLANDS && AUGD && AUGD.LAB && AUGD.LAB.islands) { if (BUILD_TSLICE && S4_BG) yield* buildLabIslandsG(AUGD.LAB.islands); else buildLabIslands(AUGD.LAB.islands); yield; }")

# ---------- the scenery: tufts, pine straw, the tail (stakes, tee markers, their joined draws, the tee sign, the flags) ----------
edit(SC, "for (let i = 0; i < TN * 4.1 && list.length < TN; i++) { if (BUILD_CHUNK2 && i && i % 500 === 0) yield;",
     "for (let i = 0; i < TN * 4.1 && list.length < TN; i++) { if (BUILD_CHUNK2 && i && (i % 500 === 0 || (BUILD_TSLICE && i % 25 === 0 && bsDue()))) yield;")
a = "  cullInst(tg, tuftMat(tt), list.map(([u, v]) => { const s = .45 + Rt() * .55; e.set(0, Rt() * 3, 0); q.setFromEuler(e); const p = W(u, v, groundHeight(u, v) - .03); return { p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(s, s * (.8 + Rt() * .5), s)), r: 1.6 }; }), { ud: { tuft: true }, hideBeyond: 88 });"
edit(SC, a, "  { const tm = tuftMat(tt), f = ([u, v]) => { const s = .45 + Rt() * .55; e.set(0, Rt() * 3, 0); q.setFromEuler(e); const p = W(u, v, groundHeight(u, v) - .03); return { p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(s, s * (.8 + Rt() * .5), s)), r: 1.6 }; };\n"
     "    let IT = null; if (BUILD_TSLICE && S4_BG) { IT = []; for (let i = 0; i < list.length; i++) { IT.push(f(list[i])); if ((i & 63) === 63 && bsDue()) yield; } } else IT = list.map(f); /* BUILD_TSLICE: the same pieces in the same order, with pauses */\n"
     "    if (BUILD_TSLICE && S4_BG) yield* cullInstG(tg, tm, IT, { ud: { tuft: true }, hideBeyond: 88 }); else cullInst(tg, tm, IT, { ud: { tuft: true }, hideBeyond: 88 }); }")
a = "const want = Math.min(1000, (u1 - u0) * (v1 - v0) * .7); let got = 0; for (let i = 0; i < want * 4 && got < want && sets[0].length + sets[1].length < 2200; i++) { const u = u0"
edit(SC, a, a.replace("i++) { const u = u0", "i++) { if (BUILD_TSLICE && (i & 31) === 31 && bsDue()) yield; const u = u0"))
a = "    sets.forEach((L, k) => { if (!L.length) return; cullInst(fg, tuftMat(mk(k === 1)), L.map(([u, v]) => { const sz = k ? .42 + Rp() * .18 : .7 + Rp() * .6; ee.set(0, Rp() * 6.28, 0); qq.setFromEuler(ee); const p = W(u, v, groundHeight(u, v) + .025); return { p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(sz, 1, sz)), r: sz }; }), { ud: { tuft: true }, hideBeyond: 70 }); });"
edit(SC, a, "    if (BUILD_TSLICE && S4_BG) for (let k = 0; k < sets.length; k++) { const L = sets[k]; if (!L.length) continue; const tm = tuftMat(mk(k === 1)), IT = []; /* BUILD_TSLICE: as below, with pauses */\n"
     "      for (let i = 0; i < L.length; i++) { const [u, v] = L[i], sz = k ? .42 + Rp() * .18 : .7 + Rp() * .6; ee.set(0, Rp() * 6.28, 0); qq.setFromEuler(ee); const p = W(u, v, groundHeight(u, v) + .025); IT.push({ p, m: new THREE.Matrix4().compose(p, qq, new THREE.Vector3(sz, 1, sz)), r: sz }); if ((i & 63) === 63 && bsDue()) yield; }\n"
     "      yield* cullInstG(fg, tm, IT, { ud: { tuft: true }, hideBeyond: 70 }); if (bsDue()) yield; } else\n" + a)
for a in ["  const P1 = { tm: [], ti: [], pp: [], pf: [] }; /* (PARTS_ONE: the sets joined below) */",
          "  if (HAZ_EDGE && HAZ_EDGE.stakes && AUGD && AUGD.bluff && AUGD.bluff.edge && AUGD.CROP) {",
          "  if (LAB_BARRANCA && AUGD && AUGD.LAB && (AUGD.BARR || AUGD.LAB.obStakes)) labStakes();",
          "  if (!AUGD) { const sg = new THREE.CylinderGeometry(.09, .09, 1.1, 6), sm = toon(red2() ? 0xe0383a : 0xffffff), list = [];",
          "  (TEE_MARK_IN ? teeMarks() : AUGD ?",
          "  if (COURSE_FLAGS) try { courseFlags(); } catch (e) { console.error(e); } /* COURSE_FLAGS */"]:
    edit(SC, a, "  " + Y + a[2:])
a = "  if (AUGD && ((COURSE_DEF[CID].obGrey && !(LAB_SA_OBPLAIN"
edit(SC, a, "  " + Y + a[2:])
a = "if (TEE_CUBE && TEE_EDGES && P1.tm.length === 2 && P1.tm[0].geometry.type === 'BoxGeometry') HS.add(teeEdgesMesh(P1.tm)); /* TEE_EDGES */"
edit(SC, a, Y + a)
a = "  if (PARTS_ONE) { partsOne(P1.tm); partsOne(P1.ti); partsOne(P1.pp); partsOne(P1.pf); } /* PARTS_ONE: the tee markers, their ink, the practice-green poles and flags */"
edit(SC, a, "  if (PARTS_ONE) { " + Y + "partsOne(P1.tm); " + Y + "partsOne(P1.ti); " + Y + "partsOne(P1.pp); " + Y + "partsOne(P1.pf); } /* PARTS_ONE: the tee markers, their ink, the practice-green poles and flags */")
a = "  if (TEE_SIGN) try { teeSign(); } catch (e) { console.error(e); } /* TEE_SIGN */"
edit(SC, a, "  " + Y + "if (TEE_SIGN) try { if (BUILD_TSLICE && S4_BG) yield* teeSignG(); else teeSign(); } catch (e) { console.error(e); } /* TEE_SIGN */")
a = "function teeSign() { /* TEE_SIGN */"
edit(SC, a, "function teeSign() { const it = teeSignG(); while (!it.next().done); } /* (all at once) */\nfunction* teeSignG() { /* TEE_SIGN (BUILD_TSLICE: with pauses) */")
a = "  const cvs = document.createElement('canvas'); cvs.width = cvs.height = 512; const g = cvs.getContext('2d'), R = 236, X = 256;"
edit(SC, a, "  " + Y + a[2:])
a = "  paint(); const tex = new THREE.CanvasTexture(cvs);"
edit(SC, a, "  paint(); " + Y + "const tex = new THREE.CanvasTexture(cvs);")

# ---------- a generator run straight through (for the sync forms below) ----------

# ---------- instanced groups: their per-instance loops pause (cullInst / occInst as generators; the old names run them straight through) ----------
a = "function cullInst(geo, mat, items, opt = {}) { // items:"
edit(CO, a, "function cullInst(geo, mat, items, opt = {}) { return bsRun(cullInstG(geo, mat, items, opt)); } /* (all at once) */\nfunction* cullInstG(geo, mat, items, opt = {}) { /* (BUILD_TSLICE: with pauses) */ // items:")
s0 = (R / CO).read_text()
if "const cuPut = (it, i) => {" not in s0:
    i = s0.index("  items.forEach((it, i) => { it.m.toArray(all, i * 16);"); j = s0.index("\n", i); line = s0[i:j]
    assert line.endswith(" });"), line[-40:]
    edit(CO, line, line.replace("  items.forEach((it, i) => {", "  const cuPut = (it, i) => {", 1)[:-4] + " }; if (BUILD_TSLICE && n > 128) { for (let i = 0; i < n; i++) { cuPut(items[i], i); if ((i & 127) === 127 && bsDue()) yield; } } else items.forEach(cuPut); /* (BUILD_TSLICE: the same per instance, with pauses) */")
edit(CO, "if (TERRAIN_OCC) occInst(C, geo, opt.lod, o); /* TERRAIN_OCC */", "if (TERRAIN_OCC) yield* occInstG(C, geo, opt.lod, o); /* TERRAIN_OCC */")
a = "function occInst(C, geo, lod, off) { /* the instances'"
edit(CO, a, "function occInst(C, geo, lod, off) { bsRun(occInstG(C, geo, lod, off)); } /* (all at once) */\nfunction* occInstG(C, geo, lod, off) { /* (BUILD_TSLICE: with pauses) the instances'")
edit(CO, "for (let i = 0; i < C.n; i++) { _om.fromArray(C.all, i * 16);", "for (let i = 0; i < C.n; i++) { if (BUILD_TSLICE && (i & 127) === 127 && bsDue()) yield; _om.fromArray(C.all, i * 16);")
s0 = (R / SC).read_text(); i = s0.index("function* buildLabIslandsG(I)"); j = s0.index("\nfunction lipSm(", i); body = s0[i:j]
if "cullInst(" in body: (R / SC).write_text(s0[:i] + body.replace("cullInst(", "yield* cullInstG(") + s0[j:])  # the lab islands' groups (statements of the generator)

# ---------- trees: each instanced group's list (a matrix per piece) and its group, with pauses ----------
a = "  function inst(geo, mat, list, scaleFn, colorFn, off, lod, farCut) {"
edit(SC, a, "  function* instG(geo, mat, list, scaleFn, colorFn, off, lod, farCut) { if (!list.length) return; const L2 = []; for (let i = 0; i < list.length; i++) { const o = list[i]; scaleFn(o, sc); L2.push({ p: o.p, m: new THREE.Matrix4().compose(o.p, o.q || q, sc), c: colorFn ? new THREE.Color(colorFn(o, i)) : null, r: Math.max(sc.x, sc.y, sc.z) * 1.25 + .5, tid: o.tid }); if ((i & 127) === 127 && bsDue()) yield; } return yield* cullInstG(geo, mat, L2, farCut ? { off, lod, farCut } : { off, lod }); } /* BUILD_TSLICE: inst below, with pauses (the same list, made the same way) */\n"
     "  const IG = sl && BUILD_TSLICE ? instG : function* (...A) { inst.apply(null, A); }; /* BUILD_TSLICE (a sliced build: with pauses; else straight through, as before) */\n" + a)
s0 = (R / SC).read_text(); i = s0.index("  const fin = function* (sl) {"); j = s0.index("  return { one, fin }; }", i); body = s0[i:j]
if " yield* IG(" not in body:
    b2 = re.sub(r"(?<![\w.])(?<!function )(?<!function\* )inst\(", "yield* IG(", body)
    (R / SC).write_text(s0[:i] + b2 + s0[j:])

# ---------- azaleas: the two domes, and the three groups' steps, with pauses ----------
a = "function bushSetup() { if (!BUSHES.length) return null;"
edit(SC, a, "function bushSetup() { return bsRun(bushSetupG()); } /* (all at once) */\nfunction* bushSetupG() { if (!BUSHES.length) return null; /* (BUILD_TSLICE: with pauses) */")
a = "  const { dome, domeI } = mkDome(14, 8), far = AZALEA_FAR ? mkDome(8, 5) : null;"
edit(SC, a, "  const { dome, domeI } = mkDome(14, 8); " + Y + "const far = AZALEA_FAR ? mkDome(8, 5) : null; " + Y)
a = "  const done1 = () => { if (mound.length) { cullInst("
s0 = (R / SC).read_text()
if "const done1G = function* () {" not in s0:
    i = s0.index(a); j = s0.index("  return { one, done1, done2, done3 }; }", i); body = s0[i:j]
    b2 = body.replace("const done1 = () => {", "const done1G = function* () {", 1).replace("const done2 = () => {", "const done2G = function* () {", 1).replace("const done3 = () => {", "const done3G = function* () {", 1).replace("cullInst(", "yield* cullInstG(")
    b2 += "  const done1 = () => bsRun(done1G()), done2 = () => bsRun(done2G()), done3 = () => bsRun(done3G()); /* (all at once) BUILD_TSLICE: done1G..3G with pauses */\n"
    (R / SC).write_text(s0[:i] + b2 + s0[j:].replace("  return { one, done1, done2, done3 }; }", "  return { one, done1, done2, done3, done1G, done2G, done3G }; }", 1))
a = "function* buildBushesG() { const B = bushSetup(); if (!B) return; let k = 0; for (const b of BUSHES) { B.one(b); if (++k % BUSH_LOOP_N === 0) yield; } yield; B.done1(); yield; B.done2(); yield; B.done3(); }"
edit(SC, a, "function* buildBushesG() { const TS = !!(BUILD_TSLICE && S4_BG), B = TS ? yield* bushSetupG() : bushSetup(); if (!B) return; let k = 0; for (const b of BUSHES) { B.one(b); if (++k % BUSH_LOOP_N === 0 || (TS && bsDue())) yield; } yield; if (TS) { yield* B.done1G(); yield; yield* B.done2G(); yield; yield* B.done3G(); return; } B.done1(); yield; B.done2(); yield; B.done3(); }")

# ---------- joined draws (PARTS_ONE): the pieces copied in with pauses (the coast's chunks) ----------
a = "function partsOne(K) { /* PARTS_ONE:"
edit(SC, a, "function partsOne(K) { return bsRun(partsOneG(K)); } /* (all at once) */\nfunction* partsOneG(K) { /* (BUILD_TSLICE: with pauses) PARTS_ONE:")
a = "  for (let i = 0; i < n; i++) { const g = K[i].geometry, cnt = g.attributes.position.count, ix = [];"
edit(SC, a, "  for (let i = 0; i < n; i++) { if (BUILD_TSLICE && i && bsDue()) yield; const g = K[i].geometry, cnt = g.attributes.position.count, ix = [];")
a = "  if (SWING_DRAWS && SWING_DRAWS.merge && PARTS_ONE && CK.length > 1) partsOne(CK);"
edit(SC, a, "  if (SWING_DRAWS && SWING_DRAWS.merge && PARTS_ONE && CK.length > 1) { if (BUILD_TSLICE && S4_BG) yield* partsOneG(CK); else partsOne(CK); }")

# ---------- Coniferous's woods floor / turf pass (labPVPaintG) and its put-back: by bands of rows ----------
a = "    const TM = L.turfMul; yield;\n    if (L.woodsFloor) cv.getContext('2d').drawImage(c, 0, 0); c.width = c.height = 1;"
edit(SC, a, "    const TM = L.turfMul; yield;\n    if (L.woodsFloor) { if (BUILD_TSLICE && S4_BG) { const dg = cv.getContext('2d'), B = Math.max(16, Math.floor(131072 / W)); for (let y = 0; y < H; y += B) { const h = Math.min(B, H - y); dg.drawImage(c, 0, y, W, h, 0, y, W, h); if (y + B < H) yield; } } /* BUILD_TSLICE: the same copy, a band of rows a slice */ else cv.getContext('2d').drawImage(c, 0, 0); } c.width = c.height = 1;")
a = "    if (TM) { yield; const g = cv.getContext('2d'), id = g.getImageData(0, 0, W, H), a = id.data, [mr, mg, mb] = TM; let op = true; yield;"
edit(SC, a, "    if (TM && BUILD_TSLICE && S4_BG) { yield; const g = cv.getContext('2d'), [mr, mg, mb] = TM, B = Math.max(8, Math.floor(65536 / W)), full = out ? new Uint8ClampedArray(W * H * 4) : null; let op = true; /* BUILD_TSLICE: the loop below, read and written back a band of rows a slice (each pixel on its own: the same pixels) */\n"
     "      for (let y0 = 0; y0 < H; y0 += B) { const h = Math.min(B, H - y0), id = g.getImageData(0, y0, W, h), a = id.data; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] !== 255) op = false; const r = a[i], gg = a[i + 1], b = a[i + 2], w = Math.max(0, Math.min(1, (gg - Math.max(r, b) - 4) / 30)); if (w <= 0) continue; a[i] = r * (1 + (mr - 1) * w); a[i + 1] = gg * (1 + (mg - 1) * w); a[i + 2] = b * (1 + (mb - 1) * w); } if (full) full.set(a, y0 * W * 4); else g.putImageData(id, 0, y0); yield; }\n"
     "      if (out && op) out.id = { data: full }; else if (full) for (let y0 = 0; y0 < H; y0 += B) { const h = Math.min(B, H - y0); g.putImageData(new ImageData(full.slice(y0 * W * 4, (y0 + h) * W * 4), W, h), 0, y0); yield; } }\n"
     "    else " + a[4:])
a = "    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (const { P } of [...(AUGD.fwy || []), ...(AUGD.pine || [])]) { x.beginPath();"
edit_in(SC, "function* labPVPaintG(", "\nfunction* labPostPaintG(", a, a.replace("{ x.beginPath();", "{ " + Y + "x.beginPath();"))
a = "g.putImageData(new ImageData(cv.__direct.buf, cv.width, cv.height), 0, 0); const buf = cv.__direct.buf, out = {}; yield;"
edit(SC, a, "if (BUILD_TSLICE && S4_BG) { const im = new ImageData(cv.__direct.buf, cv.width, cv.height), B = Math.max(16, Math.floor(131072 / cv.width)); for (let y = 0; y < cv.height; y += B) { g.putImageData(im, 0, 0, 0, y, cv.width, Math.min(B, cv.height - y)); if (y + B < cv.height) yield; } } /* BUILD_TSLICE: the worker's pixels put in a band of rows a slice */ else " + a)

# ---------- the painted map (MAP_WORKER records it: pauses change nothing drawn; slT, MAP_FB_SLICE's clock) ----------
a = "  const segsIn = (L, ta, tb, m) => {"
edit(CO, a, "  const segsInG = function* (L, ta, tb, m) { g.beginPath(); for (let k = 0; k < L.length; k++) { const [a, b, e, d] = L[k]; if ((k & 511) === 511 && slT()) yield; if ((b > d ? b : d) + m < ta || (b < d ? b : d) - m > tb) continue; g.moveTo(a, b); g.lineTo(e, d); } }; /* BUILD_TSLICE: segsIn, with pauses */\n" + a)
edit(CO, "      segsIn(spill, ta, tb, 3); g.strokeStyle", "      if (BUILD_TSLICE && S4) yield* segsInG(spill, ta, tb, 3); else segsIn(spill, ta, tb, 3); g.strokeStyle")
edit(CO, "g.clip(); segsIn(L, B[1], B[3], 2);", "g.clip(); if (BUILD_TSLICE && S4) yield* segsInG(L, B[1], B[3], 2); else segsIn(L, B[1], B[3], 2);")
a = "        st(ink, 'rgba(29,42,26,.7)', 2.4); st(col.filter((_, i) => i % 2), '#e2c67d', 1.2); st(col.filter((_, i) => !(i % 2)), '#a99246', 1.2); }"
edit(CO, a, "        if (BUILD_TSLICE && S4) { const stG = function* (L, c, w) { g.beginPath(); for (let k = 0; k < L.length; k++) { const [a, b, e, d] = L[k]; g.moveTo(a, b); g.lineTo(e, d); if ((k & 511) === 511 && slT()) yield; } g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }; /* BUILD_TSLICE: st, with pauses */\n"
     "          yield* stG(ink, 'rgba(29,42,26,.7)', 2.4); yield* stG(col.filter((_, i) => i % 2), '#e2c67d', 1.2); yield* stG(col.filter((_, i) => !(i % 2)), '#a99246', 1.2); } else {\n" + a + " }")
edit(CO, "if ((i + 1) % HATCH_REC.n === 0 && i + 1 < n) yield; }", "if (((i + 1) % HATCH_REC.n === 0 || (BUILD_TSLICE && (i & 255) === 255 && slT())) && i + 1 < n) yield; }")
s0 = (R / CO).read_text()
if "if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield;" not in s0:
    assert s0.count("if (brk(130)) yield flushCv(cv);") == 5
    (R / CO).write_text(s0.replace("if (brk(130)) yield flushCv(cv);", "if (brk(130)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield;"))  # the bluff's scrub and canopy clumps
a = "    const tc = K.tuftCol && K.tuftCol.length ? K.tuftCol : LAB_WASTE_DEF.tuftCol, TP = labWastePts(AUGD)"
edit(CO, a, "    if (BUILD_TSLICE && S4 && !AUGD._labWP) yield* labWastePtsG(AUGD); /* BUILD_TSLICE: the hole's tussocks worked out in their own slices */\n" + a)
a = "function labWastePts(d) { /* LAB_WASTE:"
edit(SC, a, "function labWastePts(d) { return bsRun(labWastePtsG(d)); } /* (all at once) */\nfunction* labWastePtsG(d) { /* (BUILD_TSLICE: with pauses) LAB_WASTE:")
edit(SC, "for (let i = 0, n = Math.round(A / 19 * k0); i < n && out.length < 6000 * Math.max(1, k0); i++) { const cu =", "for (let i = 0, n = Math.round(A / 19 * k0); i < n && out.length < 6000 * Math.max(1, k0); i++) { if (BUILD_TSLICE && (i & 7) === 7 && bsDue()) yield; const cu =")
edit(SC, "for (let i = 0, n = Math.round(A / 16 * k0); i < n; i++) { const u = u0", "for (let i = 0, n = Math.round(A / 16 * k0); i < n; i++) { if (BUILD_TSLICE && (i & 31) === 31 && bsDue()) yield; const u = u0")

# ---------- the pine straw beds (PAINT_BAND), the bunkers, the tree shadows: more pauses by MAP_FB_SLICE's clock ----------
PS = ("  function* pineBand(", "\n  for (const P of PINE) {")
a = "    const spill = []; for (let i = 0; i < P.length; i++) {"
edit_in(CO, *PS, a, a + " if (BUILD_TSLICE && S4 && slT()) yield;")
a = "    const dab = []; for (let i = 0; i < area / 900; i++) {"
edit_in(CO, *PS, a, a + " if (BUILD_TSLICE && S4 && (i & 63) === 63 && slT()) yield;")
a = "    const cone = []; for (let i = 0; i < area / 2500; i++) {"
edit_in(CO, *PS, a, a + " if (BUILD_TSLICE && S4 && (i & 63) === 63 && slT()) yield;")
edit_in(CO, *PS, "if (++n % nc === 0) yield flushCv(cv); }", "if (++n % nc === 0) yield flushCv(cv); else if (BUILD_TSLICE && (n & 7) === 0 && slT()) yield; }")
edit_in(CO, *PS, "if (++n % nk === 0) yield flushCv(cv); }", "if (++n % nk === 0) yield flushCv(cv); else if (BUILD_TSLICE && (n & 7) === 0 && slT()) yield; }")
edit(CO, "if (S4) for (const b of BUNKERS) { bunk(b); if (brk(3)) yield flushCv(cv); }", "if (S4) for (const b of BUNKERS) { bunk(b); if (brk(3)) yield flushCv(cv); else if (BUILD_TSLICE && slT()) yield; }")
a = "  for (const t of TREES) { if (PAINT_PAUSE && S4 && tk && tk % PAINT_PAUSE.trees === 0) yield flushCv(cv);"
edit(CO, a, a + " else if (BUILD_TSLICE && S4 && tk && slT()) yield;")

# ---------- OslerBrook (its scenery code is OSLER_SRC, a string in osler.js run by oslx()): the escarpment, the wet meadow and the reeds, with pauses ----------
OS = 'src/js/osler.js'
edit(OS, "for (let i = 0; i < want * 2 && sets[2].length < 4200; i++) { if (BUILD_CHUNK2 && i && i % 600 === 0) yield;", "for (let i = 0; i < want * 2 && sets[2].length < 4200; i++) { if (BUILD_CHUNK2 && i && (i % 600 === 0 || (BUILD_TSLICE && i % 16 === 0 && bsDue()))) yield;")
a = "  sets.forEach((L, k) => { if (!L.length) return; cullInst(tg, k === 2 ? reedMat(mk(false, true), 220) : reedMat(mk(k === 1)), L.map(([u, v]) => { const s = k === 2 ? 1.05 + Rr() * .75 : 1 + Rr() * .6; e.set(0, Rr() * 3, 0); q.setFromEuler(e); const p = W(u, v, groundHeight(u, v) - .05); return { p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(s * .95, s * (1 + Rr() * .35), s * .95)), r: 1.8 }; }), { ud: { tuft: true }, hideBeyond: k === 2 ? 220 : 170 }); });"
edit(OS, a, "  if (BUILD_TSLICE && S4_BG) for (let k = 0; k < sets.length; k++) { const L = sets[k]; if (!L.length) continue; const mt = k === 2 ? reedMat(mk(false, true), 220) : reedMat(mk(k === 1)), IT = []; for (let i = 0; i < L.length; i++) { const [u, v] = L[i], s = k === 2 ? 1.05 + Rr() * .75 : 1 + Rr() * .6; e.set(0, Rr() * 3, 0); q.setFromEuler(e); const p = W(u, v, groundHeight(u, v) - .05); IT.push({ p, m: new THREE.Matrix4().compose(p, q, new THREE.Vector3(s * .95, s * (1 + Rr() * .35), s * .95)), r: 1.8 }); if ((i & 63) === 63 && bsDue()) yield; } yield* cullInstG(tg, mt, IT, { ud: { tuft: true }, hideBeyond: k === 2 ? 220 : 170 }); } /* BUILD_TSLICE: the same reeds, with pauses */ else" + a[1:])
edit(OS, "function oslerEsc() {", "function oslerEsc() { const it = oslerEscG(); while (!it.next().done); } /* (all at once) */ function* oslerEscG() { /* (BUILD_TSLICE: with pauses) */")
edit(OS, "let si = -1; for (const [E, N, top] of S) { si++;", "let si = -1; for (const [E, N, top] of S) { si++; if (BUILD_TSLICE && (si & 15) === 15 && bsDue()) yield;")
edit(OS, "return { oslerEsc, reedMat, oslerWaterEdgeG,", "return { oslerEsc, oslerEscG, reedMat, oslerWaterEdgeG,")
edit(SC, "    if (OE) oslx().oslerEsc();", "    if (OE) { if (BUILD_TSLICE && S4_BG && oslx().oslerEscG) yield* oslx().oslerEscG(); else oslx().oslerEsc(); } /* (BUILD_TSLICE: with pauses) */")

# ---------- Peach National 12 and 13's azalea banks (made with the hole's data) ----------
HO = 'src/js/gm-holes.js'
a = "for (let u = -24 + Rb() * 2; u < 44; u += 2.4 + Rb() * 1.1) { const v = back(u) + d0"
edit(HO, a, a.replace("{ const v = back(u)", "{ " + Y + "const v = back(u)"))
a = "for (let a = 66 * Math.PI / 180; a < 192 * Math.PI / 180; ) { const R = reach(a)"
edit(HO, a, a.replace("{ const R = reach(a)", "{ " + Y + "const R = reach(a)"))

# ---------- the build label ----------
s = (R / H).read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.55'", s, count=1)
if s2 != s: (R / H).write_text(s2)
print('v1.55 build slices: applied')
