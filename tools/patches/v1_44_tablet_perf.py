"""v1.44 tablet perf (perf agent, Neil's slow-tablet ?prof log, 19 Dec: Android 10, Chrome 159, 800x1106 @1.5, ~90 Hz, v1.42, 359 s).
Every change has its own flag; null / false = as v1.44.
- SCALE_STEADY (gm-loop): the render-scale controller's "did the step down help?" test reads the share of late frames (the ones our
  own build / caddie / card work doesn't explain) instead of the median frame time, which sits at one refresh (11.1 ms at 90 Hz) as long
  as fewer than half the frames are late, so it said "no gain" (11 -> 11 ms) even when 0.75 cut the late frames. A step down that
  doesn't cut them goes back up and is held there for 10 minutes (no step down below it unless over half the frames are late); one
  that does stays. Fewer resizes (each one a ~40 ms hitch on the tablet). The floor (0.75), the steps and the step-up rules stand.
- PROF_GL_EXACT (gm-prof): ?prof's "gl tex N x.xMB" counted a ranged texSubImage2D (the tree batch's few changed instances, ~1 KB)
  as its whole source array (the batch's 0.3 MB float texture), so a frame with 7 small updates read "2.0MB". Now each upload counts
  its own rectangle (width x height x bytes per pixel) and bufferSubData its own range.
- TB_UP_MERGE (gm-course): the tree batch's changed slots go to the GPU in fewer texSubImage2D calls (stretches less than a texture
  row apart are sent as one), the same texels.
Run from the repo root: python3 tools/patches/v1_44_tablet_perf.py"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:100], s.count(a)); f.write_text(s.replace(a, b))

# ---------- SCALE_STEADY ----------
L = 'src/js/gm-loop.js'
a = "function scaler(now) {\n"
edit(L, a, """const SCALE_STEADY = { skip: 20, n: 90, min: 30, k: .75, d: .04, hold: 600000, worse: .5, max: 30000, gap: 10000, cap: 600, esc: 1500, own: false }; /* SCALE_STEADY (perf agent, Neil's slow-tablet v1.42 ?prof log, 19 Dec: render scale 0.75 <-> 1 about 20 times in 6 minutes, "no gain down to the floor (11 -> 11 ms): back up, held" each time, and the hold broken by the next rough patch): SCALE_GAIN judged a step down by the median frame time, which on a 90 Hz screen stays at one refresh (11.1 ms) while fewer than half the frames are late, and compared a rough patch before the step with whatever came after it. Now each step is judged by its late frames (those our own work doesn't explain, SCALE_FAIR's), view by view (home, fly-over, address, swing preview, aim, swing, flight, card, putt): the n frames after the step (skip frames after the resize left out; at most max ms) against the same views at the level the steps started from. Late frames down to k x and by d or more, overall or in the view whose late frames set the step off (the check waits, up to max ms, until that view has come round again) = it helped: kept. Not = at the floor: back to where the steps started and held there hold ms (no step down below it unless over worse of the frames, ours left out, are late and that is 0.2 above what this level usually shows in that view); above the floor: the steps carry on, as before. Too few frames to compare = kept (as a step down was before SCALE_GAIN). own: a step down needs PR_SOONER of the frames late without our own work (a hole build, the caddie, the card's first second) in them, as SCALE_FAIR already counts for a step up: a lower resolution can't speed up our own script, so those drops came straight back up (two resizes for nothing). The held level's escape has to last esc ms. The floor, the 0.25 steps, the step-down rule and every step-up rule stand. null = as v1.44 (SCALE_GAIN's median check) */
function stView() { try { if (MENU.on) return 'home'; if (FLY.on) return 'fly'; const r = SC.resEl || (SC.resEl = $('#result')); if (r && !r.hidden) return 'card'; if (SW.phase !== 'idle') return 'swing'; if (G.view === 'flight') return 'flight'; if (G.preview) return 'prev'; return G.view + (G.mode === 'putt' ? 'P' : ''); } catch (e) { return '?'; } } /* SCALE_STEADY: the kind of frame, for like-with-like */
function stLate(n) { const H = SC.hist, O = SC.ownH, lim = SC.budget * 1.3; let l = 0, c = 0; for (let i = Math.max(0, H.length - n); i < H.length; i++) { if (O && O[i]) continue; c++; if (H[i] > lim) l++; } return c >= 10 ? l / c : -1; } /* SCALE_STEADY: the share of the last n frames that were late, ours (SCALE_FAIR) left out; -1: too few */
function stHeld(now) { const h = SC.hold; if (!h || glPR > h.pr) return false; if (now > h.until) { SC.hold = null; return false; } const lf = stLate(90); if (!(lf >= SCALE_STEADY.worse)) { h.e0 = 0; return true; } /* SCALE_STEADY: a held level: no step down below it unless frames are much worse than this level usually shows in the same views */
  const H = SC.hist, O = SC.ownH, V = SC.vH || [], Lp = SC.vs && SC.vs[glPR] || {}; let c = 0, x = 0; for (let i = Math.max(0, H.length - 90); i < H.length; i++) { if (O && O[i]) continue; const e = Lp[V[i]]; c++; x += e && e[1] >= SCALE_STEADY.min ? e[0] / e[1] : h.lf; } if (!(lf >= x / Math.max(1, c) + .2)) { h.e0 = 0; return true; } if (!h.e0) h.e0 = now; return now - h.e0 < SCALE_STEADY.esc; } /* (what the last 90 frames' views usually show at this level; much worse for esc ms on end) */
function scaler(now) {
""")
a = "  if (SC.cool > 0 || nL < 60) return;\n  if (slowFrac > (PR_SOONER || .5) && glPR > PR_FLOOR && !(SCALE_GAIN && SC.ng && glPR <= SC.ng.pr && medOf(H, 60) < SC.ng.ms * SCALE_GAIN.worse)) { if (SCALE_GAIN) {"
edit(L, a, """  if (SCALE_STEADY) { const K = SCALE_STEADY, T = SC.st, v = SC.pv; SC.pv = stView(); SC.chN = (SC.chN || 0) + 1; const VH = SC.vH || (SC.vH = []); VH.push(v); if (VH.length > 90) VH.shift(); /* (beside SC.hist, index for index) */ /* SCALE_STEADY: the frame just timed (the last one's view), counted under its level and view */
    if (v && SC.chN > K.skip && !(SC.ownH && SC.ownH[SC.ownH.length - 1])) { const late = ft > SC.budget * 1.3 ? 1 : 0, LV = SC.vs || (SC.vs = {}), Lp = LV[glPR] || (LV[glPR] = {}), e = Lp[v] || (Lp[v] = [0, 0]); e[0] += late; e[1]++; if (e[1] > K.cap) { e[0] /= 2; e[1] /= 2; } if (T && glPR === T.to) { const f = T.v[v] || (T.v[v] = [0, 0]); f[0] += late; f[1]++; } }
    if (T) { if (glPR !== T.to) { if (now - T.at > 8000) SC.st = null; } else { const D = SC.ser, F = SC.vs && D && SC.vs[D.from] || {}; let c = 0, a = 0, b = 0; for (const k in T.v) { const f = T.v[k], g = F[k]; if (f[1] < 10 || !g || g[1] < K.min) continue; c += f[1]; a += f[0]; b += f[1] * g[0] / g[1]; } /* (the views seen at both levels, weighted by the frames since the step) */
      const tf = T.tv && T.v[T.tv], tg = T.tv && F[T.tv], tvOk = !T.tv || !tg || tg[1] < K.min || (tf && tf[1] >= K.min); /* (the view whose late frames set the step off: seen again at the new level, unless there's nothing to compare it with) */
      if ((c >= K.n && tvOk) || now - T.at > K.max) { SC.st = null; const lfA = a / Math.max(1, c), lfB = b / Math.max(1, c), pc = x => Math.round(x * 100) + '%', note = t => { try { (SC.log || (SC.log = [])).push([Math.round(performance.now() / 1000), glPR, SC.pending || glPR, t]); } catch (e) {} }, gv = tf && tg && tf[1] >= K.min && tg[1] >= K.min ? [tg[0] / tg[1], tf[0] / tf[1]] : null, ok = (x, y) => y <= x * K.k && x - y >= K.d;
        if (c < K.min || !D) SC.ser = null; /* (too few frames to compare: kept) */
        else if (ok(lfB, lfA) || (gv && ok(gv[0], gv[1]))) { SC.ser = null; note('step down helped (late frames ' + pc(lfB) + ' -> ' + pc(lfA) + (gv ? ', ' + T.tv + ' ' + pc(gv[0]) + ' -> ' + pc(gv[1]) : '') + '): kept'); }
        else if (T.to <= PR_FLOOR) { SC.pending = D.from; SC.cool = 4000; SC.smooth = 0; SC.hold = { pr: D.from, lf: lfB, until: now + K.hold }; SC.ser = null; note('no gain down to the floor (late frames ' + pc(lfB) + ' -> ' + pc(lfA) + (gv ? ', ' + T.tv + ' ' + pc(gv[0]) + ' -> ' + pc(gv[1]) : '') + '): back up, held ' + Math.round(K.hold / 60000) + ' min'); return; }
        else D.at = now; } } } } /* (above the floor and no gain: the steps carry on from the same start) */
  if (SC.cool > 0 || nL < 60) return;
  if ((SCALE_STEADY && SCALE_STEADY.own && SCALE_FAIR ? upFrac : slowFrac) > (PR_SOONER || .5) && glPR > PR_FLOOR && !(SCALE_GAIN && !SCALE_STEADY && SC.ng && glPR <= SC.ng.pr && medOf(H, 60) < SC.ng.ms * SCALE_GAIN.worse) && !(SCALE_STEADY && stHeld(now))) { if (SCALE_STEADY) { if (!SC.ser || now - SC.ser.at > SCALE_STEADY.gap) SC.ser = { from: glPR, at: now }; else SC.ser.at = now; let tv = '', tn = 0; { const H = SC.hist, O = SC.ownH, V = SC.vH || [], lim = SC.budget * 1.3, cnt = {}; for (let i = Math.max(0, H.length - 90); i < H.length; i++) if (!(O && O[i]) && H[i] > lim && V[i]) { const n = cnt[V[i]] = (cnt[V[i]] || 0) + 1; if (n > tn) { tn = n; tv = V[i]; } } } SC.st = { to: Math.max(PR_FLOOR, glPR - .25), at: now, v: {}, tv }; } /* SCALE_STEADY: where the steps started, and this step's check */ if (SCALE_GAIN && !SCALE_STEADY) {""")
a = "  if (SCALE_GAIN && SC.gq) { const Q = SC.gq, D = SC.dsc;"
edit(L, a, "  if (SCALE_GAIN && !SCALE_STEADY && SC.gq) { const Q = SC.gq, D = SC.dsc;")
a = "glPR = SC.pending; if (FPS_CAP) SC.since = 0; /* FPS_CAP */"
edit(L, a, "glPR = SC.pending; if (FPS_CAP) SC.since = 0; /* FPS_CAP */ if (SCALE_STEADY) SC.chN = 0; /* SCALE_STEADY: frames since the change */")


# ---------- PROF_GL_EXACT ----------
edit('src/js/gm-loop.js', "const PROF_GL = true; /* see PROF_GL below */", "const PROF_GL = true; /* see PROF_GL below */\nconst PROF_GL_EXACT = true; /* PROF_GL_EXACT (perf agent, Neil's slow-tablet v1.42 log, 19 Dec: 'gl tex 7 2.0MB' frame after frame on the home screen, the card, swing and aim): a texture upload from part of an array (the tree batch's changed instances: texSubImage2D(..., width, height, format, type, array, offset), about 1 KB) counted as the whole array (the batch's 0.3 MB float texture), so seven small updates read 2 MB. Measured in headless Chromium the real figure is 1-15 KB a frame. Each upload now counts its own rectangle (width x height x bytes per texel), a bufferSubData its own range, and the frame tags show KB under 0.1 MB. false = as v1.44 */")
P = 'src/js/gm-prof.js'
a = "let w = 0, h = 0; for (const x of a) if (typeof x === 'number') { if (!w && x > 0 && x <= 16384 && a.indexOf(x) >= 3) w = x; else if (w && !h && x > 0 && x <= 16384) h = x; } return w * h * 4; };"
edit(P, a, a + "\n      const bpp = (f, t) => ({ 6408: 4, 6407: 3, 6410: 2, 6409: 1, 6406: 1, 6403: 1, 33319: 2, 36249: 4, 36248: 3, 36244: 1 }[f] || 4) * ({ 5121: 1, 5126: 4, 5131: 2, 36193: 2, 5125: 4, 5123: 2, 32819: .5, 33635: .5, 32820: .5 }[t] || 1), img = x => x && typeof x === 'object' && x.width != null && x.byteLength == null; /* PROF_GL_EXACT: bytes per texel of a format and type */\n      const byX = (m, a) => { if (m === 'texSubImage2D') return a.length <= 7 ? (img(a[6]) ? a[6].width * a[6].height * 4 : 0) : a[4] * a[5] * bpp(a[6], a[7]); if (m === 'texImage2D') return a.length <= 6 ? (img(a[5]) ? a[5].width * a[5].height * 4 : 0) : a[3] * a[4] * bpp(a[6], a[7]); if (m === 'bufferSubData') { const d = a[2]; if (!d || d.byteLength == null) return 0; const E = d.BYTES_PER_ELEMENT || 1; return a.length > 4 && a[4] ? a[4] * E : d.byteLength - (a[3] || 0) * E; } return by(a); }; /* PROF_GL_EXACT: an upload's own bytes (a rectangle, a range), not its whole source array */")
a = "typeof a[1] === 'number' && m === 'bufferData' ? a[1] : by(a);"
edit(P, a, "typeof a[1] === 'number' && m === 'bufferData' ? a[1] : PROF_GL_EXACT ? byX(m, a) : by(a);")
a = "if (q.tx) o.push(`gl tex ${q.tx} ${(q.tb / 1048576).toFixed(1)}MB`); if (q.bf) o.push(`gl buf ${q.bf} ${(q.bb / 1048576).toFixed(1)}MB`);"
edit(P, a, "const mb = b => PROF_GL_EXACT && b < 104858 ? (b / 1024).toFixed(1) + 'KB' : (b / 1048576).toFixed(1) + 'MB'; /* PROF_GL_EXACT: KB under 0.1 MB */ if (q.tx) o.push(`gl tex ${q.tx} ${mb(q.tb)}`); if (q.bf) o.push(`gl buf ${q.bf} ${mb(q.bb)}`);")


# ---------- TB_UP_MERGE ----------
C = 'src/js/gm-course.js'
a = "const TBQ = { cur: null, gl: null, md: null, o: null, max: 64, up: 0, upN: 0 };"
edit(C, a, "const TB_UP_MERGE = { gap: 64 }; /* TB_UP_MERGE (perf agent, Neil's slow-tablet v1.42 log, 19 Dec): the tree batch sent its changed slots as many small rectangles (stretches more than 16 slots apart, and each stretch that crossed a texture row as a part row + whole rows + a part row: 4-10 texSubImage2D calls a frame while the camera moves, about 1 KB each). Now stretches less than gap slots (one texture row) apart go as one, and a stretch over more than one row goes up as its whole rows in one call (the slots around it in those rows are sent as they already are: the same texels). Fewer calls, a few KB more. null = as v1.44 */\n" + a)
a = "const lo = d0 + s0, hi = d0 + s1 - 1; if (R.length && lo - R[R.length - 1] <= 16) R[R.length - 1] = hi; else R.push(lo, hi); }"
edit(C, a, "const lo = d0 + s0, hi = d0 + s1 - 1; if (R.length && lo - R[R.length - 1] <= (TB_UP_MERGE ? TB_UP_MERGE.gap : 16)) R[R.length - 1] = Math.max(R[R.length - 1], hi); else R.push(lo, hi); } /* (TB_UP_MERGE: its gap) */")
a = "  for (let r = 0; r < R.length; r += 2) { let s = R[r]; const hi = R[r + 1]; while (s <= hi) {"
edit(C, a, "  if (TB_UP_MERGE) { for (let r = 0; r < R.length; r += 2) { const lo = R[r], hi = R[r + 1], r0 = lo >> 6, r1 = hi >> 6; if (r0 === r1) { gl.texSubImage2D(gl.TEXTURE_2D, 0, (lo & 63) * 4, r0, (hi - lo + 1) * 4, 1, gl.RGBA, gl.FLOAT, D, lo * 16); TBQ.up += (hi - lo + 1) * 64; } else { const nr = r1 - r0 + 1; gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r0, 256, nr, gl.RGBA, gl.FLOAT, D, r0 * 1024); TBQ.up += nr * 4096; } TBQ.upN++; } return; } /* TB_UP_MERGE: one call a stretch (in one row: its slots; over rows: those whole rows) */\n" + a)

# ---------- BUILD ----------
f = R / 'src' / 'index.html'; h = f.read_text(); h2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v1.44'", h, count=1)
if h2 != h: f.write_text(h2)
print('v1.44: SCALE_STEADY, PROF_GL_EXACT, TB_UP_MERGE; BUILD v1.44')
