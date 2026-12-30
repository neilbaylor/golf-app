#!/usr/bin/env python3
r"""v4.01 (Neil 30 Dec 09:46: "Might as well try 2 and 3 behind a flag I test?"): two test links, nothing on by default.
1. GRAIN_UNIT (?grainunit): the paper grain stays on its own texture slot (the last one) for a whole draw. Every shader reads the same grain, but three r128 hands each shader's grain whichever slot is next, so it was attached again for each material (8-12 of a frame's 28-39 texture attachments). The same texture is read: the same picture.
2. ?nomatskip: MATRIX_SKIP (14 Dec) off: three.js's own updateMatrixWorld, to see on a device whether ours still saves anything (if not, it goes).
(The third idea, not drawing far things, was measured and not built: anything under 4 pixels tall is 1% or less of the triangles drawn.) Idempotent."""
import os, re
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def edit(f, tag, reps):
    P = os.path.join(H, f); s = open(P, encoding='utf-8').read()
    if tag in s: return
    for a, b, n in reps:
        assert s.count(a) == n, (f, s.count(a), a[:100]); s = s.replace(a, b)
    open(P, 'w', encoding='utf-8').write(s)
edit('src/js/gm-flags.js', 'GRAIN_UNIT', [
    ("const PROBE_OFF = ", """const GRAIN_UNIT = GRAIN_IN && /[?&]grainunit\\b/.test(location.search) ? { u: 15, f: 0, lf: -1, t: null, v: -1, n: 0, sk: 0, bd: 0 } : null; /* v4.01 GRAIN_UNIT (a test link, off by default; tools/patches/v4_01_link_tries.py): the paper grain on its own texture slot, attached once a draw. ?grainunit = on */
function grainUnit() { /* GRAIN_UNIT: each shader's grain sampler set by us: always slot u, and nothing sent when it already holds this texture in this draw */
  const G = GRAIN_UNIT; if (!G || G.on) return; G.on = true; G.u = Math.min(16, renderer.capabilities.maxTextures) - 1; const r0 = renderer.render; renderer.render = function () { G.f++; return r0.apply(this, arguments); };
  const fix = U => { const q = U && U.map && U.map.tpGrain; if (!q || q.__gu) return; q.__gu = 1; const old = q.setValue; G.n++;
    q.setValue = function (gl, v, tx) { if (!v || !tx) return old.call(this, gl, v, tx); if (this.cache[0] !== G.u) { gl.uniform1i(this.addr, G.u); this.cache[0] = G.u; } if (G.lf === G.f && G.t === v && G.v === v.version) { G.sk++; return; } tx.safeSetTexture2D(v, G.u); G.lf = G.f; G.t = v; G.v = v.version; G.bd++; }; };
  const hook = p => { if (p.__gu) return; p.__gu = 1; const g = p.getUniforms; p.getUniforms = function () { const U = g.call(p); fix(U); p.getUniforms = g; return U; }; };
  const L = renderer.info.programs; for (const p of L) hook(p); L.push = function (p) { hook(p); return Array.prototype.push.call(this, p); }; }
const PROBE_OFF = """, 1),
    ("const MATRIX_SKIP = true; ", "const MATRIX_SKIP = !/[?&]nomatskip\\b/.test(location.search); /* (v4.01: ?nomatskip = three's own, to compare) */ ", 1)])
edit('src/js/gm-scenery.js', 'grainUnit()', [("GRAIN_IN.wu.value = wt; }", "GRAIN_IN.wu.value = wt; if (GRAIN_UNIT) grainUnit(); }", 1)])
edit('src/js/gm-prof.js', 'GRAIN_UNIT', [("    try { if (PRB) prbReport(L, P.t0); }", "    try { if (GRAIN_UNIT) L.push('', `grain on its own slot (?grainunit): slot ${GRAIN_UNIT.u}, ${GRAIN_UNIT.n} shaders, attached ${GRAIN_UNIT.bd} times, ${GRAIN_UNIT.sk} attachments saved`); if (!MATRIX_SKIP) L.push('', \"object matrices: three.js's own (?nomatskip)\"); } catch (e) {} /* v4.01 */\n    try { if (PRB) prbReport(L, P.t0); }", 1)])
P = os.path.join(H, 'src/index.html'); s = open(P, encoding='utf-8').read(); m = re.search(r"BUILD = 'v([0-9.]+)'", s)
if float(m.group(1)) < 4.01: open(P, 'w', encoding='utf-8').write(s.replace(m.group(0), "BUILD = 'v4.01'"))
