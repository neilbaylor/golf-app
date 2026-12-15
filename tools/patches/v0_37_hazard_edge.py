# v0.37 (Neil 14 Dec, Hunt 1: a ball "on the edge of the ravine ... still on the course visually (grass), but the game
# called it a hazard"; and "Does it always say SPLASH, even when there's no water?"). Two switches:
#
# HAZ_EDGE: a data hole's lake bluff (Hunt 1, 2 and 5: the Scarborough Bluffs) played from the lidar's lip line, which
#   sits where the crest starts to round over (slope ~20 deg): the ground is only ~1 yd lower at +0.5 yd and the face
#   proper (30 deg+) starts ~2.5 yd further out (Hunt 1: 0.7 to 2.8 yd past the lidar lip once smoothed, median 1.9). The map paints that
#   strip green (the face band is a scrubby green from +0.4) and the ball sits on a grassy bank there, so a ball that
#   stopped a yard past the lip looked in play and was called a hazard (rolling on a yard and sinking with a splash).
#   With it on the hazard line moves out, point by point, to where the face's slope first passes deg (smoothed over
#   ~6 yd, at most max yd); the painted edge, the face, beach and water bands are drawn from the same line (so the
#   drawn edge is the hazard line), and red stakes (ALL_RED) mark it every stakes yd. A ball on the crest is now
#   played from where it stops; the roll decides (the bank is steep, most run on over the edge).
# HAZ_WORDS: a ball into a penalty area that isn't water was called SPLASH! with a water splash, its sound and the pond
#   lines everywhere but Hunt 9 (H9_HAZARD's ravine / bluff): Hunt 1, 2 and 5's lake bluff, Palisade's barrancas (dry,
#   painted as native grass), OslerBrook's cattail marsh. Each now gets its own word, touch-down, sound and caddie
#   lines: OVER THE BLUFF! (leaves, scrub sound), IN THE BARRANCA! (dry grass, scrub sound), IN THE MARSH! (the
#   splash, marsh lines); a ball that rolls in no longer splashes in a bush (Hunt 9 too). The hole card logs
#   'bluff' / 'barranca'. Real water, and red stakes (IN THE HAZARD), are as before.
# HAZ_EDGE = null / HAZ_WORDS = false: as v0.36.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b, n=1):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == n, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
HO, SH, SC, HM = 'src/js/gm-holes.js', 'src/js/gm-shot.js', 'src/js/gm-scenery.js', 'src/js/gm-home.js'

# ---- HAZ_WORDS: what a ball went into, by what is drawn there ----
edit(HO, "const ravAt = (u, v) => !!(H9_HAZARD && AUGD && AUGD.haz && AUGD.haz(u, v)); /* in Hunt 9's ravine / bluff hazard (H9_HAZARD) */",
 "const HAZ_WORDS = true; /* v0.37 (Neil 14 Dec: \"Does it always say SPLASH, even when there's no water?\"): a penalty area that isn't water gets its own word, touch-down, sound and caddie lines (hazKind): a lake bluff OVER THE BLUFF!, a barranca IN THE BARRANCA!, a marsh IN THE MARSH!; Hunt 9's ravine / bluff as before. false = as v0.36 (SPLASH! everywhere but Hunt 9) */\n"
 "const HAZ_K = { word: { cliff: 'OVER THE BLUFF!', bluff: 'OVER THE BLUFF!', ravine: 'IN THE RAVINE!', barranca: 'IN THE BARRANCA!', marsh: 'IN THE MARSH!' }, lie: { cliff: 'bluff', bluff: 'bluff', ravine: 'ravine', barranca: 'barranca', marsh: 'water' }, puff: { barranca: 0xd8bd6a }, lines: { cliff: ['Over the bluff. Bye, ball.', 'Down to the lake it goes.', 'Off the cliff. Gone.', 'That one\\'s on the beach.'], barranca: ['In the barranca. Take a drop.', 'Barranca. Red stakes.', 'Into the wash. That\\'s a penalty.'], marsh: ['Into the reeds. Gone.', 'Marsh. Take a drop.', 'Cattails ate it.'] } }; /* HAZ_WORDS: per kind (cliff: a data hole's lake bluff; bluff / ravine: Hunt 9's H9_HAZARD) */\n"
 "function hazKind(u, v) { /* HAZ_WORDS: the penalty area at u, v that isn't plain water ('cliff', 'barranca', 'marsh', 'bluff', 'ravine'), else null; in lieAug's own order */\n"
 "  const A = AUGD; if (!HAZ_WORDS || !A) return null; if (A.bluff && A.bluff.past(u, v) > 0) return 'cliff';\n"
 "  for (let i = 0; i < A.water.length; i++) if (inPB(u, v, A.water[i])) return LAB_BARRANCA && A.BARR && A.BARR.includes(i) ? 'barranca' : OSL_MARSH && A.MARSH && A.MARSH.includes(i) ? 'marsh' : null;\n"
 "  if (H9_HAZARD && A.haz && A.haz(u, v)) return v > PIN.v ? 'bluff' : 'ravine'; return null; }\n"
 "const ravAt = (u, v) => HAZ_WORDS ? (k => !!k && k !== 'marsh')(hazKind(u, v)) : !!(H9_HAZARD && AUGD && AUGD.haz && AUGD.haz(u, v)); /* in Hunt 9's ravine / bluff hazard (H9_HAZARD); HAZ_WORDS: or any dry penalty area (a marsh splashes: it is wet) */\n"
 "const ravLie = (u, v) => HAZ_WORDS ? HAZ_K.lie[hazKind(u, v)] || 'water' : v > PIN.v ? 'bluff' : 'ravine'; /* the hole card's lie for it */\n"
 "const ravLines = (u, v) => { const k = HAZ_WORDS ? hazKind(u, v) : null; return (k && HAZ_K.lines[k]) || RAV_LINES[v > PIN.v ? 'bluff' : 'ravine']; };\n"
 "const hzSplash = (u, v) => HAZ_WORDS && hazKind(u, v) === 'marsh' ? HAZ_K.word.marsh : 'SPLASH!'; /* water's word (a marsh: its own) */\n"
 "const hzPuff = (u, v) => (HAZ_WORDS && HAZ_K.puff[hazKind(u, v)]) || 0x6cbf48; /* the touch-down's leaves (a barranca: dry grass) */")
edit(HO, "const ravWord = (u, v) => v > PIN.v ? 'OVER THE BLUFF!' : 'IN THE RAVINE!';",
 "const ravWord = (u, v) => HAZ_WORDS && hazKind(u, v) ? HAZ_K.word[hazKind(u, v)] : v > PIN.v ? 'OVER THE BLUFF!' : 'IN THE RAVINE!';")
edit(SH, "if (S.lieLand === 'water' && ravAt(S.land.u, S.land.v)) { for (let i = 0; i < 10; i++) puff(pos.clone(), .8 + Math.random() * .8, 1, 0x6cbf48,",
 "if (S.lieLand === 'water' && ravAt(S.land.u, S.land.v)) { for (let i = 0; i < 10; i++) puff(pos.clone(), .8 + Math.random() * .8, 1, hzPuff(S.land.u, S.land.v),")
edit(SH, "if (!S.splashed) { S.splashed = true;",
 "if (!S.splashed && HAZ_WORDS && ravAt(S.end.u, S.end.v)) { S.splashed = true; for (let i = 0; i < 10; i++) puff(pos.clone().setY(groundHW(pos.x, pos.z) + .2), .8 + Math.random() * .8, 1, hzPuff(S.end.u, S.end.v), new THREE.Vector3((Math.random() - .5) * 4, Math.random() * 2, (Math.random() - .5) * 4)); sfx('plop'); } /* HAZ_WORDS: rolled into a dry penalty area: leaves, no splash */ if (!S.splashed) { S.splashed = true;")
edit(SH, "water ? (rav ? (endV > PIN.v ? 'bluff' : 'ravine') : 'water')", "water ? (rav ? ravLie(endU, endV) : 'water')", 2)
edit(SH, ": rav ? ravWord(endU, endV) : 'SPLASH!')", ": rav ? ravWord(endU, endV) : hzSplash(endU, endV))")
edit(SH, "rl = rv && RAV_LINES[at.v > PIN.v ? 'bluff' : 'ravine'];", "rl = rv && ravLines(at.u, at.v);")
edit(SH, "else if (L === 'water') AV.say(line('water'), { mood: 'sad', force: true });",
 "else if (L === 'water') AV.say(HAZ_WORDS && hazKind(at.u, at.v) === 'marsh' ? HAZ_K.lines.marsh[Math.floor(Math.random() * HAZ_K.lines.marsh.length)] : line('water'), { mood: 'sad', force: true }); /* (HAZ_WORDS: a marsh) */")
edit(SH, "showStamp(rv ? ravWord(at.u, at.v) : L === 'water' ? 'SPLASH!'", "showStamp(rv ? ravWord(at.u, at.v) : L === 'water' ? hzSplash(at.u, at.v)")
edit(HM, "['water', 'ob', 'ravine', 'bluff']", "['water', 'ob', 'ravine', 'bluff', 'barranca']", 2)
edit(HM, "ravine: 'Ravine', bluff: 'Over the bluff' };", "ravine: 'Ravine', bluff: 'Over the bluff', barranca: 'Barranca' };")

# ---- HAZ_EDGE: the lake bluff's hazard line where the face falls away; the drawn edge and stakes on it ----
edit(HO, "function mkBluff(B, hAt, H) {",
 "const HAZ_EDGE = { deg: 30, max: 4, stakes: 14 }; /* v0.37 (Neil 14 Dec, Hunt 1: a ball on the edge, on grass, called a hazard): a data hole's lake bluff plays from where its face really falls away: the lidar lip moved out, point by point, to where the ground's slope first passes deg (smoothed over ~6 yd, at most max yd); the painted edge and bands follow it, and red stakes mark it every stakes yd (null: none). null = as v0.36 (the lidar lip) */\n"
 "function hzEdgeBluff(B, hAt, H) { /* HAZ_EDGE: mkBluff with its lip moved out onto the break of the face; .edge: how far, per lip point (yd) */\n"
 "  const E = HAZ_EDGE, P0 = B.lip, n = P0 ? P0.length : 0, t = Math.tan(E.deg * Math.PI / 180) * .5; if (n < 5) return mkBluff(B, hAt, H); let P, N;\n"
 "  if (B.sgn) { P = P0.map((p, i) => { let su = 0, sv = 0, k = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { su += P0[j][0]; sv += P0[j][1]; k++; } return [su / k, sv / k]; }); N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], tu = b[0] - a[0], tv = b[1] - a[1], l = Math.hypot(tu, tv) || 1; return [tv / l * B.sgn, -tu / l * B.sgn]; }); } /* (mkBluff's own smoothed lip and its normals toward the lake, without building it twice) */\n"
 "  else { const M = mkBluff(B, hAt, H), S = [0]; P = M.P; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); N = S.map(s => { const a = M.at(s, 0), b = M.at(s, 1); return [b[0] - a[0], b[1] - a[1]]; }); }\n"
 "  const m0 = P.map((p, i) => { const q = N[i]; for (let d = -1; d < E.max; d += .25) if (hAt(p[0] + q[0] * d, p[1] + q[1] * d) - hAt(p[0] + q[0] * (d + .5), p[1] + q[1] * (d + .5)) > t) return Math.max(0, d); return E.max; }); /* (the first half-yard step down the face steeper than deg) */\n"
 "  const m = m0.map((_, i) => { let x = 0, k = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) { x += m0[j]; k++; } return x / k; });\n"
 "  const lip = P0.map((p, i) => [p[0] + N[i][0] * m[i], p[1] + N[i][1] * m[i]]), sh = w => Array.isArray(w) && w.length === n ? w.map((x, i) => Math.max(1, x - m[i])) : w; /* (the face's foot and the water's edge stay where they are) */\n"
 "  const M2 = mkBluff({ ...B, lip, tw: sh(B.tw), sw: sh(B.sw) }, hAt, H); M2.edge = m; return M2; }\n"
 "function mkBluff(B, hAt, H) {")
edit(HO, "mkBluff(d.bluff, hAt, H)", "(HAZ_EDGE ? hzEdgeBluff(d.bluff, hAt, H) : mkBluff(d.bluff, hAt, H))")
edit(SC, "  // white out-of-bounds stakes along the cart path\n",
 "  if (HAZ_EDGE && HAZ_EDGE.stakes && AUGD && AUGD.bluff && AUGD.bluff.edge && AUGD.CROP) { const B = AUGD.bluff, C = AUGD.CROP, list = []; for (let s = HAZ_EDGE.stakes / 2; s < B.L; s += HAZ_EDGE.stakes) { const p = B.at(s, -.4); if (p[0] > C.U0 + 1 && p[0] < C.U1 - 1 && p[1] > C.V0 + 1 && p[1] < C.V1 - 1) list.push(p); } /* HAZ_EDGE: red stakes along the bluff's hazard line, just inside it */\n"
 "    if (list.length) { const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.09, .09, 1.1, 6), toon(0xe0383a), list.length), M = new THREE.Matrix4(); list.forEach(([u, v], i) => im.setMatrixAt(i, M.makeTranslation(u, groundHeight(u, v) + .55, -v))); HS.add(im); scReg(im); } }\n"
 "  // white out-of-bounds stakes along the cart path\n")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.37'", s, count=1)
if s2 != s: f.write_text(s2)
