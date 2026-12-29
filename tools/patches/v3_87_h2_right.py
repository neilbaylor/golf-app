#!/usr/bin/env python3
r"""v3.87: The Fox Nine 2: everything right of the red-staked areas is red-staked too (Neil 29 Dec 17:17: "right of it is back in
play - lets not do that - right of that area is OB too"; 17:23, of two looks, "after B is good": grey all the way out). The two
areas stopped at the data's crop (60 yd right). H2_WIDE: one area, today's near edge joined up from the tee to past the green and
run out to 305 yd right; its stakes only along that near edge. The land past the painted map (buildOuter's rings) shows the same
hatched grey wherever it plays as out of bounds: the same triangles, split into a second mesh (no overlap, no new geometry), one
more draw on this hole. The hole's painted map changes: its ready-made map is made again (tools/maps). null = as v3.86.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def sub(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:90]); return s.replace(a, b)
s = rd('js/gm-flags.js')
if 'const H2_WIDE' not in s:
    A = "const H2_OB = [[59, 136.6],"; assert s.count(A) == 1
    s = s.replace(A, "const H2_WIDE = { top: [[60, 311.4], [67, 320], [67, 420]], far: 305 }; /* v3.87 (Neil 29 Dec 17:23, look B; tools/patches/v3_87_h2_right.py): Hunt 2: everything right of the red-staked areas is red-staked too: one area from the tee to past the green (top: its near edge past H2_OB's end), out to far yd right, grey all the way. The painted map's ready-made copy goes with it. null = as v3.86 */\nconst h2Wide = O => [[[5.2, -13], [60, 93.4], ...O.slice(0, -2), ...H2_WIDE.top, [H2_WIDE.far, 420], [H2_WIDE.far, -13]]];\n" + A)
    wr('js/gm-flags.js', s)
s = rd('js/gm-holes.js')
s = sub(s, "j.ob && j.ob.length === 2 ? [j.ob[0], H2_OB] : (j.ob || [])", "j.ob && j.ob.length === 2 ? (H2_WIDE ? h2Wide(H2_OB) : [j.ob[0], H2_OB]) : (j.ob || [])")
wr('js/gm-holes.js', s)
s = rd('js/gm-scenery.js')
s = sub(s, "if (!edge(u, v)) list.push([u, v]);", "if (!edge(u, v) && !(H2_WIDE && CID === 'hunt' && HOLE.n === 2 && (u > C.U1 + 8 || v > C.V1 || v < C.V0 + 1)) /* H2_WIDE: none round its far sides */) list.push([u, v]);")
wr('js/gm-scenery.js', s)
s = rd('js/gm-course.js')
s = sub(s, "path(q.P); g.fillStyle = '#bdbab3'; g.fill(); const [u0, u1, v0, v1] = q.b;", "path(q.P); g.fillStyle = '#bdbab3'; g.fill(); const [u0, u1, v0, v1] = H2_WIDE && CID === 'hunt' && HOLE.n === 2 ? [q.b[0], Math.min(q.b[1], MAP.U1), q.b[2], Math.min(q.b[3], MAP.V1)] /* (no hatching off the map) */ : q.b;")
s = sub(s, "HS.ud.outer = outer; HS.add(outer); if (LAB_BACKDROP", "HS.ud.outer = outer; HS.add(outer); if (H2_WIDE && CID === 'hunt' && HOLE.n === 2) obOuter(outer, n, D); if (LAB_BACKDROP")
A = "function buildOuter() { const it = buildOuterG(false);"
s = sub(s, A, """function obOuter(outer, n, D) { /* H2_WIDE: the land past the painted map wears the out of bounds' hatched grey where it plays as out of bounds: those triangles of the rings, in a mesh of their own on the same buffers */
  const og = outer.geometry, p = og.attributes.position.array, ix = og.index.array, R = D.filter(d => d <= H2_WIDE.far - MAP.U1).length, ob = new Uint8Array(n * D.length), keep = [], grey = [];
  for (let k = 0; k < n * R; k++) if (p[k * 3] > MAP.U1 - 1) ob[k] = lieAug(p[k * 3], -p[k * 3 + 2]) === 'ob' ? 1 : 0;
  for (let i = 0; i < ix.length; i += 3) (ob[ix[i]] && ob[ix[i + 1]] && ob[ix[i + 2]] ? grey : keep).push(ix[i], ix[i + 1], ix[i + 2]); if (!grey.length) return;
  const t = MEMS.get('obOuter') ? MEMS.get('obOuter').t : (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#bdbab3'; g.fillRect(0, 0, 128, 128); g.beginPath(); for (let x = -128; x < 256; x += 8) { g.moveTo(x - 8, -8); g.lineTo(x + 136, 136); } g.strokeStyle = 'rgba(29,42,26,.07)'; g.lineWidth = 2 * 8 / 7; g.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO_CAP ? Math.min(ANISO_CAP, maxAniso) : maxAniso; SHARED.add(t); MEMS.set('obOuter', { t }); return t; })();
  og.setIndex(keep); const gg = new THREE.BufferGeometry(); for (const a in og.attributes) gg.setAttribute(a, og.attributes[a]); gg.setIndex(grey); gg.computeBoundingSphere();
  const m = new THREE.Mesh(gg, groundMat(t, MAP.ppy / 112)); /* (16 lines, 7 map pixels apart, a tile) */ m.material.fog = outer.material.fog; HS.add(m); }
""" + A)
wr('js/gm-course.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.87: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.87'", h, count=1))
