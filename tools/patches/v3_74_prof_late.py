#!/usr/bin/env python3
r"""v3.74, both only on a link, nothing changes for players:
(1) PROF_LATE, in the ?prof report (Neil 29 Dec 10:52 "would be nice to have more consistent 90 fps if we could somehow",
11:09 "Yes"): every late frame in play gets a cause. A gap between two frames is late over 1.3 refreshes (the scaler's own
line). What the page did in it is known: the frame's script, the browser's own update after it, tasks between frames, and how
long the frame waited to start. If those filled most of a refresh the page was busy, and the biggest part is named; if not,
the page was ready and the picture was late for another reason (the chip, or the browser's own drawing). A second table
says how often frames are late with and without each thing going on (a build, the camera moving, uploads, triangles).
All of it is split by render scale.
(2) ?prab: a fair test of the picture's sharpness. Neil's Adreno 619 ran the same at 1 and 0.75 in three set runs (29 Dec),
yet the scaler's own checks say a drop to 0.75 'helped' (late 25-40% -> 1-13%): its before is always a rough patch, so
the after looks better by itself. ?prab swaps 1 and 0.75 at calm moments (never in a swing or a flight), each for at least
AB.ms of play, and saves nothing, so PROF_LATE compares the two over the same round. Take out once it's answered.
Idempotent."""
import re, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def one(s, a, b):
    if b in s: return s
    assert s.count(a) == 1, (s.count(a), a[:70]); return s.replace(a, b)
# ---- (2) ?prab
s = rd('js/gm-loop.js'); o = s
if 'function prabTick' not in s:
    s = one(s, "function scaler(now) {\n", r"""const PR_AB = /[?&]prab\b/.test(location.search) ? { lv: [1, .75], ms: 7000 } : null; /* ?prab test link (v3.74, tools/patches/v3_74_prof_late.py): the picture's sharpness swaps between the two levels at calm moments, each kept at least ms of play, whatever the frames do; nothing saved. Read with ?prof (PROF_LATE) */
function prabTick(now) { const A = PR_AB, ft = SC.prev ? now - SC.prev : 16.7; SC.prev = now; if (document.hidden || ft > 200 || MENU.on) return; /* ?prab: in the scaler's place */
  SC.hist.push(ft); if (SC.hist.length > 90) SC.hist.shift(); if (SC.hist.length >= 60 && (SC.n = (SC.n || 0) + 1) % 30 === 0) { const q = SC.hist.slice().sort((a, b) => a - b), best = q[Math.floor(q.length * .1)]; SC.budget = best < 9.5 ? 8.33 : best < 12.5 ? 11.1 : 16.7; } /* (the screen's own rate, as the scaler learns it) */
  A.at = (A.at || 0) + ft; if (A.lv.indexOf(glPR) >= 0 && (A.at < A.ms || !scCalm())) return; if (!scCalm()) return; SC.pending = glPR === A.lv[0] ? A.lv[1] : A.lv[0]; A.at = 0; A.n = (A.n || 0) + 1; }
function scaler(now) {
  if (PR_AB && !PR_FORCE) return prabTick(now); /* ?prab */
""")
if s != o: wr('js/gm-loop.js', s)
# ---- (1) PROF_LATE
s = rd('js/gm-prof.js'); o = s
s = one(s, "for (const k in q) q[k] = 0;", "P.gb0 = (q.tb || 0) + (q.bb || 0); /* PROF_LATE */ for (const k in q) q[k] = 0;")
s = one(s, ".filter(Boolean).join(','); P.ts = 0; P.tTop = null;", ".filter(Boolean).join(','); P.ts0 = P.ts; /* PROF_LATE */ P.ts = 0; P.tTop = null;")
s = one(s, "    prevT = tg; P.pjs = js; P.last = now;", "    try { lateTick(now, t - now, js, pm); } catch (e) { LATE.err = String(e && e.message || e).slice(0, 90); } /* PROF_LATE */\n    prevT = tg; P.pjs = js; P.last = now;")
s = one(s, "a === 'reset') { P.swi = [];", "a === 'reset') { LATE.t = {}; LATE.p = null; /* PROF_LATE */ P.swi = [];")
if 'const LATE = ' not in s:
    s = one(s, "  const f0 = frame; frame = function (now) { const t = performance.now(); P.s.rd", r"""  try { const fe = HOLESYS.fend; HOLESYS.fend = function () { try { P.bw0 = HOLESYS.work || 0; } catch (e) {} return fe.apply(this, arguments); }; } catch (e) {} /* PROF_LATE: the builds' and caddie's ms in this frame (the counter is emptied at its end) */
  const f0 = frame; frame = function (now) { const t = performance.now(); P.s.rd""")
    s = one(s, "  function report() { const all = [];", r"""  const LATE = { t: {}, p: null, err: '' }; /* PROF_LATE (v3.74, tools/patches/v3_74_prof_late.py): t = by render scale: { n, late, v: by view [n, late], c: causes [frames, ms over], w: with / without [n, late, n, late] }; p = the frame before */
  const LATE_W = [['a hole or caddie build in the frame', p => p.bw >= .3], ['a task between frames over 1 ms', p => p.ts > 1], ['script over 7 ms', p => p.js > 7], ['camera moving', p => p.mv], ['over 100 KB sent to the chip', p => p.gb > 102400], ['over 100k triangles', p => p.tri > 1e5], ['the frame before was late too', p => p.late]];
  function lateTick(now, wait, js, pm) { const p = LATE.p, k = cat(), play = k === 'flyover' || k === 'swing' || k === 'aim' || k === 'flight' || k === 'putt', bud = SC.budget || 16.7, c = camera.position, q = camera.quaternion, i = renderer.info.render; let late = false;
    if (p && p.play && play && !document.hidden) { const dt = now - p.now; if (p.pr !== glPR) LATE.skip = 20; if (LATE.skip > 0) LATE.skip--; else if (dt > 0 && dt < 1000) { const T = LATE.t[glPR] || (LATE.t[glPR] = { n: 0, late: 0, v: {}, c: {}, w: LATE_W.map(() => [0, 0, 0, 0]) }), V = T.v[k] || (T.v[k] = [0, 0]); late = dt > bud * 1.3; p.ts = P.ts0 || 0; T.n++; V[0]++; LATE_W.forEach((f, j) => { const o = f[1](p) ? 0 : 2; T.w[j][o]++; if (late) T.w[j][o + 1]++; });
        if (late) { T.late++; V[1]++; const scr = Math.max(0, p.js - p.rd - p.bw - p.cu), parts = [['our script', scr], ['three.js drawing calls (script)', p.rd], ['hole and caddie builds', p.bw], ['culling', p.cu], ['the browser after the frame (style, layout, paint, handing over)', pm || 0], ['tasks between frames', p.ts], ['the frame started late', p.wait]], sum = p.js + (pm || 0) + p.ts + p.wait; let nm = 'page ready in time: the chip or the browser\'s drawing'; if (sum > bud * .85) nm = parts.sort((a, b) => b[1] - a[1])[0][0]; const C = T.c[nm] || (T.c[nm] = [0, 0, 0]); C[0]++; C[1] += dt - bud; C[2] += sum; } } }
    const mv = !!p && (Math.abs(c.x - p.x) + Math.abs(c.y - p.y) + Math.abs(c.z - p.z) > .004 || Math.abs(q.x - p.qx) + Math.abs(q.y - p.qy) + Math.abs(q.z - p.qz) + Math.abs(q.w - p.qw) > .0004);
    LATE.p = { now, play, pr: glPR, wait: Math.max(0, wait), js, rd: P.s.rd, cu: P.s.cu, bw: P.bw0 || 0, gb: P.gb0 || 0, tri: i.triangles, ts: 0, mv, late, x: c.x, y: c.y, z: c.z, qx: q.x, qy: q.y, qz: q.z, qw: q.w }; P.bw0 = 0; }
  function lateLines(L) { const pc = (a, n) => n ? (100 * a / n).toFixed(a / n < .1 ? 1 : 0) + '%' : '-', lv = Object.keys(LATE.t).sort((a, b) => b - a); L.push(''); L.push('late frames and why (PROF_LATE: play views only; late = over 1.3 refreshes; split by render scale' + (PR_AB ? '; ?prab: ' + (PR_AB.n || 0) + ' swaps' : '') + (LATE.err ? '; error: ' + LATE.err : '') + ')'); if (!lv.length) L.push('  none measured');
    for (const p of lv) { const T = LATE.t[p]; L.push(`  scale ${p}: ${T.late} of ${T.n} late (${pc(T.late, T.n)}) · by view: ` + ['flyover', 'swing', 'aim', 'flight', 'putt'].filter(v => T.v[v]).map(v => `${v} ${pc(T.v[v][1], T.v[v][0])} of ${T.v[v][0]}`).join(' · '));
      Object.keys(T.c).sort((a, b) => T.c[b][0] - T.c[a][0]).forEach(k => { const C = T.c[k]; L.push(`    ${pad(C[0], 5)} (${pc(C[0], T.late)}) ${k} · late by ${f1(C[1] / C[0])} ms, the page's own work ${f1(C[2] / C[0])} ms on average`); });
      L.push('    how often late, with / without: ' + LATE_W.map((f, j) => { const w = T.w[j]; return `${f[0]} ${pc(w[1], w[0])} of ${w[0]} / ${pc(w[3], w[2])} of ${w[2]}`; }).join(' · ')); } }
  function report() { const all = [];""")
    s = one(s, "    L.push(''); L.push('slowest frames: gap-ms view '", "    try { lateLines(L); } catch (e) { L.push('late frames: ' + e.message); } /* PROF_LATE */\n    L.push(''); L.push('slowest frames: gap-ms view '")
if s != o: wr('js/gm-prof.js', s)
h = rd('index.html'); m = re.search(r"BUILD = 'v([0-9.]+)'", h)
if float(m.group(1)) < 3.74: wr('index.html', re.sub(r"BUILD = 'v[0-9.]+'", "BUILD = 'v3.74'", h, count=1))
