#!/usr/bin/env python3
r"""v3.43 (?grainin, a test link for Neil's tablet; off for everyone else. Neil 27 Dec 22:37 'yes'): the paper grain folded
into the main draw. The grain is a full-screen multiply quad drawn in a second pass after the scene; three ?prof&probe
runs on his Adreno 619 put it at 1.7 / 1.8 / 1.1 ms of an 11.1 ms frame. With the link, every material's fragment
shader ends with the same multiply (the grain texture read at the pixel's own screen position), and the second pass is
not drawn. Same picture to within a rounding step: a multiply over the finished frame equals a multiply of every
fragment that goes into it (alpha blends included; the only multiply-blended material is the grain quad itself, which
reads a white texel).
How: with the link only, THREE.Material.prototype.onBeforeCompile becomes an accessor. A material's own hook is kept
(its string, and equality between materials with the same hook, are as before: one wrapper per hook, toString = the
hook's), and runs first; then the wrapper adds the uniforms (tpGrain, tpGrainK) and the multiply before main()'s last
brace. Without the link nothing is installed and grainDraw() draws the pass as before.
?prof&probe&grainin: the probe's 'grain' column is then the folded frame less the OLD way measured at the same stand
(the scene with a white grain texel, plus the pass): negative = the fold is faster.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def sub(path, pairs):
    p = os.path.join(R, path); s = open(p, encoding='utf-8').read(); o = s
    for a, b, n in pairs:
        if b in s: continue
        assert s.count(a) == n, (path, a[:70], s.count(a)); s = s.replace(a, b)
    if s != o: open(p, 'w', encoding='utf-8').write(s)
BLOCK = r"""const GRAIN_IN = /[?&]grainin\b/.test(location.search) ? (() => { /* v3.43 test link (tools/patches/v3_43_grain_in.py): the paper grain multiplied in every material's own shader, its full-screen pass not drawn */
  const P = THREE.Material.prototype, base = P.onBeforeCompile, W = new Map(), G0 = { on: true, u: { value: null }, wu: { value: null }, k: { value: new THREE.Vector2(1, 1) }, n: 0, skip: 0 };
  const src = (mat, sh) => { try { if (!sh || typeof sh.fragmentShader !== 'string' || !sh.uniforms || mat.isMeshDepthMaterial || mat.isMeshDistanceMaterial) return; const off = mat.blending === THREE.MultiplyBlending || mat.colorWrite === false; sh.uniforms.tpGrain = off ? G0.wu : G0.u; sh.uniforms.tpGrainK = G0.k; const f = sh.fragmentShader; if (f.indexOf('tpGrainK') >= 0) return; const a = f.search(/void\s+main\s*\(/), b = f.lastIndexOf('}'); if (a < 0 || b < a) { G0.skip++; return; } sh.fragmentShader = f.slice(0, a) + 'uniform sampler2D tpGrain; uniform vec2 tpGrainK;\n' + f.slice(a, b) + '\ngl_FragColor.rgb = clamp(gl_FragColor.rgb, 0., 1.) * texture2D(tpGrain, gl_FragCoord.xy * tpGrainK).rgb; /* (clamped first, as the canvas clamps a colour before the pass multiplies it) */\n' + f.slice(b); G0.n++; } catch (e) { G0.skip++; } };
  const wrap = u => { let w = W.get(u); if (!w) { w = function (sh, r) { if (u !== base) u.call(this, sh, r); src(this, sh); }; w.toString = () => u.toString(); w.__u = u; W.set(u, w); } return w; };
  Object.defineProperty(P, 'onBeforeCompile', { configurable: true, get() { return wrap(Object.prototype.hasOwnProperty.call(this, '_obc') && typeof this._obc === 'function' ? this._obc : base); }, set(f) { Object.defineProperty(this, '_obc', { value: f && f.__u ? f.__u : f, writable: true, configurable: true, enumerable: false }); } });
  return G0; })() : null;
"""
HEAD = "const SHADOW_PLAIN = true; /* (v3.05: ?shadowhatch is gone) */"
sub('js/gm-flags.js', [(HEAD, BLOCK + HEAD, 1)])
sub('js/gm-scenery.js', [
    ("  return { sc, cam, tex, size(w, h) { tex.repeat.set(w / 180, h / 180); } };",
     "  if (GRAIN_IN) { const wt = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); wt.needsUpdate = true; GRAIN_IN.u.value = tex; GRAIN_IN.wu.value = wt; } /* GRAIN_IN (v3.43) */\n  return { sc, cam, tex, size(w, h) { tex.repeat.set(w / 180, h / 180); } };", 1)])
sub('js/gm-loop.js', [
    ("function noTrans(on) {", "function grainDraw() { const G0 = GRAIN_IN; if (G0) { const c = renderer.domElement, r = grain.tex.repeat; G0.k.value.set(r.x / c.width, r.y / c.height); if (G0.on) return; } renderer.render(grain.sc, grain.cam); } /* GRAIN_IN (v3.43, ?grainin): the grain's own pass; with the link the materials carry it (its scale kept in step with the canvas here) */\nfunction noTrans(on) {", 1)])
for f in ('js/gm-loop.js', 'js/gm-course.js'):
    p = os.path.join(R, f); s = open(p, encoding='utf-8').read(); n = s.count("renderer.render(grain.sc, grain.cam); } /* GRAIN_IN"); s2 = s.replace("renderer.render(grain.sc, grain.cam)", "grainDraw()").replace("grainDraw(); } /* GRAIN_IN (v3.43, ?grainin)", "renderer.render(grain.sc, grain.cam); } /* GRAIN_IN (v3.43, ?grainin)")
    if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
sub('js/gm-prof.js', [
    ("one = () => { renderer.clear(); if (k !== 'empty') { r0(scene, camera); if (k !== 'grain') r0(grain.sc, grain.cam); } };",
     "one = () => { renderer.clear(); if (k !== 'empty') { const GI = GRAIN_IN && GRAIN_IN.on ? GRAIN_IN : null, old = !!GI && k === 'grain'; if (GI) { const c = renderer.domElement, r = grain.tex.repeat; GI.k.value.set(r.x / c.width, r.y / c.height); } if (old) GI.u.value = GI.wu.value; try { r0(scene, camera); if (GI ? old : k !== 'grain') r0(grain.sc, grain.cam); } finally { if (old) GI.u.value = grain.tex; } } }; /* GRAIN_IN (v3.43): with ?grainin 'grain' is the OLD way (a white texel in the shaders + the pass), the rest are folded */", 1),
    ("    try { if (PRB) prbReport(L, P.t0); }",
     "    try { if (typeof GRAIN_IN !== 'undefined' && GRAIN_IN) L.push('', `grain in the main draw (?grainin): ${GRAIN_IN.n} shaders carry it, ${GRAIN_IN.skip} could not · in the probe table the grain column is the folded frame less the old way (negative = the fold is faster)`); } catch (e) {} /* v3.43 */\n    try { if (PRB) prbReport(L, P.t0); }", 1)])
p = os.path.join(R, 'index.html'); h = open(p, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.43: open(p, 'w', encoding='utf-8').write(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.43'", h, count=1))
print('ok')
