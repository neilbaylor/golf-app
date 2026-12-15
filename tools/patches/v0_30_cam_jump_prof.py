# v0.30 (14 Dec): ?prof logs camera jumps (PROF_CAMJ). Neil (14 Dec, iPhone, ~v0.25): "sometimes after putting the camera
# jumps up and then jumps back down into putt view very quickly" (maybe hole 1 only, maybe the first putt, maybe on the
# fringe). Headless Chromium (swiftshader, with and without ANGLE parallel compile, 1x and 4x CPU, holes 1-2, real swings
# and ~60 scripted putts / chips onto the green and fringe) never showed it: the camera path is continuous there, and the
# per-frame picture (pixel rows read back after each draw) had no one-frame glitch. So this only records it on his phone:
# under ?prof every drawn frame's camera (outside full-shot flights and the home screen) goes into a short ring, and the
# report gets a "camera jumps" section with the frames from 0.8 s before to 0.6 s after each (at most 40 lines)
#   - step:  one frame's move over max(0.5 yd, 5% of its height above the ball) and 4x the frames before it,
#   - rise:  a peak (the highest frame 0.45 s either side) that rose and fell by over max(0.35 yd, 5% of its height),
#   - turn:  one frame's pitch change over 4 deg and 4x the frames before it,
#   - size:  the window, visual viewport, canvas or camera aspect changed,
# each frame with the camera, view / mode / lie, the aim blend, the camera glide (t/dur, o = orbit, AF = new aim frame,
# TW = new glide), the look-out, a caddie set-up running, the card, and what ?prof saw in that frame (build steps, uploads,
# shaders). Nothing runs without ?prof. The BUILD label goes to v0.30.
import re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
def edit(p, a, b):
    f = R / p; s = f.read_text()
    if b in s: return
    assert s.count(a) == 1, (p, a[:70], s.count(a)); f.write_text(s.replace(a, b))
P = 'src/js/gm-prof.js'
edit(P, "  window.__PROF = { report, jsp: JSP };\n", r"""  window.__PROF = { report, jsp: JSP };
  const CAMJ = { N: 300, ring: [], k: 0, len: 0, ev: [], pend: [], hole: '', tw: null, af: null, last: -1e9, n: 0, eu: new THREE.Euler(), s0: { on: false }, re: null }; /* PROF_CAMJ (v0.30, Neil 14 Dec: "after putting the camera jumps up and then jumps back down into putt view"): the camera of every drawn frame outside full-shot flights, a short ring; steps, quick rises, sudden turns and size changes are kept with the frames around them for the report */
  for (let i = 0; i < CAMJ.N; i++) CAMJ.ring.push({}); window.__PROF.camj = CAMJ; /* (for a look from the console) */
  const cjAt = j => CAMJ.ring[(CAMJ.k - 1 - j + CAMJ.N * 2) % CAMJ.N]; /* j frames back (0: this frame) */
  function cjSnap(q) { const L = CAMJ.len, rows = []; let at = -1; for (let j = 0; j < L; j++) { if (cjAt(j).id === q.id) { at = j; break; } } if (at < 0) return;
    const f2 = x => (Math.round(x * 100) / 100).toFixed(2), t0 = cjAt(at).t, J = []; for (let j = L - 1; j >= 0; j--) { const dt = cjAt(j).t - t0; if (dt >= -800 && dt <= 600) J.push(j); } /* 0.8 s before to 0.6 s after: at most 40 lines (every n-th, and the frames next to the marked one) */
    const n = Math.max(1, Math.ceil(J.length / 34)), I = J.filter((j, i) => i % n === 0 || Math.abs(j - at) <= 3);
    for (const j of I) { const r = cjAt(j);
      rows.push(`${j === at ? '*' : ' '}${String(Math.round(r.t - t0)).padStart(5)} y ${f2(r.y)} x ${f2(r.x)} z ${f2(r.z)} p ${r.p.toFixed(1)} w ${r.w.toFixed(1)} f ${r.f.toFixed(1)} | ${r.v} ${r.m} ${r.l} aim ${r.at.toFixed(2)}/${r.ag} glide ${r.tw < 0 ? '-' : r.tw.toFixed(2) + '/' + r.td.toFixed(2) + (r.to ? ' o' : '')}${r.ntw ? ' TW' : ''}${r.naf ? ' AF' : ''} af ${r.af < 0 ? '-' : r.af.toFixed(1)} pv ${r.pv < 0 ? '-' : r.pv.toFixed(2)}${r.cj ? ' cad' : ''}${r.res ? ' card' : ''}${r.ph ? ' ' + r.ph : ''}${r.tg ? ' [' + r.tg.slice(0, 80) + ']' : ''}${r.nsz ? ' size ' + cjSz(r) : ''}`); }
    CAMJ.ev.push({ head: `@${((t0 - P.t0) / 1000).toFixed(1)}s ${q.why} · ${q.hole} stroke ${q.stroke} · size ${cjSz(cjAt(at))}`, rows }); while (CAMJ.ev.length > 6) CAMJ.ev.shift(); }
  const cjSz = r => `${r.iw}x${r.ih} vv ${r.vh}+${r.vo} canvas ${r.cw}x${r.ch} aspect ${r.as.toFixed(3)}`;
  function camTick(now) { let skip = true, hole = '';
    try { skip = MENU.on || FLY.on || INTRO.on || (G.view === 'flight' && !(G.shot && G.shot.putt)); hole = CID + ' ' + HOLE_N; } catch (e) {}
    if (hole !== CAMJ.hole || skip) { CAMJ.len = 0; CAMJ.hole = hole; if (skip) return; }
    const c = camera, e = CAMJ.eu.setFromQuaternion(c.quaternion, 'YXZ'), T = G.camTween, A = typeof aimFrame !== 'undefined' ? aimFrame : null, cv = renderer.domElement, vv = window.visualViewport, re = CAMJ.re || (CAMJ.re = $('#result'));
    const r = CAMJ.ring[CAMJ.k]; CAMJ.k = (CAMJ.k + 1) % CAMJ.N; CAMJ.len = Math.min(CAMJ.N, CAMJ.len + 1);
    r.id = ++CAMJ.n; r.t = now; r.x = c.position.x; r.y = c.position.y; r.z = c.position.z; r.p = e.x * 57.2958; r.w = e.y * 57.2958; r.f = c.fov; r.v = G.view; r.m = G.mode; r.l = G.lie; r.at = +G.aimT || 0; r.ag = G.aimGoal ? 1 : 0;
    r.tw = T ? T.t : -1; r.td = T ? T.dur : 0; r.to = !!(T && T.orb); r.ntw = !!T && T !== CAMJ.tw; r.af = A && A.bpos ? A.bpos.y : -1; r.naf = !!A && A !== CAMJ.af; r.pv = G.preview ? (G.preview.w || 0) : -1; r.cj = !!CJ.g; r.res = !!re && !re.hidden; r.ph = G.shot && G.view === 'flight' ? G.shot.phase : ''; r.by = ball.position.y; r.tg = prevT;
    r.iw = innerWidth; r.ih = innerHeight; r.vh = vv ? Math.round(vv.height) : 0; r.vo = vv ? Math.round(vv.offsetTop) : 0; r.cw = cv.clientWidth; r.ch = cv.clientHeight; r.as = c.aspect;
    const s0 = CAMJ.s0; r.nsz = s0.on && (s0.iw !== r.iw || s0.ih !== r.ih || s0.vh !== r.vh || s0.vo !== r.vo || s0.cw !== r.cw || s0.ch !== r.ch || Math.abs(s0.as - r.as) > 1e-4); s0.on = true; s0.iw = r.iw; s0.ih = r.ih; s0.vh = r.vh; s0.vo = r.vo; s0.cw = r.cw; s0.ch = r.ch; s0.as = r.as;
    CAMJ.tw = T; CAMJ.af = A;
    for (let i = CAMJ.pend.length - 1; i >= 0; i--) { const q = CAMJ.pend[i]; if (now - q.t0 > 650) { CAMJ.pend.splice(i, 1); try { cjSnap(q); } catch (er) {} } }
    const L = CAMJ.len; if (L < 6) return; const a = cjAt(1), mv = (u, w) => Math.hypot(u.x - w.x, u.y - w.y, u.z - w.z);
    let avg = 0, pav = 0; for (let j = 1; j <= 4; j++) { avg += mv(cjAt(j), cjAt(j + 1)) / 4; pav += Math.abs(cjAt(j).p - cjAt(j + 1).p) / 4; }
    const d = mv(r, a), dp = Math.abs(r.p - a.p), hh = Math.max(1, r.y - r.by), H = 450; let why = '', id = r.id, t0 = now;
    if (r.nsz) why = 'size';
    else if (d > Math.max(.5, .05 * hh) && d > 4 * avg + .05) why = `step ${d.toFixed(2)} yd`;
    else if (dp > 4 && dp > 4 * pav + .5) why = `turn ${dp.toFixed(1)} deg`;
    else { let k = -1; for (let j = 1; j < L; j++) if (now - cjAt(j).t >= H) { k = j; break; } /* the candidate peak: 0.45 s back, the highest frame 0.45 s either side of it, having risen and then fallen by thr */
      if (k > 0 && k < L - 1) { const pk = cjAt(k); let lo1 = Infinity, lo2 = Infinity, top = true; for (let j = 0; j < L; j++) { if (j === k) continue; const q = cjAt(j); if (j > k && pk.t - q.t > H) break; if (q.y > pk.y) { top = false; break; } if (j < k) lo2 = Math.min(lo2, q.y); else lo1 = Math.min(lo1, q.y); }
        const thr = Math.max(.35, .05 * Math.max(1, pk.y - pk.by)); if (top && lo1 < Infinity && pk.y - lo1 > thr && pk.y - lo2 > thr) { why = `rise ${(pk.y - Math.max(lo1, lo2)).toFixed(2)} yd`; id = pk.id; t0 = pk.t; } } }
    if (why && Math.abs(t0 - CAMJ.last) > 500) { CAMJ.last = t0; let st = 0; try { st = G.stroke; } catch (er) {} CAMJ.pend.push({ id, why, hole, stroke: st, t0 }); } }
  { const fP = frame; frame = function (now) { fP(now); try { camTick(now); } catch (e) { CAMJ.err = String(e && e.message || e).slice(0, 90); } }; } /* PROF_CAMJ: after the frame (its camera is what was drawn) */
""")
edit(P, "    return L.join('\\n'); }", r"""    try { while (CAMJ.pend.length) cjSnap(CAMJ.pend.shift()); } catch (e) {} /* (any still waiting for their after-frames: as they are) */
    try { L.push('', `camera jumps (PROF_CAMJ: outside full-shot flights; * the frame; ms from it): ${CAMJ.ev.length ? CAMJ.ev.length + ' kept (last 6)' : 'none'} · ${CAMJ.n} frames watched${CAMJ.err ? ' · error: ' + CAMJ.err : ''}`); for (const e of CAMJ.ev) { L.push(e.head); for (const s of e.rows) L.push('  ' + s); } } catch (e) {} /* PROF_CAMJ (v0.30) */
    return L.join('\n'); }""")
edit(P, "P.swaps = []; P.steps = {}; P.t0 = performance.now();", "P.swaps = []; P.steps = {}; try { CAMJ.ev.length = 0; CAMJ.pend.length = 0; } catch (e) {} /* PROF_CAMJ */ P.t0 = performance.now();")
f = R / 'src/index.html'; s = f.read_text(); s2 = re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v0.30'", s, count=1)
if s2 != s: f.write_text(s2)
