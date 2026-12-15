# v0.42 H9_GREEN (Neil 15 Dec, Hunt 9's ravine "less bare, less brown", from his photo of the real 9th tee: the ravine
# filled to the brim with green brush and small trees, almost no bare earth). Three looks, one switch (H9_GREEN):
#   base:   the map under the ravine's scrub painted green (two greens, by the scrub's own clump pattern; fading in over
#           the lip as the scrub does), where it was pine straw between the dabs;
#   bare:   false = the bare straw patches (H9_BARE, H9_BROWN's) off, in the paint and among the bushes;
#   thr:    the 3D bushes' clump cut (H9_BUSH.thr, lower = more cover; was -.95);
#   canopy: leafy crowns filling the deep part of the ravine, as HUNT_BLUFF fills Hunt 1's bluff face: the trees' own
#           far crown mesh, instanced with its ink, no hit boxes (all inside the hazard), every top under the playable
#           ground beside it (step: yd between crowns, s0-s1: crown size, min: yd below the playable ground).
# Option A = { base, bare: false, thr: -1.3 }; B = A + canopy { step: 6, s0: 3.2, s1: 4.6, min: 2.5 };
# C = A + canopy { step: 9, s0: 2.6, s1: 3.8, min: 3.5 }. H9_GREEN = null: as v0.40. Separate from H9_SCRUB.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO, CO, SC, LO = 'src/js/gm-holes.js', 'src/js/gm-course.js', 'src/js/gm-scenery.js', 'src/js/gm-loop.js'
edit(HO, "const H9_BROWN = true;",
 "const H9_GREEN = { base: ['rgba(58,104,44,A)', 'rgba(70,118,52,A)'], bare: false, thr: -1.3, canopy: { step: 9, s0: 2.6, s1: 3.8, min: 3.5 } }; /* v0.42 (Neil 15 Dec, picked C; Hunt 9's ravine \"less bare, less brown\", his photo of the 9th tee): base: the map under the ravine's scrub painted green (A: the alpha, by the scrub's own fade over the lip), bare: false = no bare straw patches (H9_BARE), thr: the bushes' clump cut (was -.95, lower = more cover), canopy: leafy crowns filling the deep ravine ({ step, s0, s1, min }: see tools/patches/v0_42_h9_green.py; null = none). null = as v0.40 */\n"
 "const H9_BROWN = true;")
edit(HO, "__SP.H9_BUSH = () => ({ step: 3.4, thr: -.95,", "__SP.H9_BUSH = () => ({ step: 3.4, thr: H9_GREEN && H9_GREEN.thr != null ? H9_GREEN.thr : -.95, /* (H9_GREEN) */")
edit(HO, "__SP.H9_BARE = () => (H9_BROWN);", "__SP.H9_BARE = () => (H9_BROWN && !(H9_GREEN && H9_GREEN.bare === false)); /* (H9_GREEN: bare false) */")
edit(CO, "const V1 = H9_BUSH.v1 + 3; for (let v = 3; v < V1; v += st) {",
 "const V1 = H9_BUSH.v1 + 3; for (const h9p of (H9_GREEN && H9_GREEN.base ? [0, 1] : [1])) for (let v = 3; v < V1; v += st) { /* (H9_GREEN: pass 0 lays the green base under the scrub, pass 1 the scrub as before) */")
edit(CO, "if (cl(u, v) + R() * .7 < -1.15 + (1 - f) * 2.6",
 "if (!h9p) { g.fillStyle = H9_GREEN.base[(cl(u, v) > .3) | 0].replace('A', (.35 + .65 * f).toFixed(2)); g.beginPath(); g.ellipse(X(u), Y(v), st * ppy * .85, st * ppy * .85, 0, 0, 7); g.fill(); continue; } /* H9_GREEN: the base (no random draws: the scrub's dabs come out as before) */ if (cl(u, v) + R() * .7 < -1.15 + (1 - f) * 2.6")
edit(SC, "function buildHuntBluff() {",
 "function buildH9Canopy() { /* H9_GREEN.canopy: leafy crowns filling Hunt 9's ravine (as buildHuntBluff fills Hunt 1's face): the trees' far crown mesh, instanced with its ink, no hit boxes (inside the hazard), each top under the playable ground beside it; its own random stream */\n"
 "  const K = H9_GREEN.canopy, G = TREES.geo && TREES.geo.blobFar, A = AUGD, at = A && A.rav; if (!G || !at || !at.ref || !A.haz) return; const Rh = rng(9191), L = [], I = [], cols = ['#2f5a26', '#36652b', '#2a5223', '#3a6b2e', '#44753a', '#335f29', '#4b7d36'];\n"
 "  for (let v = 6; v < H9_BUSH.v1; v += K.step) for (let u = MAP.U0 + 2; u < MAP.U1 - 2; u += K.step) { const x = u + (Rh() - .5) * K.step * .8, y = v + (Rh() - .5) * K.step * .8, sc = K.s0 + Rh() * (K.s1 - K.s0), r0 = at.ref(y), rot = Rh() * 6.28, sy = .78 + Rh() * .15, c = cols[(Rh() * cols.length) | 0];\n"
 "    if (!A.haz(x, y) || at(x, y) > r0 - K.min || A.fwy.some(q => inPB(x, y, q)) || TREES.some(t => Math.abs(t.u - x) < (t.r || 3) + 1 && Math.abs(t.v - y) < (t.r || 3) + 1)) continue; /* (deep in the ravine, off the fairway, clear of the trees kept in it) */\n"
 "    const gy = groundHeight(x, y), cy = Math.min(gy + sc * .7, r0 - sc * sy - .3); if (cy < gy - sc * .3) continue; /* (the top under the playable ground; a crown that would sink into the floor is left out) */\n"
 "    const p = new THREE.Vector3(x, cy, -y), m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(sc, sc * sy, sc)); L.push({ p, m, c: new THREE.Color(c), r: sc * 1.1 }); I.push({ p, m: m.clone().scale(new THREE.Vector3(1 + .3 / sc, 1 + .3 / sc, 1 + .3 / sc)), r: sc * 1.1 + .3 }); }\n"
 "  if (L.length) { cullInst(G, toon(0xffffff), L); cullInst(G, inkMat, I); } buildH9Canopy.n = L.length; }\n"
 "function buildHuntBluff() {")
edit(LO, "if (H1_DATA && CID === 'hunt' && AUGD && HOLE.n === 1 && HUNT_SKYLINE) buildHuntSkyline();",
 "if (H1_DATA && CID === 'hunt' && AUGD && HOLE.n === 1 && HUNT_SKYLINE) buildHuntSkyline(); if (H9_GREEN && H9_GREEN.canopy && CID === 'hunt' && AUGD && HOLE.n === 9) { buildH9Canopy(); yield; } /* H9_GREEN: the ravine's canopy */")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.42'", s, count=1)
if s2 != s: f.write_text(s2)
