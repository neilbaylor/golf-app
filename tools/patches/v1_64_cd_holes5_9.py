#!/usr/bin/env python3
"""v1.63: Course 6 (countydown, still hidden: CD_PUBLIC false, #countydown / #countydown-hole-N only) holes 5-9 (Neil 20 Dec 17:19, 'Start holes 5-9'),
the link now plays holes 1-9, plus the course-wide look pass Neil asked for the same evening. Data: tools/countydown/build_cd.py writes src/js/countydown.js
(holes 1-9, on v1.62's card / stroke index / tee-spot pick) from the same sources and rules: the 2021 NI coastal LiDAR (no hand shaping), OSM, White tees by the card.
In the data: CD_GAP10 (holes 5 on: a large no-data gap in the 2021 survey filled from the 2010 OSNI DTM where that has land; hole 9's, past its green, was a pool of sea);
CD_VIEW data (the backdrop card's clubhouse, hotel and town as seen from each hole's own tee, holes 5 on); G7_CAP (gorse masses: hole 2 320, hole 4 720, as their photos; hole 6 370, triangles);
TEE_HARD_FROM (holes 5 on: at least 3.2 m of box both sides of the White spot, a rule); CD_HEATH2 (heather per hole from its own photos: 1-4 a few rust-brown flecks, no pink, 5-9 crimson flecks
on the faces and banks); CD_POTS (every bunker's bowl as deep as the full-resolution lidar has it; darker sand, shadowed revetted faces).
Here: BUILD, CD_VIEW, CD_HEATH2, CD_LOOK2 (sky, turf, the Mournes' plum-brown heather with light and shade, shore mist), CD_CARD for holes 1-9, CD_GREEN_K for 5-9
(Coniferous-style slopes, as v1.61), CD_WIND (gm-caddie: the south-west prevailing wind, ~11 mph; no new random draws), CD_WARM1 in warmOne too.
Idempotent: each edit is skipped when its result is already there."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    m = re.match(r'const (\w+) = ', b)
    if m and re.search(r'(?m)^const ' + m.group(1) + ' = ', s): return False   # (a flag already declared: never twice, whatever its comment says now)
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); FL = P('src', 'js', 'gm-flags.js'); SC = P('src', 'js', 'gm-scenery.js')
cd = open(P('src', 'js', 'countydown.js'), encoding='utf-8').read()
assert '"9":{"HOLE":{"n":9' in cd and '"clubSz"' in cd and '"heathStyle"' in cd, 'rebuild src/js/countydown.js: python3 tools/countydown/build_cd.py src/js/countydown.js'

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.64'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
edit(IDX, "const CD_BACK = true;", "const CD_VIEW = true; /* v1.64: on Course 6's holes 5 on, the backdrop card's clubhouse, hotel (and its spire) and town are painted where they stand as seen from that hole's tee, at their true angular sizes (the data's LAB.mourne club / hotel / town / clubSz / hotelSz); hole 9 plays straight at them. Holes 1-4 keep the v1.61 card. false = every hole paints the v1.61 card */\nconst CD_BACK = true;")

# CD_CARD: holes 1-9 (keep whatever stroke index 1-4 already carry: v1.62's)
SI = {5: 7, 6: 11, 7: 17, 8: 1, 9: 5}
s = open(HO, encoding='utf-8').read(); m = re.search(r"const CD_CARD = \[(.*?)\];", s)
assert m, 'CD_CARD not found'
if '{ n: 9,' not in m.group(1):
    ent = re.findall(r"\{ n: \d+, par: \d+, yds: \d+, hcp: [^}]+ \}", m.group(1)); assert len(ent) == 4, ent
    new = ent + [f"{{ n: {n}, par: {p}, yds: {y}, hcp: {SI[n]} }}" for n, p, y in ((5, 4, 429), (6, 4, 369), (7, 3, 135), (8, 4, 424), (9, 4, 427))]
    s = s[:m.start(1)] + ', '.join(new) + s[m.end(1):]; open(HO, 'w', encoding='utf-8').write(s)

# CD_GREEN_K: holes 5-9 (each green's median ~2.7%, the course's steepest tenth ~5.9%, none below ~2.3%: the v1.61 rule, measured in the game)
GK = {5: .64, 6: .66, 7: .47, 8: .77, 9: .64}
s = open(FL, encoding='utf-8').read(); m = re.search(r"const CD_GREEN_K = \{([^}]*)\};", s)
assert m, 'CD_GREEN_K not found'
if ' 9:' not in m.group(1):
    s = s[:m.end(1)].rstrip() + ', ' + ', '.join(f"{k}: {str(v).lstrip('0')}" for k, v in GK.items()) + ' ' + s[m.end(1):]
    open(FL, 'w', encoding='utf-8').write(s)
edit(FL, "(hole 3, already 2.5%, keeps its own). null = the data's */", "(hole 3, already 2.5%, keeps its own). v1.64: holes 5-9 by the same rule. null = the data's */")

# CD_VIEW: the card's buildings from the hole's own tee, at true size (holes with clubSz in their data); their own texture per hole
edit(SC, "const W = 2048, H = 320, MS = MEM_SHARE && MEMS.get(DEM ? 'cdMtnT' : 'cdMtn');",
         "const CV = CD_VIEW && M.clubSz && M.hotelSz, MK = (DEM ? 'cdMtnT' : 'cdMtn') + (CV ? ':' + [M.club, M.hotel, M.town].join() : ''), W = 2048, H = 320, MS = MEM_SHARE && MEMS.get(MK); /* (CD_VIEW: a hole that sees the buildings from its own tee paints its own card) */")
edit(SC, "if (MEM_SHARE) { SHARED.add(tex); MEMS.set(DEM ? 'cdMtnT' : 'cdMtn', { t: tex }); }", "if (MEM_SHARE) { SHARED.add(tex); MEMS.set(MK, { t: tex }); }")
edit(SC, "    if (M.club != null) { const X = px(M.club), w = 30, h = 9;",
         r"""    if (CV) { const ppd = W / (a1 - a0), hp = e => ty(e) * (H - 16); /* CD_VIEW: the clubhouse and the hotel at their angular sizes from this hole's tee (data), drawn as in Neil's hole 9 frames */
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
    if (M.club != null) { const X = px(M.club), w = 30, h = 9;""")
edit(SC, "x.lineTo(X, gl - h - 30); x.lineTo(X + 3.5, gl - h - 12); x.closePath(); x.fill(); } /* the red-brick hotel by the links: its gables and its spire */",
         "x.lineTo(X, gl - h - 30); x.lineTo(X + 3.5, gl - h - 12); x.closePath(); x.fill(); } /* the red-brick hotel by the links: its gables and its spire */ } /* (CD_VIEW) */")
# CD_HEATH2 (Neil 20 Dec 18:35, 'Why so much red plants on hole 1? I don't see that much red in the photos'): heather per hole from its own frames (data: LAB.heath, the kind-4 pads and their pal.fescue, LAB.heathStyle); the paint takes the hole's style
edit(IDX, "const CD_VIEW = true;", "const CD_HEATH2 = true; /* v1.64 (Neil 20 Dec 18:35, 'Why so much red plants on hole 1? I don't see that much red in the photos'): Course 6's heather paint in each hole's own style (the data's LAB.heathStyle, from that hole's reference frames): holes 1-4 a few small rust-brown flecks (bracken, dead heather), no pink, no solid patch; 5-9 crimson flecks through the gold on the dune faces and banks, a faint base. The data also has far fewer patches and heather pads (tools/countydown/build_cd.py HEATHER). false = the v1.61 hot-magenta paint over whatever patches the data has */\nconst CD_VIEW = true;")
edit(SC, "  const R = rng(6060), C = ['rgba(176,46,96,.7)', 'rgba(198,64,118,.62)', 'rgba(150,36,80,.7)', 'rgba(212,90,140,.55)', 'rgba(128,40,72,.6)', 'rgba(186,70,98,.6)'];",
         "  const ST = CD_HEATH2 && AUGD.LAB.heathStyle, R = rng(6060), C = ST ? ST.dabs : ['rgba(176,46,96,.7)', 'rgba(198,64,118,.62)', 'rgba(150,36,80,.7)', 'rgba(212,90,140,.55)', 'rgba(128,40,72,.6)', 'rgba(186,70,98,.6)']; /* (CD_HEATH2: the hole's own heather style) */")
edit(SC, "g.closePath(); g.fillStyle = 'rgba(150,40,78,.42)'; g.fill(); } const n = Math.round(10 + r * r * 6);",
         "g.closePath(); if (!ST || ST.fill) { g.fillStyle = ST ? ST.fill : 'rgba(150,40,78,.42)'; g.fill(); } } const n = Math.round((10 + r * r * 6) * (ST ? ST.k : 1));")
# CD_LOOK2 (Neil 20 Dec, his reference 11 'green, pots, Donard, mist'): a clear pale-blue sky warming to cream at the horizon, whiter clouds, the bay's far blue paler; fresher green turf;
# the Mournes' upper slopes plum / maroon heather over a dark blue-green forest band, lit harder on the faces toward the low sun; morning mist lying along the shore on the backdrop card
CO = P('src', 'js', 'gm-course.js')
edit(IDX, "const CD_HEATH2 = true;", "const CD_LOOK2 = true; /* v1.64 (Neil 20 Dec, his reference photo 11: green, pot bunkers, Slieve Donard, sea mist): Course 6's sky clear pale blue to warm cream at the horizon (whiter clouds, a paler far sea), fresher green turf, the Mournes' upper slopes plum-maroon heather over a dark blue-green forest band and lit harder toward the low sun, and morning mist along the shore on the backdrop card. (The pot bunkers' depth and darker sand are in the data: build_cd.py POTS.) false = the v1.61 golden-hour look */\nconst CD_HEATH2 = true;")
edit(CO, "countydown: { sky: [[0, '#7c80a6'], [.1, '#a092a8'], [.2, '#cfaa9e'], [.3, '#ecc49a'], [.42, '#f9d6a2'], [.56, '#fde3b3'], [.75, '#fdebc8'], [1, '#fdf0da']], fog: 0xf1dcb4, g: [1.03, .9, .64],",
         "countydown: { sky: CD_LOOK2 ? [[0, '#7eaad6'], [.2, '#9fc0e0'], [.4, '#c4d6e6'], [.58, '#e2e3df'], [.75, '#f3eadb'], [1, '#faf1e2']] : [[0, '#7c80a6'], [.1, '#a092a8'], [.2, '#cfaa9e'], [.3, '#ecc49a'], [.42, '#f9d6a2'], [.56, '#fde3b3'], [.75, '#fdebc8'], [1, '#fdf0da']], fog: CD_LOOK2 ? 0xebe6d8 : 0xf1dcb4, g: CD_LOOK2 ? [.99, .94, .68] : [1.03, .9, .64], /* (CD_LOOK2) */")
edit(CO, "cloud: ['#fde6cb', 'rgba(124,108,134,.5)', 'rgba(255,204,150,.55)'], sea: [0x3f6f95, 0xecc597] }",
         "cloud: CD_LOOK2 ? ['#fbf7f0', 'rgba(146,156,178,.42)', 'rgba(255,242,222,.5)'] : ['#fde6cb', 'rgba(124,108,134,.5)', 'rgba(255,204,150,.55)'], sea: CD_LOOK2 ? [0x3c6d93, 0xbccbd6] : [0x3f6f95, 0xecc597] }")
edit(SC, "FO = new THREE.Color('#1f3a1c'), MO = new THREE.Color('#5a4535'), TO = new THREE.Color('#665562'), HZ = new THREE.Color('#9d97b5')",
         "FO = new THREE.Color(CD_LOOK2 ? '#294a3e' : '#1f3a1c'), MO = new THREE.Color(CD_LOOK2 ? '#5e3f3f' : '#5a4535'), TO = new THREE.Color(CD_LOOK2 ? '#68505a' : '#665562'), HZ = new THREE.Color(CD_LOOK2 ? '#a5adc4' : '#9d97b5') /* (CD_LOOK2: muted plum-brown heather over a blue-green forest band) */")
edit(SC, "c.multiplyScalar(clamp(.6 + .7 * nv.dot(sd), .42, 1.25));", "c.multiplyScalar(CD_LOOK2 ? clamp(.56 + .78 * nv.dot(sd), .46, 1.25) : clamp(.6 + .7 * nv.dot(sd), .42, 1.25)); /* (CD_LOOK2: harder light and shade on the slopes) */")
edit(SC, "const gl = H - 7; x.fillStyle = '#8b9474'; x.fillRect(0, gl - 6, W, H - gl + 6); /* the shore's low land */",
         "const gl = H - 7; x.fillStyle = '#8b9474'; x.fillRect(0, gl - 6, W, H - gl + 6); /* the shore's low land */ if (CD_LOOK2) { const mg = x.createLinearGradient(0, gl - 20, 0, H); mg.addColorStop(0, 'rgba(238,240,244,0)'); mg.addColorStop(.55, 'rgba(238,240,244,.72)'); mg.addColorStop(1, 'rgba(232,236,240,.6)'); x.fillStyle = mg; x.fillRect(0, gl - 20, W, H - gl + 20); x.fillStyle = 'rgba(244,245,248,.28)'; for (let k = 0; k < 60; k++) { const X = Rn() * W, w = 30 + Rn() * 90, h = 3 + Rn() * 5; x.beginPath(); x.ellipse(X, gl - 9 - Rn() * 8, w, h, 0, 0, 7); x.fill(); } } /* (CD_LOOK2: morning mist lying along the shore) */")
# CD_WIND (Neil 20 Dec 19:26): Course 6's prevailing wind from the south-west (225 deg true: half the holes within 30 deg, the rest evenly anywhere else, as PREVAIL), stronger than elsewhere
# (about 11 mph on average, most holes 6-16, now and then 18-20; gusts up to 4). The same random draws in the same order (each hole's mph then angle roll, the walk's steps, the gusts): only how they map changes, so a room's phones stay in step
CA = P('src', 'js', 'gm-caddie.js')
edit(CA, "const WIND_WALK = { step: 3,", "const CD_WIND = { from: 225, share: .5, mph: r => Math.round(5.5 + 14.5 * Math.pow(r, 1.6)), walk: { step: 3, lo: 4, hi: 20, pull: .25, mid: 11, gust: 4 } }; /* v1.64 (Neil 20 Dec 19:26): Course 6's prevailing wind: from the south-west (225 deg true; half the holes within 30 deg of it, the rest evenly anywhere else), so hole 1 mostly plays downwind (off the mountains up the first fairway) and hole 9 home into it. Each hole's bearing is its data's (meta.bearing_deg: the builder's north-up local Mercator frame, so already true north). Strength: a round's first hole 5.5 + 14.5 r^1.6 mph (the same one roll: average ~11, ~80% 6-16, ~11% 18-20); the hole-to-hole walk pulls toward 11 within 4..20, gusts up to 4. Same random draws, same order: rooms stay in step. Every other course: as before. null = Course 6 as the others */\nconst cdW = cid => !!CD_WIND && CD_ON && cid === 'countydown'; /* (CD_WIND) */\nconst WIND_WALK = { step: 3,")
edit(CA, "  const L = PREVAIL[cid]; let b = PREVAIL_BRG[cid] ? PREVAIL_BRG[cid][n] : null;\n",
         "  const L = PREVAIL[cid]; let b = PREVAIL_BRG[cid] ? PREVAIL_BRG[cid][n] : null;\n  if (cdW(cid)) { const m = typeof CD_HOLES === 'object' && CD_HOLES[n] && CD_HOLES[n].meta; return m && m.bearing_deg != null ? prevailFrom(q, [[CD_WIND.from, CD_WIND.share]], m.bearing_deg) : null; } /* CD_WIND */\n")
edit(CA, "  const W = WIND_WALK; let s = (seed ^ 0x5BD1E995", "  const W = cdW(cid) ? CD_WIND.walk : WIND_WALK; /* (CD_WIND) */ let s = (seed ^ 0x5BD1E995")
edit(CA, ": Math.round(2 + 14 * Math.pow(r(), 2.2));\n  for (let h = h0 + 1; h <= n; h++)", ": cdW(cid) ? CD_WIND.mph(r()) /* (CD_WIND: the same one draw) */ : Math.round(2 + 14 * Math.pow(r(), 2.2));\n  for (let h = h0 + 1; h <= n; h++)")
edit(CA, ": { mph: WIND_CALMER ? Math.round(2 + 14 * Math.pow(R(), 2.2)) : Math.round(4 + R() * 10), ang: R() * 6.283 };",
         ": { mph: cdW(CID) ? CD_WIND.mph(R()) /* (CD_WIND: the same one draw) */ : WIND_CALMER ? Math.round(2 + 14 * Math.pow(R(), 2.2)) : Math.round(4 + R() * 10), ang: R() * 6.283 };")
edit(CA, "if (WIND_WALK && CID !== 'tut') { const W = WIND_WALK, first = NINE.first(CID);", "if (WIND_WALK && CID !== 'tut') { const W = cdW(CID) ? CD_WIND.walk : WIND_WALK /* (CD_WIND) */, first = NINE.first(CID);")
edit(CA, "if (WIND_WALK) g.amp = Math.min(g.amp, WIND_WALK.gust);", "if (WIND_WALK) g.amp = Math.min(g.amp, cdW(CID) ? CD_WIND.walk.gust : WIND_WALK.gust); /* (CD_WIND: up to 4 on Course 6) */")
# CD_WARM1 also in warmOne (a prebuilt next hole drawn once, hidden, culling off): v1.61 covered the other two warm-up draws; this one still drew every instance (a 1.09M-triangle frame while hole 1 loads, warming hole 2)
LO = P('src', 'js', 'gm-loop.js')
edit(LO, "const g = HS.group; g.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { o.frustumCulled = false; off.push(o); } }); cg.visible = false; scene.add(g);\n        try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } finally { renderer.setScissorTest(false); scene.remove(g); cg.visible = cv; for (const o of off) o.frustumCulled = true; } });",
         "const g = HS.group, W1 = CD_WARM1 && g.userData.cdW1 ? [] : null; g.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { o.frustumCulled = false; off.push(o); } if (W1 && o.isInstancedMesh && o.count > 1) { W1.push([o, o.count]); o.count = 1; } }); cg.visible = false; scene.add(g); /* (CD_WARM1, v1.64: here too) */\n        try { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); } finally { renderer.setScissorTest(false); scene.remove(g); cg.visible = cv; for (const o of off) o.frustumCulled = true; if (W1) for (const [o, c] of W1) o.count = c; } });")
print('v1.64 countydown holes 5-9: applied')
