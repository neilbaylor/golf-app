# perf2_growgpu (perf2 agent, 12 Dec; Neil approved via the coordinator: "grass grow-in on the GPU"): GROW_GPU.
# FAR_GROW (Neil 11-18) draws ground cover near its draw limit scaled down, so it grows in instead of popping. updateCull worked the
# scale out per instance and fsPass wrote a scaled copy of every such instance's matrix on every pass, so whenever the camera moved
# (fly-over, flight) the whole grow band went up to the GPU again (Peach National 1 fly-over: ~50-65 KB a frame, most of its uploads).
# Now a culled group with a draw limit (and no far mesh) draws through a copy of its material whose vertex shader works out the same
# scale from the instance's centre, radius and draw limit (two small per-slot attributes, written only when a slot changes hands) and
# the camera, and scales the instance matrix's three axis columns by it, exactly as fsPass did (translation untouched; every use of the
# instance matrix in the shader, the fescue's sway and the ink push included, sees the scaled one). Same formula, same numbers
# (float32 on the GPU instead of a double rounded to float32). false = as before.
# Run from the repo root: python3 tools/patches/perf2_growgpu.py
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rep(path, a, b, n=1):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read(); c = s.count(a)
    assert c == n, f'{path}: expected {n} of {a[:90]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b))
F = 'src/js/gm-course.js'
rep(F, "const FADE_K = { value: 1 };",
    "const GROW_GPU = true; /* GROW_GPU (perf2 agent; Neil approved 12 Dec): FAR_GROW's grow-in scale is worked out in the vertex shader (a copy of the group's material, per hole) from the instance's centre, radius and draw limit (per-slot attributes aGc / aGf, written only when a slot changes hands), instead of a scaled matrix rewritten and uploaded for every instance in the grow band on every pass (Peach National 1 fly-over: most of the frame's buffer uploads). The same scale formula; matrices untouched. false = as before */\n"
    "const FADE_K = { value: 1 };")
# the material copy + attributes, made at the end of cullInst (after occInst has looked at the original material)
rep(F, "function lfMat(src) {",
    "function growMat(src) { /* GROW_GPU: the copy of a ground-cover material whose vertex shader scales the instance axes by FAR_GROW's grow-in (one per source material a hole) */\n"
    "  const H = HS.cull, M = H.grm || (H.grm = new Map()), k = M.get(src); if (k) return k; if (src.isRawShaderMaterial) return null;\n"
    "  const m = src.clone(); if (src.uniforms) m.uniforms = src.uniforms; /* (a ShaderMaterial's uniforms stay the source's own objects) */ const ob = src.onBeforeCompile, sk = src.customProgramCacheKey ? src.customProgramCacheKey() : '';\n"
    "  m.onBeforeCompile = function (sh, r) { ob.call(src, sh, r); sh.uniforms.uGrowK = FADE_K; const v = sh.vertexShader, i = v.indexOf('void main() {'); if (i < 0 || v.indexOf('void main() {', i + 1) >= 0) { console.error('GROW_GPU: no main'); return; }\n"
    "    sh.vertexShader = v.slice(0, i) + 'attribute vec4 aGc;\\nattribute float aGf;\\nuniform float uGrowK;\\nvoid main() {\\n#ifdef USE_INSTANCING\\nmat4 gIM = instanceMatrix;\\n{ float gd = length(aGc.xyz - cameraPosition), gfr = aGf * uGrowK + aGc.w, gt = clamp((gfr - gd) / max(20.0, aGf * .2), 0.0, 1.0), gk = gt * gt * (3.0 - 2.0 * gt); gIM[0].xyz *= gk; gIM[1].xyz *= gk; gIM[2].xyz *= gk; }\\n#define instanceMatrix gIM\\n#endif' + v.slice(i + 13); };\n"
    "  m.customProgramCacheKey = () => 'grow|' + sk; M.set(src, m); return m; }\n"
    "function growOn(C) { /* GROW_GPU: this group's grow-in on the GPU (its slots then carry their instance's centre, radius and draw limit) */\n"
    "  const m = C.m, g = m.geometry; if (!g.__src) return; const gm = growMat(m.material); if (!gm) return; C.gsrc = m.material; m.material = gm; /* (gsrc: the original, for tests) */\n"
    "  g.setAttribute('aGc', new THREE.InstancedBufferAttribute(new Float32Array(C.n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aGf', new THREE.InstancedBufferAttribute(new Float32Array(C.n), 1).setUsage(THREE.DynamicDrawUsage)); C.gpuG = true; }\n"
    "function lfMat(src) {")
rep(F, "HS.cull.push(C); HS.add(m); if (C.fm) HS.add(C.fm);",
    "HS.cull.push(C); HS.add(m); if (C.fm) HS.add(C.fm); if (GROW_GPU && FAR_GROW && MOCK_FIXED_SLOTS && C.far < 1e9 && !C.fm) growOn(C); /* GROW_GPU */")
# fsPass: no CPU-scaled copies for such a group; each slot written also gets its instance's centre / radius / limit
rep(F, "Z.ep++; if (ZF) ZF.ep++; const gsv = FAR_GROW && C.far < 1e9 ? (C.lead || C).gs : null;",
    "Z.ep++; if (ZF) ZF.ep++; const gsv = FAR_GROW && C.far < 1e9 && !C.gpuG ? (C.lead || C).gs : null; /* (GROW_GPU: scaled in the shader) */")
rep(F, "  for (let s = lo; s <= hi; s++) { if (!Z.dt[s]) continue; Z.dt[s] = 0; const i = Z.at[s], s0 = i * 16, d0 = s * 16, gk = gsv ? gsv[i] : 1;",
    "  const GA = C.gpuG && hi >= lo ? C.m.geometry.attributes : null, gca = GA && GA.aGc.array, gfa = GA && GA.aGf.array, GL0 = C.lead || C; /* GROW_GPU */\n"
    "  for (let s = lo; s <= hi; s++) { if (!Z.dt[s]) continue; Z.dt[s] = 0; const i = Z.at[s], s0 = i * 16, d0 = s * 16, gk = gsv ? gsv[i] : 1; if (GA) { const S = GL0.sph, j = i * 4, q = s * 4; gca[q] = S[j]; gca[q + 1] = S[j + 1]; gca[q + 2] = S[j + 2]; gca[q + 3] = S[j + 3]; gfa[s] = GL0.farA ? GL0.farA[i] : GL0.far; } /* GROW_GPU: the lead's centre and radius (a twin's are merged into it), as the CPU scale used */")
rep(F, "  FSR.k = Z.cnt; FSR.ch = hi >= lo; FSR.lo = lo; FSR.hi = hi;",
    "  if (GA) { instR(GA.aGc, lo, hi, 4); instR(GA.aGf, lo, hi, 1); } /* GROW_GPU */\n"
    "  FSR.k = Z.cnt; FSR.ch = hi >= lo; FSR.lo = lo; FSR.hi = hi;")
print('perf2_growgpu ok')
