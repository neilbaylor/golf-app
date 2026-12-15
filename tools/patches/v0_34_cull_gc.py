"""CULL_GC (perf agent, 14-15 Dec; Neil approved from the profile-led scan: garbage collection was 26.5% of the fly-over's JS, 7-9% in the
swing and the flight, most of it allocated under updateCull). Allocation sampling with stacks and V8's --trace-deopt showed where:
  a. updateCull was one function of ~15 KB of bytecode. V8 compiled its long inner loops on the stack (Maglev OSR) and threw that code
     away at every loop exit ("exit from OSR'd inner loop": a deopt a frame), so much of every frame ran in the interpreter / Sparkplug,
     where every number is a fresh heap number (65 KB a frame under updateCull on hole 1's fly-over, 114-127 KB in some flights).
     The per-group pass is now its own function, cullGroup (the loop's body as it was; the camera and limit through a Float64Array, UCX),
     and updateCull is ~7 KB: both are optimised whole.
  b. The culled groups came in many shapes (properties added lazily in different orders: 6 on Peach 1), so every read of a group's
     field went through V8's generic lookup and a number field read that way is boxed: C.far, the per-instance limits, tree ids, the
     crown flag, fcut2, lfc. Groups are now made with every property they will ever get (the late ones undefined, as G_SHAPE did for
     G): one shape; and the hot loops read those fields once per group.
  c. lfPick (LOD_FADE) is too big to inline, so the numbers handed to it, and the fade value it handed lfQ, were boxed on every call:
     they go through LFX (a Float64Array) now. fcD2 and, in updateCull, smooth / mkHyp2 / clamp / treeExt are worked out in place
     (updateCull's size left no room to inline them; each call boxed its arguments and result), the same expressions.
  d. lfQ queued the fade copies' entries in a plain array emptied every pass (each fade value boxed, the array freed and grown again
     every frame): each pool keeps a typed queue (Int32Array / Float64Array and an array of groups) sized to the pool, with a count;
     entries past the pool's size were never drawn and still aren't (still counted).
  e. Small ones: cullZoomOnly's 8-number array a call (a Float64Array now: an undefined reads NaN, unequal exactly as before); _blk /
     _gho cleared every pass even when empty (clear() gives a Set a new table); tbSet / mgSet's one- or two-element array per group.
The same arithmetic in the same order: the same instances drawn, in the same slots, with the same instance data (checked frame by frame
on a deterministic page against v0.32 and v0.33). CULL_GC = false: every part as v0.33 (cullGroup then holds the old loop body).
Usage: python3 v0_34_cull_gc.py [repo root]"""
import pathlib, re, sys
R = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2]
CRS = R / 'src/js/gm-course.js'
PAGE = R / 'src/index.html'
S = CRS.read_text()
DONE = 'const CULL_GC = ' in S  # applied already: nothing to do (the edits below build on one another)
def edit(a, b, n=1):
    global S
    if DONE: return
    assert S.count(a) == n, (a[:90], S.count(a))
    S = S.replace(a, b)

# 0. the switch (before CULL_CELLS' notes)
edit("const CULL_CELLS = true;\n",
     "const CULL_CELLS = true;\n"
     "const CULL_GC = true; /* CULL_GC (perf, Neil 14 Dec: garbage collection was 26.5% of the fly-over's JS, most of it under updateCull): the culling passes allocate (almost) nothing per frame: the per-group pass in its own function (cullGroup: updateCull's long loops were compiled on the stack and thrown away every frame, so it ran unoptimised, boxing every number); every culled group made with all its properties (one shape: no generic, boxing field reads); lfPick's numbers through LFX, not boxed arguments; small helpers worked out in place; the fade copies' queues in typed arrays; no little arrays per call. The same arithmetic in the same order: the same instances, slots and instance data. false = as v0.33 */\n"
     "const LFX = new Float64Array(6); /* CULL_GC: lfPick's camera position, near limit (squared) for this instance, the fade value for lfQ, the group's lfc */ const CZV = new Float64Array(8); /* CULL_GC: cullZoomOnly's key */ const UCX = new Float64Array(4); /* CULL_GC: updateCull's camera position and near limit (squared) for cullGroup */\n")

# 1. updateCull: the group's fields read once per group
A = "      for (let ii = 0; ii < NI; ii++) { const i = IT ? IT[ii] : ii;\n"
edit(A, "      const gFar = C.far, gFarA = C.farA, gTid = C.tid, gCrown = C.crown, gFk = _cFk; /* CULL_GC: read once per group (C's shapes vary: a read per instance went through V8's generic lookup, the number fields boxed) */\n" + A)
OLD54 = "        if (RJ && RJ[CO[i]]) { if (_gho.size && C.crown && C.tid[i] >= 0 && !(_blk.size && _blk.has(C.tid[i])) && _gho.has(C.tid[i])) (C.gq || (C.gq = [])).push(i); continue; }"
NEW54 = "        if (RJ && RJ[CO[i]]) { if (_gho.size && (CULL_GC ? gCrown : C.crown) && (CULL_GC ? gTid : C.tid)[i] >= 0 && !(_blk.size && _blk.has((CULL_GC ? gTid : C.tid)[i])) && _gho.has((CULL_GC ? gTid : C.tid)[i])) (C.gq || (C.gq = [])).push(i); continue; }"
edit(OLD54, NEW54)
OLD55a = "if (_blk.size && C.tid[i] >= 0 && _blk.has(C.tid[i])) { if (!(LF_BLK"
NEW55a = "if (_blk.size && (CULL_GC ? gTid : C.tid)[i] >= 0 && _blk.has((CULL_GC ? gTid : C.tid)[i])) { if (!(LF_BLK"
edit(OLD55a, NEW55a)
OLD55b = "if (_gho.size && C.crown && C.tid[i] >= 0 && _gho.has(C.tid[i])) { (C.gq || (C.gq = [])).push(i); continue; } /* GHOST_LINE */ if (C.far < 1e9) { const dx = x - cx, dy = y - cy, dz = z - cz, fr = (C.farA ? C.farA[i] : C.far) * (CULL_FAST ? _cFk : flyFarK()) + r, d2 = dx * dx + dy * dy + dz * dz; if (d2 > fr * fr) continue; if (FAR_GROW) { const B = Math.max(20, (C.farA ? C.farA[i] : C.far) * .2),"
NEW55b = "if (_gho.size && (CULL_GC ? gCrown : C.crown) && (CULL_GC ? gTid : C.tid)[i] >= 0 && _gho.has((CULL_GC ? gTid : C.tid)[i])) { (C.gq || (C.gq = [])).push(i); continue; } /* GHOST_LINE */ if ((CULL_GC ? gFar : C.far) < 1e9) { const dx = x - cx, dy = y - cy, dz = z - cz, fr = (CULL_GC ? (gFarA ? gFarA[i] : gFar) : (C.farA ? C.farA[i] : C.far)) * (CULL_FAST ? (CULL_GC ? gFk : _cFk) : flyFarK()) + r, d2 = dx * dx + dy * dy + dz * dz; if (d2 > fr * fr) continue; if (FAR_GROW) { const B = Math.max(20, (CULL_GC ? (gFarA ? gFarA[i] : gFar) : (C.farA ? C.farA[i] : C.far)) * .2),"
edit(OLD55b, NEW55b)

# 2. fsPass -> lfPick: the camera and the limit through LFX
edit("function lfPick(C, L, i, F, S, cx, cy, cz, FD2) { /* LOD_FADE: which main mesh draws instance i this pass (0: none, or it is mid-change and the fade copies draw it) */\n  const LD",
     "function lfPick(C, L, i, F, S, cx, cy, cz, FD2) { /* LOD_FADE: which main mesh draws instance i this pass (0: none, or it is mid-change and the fade copies draw it) */\n  if (CULL_GC) { cx = LFX[0]; cy = LFX[1]; cz = LFX[2]; FD2 = LFX[3]; } /* CULL_GC: from fsPass through LFX (no boxed arguments) */ const LD")
edit("for (let q = 0; q < nv; q++) { const i = V[q]; if (LF) { const g = lfPick(C, LF, i, F, S, cx, cy, cz, FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2); /* (FLY_CROWN_PX) */",
     "if (CULL_GC && LF) { LFX[0] = cx; LFX[1] = cy; LFX[2] = cz; } const crs = C.crs, fcut2 = C.fcut2; /* CULL_GC: read once per group */\n  for (let q = 0; q < nv; q++) { const i = V[q]; if (LF) { let g; if (CULL_GC) { LFX[3] = FCQ.on && crs ? fcD2(C, i, FD2) : FD2; g = lfPick(C, LF, i, F, S, 0, 0, 0, 0); } else g = lfPick(C, LF, i, F, S, cx, cy, cz, FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2); /* (FLY_CROWN_PX) */")

edit("if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d2f = dx * dx + dy * dy + dz * dz; if (d2f > (FCQ.on && C.crs ? fcD2(C, i, FD2) : FD2)) { if (C.fcut2 && d2f > C.fcut2) continue; ZF.st[i] = ZF.ep; continue; } } Z.st[i] = Z.ep; }",
     "if (F) { const j = i * 4, dx = S[j] - cx, dy = S[j + 1] - cy, dz = S[j + 2] - cz, d2f = dx * dx + dy * dy + dz * dz; if (d2f > (FCQ.on && (CULL_GC ? crs : C.crs) ? fcD2(C, i, FD2) : FD2)) { if (CULL_GC ? fcut2 && d2f > fcut2 : C.fcut2 && d2f > C.fcut2) continue; ZF.st[i] = ZF.ep; continue; } } Z.st[i] = Z.ep; }")
edit("gfa[s] = GL0.farA ? GL0.farA[i] : GL0.far; }", "gfa[s] = CULL_GC ? (gFarA ? gFarA[i] : gFar) : GL0.farA ? GL0.farA[i] : GL0.far; }")
edit("const GA = C.gpuG && hi >= lo ? C.m.geometry.attributes : null, gca = GA && GA.aGc.array, gfa = GA && GA.aGf.array, GL0 = C.lead || C; /* GROW_GPU */",
     "const GA = C.gpuG && hi >= lo ? C.m.geometry.attributes : null, gca = GA && GA.aGc.array, gfa = GA && GA.aGf.array, GL0 = C.lead || C, gFar = GL0.far, gFarA = GL0.farA; /* GROW_GPU (CULL_GC: the lead's limits read once) */")

# 3. the fade copies' queues in typed arrays
edit("function lfQ(C, i, fr, to, f) { LFQ.live++; const a = fr === 1 ? C.lp1 : fr === 2 ? C.lp2 : null, b = to === 1 ? C.lp1 : to === 2 ? C.lp2 : null; if (a) a.q.push(C, i, 2 + f); if (b) b.q.push(C, i, f); }",
     "function lfQ(C, i, fr, to, f) { LFQ.live++; const a = fr === 1 ? C.lp1 : fr === 2 ? C.lp2 : null, b = to === 1 ? C.lp1 : to === 2 ? C.lp2 : null; if (CULL_GC) { f = LFX[4]; if (a) { const k = a.qn++; if (k < a.cap) { a.qc[k] = C; a.qi[k] = i; a.qf[k] = 2 + f; } } if (b) { const k = b.qn++; if (k < b.cap) { b.qc[k] = C; b.qi[k] = i; b.qf[k] = f; } } return; } /* (CULL_GC: f from lfPick through LFX, onto each pool's typed queue; past its size never drawn, only counted) */ if (a) a.q.push(C, i, 2 + f); if (b) b.q.push(C, i, f); }")
edit("const P = CULL.lfp; if (!P) return; for (const p of P.values()) { const m = p.m, q = p.q, n = Math.min(q.length / 3, p.cap); if (!n && !m.count) { q.length = 0; continue; }",
     "const P = CULL.lfp; if (!P) return; for (const p of P.values()) { const m = p.m, q = p.q, n = Math.min(CULL_GC ? p.qn : q.length / 3, p.cap); if (!n && !m.count) { q.length = 0; p.qn = 0; continue; }")
edit("for (let k = 0; k < n; k++) { const C = q[k * 3], i = q[k * 3 + 1], A = C.all, s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; if (ic && C.cols) { ic[k * 3] = C.cols[i * 3]; ic[k * 3 + 1] = C.cols[i * 3 + 1]; ic[k * 3 + 2] = C.cols[i * 3 + 2]; } af.array[k] = q[k * 3 + 2]; }",
     "for (let k = 0; k < n; k++) { const C = CULL_GC ? p.qc[k] : q[k * 3], i = CULL_GC ? p.qi[k] : q[k * 3 + 1], A = C.all, s0 = i * 16, d0 = k * 16; for (let e = 0; e < 16; e++) im[d0 + e] = A[s0 + e]; if (ic && C.cols) { ic[k * 3] = C.cols[i * 3]; ic[k * 3 + 1] = C.cols[i * 3 + 1]; ic[k * 3 + 2] = C.cols[i * 3 + 2]; } af.array[k] = CULL_GC ? p.qf[k] : q[k * 3 + 2]; }")
edit("    q.length = 0; } }\nfunction flyFarK()",
     "    q.length = 0; p.qn = 0; } }\nfunction flyFarK()")
edit("  if (!p) { p = { q: [], cap: 0, m: null, src: mesh, col }; P.set(key, p); }\n",
     "  if (!p) { p = { q: [], cap: 0, m: null, src: mesh, col, qn: 0, qc: [], qi: null, qf: null }; P.set(key, p); }\n  { const qi = new Int32Array(cap), qf = new Float64Array(cap); if (p.qi) { qi.set(p.qi); qf.set(p.qf); } p.qi = qi; p.qf = qf; } /* CULL_GC: the queue's indexes and fade values, as many as the pool draws */\n")

# 4. cullZoomOnly's key
edit("const e = camera.matrixWorld.elements, b = ball.position, v = [b.x, b.y, b.z, updateCull.gk || 0, G.view === 'swing' ? 1 : G.view === 'aim' ? 2 : 3, G.aimT, FLY.on ? 1 : 0, MENU.on ? 1 : 0];",
     "const e = camera.matrixWorld.elements, b = ball.position; let v; if (CULL_GC) { v = CZV; v[0] = b.x; v[1] = b.y; v[2] = b.z; v[3] = updateCull.gk || 0; v[4] = G.view === 'swing' ? 1 : G.view === 'aim' ? 2 : 3; v[5] = G.aimT; v[6] = FLY.on ? 1 : 0; v[7] = MENU.on ? 1 : 0; } else v = [b.x, b.y, b.z, updateCull.gk || 0, G.view === 'swing' ? 1 : G.view === 'aim' ? 2 : 3, G.aimT, FLY.on ? 1 : 0, MENU.on ? 1 : 0]; /* CULL_GC: no array a call (G.aimT undefined reads NaN: unequal either way) */")

# 5. the sets cleared only when not empty
edit("_blk.clear(); const cx0 = camera.position.x,", "if (!CULL_GC || _blk.size) _blk.clear(); const cx0 = camera.position.x,")
edit("  if (!zoomOnly) _gho.clear(); if (!zoomOnly && GHOST_LINE", "  if (!zoomOnly && (!CULL_GC || _gho.size)) _gho.clear(); if (!zoomOnly && GHOST_LINE")

# 6. tbSet / mgSet: no array per group
OLDT = "else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); }"
NEWT = "else { s0 = n; if (a.version !== e.va || (c && c.version !== e.vc)) { if (CULL_GC) { if (mgRg(a, n)) { s0 = 0; s1 = n; } else { s0 = Math.min(s0, MGR.s0); s1 = Math.max(s1, MGR.s1); if (c) { if (mgRg(c, n)) { s0 = 0; s1 = n; } else { s0 = Math.min(s0, MGR.s0); s1 = Math.max(s1, MGR.s1); } } } } else for (const t of c ? [a, c] : [a]) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) { s0 = 0; s1 = n; break; } s0 = Math.min(s0, Math.floor(u.offset / w)); s1 = Math.max(s1, Math.ceil((u.offset + u.count) / w)); } } if (n > e.n) { s0 = Math.min(s0, e.n); s1 = n; } s1 = Math.min(s1, n); }"
edit(OLDT, NEWT, 2)
edit("function mgPass() {",
     "const MGR = { s0: 0, s1: 0 }; function mgRg(t, n) { const u = t.updateRange, w = t.itemSize; if (u.count === -1) return true; MGR.s0 = Math.floor(u.offset / w); MGR.s1 = Math.ceil((u.offset + u.count) / w); return false; } /* CULL_GC: an attribute's rewritten stretch in slots (true: all of it), for tbSet / mgSet without an array */\n"
     "function mgPass() {")

# 7. lfPick: the fade value to lfQ and the group's fade cost through LFX (fsPass reads C.lfc once a group)
edit("lfQ(C, i, L.fr[i], L.to[i], f); return 0; }", "if (CULL_GC) LFX[4] = f; lfQ(C, i, L.fr[i], L.to[i], f); return 0; }")
edit("if (LFQ.bud < C.lfc) { L.s[i] = tgt; return tgt; } LFQ.bud -= C.lfc;", "const lfc = CULL_GC ? LFX[5] : C.lfc; if (LFQ.bud < lfc) { L.s[i] = tgt; return tgt; } LFQ.bud -= lfc; /* (CULL_GC: from fsPass) */")
edit("L.t0[i] = now || 1e-6; lfQ(C, i, L.fr[i], tgt, 0); return 0; }", "L.t0[i] = now || 1e-6; if (CULL_GC) LFX[4] = 0; lfQ(C, i, L.fr[i], tgt, 0); return 0; }")
edit("if (CULL_GC && LF) { LFX[0] = cx; LFX[1] = cy; LFX[2] = cz; }", "if (CULL_GC && LF) { LFX[0] = cx; LFX[1] = cy; LFX[2] = cz; LFX[5] = C.lfc; }")
# 8. fsPass: fcD2 worked out in place (a call returned a boxed number)
edit("{ let g; if (CULL_GC) { LFX[3] = FCQ.on && crs ? fcD2(C, i, FD2) : FD2;", "{ let g; if (CULL_GC) { if (FCQ.on && crs) { const d = crs[i] * FCQ.kk; LFX[3] = d * d > FD2 ? d * d : FD2; } else LFX[3] = FD2; /* (fcD2, in place) */")
edit("if (d2f > (FCQ.on && (CULL_GC ? crs : C.crs) ? fcD2(C, i, FD2) : FD2)) {", "let fd2 = FD2; if (FCQ.on && (CULL_GC ? crs : C.crs)) { if (CULL_GC) { const d = crs[i] * FCQ.kk; fd2 = d * d > FD2 ? d * d : FD2; } else fd2 = fcD2(C, i, FD2); } if (d2f > fd2) { /* (CULL_GC: fcD2 in place) */")
# 9. updateCull: the small helpers it calls per instance / per tree worked out in place (its own size leaves no room to inline them, and each call boxed its numbers)
edit("function updateCull() {\n", "function updateCull() {\n  let ha = 0, hb = 0, hc = 0; /* CULL_GC: temporaries for mkHyp2 / clamp worked out in place */\n")
edit("gs[i] = d <= fr - B ? 1 : smooth(fr, fr - B, d);", "if (d <= fr - B) gs[i] = 1; else if (CULL_GC) { const st = Math.max(0, Math.min(1, (d - fr) / ((fr - B) - fr))); gs[i] = st * st * (3 - 2 * st); } else gs[i] = smooth(fr, fr - B, d); /* (CULL_GC: smooth in place) */")
H = lambda a, b: f"(CULL_GC && MOCK_HYPOT_SQRT ? (ha = {a}, hb = {b}, Math.sqrt(ha * ha + hb * hb)) : mkHyp2({a}, {b}))"
C1 = lambda x: f"(CULL_GC ? (hc = {x}, Math.max(0, Math.min(1, hc))) : clamp({x}, 0, 1))"
TE = "(CULL_GC ? t.ext ?? treeExt(t) : treeExt(t))"
edit("cy0 < top + 4 && mkHyp2(tx - cx0, tz - cz0) < (TREE_UNSTICK ? treeExt(t) : t.r) + 1.5", "cy0 < top + 4 && " + H("tx - cx0", "tz - cz0") + " < (TREE_UNSTICK ? " + TE + " : t.r) + 1.5")
edit("kk = clamp(((tx - cx0) * sx + (tz - cz0) * sz) / l2, 0, 1); if (mkHyp2(cx0 + sx * kk - tx, cz0 + sz * kk - tz) > treeExt(t) + .5) continue;",
     "kk = " + C1("((tx - cx0) * sx + (tz - cz0) * sz) / l2") + "; if (" + H("cx0 + sx * kk - tx", "cz0 + sz * kk - tz") + " > " + TE + " + .5) continue;", 1)
edit("const k = clamp(((tx - cx0) * dx + (tz - cz0) * dz) / L2, 0, 1), qx", "const k = " + C1("((tx - cx0) * dx + (tz - cz0) * dz) / L2") + ", qx")
edit("if (mkHyp2(qx, qz) < t.r + .8 && segY", "if (" + H("qx", "qz") + " < t.r + .8 && segY")
edit("const ext = treeExt(t); let hit = false;", "const ext = " + TE + "; let hit = false;")
edit("kk = clamp(((tx - cx0) * sx + (tz - cz0) * sz) / l2, 0, 1); if (mkHyp2(cx0 + sx * kk - tx, cz0 + sz * kk - tz) > ext + .5) continue;",
     "kk = " + C1("((tx - cx0) * sx + (tz - cz0) * sz) / l2") + "; if (" + H("cx0 + sx * kk - tx", "cz0 + sz * kk - tz") + " > ext + .5) continue;")

# 10. updateCull's per-group pass in a function of its own (cullGroup). updateCull was one 15 KB-of-bytecode function whose long inner
# loops V8 compiled on the stack (OSR) and threw away at every loop exit ("exit from OSR'd inner loop", a deopt every frame), so most of
# each frame ran unoptimised, boxing every number. The same statements in the same order; the camera and limit come in through UCX.
if not DONE:
    H0 = "  for (const C of CULL) {\n"; H1 = "  if (LOD_FADE) lfFlush(); /* LOD_FADE */\n"
    assert S.count(H0) == 1 and S.count(H1) == 1
    b0 = S.index(H0); b1 = S.index(H1, b0); body = S[b0:b1]; assert body.endswith("\n  }\n")
    inner = body[len(H0):-len("  }\n")]; CT = "C.m.visible = false; continue; }"; assert inner.count(CT) == 1
    fn = ("function cullGroup(C, lod, occOn) { /* CULL_GC: updateCull's pass over one culled group (its own function: optimised as a whole, not on the stack inside updateCull's loop) */\n"
          "  const cx = UCX[0], cy = UCX[1], cz = UCX[2], FD2 = UCX[3];\n" + inner.replace(CT, "C.m.visible = false; return; }") + "}\n")
    S = S[:b0] + "  UCX[0] = cx; UCX[1] = cy; UCX[2] = cz; UCX[3] = FD2; for (const C of CULL) cullGroup(C, lod, occOn); /* CULL_GC: each group's pass in cullGroup (the loop's body as it was; with CULL_GC false its parts run as v0.33) */\n" + S[b1:]
    A = "const SWING_DRAWS = { merge: true"; assert S.count(A) == 1; S = S.replace(A, fn + A)

# 11. every culled group made with all its properties (the late ones undefined, as G_SHAPE did for G): one hidden class for them all, so the
# passes read them directly (no generic lookups, no boxed number reads, no 'wrong map' deopts as each new shape turned up)
LIT = "  const C = { m, all, cols, sph, tid, n, far: opt.hideBeyond || 1e9, farA: opt.farA || null, /* (PV_MOP1: a draw limit per instance, opt.far the largest) */ lead: null, vl: null, nv: 0, fm: null, fcut2: opt.farCut ? opt.farCut * opt.farCut : 0, crown: !!(opt.lod && opt.lod.userData.crown) };"
if not DONE:
    assert S.count(LIT) == 1
    lit = LIT[len("  const C = "):-1]
    late = "fpi: undefined, crs: undefined, oo: undefined, occOK: undefined, os: undefined, lp1: undefined, lp2: undefined, lfc: undefined, gsrc: undefined, gpuG: undefined, cc: undefined, gs: undefined, pi: undefined, fsN: undefined, fsF: undefined, lf: undefined, lb: undefined, gq: undefined, gm: undefined"
    S = S.replace(LIT, "  const C = CULL_GC ? " + lit[:-2] + ", " + late + " } : " + lit + "; /* CULL_GC: every property it will ever get, from the start (one shape for every group) */")

if not DONE: CRS.write_text(S)
h = PAGE.read_text(); PAGE.write_text(re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.34'", h))
