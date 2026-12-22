#!/usr/bin/env python3
"""v1.7x (relabelled at ship): CD_BACK9 (Clover Links, still hidden: CD_PUBLIC false, #countydown links only): holes 10-18, so the course plays 1-18.
Data (tools/countydown/build_cd.py -> src/js/countydown.js), by the rules and sources of holes 1-9: the whole ground from the z20 tiles of the 2021 NI coastal LiDAR (z20_ground.py, now
holes 1-18; holes 1-9's cached tiles are never rewritten, so their ground is unchanged), 0.5-yd greens (CD_FINE), pots dug to LiDAR depth, OSM outlines, the White tees by the card with 3.2 m of box
either side, gorse / marram / heather. New there: HEATH_AT (heather only where each hole's photos show it, as flecks), WALKS / ISLES (13's and 14's mown strips and the straw between them, from
the photos), the pine belt by 14 along the survey's own edge, the stream left of 14's green where the LiDAR has its channel, 18 from its longer 5-m-wide box (TEE_ROOM_AT), inland gaps neither survey covers filled smoothly (they were drawn as sea).
Here: CD_CARD 10-18, CD_GREEN_K 10-18 (Coniferous's shipped slopes, as v1.68), CD_NORTH (10-14 play away from the mountains, at 5-32 deg: a backdrop card of the low farmland north of the course, its
skyline from the Copernicus GLO-30 heights, painted after the photos), #countydown opening on the saved nine's first hole.
Rebuild the data first: python3 tools/countydown/z20_ground.py fetch; ... smooth; python3 tools/countydown/fetch_z20.py; python3 tools/countydown/build_cd.py RAW.js; python3 tools/countydown/pack_cd.py RAW.js src/js/countydown.js. Idempotent."""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = lambda *a: os.path.join(ROOT, *a)
VER = 'v1.94'
def edit(p, a, b, n=1):
    s = open(p, encoding='utf-8').read()
    if b in s: return False
    c = s.count(a); assert c == n, f'{p}: expected {n} of {a[:80]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b)); return True
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); FL = P('src', 'js', 'gm-flags.js'); SC = P('src', 'js', 'gm-scenery.js'); CO = P('src', 'js', 'gm-course.js')
cd = open(P('src', 'js', 'countydown.js'), encoding='utf-8').read()
assert '"18":{"HOLE":{"n":18' in cd and '"north":{' in cd, 'rebuild src/js/countydown.js: see the docstring'

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", f"BUILD = '{VER}'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# CD_CARD: 10-18 (the club's Championship card, White tees)
C = {10: (3, 188, 18), 11: (4, 430, 8), 12: (5, 478, 16), 13: (4, 423, 2), 14: (3, 202, 12), 15: (4, 454, 4), 16: (4, 318, 14), 17: (4, 416, 10), 18: (5, 548, 6)}
s = open(HO, encoding='utf-8').read(); m = re.search(r"const CD_CARD = \[(.*?)\];", s); assert m, 'CD_CARD not found'
if '{ n: 18,' not in m.group(1):
    s = s[:m.end(1)] + ', ' + ', '.join(f"{{ n: {n}, par: {p}, yds: {y}, hcp: {h} }}" for n, (p, y, h) in C.items()) + s[m.end(1):]; open(HO, 'w', encoding='utf-8').write(s)
edit(HO, "const k = CD_M[1] ? HOLES.findIndex(h => h.n === +CD_M[1]) : 0; return k >= 0 ? k + 1 : 1; } /* CD_ON */",
         "const k = CD_M[1] ? HOLES.findIndex(h => h.n === +CD_M[1]) : NINE.first(CID) - 1; return k >= 0 ? k + 1 : 1; } /* CD_ON */ /* (CD_BACK9: 18 holes now, so #countydown is the saved nine's first hole) */")

# CD_GREEN_K: 10-18, by v1.68's rule on the fine ground (Coniferous's shipped median 1.85% / steepest tenth 3.95%, same sampler; never above 1)
GK = {10: 1, 11: 1, 12: .9, 13: .75, 14: .81, 15: .96, 16: .8, 17: .77, 18: .74}   # (re-tuned on the yardage-book outlines)
s = open(FL, encoding='utf-8').read(); m = re.search(r"const CD_GREEN_K = \{([^}]*)\};", s); assert m, 'CD_GREEN_K not found'
keep = [x.strip() for x in m.group(1).split(',') if x.strip() and int(x.split(':')[0]) < 10]
keep = ['7: .476' if x.startswith('7:') else x for x in keep]   # (Neil 21 Dec 18:52 'Hole 7 bring back some slope', then 22:13 'Go to 40.5?': 40.5% of the real slope (.476 x .85), was 38%)
new = ', '.join(keep + [f'{k}: {str(v).lstrip("0")}' for k, v in sorted(GK.items())])
if m.group(1).strip() != new: s = s[:m.start(1)] + ' ' + new + ' ' + s[m.end(1):]; open(FL, 'w', encoding='utf-8').write(s)

# CD_NORTH
edit(IDX, "const CD_BACK = true;", "const CD_NORTH = true; /* CD_BACK9 (Neil 21 Dec, 'build holes 10-18'): Clover Links' holes 10-14 play away from the mountains: a second backdrop card ahead of them, the low green farmland to the north (hedgerows, farms, caravans, two pairs of silos, a wind turbine off to the left, dunes and pale far hills to the right). Its skyline is the data's (LAB.north: Copernicus heights, every degree of bearing, from that hole). One draw, 128 tris. false = the open horizon there */\nconst CD_BACK = true;")
NORTH = r"""function cdNorth() { /* CD_NORTH: the farmland north of the course (Clover Links 10-14), into HS with the hole: one arc of card at R yd round the hole's middle; every height is an angle from the eye at the hole's middle, so the hills stand as high as they do there. Painted after Neil's drone photos: a hazy blue far range on the left, the patchwork hill and its hedgerows, the wooded knoll, pale hills running out to the right; pre-hazed, no fog, no ink */
  const d = AUGD, Q = d.LAB.north, M = d.LAB.mourne, R = 1440, brg = M.brg || 0, cv = d.PIN ? (d.PIN[1] ?? d.PIN.v ?? 300) / 2 : 150, eye = 1.6, a0 = Math.max(Q.a[0], brg - 72), a1 = Math.min(Q.a[1], brg + 78), yb = Math.min(d.hFar ?? 0, 0) - 5, W = 3072, H = 256, eT = 3.4, T = e => Math.tan(e * Math.PI / 180) * R + eye, top = T(eT);
  const pc = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); let sd = 4177 + d.HOLE.n; const Rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, pick = A => A[Math.floor(Rn() * A.length)]; x.lineJoin = x.lineCap = 'round';
    const ppd = W / (a1 - a0), px = a => (a - a0) * ppd, py = e => H - (T(e) - yb) / (top - yb) * H, dpy = H / (top - yb) * R * Math.PI / 180; /* (dpy: px per degree of height) */
    const at = (k, a) => { const E = Q.el[k], f = Math.max(0, Math.min(E.length - 1.001, a - Q.a[0])), i = f | 0; return (E[i] * (1 - f + i) + E[i + 1] * (f - i)) / 100; };
    const mix = (h, k) => { const n = parseInt(h.slice(1), 16), t = [226, 224, 208], v = [n >> 16, n >> 8 & 255, n & 255].map((q, i) => Math.round(q + (t[i] - q) * k)); return 'rgb(' + v + ')'; }; /* toward the warm haze */
    const hz = X => .03 + .46 * Math.pow(X / W, 1.8); /* (the haze thickens to the right, toward the light) */
    const land = (k, col, wob) => { x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) x.lineTo(X, py(at(k, a0 + X / ppd) + wob * (Math.sin(X * .05) + .6 * Math.sin(X * .131 + 2)))); x.lineTo(W, H); x.closePath(); x.fillStyle = col; x.fill(); };
    const lg = (A, B, k0, k1) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, mix(A, k0)); g.addColorStop(1, mix(B, k1)); return g; };
    const asp = ppd / dpy, bush = (X, y, r, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(X, y, Math.max(.9, r * 1.2 * asp), r, 0, 0, 7); x.fill(); }; /* (asp: the canvas has ~3 x the pixels per degree up as across; r is in pixels up) */
    land(2, lg('#7189a0', '#a3ae98', .05, .55), .004);
    /* the middle hills: fields in strips that follow the rise, each cut into plots, hedges between them */
    land(1, lg('#7f9f58', '#a3ab80', .06, .6), .006); x.save(); x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) x.lineTo(X, py(at(1, a0 + X / ppd))); x.lineTo(W, H); x.closePath(); x.clip();
    const field = ['#87a85a', '#7a9c50', '#93b063', '#a5b66c', '#c2b67c', '#6f9150', '#9cae62', '#b7a878'], hedge = ['#3f5a35', '#4a653b', '#38522f'];
    const strips = (k, n, lo) => { for (let r = 0; r < n; r++) { let X = -Rn() * 60; while (X < W) { const w = 44 + Rn() * 90, h = Math.max(.12, at(k, a0 + (X + w / 2) / ppd) - lo), f0 = r / n, f1 = (r + 1) / n, y = (q, f) => py(lo + h * (1 - f) * 1) + 1.5 * Math.sin(q * .03 + r), k2 = hz(X); x.fillStyle = mix(pick(field), k2); x.beginPath(); x.moveTo(X, y(X, f0)); x.lineTo(X + w, y(X + w, f0)); x.lineTo(X + w - 5, y(X + w, f1)); x.lineTo(X - 5, y(X, f1)); x.closePath(); x.fill();
        for (let q = X; q < X + w; q += 1.9) if (Rn() < .85) bush(q, y(q, f0), 1.5 + Rn() * 1.6, mix(pick(hedge), k2 + .06)); for (let g = 0; g < 1; g += .16) bush(X - 5 * g, y(X, f0) + (y(X, f1) - y(X, f0)) * g, 1.6 + Rn(), mix(pick(hedge), k2 + .06)); if (Rn() < .4) { const cx = X + Rn() * w, m = 2 + Rn() * 7; for (let j = 0; j < m; j++) bush(cx + j * 2.2, y(cx, f0) - 2, 3.5 + Rn() * 4, mix(pick(hedge), k2)); } X += w; } } };
    strips(1, 6, -.25); x.restore();
    for (let X = 0; X < W; X += 1.8 + Rn() * 7) if (Rn() < .6) bush(X, py(at(1, a0 + X / ppd)) - .8, 2 + Rn() * 3.6, mix(pick(hedge), hz(X) + .1)); /* the hedge along the skyline */
    /* the wind turbine, off to the left */
    { const a = -.5, X = px(a), g = py(Math.max(at(1, a), at(2, a))), h = .62 * dpy; if (X > 20) { x.strokeStyle = 'rgba(246,246,242,.95)'; x.lineWidth = 1.7; x.beginPath(); x.moveTo(X, g + 2); x.lineTo(X, g - h); x.stroke(); x.lineWidth = 1.3; for (const t of [.35, 2.44, 4.54]) { x.beginPath(); x.moveTo(X, g - h); x.lineTo(X + Math.sin(t) * h * .42, g - h - Math.cos(t) * h * .42); x.stroke(); } } }
    /* the near land: lower fields, copses, then the houses, caravans and silos at their bearings */
    land(0, lg('#6f9150', '#929b70', .04, .5), .008); x.save(); x.beginPath(); x.moveTo(0, H); for (let X = 0; X <= W; X += 3) x.lineTo(X, py(at(0, a0 + X / ppd))); x.lineTo(W, H); x.closePath(); x.clip(); strips(0, 3, -.5); x.restore();
    for (const [a, e, van, w] of Q.houses) { if (a < a0 + 1 || a > a1 - 1) continue; const X = px(a), k = hz(X) * .5, ww = Math.max(6, w * ppd * 1.15), h = Math.max(5, e * dpy * (van ? .62 : 1)), b = py(Math.min(at(0, a) - .12, .05)) + 3 + Rn() * 6; x.fillStyle = mix(van ? '#f2f1ec' : pick(['#efe9dc', '#e4dccb', '#f4f0e6', '#cfa78c']), k); x.fillRect(X - ww / 2, b - h, ww, h); x.fillStyle = 'rgba(96,104,118,.35)'; x.fillRect(X + ww * .2, b - h, ww * .3, h);
      if (!van) { x.fillStyle = mix(pick(['#6d737c', '#7c828a', '#9a5a48']), k); x.beginPath(); x.moveTo(X - ww / 2 - 1, b - h + .4); x.lineTo(X - ww * .28, b - h - h * .55); x.lineTo(X + ww * .28, b - h - h * .55); x.lineTo(X + ww / 2 + 1, b - h + .4); x.closePath(); x.fill(); } }
    for (const [a, e] of Q.silos) { if (a < a0 + 1 || a > a1 - 1 || e < 1) continue; const X = px(a), b = py(-.05) + 4, h = Math.min(e, 1.5) * dpy * .8, w = 5.5; x.fillStyle = '#8f9187'; x.fillRect(X - w / 2, b - h, w, h); x.fillStyle = '#b9b9ac'; x.fillRect(X - w / 2, b - h, w * .35, h); x.fillStyle = '#6f7270'; x.fillRect(X - w / 2 - .8, b - h - 2, w + 1.6, 3); }
    /* the dark trees along the foot, thinning to dune scrub on the right */
    for (let r = 0; r < 2; r++) for (let X = 0; X < W; X += 2.6 + Rn() * 4.4) { const a = a0 + X / ppd, cl = .5 + .5 * Math.sin(X * .011 + r * 2) + .3 * Math.sin(X * .037), b = py(-.18 - r * .12); if (cl < .35 && r === 0) continue; const rr = (8 + Rn() * 11) * (r ? .8 : .6 + .7 * cl) * (a > brg + 25 ? .6 : 1); bush(X, b - rr * .5, rr, mix(pick(['#33492c', '#3c5532', '#2f4329', '#48603a']), hz(X) * .7)); bush(X - rr * .35 * asp, b - rr, rr * .5, mix('#56703f', hz(X) * .7)); }
    /* the pine belt by 14, from the holes that see it from far off */
    for (const [a, e] of Q.pines) { if (a < a0 + 1 || a > a1 - 1) continue; const X = px(a), t = py(Math.min(e, 2.6)), b = py(-.3), r = Math.max(8, (b - t) * .34), k = hz(X) * .45; x.fillStyle = mix('#3d3a2c', k); x.fillRect(X - .5, t + r, 1, b - t - r); bush(X, t + r * .9, r, mix(pick(['#2b3d27', '#324630', '#27371f']), k)); bush(X - r * .4 * asp, t + r * .55, r * .55, mix('#4b6138', k)); }
    { const g = x.createLinearGradient(0, py(.35), 0, H); g.addColorStop(0, 'rgba(238,236,224,0)'); g.addColorStop(1, 'rgba(236,234,222,.26)'); x.fillStyle = g; x.globalCompositeOperation = 'source-atop'; x.fillRect(0, 0, W, H); } /* the evening haze lying low */
    { const f = x.createLinearGradient(0, 0, W, 0); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(.03, 'rgba(0,0,0,0)'); f.addColorStop(.95, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = f; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; } /* its ends fade into the sky */
    return c; };
  const tex = new THREE.CanvasTexture(pc()); tex.anisotropy = 4; memFree(tex, pc, true); /* (this hole's own picture: freed with it) */
  const N = 64, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const t = (a0 + (a1 - a0) * i / N - brg) * Math.PI / 180, X = Math.sin(t) * R, Z = -(cv + Math.cos(t) * R); pos.push(X, yb, Z, X, top, Z); uv.push(i / N, 0, i / N, 1); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.frustumCulled = false; m.userData.ink = false; m.name = 'cdNorth'; HS.add(m); }
"""
s = open(SC, encoding='utf-8').read()
if 'function cdNorth() {' in s: s2 = re.sub(r"function cdNorth\(\) \{.*?HS\.add\(m\); \}\n", lambda _: NORTH, s, count=1, flags=re.S)
else: a = "function cdMourne() { /* CD_BACK:"; assert s.count(a) == 1; s2 = s.replace(a, NORTH + a)
if s2 != s: open(SC, 'w', encoding='utf-8').write(s2)
if "/* CD_NORTH */" not in open(CO, encoding="utf-8").read(): edit(CO, "if (CD_BACK && AUGD.LAB && AUGD.LAB.mourne) cdMourne(); }", "if (CD_BACK && AUGD.LAB && AUGD.LAB.mourne) cdMourne(); if (CD_NORTH && AUGD.LAB && AUGD.LAB.north) cdNorth(); /* CD_NORTH */ }")
edit(CO, "if (NO_DOMES && !K) outer.material.fog = false;", "if (NO_DOMES && (!K || (CD_NORTH && AUGD.LAB && AUGD.LAB.north))) outer.material.fog = false; /* (CD_NORTH: the grass runs on to the farmland card's foot; the haze left a pale strip between them) */")
# the Hunt's ring of street trees (buildScenery: every hole with a lake) ahead on the holes with the farmland card stood in front of the fields: there it is low dune scrub and dark gorse instead, as in Neil's photos (same crowns, same draw)
edit(SC, "      crowns.push({ p: new THREE.Vector3(x, lerp(AUGD.hAt(x, -z), AUGD.hFar, smooth(20, 380, E(x, z))) - .2 * r, z), s: new THREE.Vector3(r * (1 + Rk() * .25), r * (hk + Rk() * .2), r), c: tc[(Rk() * tc.length) | 0] }); }",
         "      crowns.push({ p: new THREE.Vector3(x, lerp(AUGD.hAt(x, -z), AUGD.hFar, smooth(20, 380, E(x, z))) - .2 * r, z), s: new THREE.Vector3(r * (1 + Rk() * .25), r * (hk + Rk() * .2), r), c: tc[(Rk() * tc.length) | 0] });\n      if (CD_NORTH && AUGD.LAB && AUGD.LAB.north && Math.abs(Math.atan2(x - HB.cx, HB.cz - z)) < 1.35) { const o = crowns[crowns.length - 1], q = (o.s.x * 7.3) % 1; o.s.y *= .34; o.p.y += .1 * r; o.s.x *= 1.15; o.c = q < .62 ? ['#46502c', '#3d4828', '#525c34'][(q * 30 | 0) % 3] : ['#a59a62', '#8f8a56', '#b3a76e'][(q * 30 | 0) % 3]; } } /* CD_NORTH: low dune scrub and gorse, under the farmland */")
# the seafront's Ferris wheel on the mountains' card (15-18: the data's LAB.mourne.wheel), each such hole its own picture
edit(SC, "(CD_BLD9 ? ':b' + CD_BLD9 : '') : ''), W = 2048, H = 320,", "(CD_BLD9 ? ':b' + CD_BLD9 : '') : '') + (M.wheel ? ':w' + M.wheel.join() : ''), W = 2048, H = 320,")
edit(SC, "    const [t0, t1] = M.town || [a0, a0];", "    if (M.wheel) { const ppd = W / (a1 - a0), rx = M.wheel[1] / 2 * ppd, ry = ty(M.wheel[1]) * (H - 16) / 2, X = px(M.wheel[0]), Y = gl - ry - 3; x.strokeStyle = 'rgba(250,250,248,.95)'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, 7); x.stroke(); x.lineWidth = .55; for (let k = 0; k < 10; k++) { const t = k * .6283; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(t) * rx, Y + Math.sin(t) * ry); x.stroke(); } x.lineWidth = 1; x.beginPath(); x.moveTo(X - rx * .5, gl + 1); x.lineTo(X, Y); x.lineTo(X + rx * .5, gl + 1); x.stroke(); } /* the white Ferris wheel on the seafront (Neil's 15-18 photos) */\n    const [t0, t1] = M.town || [a0, a0];")
# the name (Neil 21 Dec): Clover Links wherever a player sees it (the course stays hidden: CD_PUBLIC false)
s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"const CD_NAME = '[^']*'; /\* a stand-in: Neil picks the name and draws the crest", "const CD_NAME = 'Clover Links'; /* (Neil's name, 21 Dec; his crest", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)
# CD_NEAR: the near buildings
NEAR = r"""function cdNear() { /* CD_NEAR (Neil 21 Dec): the buildings close by, as plain solid shapes on the LiDAR ground: 18's long white building with its terracotta hipped roof, the white cottage right of it, the green shed; 17's houses along the lane. No names, signs or flags. One coloured mesh and its ink outline: 2 draws */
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
"""
s = open(SC, encoding='utf-8').read()
if 'function cdNear() {' in s: s2 = re.sub(r"function cdNear\(\) \{.*?side: CD_NEAR_INK, fog: true \}\)\); \}\n", lambda _: NEAR, s, count=1, flags=re.S)
else: a = "function cdNorth() { /* CD_NORTH:"; assert s.count(a) == 1; s2 = s.replace(a, NEAR + a)
if s2 != s: open(SC, 'w', encoding='utf-8').write(s2)
edit(IDX, "const CD_NORTH = true;", "const CD_NEAR = true, CD_NEAR_INK = 1; /* CD_NEAR (Neil 21 Dec): the buildings close to Clover Links' 17th and 18th as solid shapes in the hole (the data's LAB.near); CD_NEAR_INK: the outline's faces, BackSide (1) once mirrored. false = none, only the distant card's */\nconst CD_NORTH = true;")
edit(CO, "if (CD_NORTH && AUGD.LAB && AUGD.LAB.north) cdNorth(); /* CD_NORTH */", "if (CD_NORTH && AUGD.LAB && AUGD.LAB.north) cdNorth(); /* CD_NORTH */ if (CD_NEAR && AUGD.LAB && AUGD.LAB.near) cdNear(); /* CD_NEAR */")
# CD_WILD: 17's mid-fairway bunker: its low islands of marram and the ragged lip painted into the sand (the 3D tufts only show near by)
WILD = r"""function cdWildPaint(g, X, Y, ppy) { /* CD_WILD (Neil's h17/05-08): low brown-green islands of marram in 17's big shallow bunker, with their shade, and a low ragged dark lip along its left and far edges; its own seeded draws */
  const W = AUGD.LAB.wild, R = rng(1720), P = W.poly, cu = P.reduce((a, p) => a + p[0], 0) / P.length, cv = P.reduce((a, p) => a + p[1], 0) / P.length, C = ['#6d6a3c', '#7f7a47', '#5c5c34', '#8f8650', '#4f5230']; g.save(); g.lineCap = 'round';
  for (const [u, v, r] of W.isl) { g.beginPath(); for (let k = 0; k <= 14; k++) { const t = k / 14 * 6.283, q = r * (.78 + .3 * R()), x = X(u + Math.cos(t) * q), y = Y(v + Math.sin(t) * q); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.save(); g.translate(.25 * ppy, .3 * ppy); g.fillStyle = 'rgba(92,72,44,.38)'; g.fill(); g.restore(); g.fillStyle = '#666339'; g.fill();
    for (let i = 0; i < r * r * 26; i++) { const t = R() * 6.283, q = Math.sqrt(R()) * r * 1.08, x = X(u + Math.cos(t) * q), y = Y(v + Math.sin(t) * q); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .4) * .5 * ppy, y - (.25 + R() * .5) * ppy); g.lineWidth = 1.2; g.strokeStyle = C[(R() * C.length) | 0]; g.stroke(); } }
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], mu = (a[0] + b[0]) / 2 - cu, mv = (a[1] + b[1]) / 2 - cv, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (-mu * .75 + mv * .35 < 1.5) continue; for (let t = 0; t < L; t += .16) { const u = a[0] + (b[0] - a[0]) * t / L + (R() - .5) * .9, v = a[1] + (b[1] - a[1]) * t / L + (R() - .5) * .9; g.beginPath(); g.moveTo(X(u), Y(v)); g.lineTo(X(u) + (R() - .4) * .5 * ppy, Y(v) - (.2 + R() * .5) * ppy); g.lineWidth = 1.3; g.strokeStyle = C[(R() * C.length) | 0]; g.stroke(); } } g.restore(); }
"""
s = open(SC, encoding='utf-8').read()
if 'function cdWildPaint(' in s: s2 = re.sub(r"function cdWildPaint\(.*?g\.restore\(\); \}\n(?=function)", lambda _: WILD, s, count=1, flags=re.S)
else: a = "function cdHeathPaint(g, X, Y, ppy) {"; assert s.count(a) == 1; s2 = s.replace(a, WILD + a)
if s2 != s: open(SC, 'w', encoding='utf-8').write(s2)
edit(CO, "  // tree shadows (hatched)\n", "  if (CD_ON && AUGD && AUGD.course === 'countydown' && AUGD.LAB && AUGD.LAB.wild) cdWildPaint(g, X, Y, ppy); /* CD_WILD */\n  // tree shadows (hatched)\n")
print(VER, 'CD_BACK9: applied')
# CD_HEDGE (Neil 21 Dec 23:14, pick B for 17's lane hedge): bush kind 8, the gorse's own three lumps in leafier greens, no yellow bloom. Runs only where a hole's data names kind 8 (17's); every other bush draws from the same random numbers as before
edit(SC, "if (k0 === 7) { if (!CD_GORSE) continue; const GO = [", "if (k0 === 7 || k0 === 8) { if (!CD_GORSE) continue; const GO = k0 === 8 ? ['#2f4a22', '#365428', '#2a431f', '#3d5d2c', '#324f25', '#446630'] /* CD_HEDGE */ : [")
edit(SC, "      if (R() < .6) { const nb = 2 + Math.floor(R() * 2), y0 = lowAt(u, v, 1) - .1;", "      if (k0 === 7 && R() < .6) { const nb = 2 + Math.floor(R() * 2), y0 = lowAt(u, v, 1) - .1;")
# CD_HEDGE_CLEAR: the hedge stands 6-10 yd high, over the camera: a ball in or behind it showed nothing but leaves. Its bushes step aside as the trees in the way do (_blk, by id): one the camera is in or brushing, one between the camera and the ball, and, with the
# ball in the hedge, those along the first 22 yd of the shot's line. Not drawn, so never a draw or triangle more; nothing runs on a hole without kind 8
edit(SC, "  for (const [u, v, a, b, rot, k0, h] of I.isl) { if (BUILD_TSLICE", "  let hedN = 0; /* CD_HEDGE_CLEAR */ for (const [u, v, a, b, rot, k0, h] of I.isl) { const hid = k0 === 8 ? 1e5 + hedN++ : undefined; if (BUILD_TSLICE")
edit(SC, "c: C(GO[Math.floor(R() * GO.length)]), r: rr }); links.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc.clone().addScalar(.14)), r: rr }); }", "c: C(GO[Math.floor(R() * GO.length)]), r: rr, tid: hid }); links.push({ p: lp, m: new THREE.Matrix4().compose(lp, lq, sc.clone().addScalar(.14)), r: rr, tid: hid }); }")
edit(CO, "< t.r + .8 && segY < top + .5 && t !== PLAN_TREE) _blk.add(i); } } /* never hide the tree you're about to hit */", "< t.r + .8 && segY < top + .5 && t !== PLAN_TREE) _blk.add(i); } /* never hide the tree you're about to hit */ if (CD_HEDGE_CLEAR && !MENU.on && !FLY.on) cdHedgeBlk(cx0, cy0, cz0, bx, by, bz); }")
edit(CO, "function cullGroup(C, lod, occOn) {", """const CD_HEDGE_CLEAR = { ahead: 22 }; /* 17's tall hedge steps aside for the camera (see cdHedgeBlk); null = it stands in the way */
function cdHedgeBlk(cx, cy, cz, bx, by, bz) { const I = AUGD && AUGD.LAB && AUGD.LAB.islands; if (!I || !I.isl) return; const H = I.hed || (I.hed = I.isl.filter(x => x[5] === 8).map(([u, v, a, b, r, k, h]) => [u, -v, Math.max(a, b), groundHeight(u, v) + h * 1.05])); if (!H.length) return;
  const dx = bx - cx, dz = bz - cz, L = Math.hypot(dx, dz) || 1e-3, inH = H.some(q => Math.hypot(q[0] - bx, q[1] - bz) < q[2] + 1.5), far = 1 + (inH ? CD_HEDGE_CLEAR.ahead / L : 0);
  for (let i = 0; i < H.length; i++) { const [x, z, a, top] = H[i]; if (cy < top + 1 && Math.hypot(x - cx, z - cz) < a + 1.5) { _blk.add(1e5 + i); continue; } const k = clamp(((x - cx) * dx + (z - cz) * dz) / (L * L), 0, far), w = k > 1 ? 1.5 : .8; if (Math.hypot(cx + dx * k - x, cz + dz * k - z) < a + w && cy + (by - cy) * Math.min(1, k) < top + .5) _blk.add(1e5 + i); } } /* (CD_HEDGE_CLEAR) */
function cullGroup(C, lod, occOn) {""")
