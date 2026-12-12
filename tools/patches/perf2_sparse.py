# perf2_sparse (perf2 agent, 12 Dec; on top of GROW_GPU, v912): INST_SPARSE - the culled groups' instance buffers upload only the slots
# that changed. MOCK_FIXED_SLOTS keeps each drawn instance in its slot, so a pass rewrites only the slots whose instance changed, but three
# r128 uploads one range per buffer, from the first changed slot to the last (fly-over: ~2000 slots for ~90 changed). Each slot fsPass
# writes is now marked (matrices, colours, GROW_GPU's slot attributes), and when three uploads that buffer's range the context sends only
# the runs of marked slots (runs closer than gap slots go as one). The GPU buffers hold byte for byte what they did before (every write to
# these buffers goes through fsPass, which marks it; a whole-buffer upload clears the marks). WebGL2 only. Run from the repo root.
import os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def rep(path, a, b, n=1):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf-8').read(); c = s.count(a)
    assert c == n, f'{path}: expected {n} of {a[:90]!r}, found {c}'
    open(p, 'w', encoding='utf-8').write(s.replace(a, b))

F = 'src/js/gm-course.js'
# the flag, the marks, and the context's split upload (installed after GL_DEDUPE, so each run goes through its binding check)
rep(F, "const GL_DEDUPE = true;",
    "const INST_SPARSE = { gap: 32 }; /* INST_SPARSE (perf2 agent, Neil's v876 tablet log: fly-over frames uploading 0.4-0.5 MB of buffers): a culled group's instance buffers (matrices, colours) upload only the slots fsPass rewrote, not the whole range from the first to the last (fly-over, Peach National 1: 142 KB a frame for ~90 changed slots). Runs of changed slots closer than gap slots go up as one call. The GPU buffers hold exactly what they did before. WebGL2 only. null = as before */\n"
    "const ISP = new WeakMap(); /* INST_SPARSE: instance array -> { st: floats a slot, mk: a mark per slot written since its last upload } */\n"
    "function ispMk(a, st) { let r = ISP.get(a); if (!r) { r = { st, mk: new Uint8Array((a.length / st) | 0) }; ISP.set(a, r); } return r.mk; } /* INST_SPARSE */\n"
    "const GL_DEDUPE = true;")
rep(F, "  canvas.addEventListener('webglcontextlost', () => { want = have = vao = null; dflt = []; rec = dflt; vs = new WeakMap(); }); } } catch (e) { console.error('GL_DEDUPE', e); }\n};",
    "  canvas.addEventListener('webglcontextlost', () => { want = have = vao = null; dflt = []; rec = dflt; vs = new WeakMap(); }); } } catch (e) { console.error('GL_DEDUPE', e); }\n"
    "  if (INST_SPARSE) try { const gl = renderer.getContext(); if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) { const oBS = gl.bufferSubData, oBD = gl.bufferData, G = INST_SPARSE.gap; /* INST_SPARSE: three's ranged upload of a marked array goes as the runs of marked slots; a whole upload clears its marks */\n"
    "    gl.bufferSubData = function (t, dst, src, so, len) { const r = src && src.BYTES_PER_ELEMENT ? ISP.get(src) : undefined; if (r === undefined) return oBS.apply(this, arguments);\n"
    "      const st = r.st, mk = r.mk; if (arguments.length < 5) { mk.fill(0); return oBS.apply(this, arguments); } if (so % st || len % st || dst !== so * src.BYTES_PER_ELEMENT) return oBS.apply(this, arguments); /* (anything else: the whole range, as before) */\n"
    "      const s1 = (so + len) / st, B = src.BYTES_PER_ELEMENT * st; for (let s = so / st; s < s1; s++) { if (!mk[s]) continue; let e = s; mk[s] = 0; for (let k = s + 1; k < s1 && k - e <= G; k++) if (mk[k]) { e = k; mk[k] = 0; } oBS.call(this, t, s * B, src, s * st, (e - s + 1) * st); s = e; } };\n"
    "    gl.bufferData = function (t, src) { if (src && src.BYTES_PER_ELEMENT) { const r = ISP.get(src); if (r !== undefined) r.mk.fill(0); } return oBD.apply(this, arguments); }; } } catch (e) { console.error('INST_SPARSE', e); }\n};")
# fsPass: mark each slot it writes (near mesh, far mesh; matrices and colours)
rep(F, "  for (let s = lo; s <= hi; s++) { if (!Z.dt[s]) continue; Z.dt[s] = 0;",
    "  const mk = INST_SPARSE && hi >= lo ? ispMk(im, 16) : null, mkc = mk && ic ? ispMk(ic, 3) : null, mga = mk && GA ? ispMk(gca, 4) : null, mgf = mk && GA ? ispMk(gfa, 1) : null; /* INST_SPARSE (GROW_GPU's slot attributes too) */\n"
    "  for (let s = lo; s <= hi; s++) { if (!Z.dt[s]) continue; Z.dt[s] = 0; if (mk) { mk[s] = 1; if (mkc) mkc[s] = 1; if (mga) { mga[s] = 1; mgf[s] = 1; } }")
rep(F, "  if (ZF) { fsPack(ZF, V, nv); const fl = FSR._lo, fh = FSR._hi; for (let s = fl; s <= fh; s++) { if (!ZF.dt[s]) continue; ZF.dt[s] = 0; const i = ZF.at[s],",
    "  if (ZF) { fsPack(ZF, V, nv); const fl = FSR._lo, fh = FSR._hi, fmk = INST_SPARSE && fh >= fl ? ispMk(fim, 16) : null, fmkc = fmk && fic ? ispMk(fic, 3) : null; /* INST_SPARSE */ for (let s = fl; s <= fh; s++) { if (!ZF.dt[s]) continue; ZF.dt[s] = 0; if (fmk) { fmk[s] = 1; if (fmkc) fmkc[s] = 1; } const i = ZF.at[s],")
print('perf2_sparse ok')
