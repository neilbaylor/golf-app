#!/usr/bin/env python3
"""v1.68: CD_FINE (Course 6, hidden: #countydown links only). Neil 20 Dec 20:06-20:07: 'Add finer ground just where it matters ... Just do the greens.'
Every course's ground is a 2-yd heightfield (H.d = 2), so a green's small humps were smoothed away. Each Course 6 green (holes 1-9), its fringe and a few yards of collar now get a
0.5-yd height grid from the same 2021 NI LiDAR service (the z20 tiles over the greens: the z17 / z18 tiles the 2-yd ground came from are LERC-packed to +-0.1 m in 5.6 / 2.8 m blocks,
which flattens a green to one level per block; at z20 a block is ~0.7 m, so each holds its own height to about a centimetre). The data (tools/countydown/build_cd.py, GF_ON) is the fine
ground MINUS the 2-yd grid's own bilinear height, faded to nothing from 2.6 yd (the fringe's edge) to 5.5 yd off the green and short of any bunker, so the 2-yd ground is untouched and the
join has no step: terrainH adds it under the green's relief scaling (CD_GREEN_K x SOFT_SLOPES gk), so ball physics, the putt read / break arrows, the caddie's read and the pin-slope rule
all use the fine ground. The drawn green: one 0.5-yd mesh per hole over the grid plus 2.5 yd (CD_FINE.edge), its heights groundHeight's own, drawn while the camera is within
CD_FINE.near yd of it (the ground tiles under it are lowered out of sight in the ground shader then: gcut); further off the 2-yd tiles draw it as before (no added triangles in the far
views). The ground is unlit, so the humps get a faint relief light on that mesh only (CD_FINE.shade: the fine surface's own high-pass slope toward the sun, faded with the grid's
weight and by distance: CD_FINE_LIGHT, off (null) until Neil decides). The cup drapes onto it (CUP_DRAPE). CD_GREEN_K re-tuned on the fine ground to Coniferous's shipped slopes on the same sampler.
Rebuild the data first: python3 tools/countydown/fetch_z20.py; python3 tools/countydown/build_cd.py src/js/countydown.js. Idempotent: each edit is skipped when its result is already there."""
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
IDX = P('src', 'index.html'); HO = P('src', 'js', 'gm-holes.js'); FL = P('src', 'js', 'gm-flags.js'); CO = P('src', 'js', 'gm-course.js'); SC = P('src', 'js', 'gm-scenery.js')
cd = open(P('src', 'js', 'countydown.js'), encoding='utf-8').read()
assert '"GF":{' in cd and '"w64":' in cd, 'rebuild src/js/countydown.js: python3 tools/countydown/fetch_z20.py; python3 tools/countydown/build_cd.py src/js/countydown.js'

s = open(IDX, encoding='utf-8').read(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.68'", s, count=1)
if s2 != s: open(IDX, 'w', encoding='utf-8').write(s2)

# CD_GREEN_K: each green's relief scale on the fine ground (x SOFT_SLOPES' gk .85), so its median and steepest tenth sit about Coniferous's shipped 1.85% / 3.95% (the same sampler:
# a 2-yd lattice over the green, slope over +-1 yd of groundHeight); the scale is the geometric middle of the two ratios, never above 1 (hole 3, already under both, keeps its own)
GK = {1: .75, 2: .57, 4: .91, 5: .72, 6: .54, 7: .45, 8: .86, 9: .73}
s = open(FL, encoding='utf-8').read(); m = re.search(r"const CD_GREEN_K = \{([^}]*)\};", s)
assert m, 'CD_GREEN_K not found'
new = ', '.join(f'{k}: {str(v).lstrip("0")}' for k, v in sorted(GK.items()))
if m.group(1).strip() != new: s = s[:m.start(1)] + ' ' + new + ' ' + s[m.end(1):]; open(FL, 'w', encoding='utf-8').write(s)
edit(FL, "const RIV_GREEN_K = {", "const CD_FINE = { on: true, near: 60, band: 15, edge: 2.5, step: .5, drop: .6 }; /* v1.68 CD_FINE (Neil 20 Dec 20:06, 'Add finer ground just where it matters ... Just do the greens'): Course 6's greens, fringes and a few yards of collar on a 0.5-yd LiDAR grid (the data's GF: the fine ground minus the 2-yd grid, faded out by 5.5 yd off the green), in terrainH under the relief scaling, so physics, reads and pins use it. Drawn by one step-yd mesh over the grid + edge yd while the camera is within near yd of it (the tiles under it dropped drop yd in the ground shader, gcut). on: false = as v1.66 (tests flip it before a hole builds) */\nconst CD_FINE_LIGHT = null; /* v1.68, for Neil to decide (a look change): the ground is unlit, so the fine greens' humps barely show; { shade: 7, hp: 7, smax: .2, band: 15 } gives CD_FINE's green mesh a faint relief light: the fine surface's high-pass (two box passes of hp cells) slope toward the sun x shade, at most smax, faded with the grid's weight and over CD_FINE.band yd of distance. null = no light (the mesh draws exactly as the tiles would) */\nconst RIV_GREEN_K = {")

# the data: decode each Course 6 hole's GF into AUGD.GFD
edit(HO, "function aug16Feed(F, r0) {", "function cdFineDec(G) { /* CD_FINE: a green's fine grid out of its data: the residual (yd) row by row as int8 steps from the cell before (-128, then an int16 LE step, for a big one), and its weight every wk cells (0-255) */\n  const raw = atob(G.b64), a = new Float32Array(G.nu * G.nv); let k = 0; for (let j = 0; j < G.nv; j++) { let acc = 0; for (let i = 0; i < G.nu; i++) { let x = raw.charCodeAt(k++); if (x === 128) { x = raw.charCodeAt(k) | raw.charCodeAt(k + 1) << 8; if (x & 0x8000) x -= 0x10000; k += 2; } else if (x > 127) x -= 256; acc += x; a[j * G.nu + i] = acc * G.q; } }\n  const rw = atob(G.w64), w = new Float32Array(G.wnu * G.wnv); for (let i = 0; i < w.length; i++) w[i] = rw.charCodeAt(i) / 255;\n  return { u0: G.u0, v0: G.v0, d: G.d, nu: G.nu, nv: G.nv, a, u1: G.u0 + (G.nu - 1) * G.d, v1: G.v0 + (G.nv - 1) * G.d, wk: G.wk, wnu: G.wnu, wnv: G.wnv, w }; }\nfunction aug16Feed(F, r0) {")
edit(HO, "realName: j.realName || null,", "realName: j.realName || null, GF: j.GF || null, /* CD_FINE: the green's fine grid (Course 6) */")
edit(HO, "relief, RW, ring11", "relief, RW, GFD: CD_FINE && CD_FINE.on && d.course === 'countydown' && d.GF ? cdFineDec(d.GF) : null, /* CD_FINE: the green's fine grid */ ring11")

# the ground: the fine residual under the relief scaling (every caller of terrainH / groundHeight: physics, the read, the caddie, the pins, the drawn ground)
edit(CO, "let h = AUGD.relief(u, v, AUGD.hAt(u, v));", "let h = AUGD.relief(u, v, AUGD.GFD ? AUGD.hAt(u, v) + cdFineAt(AUGD.GFD, u, v) : AUGD.hAt(u, v)); /* CD_FINE */")
edit(CO, "function terrainH(u, v) {", """function cdFineAt(g, u, v) { if (u <= g.u0 || u >= g.u1 || v <= g.v0 || v >= g.v1) return 0; const x = (u - g.u0) / g.d, y = (v - g.v0) / g.d, i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * g.nu + i, a = g.a; return (a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + g.nu] * (1 - fx) + a[k + g.nu + 1] * fx) * fy; } /* CD_FINE: the green's fine ground over the 2-yd grid (0 off its grid; the grid's own edge is 0) */
function cdFineW(g, u, v) { const x = clamp((u - g.u0) / (g.d * g.wk), 0, Math.max(0, g.wnu - 1.001)), y = clamp((v - g.v0) / (g.d * g.wk), 0, Math.max(0, g.wnv - 1.001)), i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * g.wnu + i, w = g.w, i1 = i + 1 < g.wnu ? 1 : 0, j1 = j + 1 < g.wnv ? g.wnu : 0; return (w[k] * (1 - fx) + w[k + i1] * fx) * (1 - fy) + (w[k + j1] * (1 - fx) + w[k + j1 + i1] * fx) * fy; } /* CD_FINE: the grid's weight (1 on the green and fringe, 0 by 5.5 yd off and near the sand) */
function cdFineMat(src) { /* CD_FINE: the green mesh's material: the hole ground's own shader and uniform objects (map, green art, tint, fog and morph follow it), its own gcut (off) and, with CD_FINE_LIGHT, the relief light (gsh x gshK); null if the shader text isn't the expected one */
  const vs = src.vertexShader, fs = src.fragmentShader; if (!vs.includes('void main(){') || !fs.includes('varying vec2 vUv;') || !fs.includes('gl_FragColor=vec4(c,1.0);')) return null;
  const Lt = !!CD_FINE_LIGHT, U = Object.assign({}, src.uniforms, { gcut: { value: new THREE.Vector4(0, 0, 0, 0) } }, Lt ? { gshK: { value: 1 } } : {}), m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: Lt ? vs.replace('void main(){', 'attribute float gsh; uniform float gshK; varying float vS; void main(){ vS=gsh*gshK;') : vs, fragmentShader: Lt ? fs.replace('varying vec2 vUv;', 'varying float vS; varying vec2 vUv;').replace('gl_FragColor=vec4(c,1.0);', 'c*=1.0+vS; gl_FragColor=vec4(c,1.0);') : fs }); /* (CD_FINE_LIGHT: the relief light; without it the hole ground's own shader text) */
  THREE.Material.prototype.copy.call(m, src); m.defines = Object.assign({}, src.defines); m.extensions = Object.assign({}, src.extensions); return m; }
function* cdFineMeshG(cm) { /* CD_FINE: the green's step-yd mesh over its fine grid + edge yd, laid out as a ground tile (a PlaneGeometry grid turned flat: CUP_DRAPE drapes the cup on it), heights groundHeight's own */
  const g = AUGD.GFD, s = CD_FINE.step, E = CD_FINE.edge, ua = g.u0 - E, va = g.v0 - E, nx = Math.round((g.u1 - g.u0 + 2 * E) / s), ny = Math.round((g.v1 - g.v0 + 2 * E) / s), Wr = nx * s, Hr = ny * s, cu = ua + Wr / 2, cv = va + Hr / 2, W = MAP.U1 - MAP.U0, Hh = MAP.V1 - MAP.V0;
  const mat = cdFineMat(cm); if (!mat) return; const geo = planeTA(Wr, Hr, nx, ny), pa = geo.attributes.position, uv = geo.attributes.uv, n1 = nx + 1, N = n1 * (ny + 1), HC = new Float32Array(N), T = CD_FINE_LIGHT ? new Float32Array(N) : null, GS = CD_FINE_LIGHT ? new Float32Array(N) : null;
  for (let t = 0; t <= ny; t++) { const v = va + (ny - t) * s; for (let i = 0; i <= nx; i++) { const k = t * n1 + i, u = ua + i * s, h = groundHeight(u, v); pa.setZ(k, h); HC[k] = h; if (T) T[k] = terrainH(u, v); uv.setXY(k, (u - MAP.U0) / W, (v - MAP.V0) / Hh); } if (t % 6 === 5) yield; } /* (row t = 0 is the far edge, +v: PlaneGeometry's top) */
  if (CD_FINE_LIGHT) { const LT = CD_FINE_LIGHT, R = LT.hp, B = new Float32Array(N), C = new Float32Array(N), box = (src, dst, along) => { const L = along ? nx + 1 : ny + 1, M = along ? ny + 1 : nx + 1; for (let b = 0; b < M; b++) { let acc = 0; const at = q => along ? b * n1 + clamp(q, 0, L - 1) : clamp(q, 0, L - 1) * n1 + b; for (let q = -R; q <= R; q++) acc += src[at(q)]; for (let q = 0; q < L; q++) { dst[along ? b * n1 + q : q * n1 + b] = acc / (2 * R + 1); acc += src[at(q + R + 1)] - src[at(q - R)]; } } }; /* (a box of 2R + 1 cells along rows or columns, the edges held) */
  box(T, B, true); box(B, C, false); box(C, B, true); box(B, C, false); yield; /* (two box passes each way: about a Gaussian of R cells) */
  const Lu = sun.position.x, Lv = -sun.position.z, Ll = Math.hypot(Lu, Lv) || 1, lu = Lu / Ll, lv = Lv / Ll; /* (toward the sun, flat: the course's light) */
  for (let t = 0; t <= ny; t++) for (let i = 0; i <= nx; i++) { const k = t * n1 + i, hp = q => T[q] - C[q], gu = (hp(t * n1 + Math.min(nx, i + 1)) - hp(t * n1 + Math.max(0, i - 1))) / ((Math.min(nx, i + 1) - Math.max(0, i - 1)) * s), gv = (hp(Math.max(0, t - 1) * n1 + i) - hp(Math.min(ny, t + 1) * n1 + i)) / ((Math.min(ny, t + 1) - Math.max(0, t - 1)) * s), w = cdFineW(g, ua + i * s, va + (ny - t) * s), f = clamp((w - .35) / .65, 0, 1); GS[k] = clamp(-(gu * lu + gv * lv) * LT.shade, -LT.smax, LT.smax) * f * f * (3 - 2 * f); } } /* (a rise toward the sun: lit; away: shaded) */
  geo.setAttribute('hc', new THREE.BufferAttribute(HC, 1)); if (CD_FINE_LIGHT) geo.setAttribute('gsh', new THREE.BufferAttribute(GS, 1)); geo.computeBoundingSphere(); yield;
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(cu, 0, -cv); m.renderOrder = -1; m.userData.cdFine = true; m.visible = false; HS.add(m);
  let hy = 0; for (let k = 0; k < N; k++) hy += HC[k]; HS.ud.cdFine = { m, mat, cm, ua, ub: ua + Wr, va, vb: va + Hr, hy: hy / N, cut: [(g.u0 + g.u1) / 2, -(g.v0 + g.v1) / 2, (g.u1 - g.u0) / 2, (g.v1 - g.v0) / 2], near: false }; }
function cdFineCull(F, cp) { /* CD_FINE (each frame, from updateCull): near the green, its mesh on and the tiles under it dropped out of sight; further off, the tiles as before. Its light fades in over band yd */
  const du = Math.max(F.ua - cp.x, 0, cp.x - F.ub), dv = Math.max(F.va + cp.z, 0, -cp.z - F.vb), d = Math.hypot(du, dv, cp.y - F.hy), near = d < CD_FINE.near, gc = F.cm.uniforms.gcut;
  if (near !== F.near) { F.near = near; F.m.visible = near; if (gc) { if (near) gc.value.set(F.cut[0], F.cut[1], F.cut[2], F.cut[3]); else gc.value.set(0, 0, 0, 0); } }
  if (near && CD_FINE_LIGHT) F.mat.uniforms.gshK.value = clamp((CD_FINE.near - d) / CD_FINE_LIGHT.band, 0, 1); }
function terrainH(u, v) {""")
# the ground shader: Course 6's holes with a fine green get gcut (the tiles inside its grid lowered while the green mesh is on); every other hole's shader text is unchanged
edit(CO, "function groundMat(map, scale) {", "function groundMat(map, scale, cut) { /* (cut: CD_FINE's gcut) */")
edit(CO, "gmap: { value: null }, gbox: { value: new THREE.Vector4(0, 0, 0, 0) } }]),", "gmap: { value: null }, gbox: { value: new THREE.Vector4(0, 0, 0, 0) } }, cut ? { gcut: { value: new THREE.Vector4(0, 0, 0, 0) } } : {}]),")
edit(CO, "uniform vec2 uvScale; uniform float morph; attribute float hc; ", "uniform vec2 uvScale; uniform float morph; attribute float hc; ${cut ? 'uniform vec4 gcut; ' : ''}")
edit(CO, "vec4 wp=modelMatrix*vec4(p0,1.0);", "vec4 wp=modelMatrix*vec4(p0,1.0);${cut ? ' if(gcut.z>0.0&&abs(wp.x-gcut.x)<gcut.z&&abs(wp.z-gcut.y)<gcut.w) wp.y-=' + CD_FINE.drop.toFixed(2) + ';' : ''}")
edit(CO, "groundMat(courseTex, 1))", "groundMat(courseTex, 1, !!(CD_FINE && CD_FINE.on && AUGD && AUGD.GFD)))")
edit(CO, "  if (GROUND_BATCH && !GROUND_SKIRT && course.userData.gbMat) yield* gbBuildG(course.userData.gbMat);", "  if (CD_FINE && AUGD && AUGD.GFD) yield* cdFineMeshG(course.material); /* CD_FINE: the green's fine mesh */\n  if (GROUND_BATCH && !GROUND_SKIRT && course.userData.gbMat) yield* gbBuildG(course.userData.gbMat);")
edit(CO, "  { const fk = flyFarK(); if (FADE_K.value !== fk) FADE_K.value = fk; }", "  if (CD_FINE && HS && HS.ud && HS.ud.cdFine) cdFineCull(HS.ud.cdFine, camera.position); /* CD_FINE */\n  { const fk = flyFarK(); if (FADE_K.value !== fk) FADE_K.value = fk; }")
# the cup: draped on the green mesh too (the higher of the drawn surfaces, as on a seam between tiles)
edit(SC, "HS.ud && HS.ud.gtiles ? HS.ud.gtiles.map(T => T.fine) : HS.group.children.filter(m => m.userData && m.userData.courseTile)).filter(", "HS.ud && HS.ud.gtiles ? HS.ud.gtiles.map(T => T.fine) : HS.group.children.filter(m => m.userData && m.userData.courseTile)).concat(CD_FINE && HS.ud && HS.ud.cdFine ? [HS.ud.cdFine.m] : []).filter(")
print('v1.68 CD_FINE applied')
